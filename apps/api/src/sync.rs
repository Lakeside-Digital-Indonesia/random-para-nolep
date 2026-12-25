//! Progress. The browser writes first and sends later, so playing never waits for this.
use axum::{Json, extract::State};
use chrono::{DateTime, SecondsFormat, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

use crate::{App, account::Me, error::Error};

const MOST: usize = 500;

/// One thing that happened, the same shape the app keeps in the browser.
#[derive(Serialize, Deserialize, Clone, Debug)]
#[cfg_attr(test, derive(ts_rs::TS), ts(export, optional_fields))]
pub struct Event {
    pub id: String,
    #[cfg_attr(test, ts(type = "1"))]
    pub v: i32,
    pub at: String,
    pub lesson: String,
    pub scene: String,
    #[cfg_attr(test, ts(type = "\"guess\" | \"hint\" | \"solved\" | \"passed\" | \"record\""))]
    pub kind: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub ok: Option<bool>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub value: Option<f64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub thought: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub truth: Option<String>,
}
#[derive(Serialize, Deserialize, Clone, Debug)]
#[cfg_attr(test, derive(ts_rs::TS), ts(export))]
pub struct Place {
    pub lesson: String,
    /// Which part comes next. 0 means finished or started over.
    pub at: i32,
    pub changed: String,
}
#[derive(Deserialize)]
#[cfg_attr(test, derive(ts_rs::TS), ts(export))]
pub struct Push {
    /// The `seq` of the last answer, or 0 the first time.
    #[cfg_attr(test, ts(type = "number"))]
    pub since: i64,
    /// Whose progress this is. Tabs of one browser share a cookie, and any of them can change it.
    /// Pages from before Q08 leave it out.
    #[cfg_attr(test, ts(optional))]
    pub account: Option<String>,
    pub events: Vec<Event>,
    pub places: Vec<Place>,
}
#[derive(Serialize)]
#[cfg_attr(test, derive(ts_rs::TS), ts(export))]
pub struct Pull {
    #[cfg_attr(test, ts(type = "number"))]
    pub seq: i64,
    /// Everything after `since`, including what was just sent.
    pub events: Vec<Event>,
    pub places: Vec<Place>,
    /// More is waiting; ask again.
    pub more: bool,
}

#[derive(FromRow)]
struct Row { seq: i64, id: Uuid, at: DateTime<Utc>, lesson: String, scene: String, kind: String, ok: Option<bool>, value: Option<f64>, thought: Option<String>, truth: Option<String> }

fn time(text: &str, now: DateTime<Utc>) -> Option<DateTime<Utc>> {
    // A clock running ahead must not put things in the future.
    DateTime::parse_from_rfc3339(text).ok().map(|at| at.with_timezone(&Utc).min(now))
}
fn show(at: DateTime<Utc>) -> String {
    at.to_rfc3339_opts(SecondsFormat::Millis, true)
}
fn name(text: &str) -> bool {
    (1..=64).contains(&text.chars().count()) && !text.contains('\0')
}
fn note(text: Option<String>) -> Option<String> {
    text.map(|text| text.chars().filter(|c| *c != '\0').take(500).collect())
}

pub async fn sync(State(app): State<App>, Me(user): Me, Json(push): Json<Push>) -> Result<Json<Pull>, Error> {
    app.limits.check(format!("sync {user}"), 600, std::time::Duration::from_secs(600))?;
    if push.events.len() > MOST || push.places.len() > MOST { return Err(Error::Bad); }
    if push.account.is_some_and(|account| account != user.to_string()) { return Err(Error::Clash("other_account")); }
    let now = Utc::now();
    let mut tx = app.db.begin().await?;
    // One sync per person at a time, so `seq` appears in order and no reader skips a late one.
    sqlx::query("SELECT 1 FROM users WHERE id = $1 FOR UPDATE").bind(user).execute(&mut *tx).await?;
    for event in push.events {
        // One broken entry, say from an edited file, must not hold back the rest.
        let (Ok(id), Some(at)) = (Uuid::parse_str(&event.id), time(&event.at, now)) else { continue };
        // Only an admin decision writes these.
        if event.lesson.starts_with(crate::project::PREFIX) { continue; }
        if !name(&event.lesson) || !name(&event.scene) || !["guess", "hint", "solved", "passed", "record"].contains(&event.kind.as_str()) { continue; }
        sqlx::query("INSERT INTO events (user_id, id, at, lesson, scene, kind, ok, value, thought, truth) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (user_id, id) DO NOTHING")
            .bind(user).bind(id).bind(at).bind(event.lesson).bind(event.scene).bind(event.kind).bind(event.ok).bind(event.value).bind(note(event.thought)).bind(note(event.truth)).execute(&mut *tx).await?;
    }
    for place in push.places {
        let Some(changed) = time(&place.changed, now) else { continue };
        if !name(&place.lesson) || !(0..=1000).contains(&place.at) { continue; }
        sqlx::query("INSERT INTO places (user_id, lesson, part, changed_at) VALUES ($1, $2, $3, $4) ON CONFLICT (user_id, lesson) DO UPDATE SET part = excluded.part, changed_at = excluded.changed_at WHERE excluded.changed_at > places.changed_at")
            .bind(user).bind(place.lesson).bind(place.at).bind(changed).execute(&mut *tx).await?;
    }
    let mut rows: Vec<Row> = sqlx::query_as("SELECT seq, id, at, lesson, scene, kind, ok, value, thought, truth FROM events WHERE user_id = $1 AND seq > $2 ORDER BY seq LIMIT $3").bind(user).bind(push.since).bind(MOST as i64 * 4 + 1).fetch_all(&mut *tx).await?;
    let places: Vec<(String, i32, DateTime<Utc>)> = sqlx::query_as("SELECT lesson, part, changed_at FROM places WHERE user_id = $1 ORDER BY changed_at DESC").bind(user).fetch_all(&mut *tx).await?;
    tx.commit().await?;
    let more = rows.len() > MOST * 4;
    rows.truncate(MOST * 4);
    Ok(Json(Pull {
        seq: rows.last().map_or(push.since, |row| row.seq),
        events: rows.into_iter().map(|row| Event { id: row.id.to_string(), v: 1, at: show(row.at), lesson: row.lesson, scene: row.scene, kind: row.kind, ok: row.ok, value: row.value, thought: row.thought, truth: row.truth }).collect(),
        places: places.into_iter().map(|(lesson, at, changed)| Place { lesson, at, changed: show(changed) }).collect(),
        more,
    }))
}
