//! Projects that close a parent skill. The states and what may follow what are in docs/skill-tree.md.
use axum::{Json, extract::{Path, State}, http::StatusCode};
use chrono::{DateTime, SecondsFormat, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

use crate::{App, account::{Admin, Me}, error::Error, mail};

pub const PREFIX: &str = "proyek-";

/// Which exams come before the project of a parent skill. Only parents with a written task are here.
/// `progress.test.ts` checks this against the skill tree.
const TASKS: [(&str, &str, &[&str]); 1] = [("frontend", "Frontend", &["ujian-isi-halaman", "ujian-tampilan", "ujian-interaksi", "ujian-cara-kerja"])];
pub fn exams(trunk: &str) -> Option<&'static [&'static str]> {
    TASKS.iter().find(|task| task.0 == trunk).map(|task| task.2)
}

#[derive(Serialize)]
#[cfg_attr(test, derive(ts_rs::TS), ts(export))]
pub struct Project {
    pub id: String,
    pub trunk: String,
    pub code_url: Option<String>,
    pub live_url: Option<String>,
    pub story: String,
    #[cfg_attr(test, ts(type = "\"waiting\" | \"returned\" | \"accepted\""))]
    pub status: String,
    pub remark: Option<String>,
    pub sent_at: String,
    /// Who sent it. Only filled in for an admin.
    pub username: Option<String>,
}
#[derive(Deserialize)]
#[cfg_attr(test, derive(ts_rs::TS), ts(export))]
pub struct NewProject {
    pub trunk: String,
    pub code_url: Option<String>,
    pub live_url: Option<String>,
    pub story: String,
}
#[derive(Deserialize)]
#[cfg_attr(test, derive(ts_rs::TS), ts(export))]
pub struct Verdict { pub accept: bool, pub remark: Option<String> }

#[derive(FromRow)]
struct Row { id: Uuid, trunk: String, code_url: Option<String>, live_url: Option<String>, story: String, status: String, remark: Option<String>, sent_at: DateTime<Utc>, username: Option<String> }
fn show(row: Row) -> Project {
    Project { id: row.id.to_string(), trunk: row.trunk, code_url: row.code_url, live_url: row.live_url, story: row.story, status: row.status, remark: row.remark, sent_at: row.sent_at.to_rfc3339_opts(SecondsFormat::Millis, true), username: row.username }
}

/// Empty counts as not given. Only plain https addresses, because an admin will click them.
fn address(raw: Option<String>) -> Result<Option<String>, Error> {
    let Some(raw) = raw.map(|raw| raw.trim().to_owned()).filter(|raw| !raw.is_empty()) else { return Ok(None) };
    let host = raw.strip_prefix("https://").ok_or(Error::Bad)?.split(['/', '?', '#']).next().unwrap_or_default();
    let fine = raw.len() <= 300 && raw.bytes().all(|b| b.is_ascii_graphic() && !matches!(b, b'"' | b'<' | b'>' | b'\\' | b'`'))
        && host.contains('.') && !host.starts_with('.') && !host.ends_with('.') && host.bytes().all(|b| b.is_ascii_alphanumeric() || matches!(b, b'.' | b'-'));
    if fine { Ok(Some(raw)) } else { Err(Error::Bad) }
}
fn words(raw: &str) -> Result<String, Error> {
    let text = raw.replace('\0', "").trim().to_owned();
    if (1..=1000).contains(&text.chars().count()) { Ok(text) } else { Err(Error::Bad) }
}

pub async fn mine(State(app): State<App>, Me(user): Me) -> Result<Json<Vec<Project>>, Error> {
    let rows: Vec<Row> = sqlx::query_as("SELECT id, trunk, code_url, live_url, story, status, remark, sent_at, NULL::text AS username FROM projects WHERE user_id = $1 ORDER BY sent_at DESC LIMIT 100").bind(user).fetch_all(&app.db).await?;
    Ok(Json(rows.into_iter().map(show).collect()))
}

pub async fn send(State(app): State<App>, Me(user): Me, Json(new): Json<NewProject>) -> Result<StatusCode, Error> {
    app.limits.check(format!("project {user}"), 10, std::time::Duration::from_secs(3600))?;
    let exams = exams(&new.trunk).ok_or(Error::Bad)?;
    let (code, live, story) = (address(new.code_url)?, address(new.live_url)?, words(&new.story)?);
    if code.is_none() && live.is_none() { return Err(Error::Bad); }
    let passed: i64 = sqlx::query_scalar("SELECT count(DISTINCT lesson) FROM events WHERE user_id = $1 AND kind = 'passed' AND lesson = ANY($2)").bind(user).bind(exams).fetch_one(&app.db).await?;
    if passed < exams.len() as i64 { return Err(Error::Clash("not_ready")); }
    // The unique index decides, so a double press sends one.
    let sent = sqlx::query("INSERT INTO projects (id, user_id, trunk, code_url, live_url, story) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (user_id, trunk) WHERE status IN ('waiting', 'accepted') DO NOTHING")
        .bind(Uuid::new_v4()).bind(user).bind(new.trunk).bind(code).bind(live).bind(story).execute(&app.db).await?;
    if sent.rows_affected() == 1 { Ok(StatusCode::CREATED) } else { Err(Error::Clash("already_sent")) }
}

pub async fn withdraw(State(app): State<App>, Me(user): Me, Path(id): Path<Uuid>) -> Result<StatusCode, Error> {
    let gone = sqlx::query("DELETE FROM projects WHERE id = $1 AND user_id = $2 AND status = 'waiting'").bind(id).bind(user).execute(&app.db).await?;
    if gone.rows_affected() == 1 { Ok(StatusCode::NO_CONTENT) } else { Err(Error::Clash("not_waiting")) }
}

/// Everything waiting, oldest first, then what was decided lately.
pub async fn waiting(State(app): State<App>, _: Admin) -> Result<Json<Vec<Project>>, Error> {
    let rows: Vec<Row> = sqlx::query_as(
        "(SELECT p.id, trunk, code_url, live_url, story, status, remark, sent_at, username FROM projects p JOIN users u ON u.id = p.user_id WHERE status = 'waiting' ORDER BY sent_at LIMIT 100)
         UNION ALL
         (SELECT p.id, trunk, code_url, live_url, story, status, remark, sent_at, username FROM projects p JOIN users u ON u.id = p.user_id WHERE status <> 'waiting' ORDER BY decided_at DESC LIMIT 20)").fetch_all(&app.db).await?;
    Ok(Json(rows.into_iter().map(show).collect()))
}

pub async fn decide(State(app): State<App>, Admin(admin): Admin, Path(id): Path<Uuid>, Json(verdict): Json<Verdict>) -> Result<StatusCode, Error> {
    let remark = match verdict.remark.as_deref().map(str::trim).filter(|text| !text.is_empty()) {
        Some(text) => Some(words(text)?),
        None if verdict.accept => None,
        None => return Err(Error::Bad),
    };
    let mut tx = app.db.begin().await?;
    // Only from waiting, so two admins at once give one decision and one letter.
    let decided: Option<(Uuid, String)> = sqlx::query_as(
        "UPDATE projects SET status = CASE WHEN $2 THEN 'accepted' ELSE 'returned' END, remark = $3, decided_at = now(), decided_by = $4
         WHERE id = $1 AND status = 'waiting' AND (user_id <> $4 OR $5) RETURNING user_id, trunk")
        .bind(id).bind(verdict.accept).bind(&remark).bind(admin).bind(app.settings.local).fetch_optional(&mut *tx).await?;
    let (user, trunk) = decided.ok_or(Error::Clash("not_waiting"))?;
    // Same lock as syncing, so other devices never miss the entry below.
    let email: String = sqlx::query_scalar("SELECT email FROM users WHERE id = $1 FOR UPDATE").bind(user).fetch_one(&mut *tx).await?;
    if verdict.accept {
        sqlx::query("INSERT INTO events (user_id, id, at, lesson, scene, kind) VALUES ($1, $2, now(), $3, 'akhir', 'passed')").bind(user).bind(Uuid::new_v4()).bind(format!("{PREFIX}{trunk}")).execute(&mut *tx).await?;
    }
    let name = TASKS.iter().find(|task| task.0 == trunk).map_or(trunk.as_str(), |task| task.1);
    let said = remark.map(|text| format!("\n\nCatatan:\n{text}")).unwrap_or_default();
    let (subject, body) = if verdict.accept {
        (format!("Proyek {name} kamu diterima"), format!("Halo,\n\nProyek {name} yang kamu kirim sudah diterima. {name} sekarang utuh di skill tree-mu.{said}\n\n{}/#/skill\n", app.settings.app_url))
    } else {
        (format!("Proyek {name} kamu perlu diperbaiki"), format!("Halo,\n\nProyek {name} yang kamu kirim sudah dilihat, dan masih ada yang perlu diperbaiki.{said}\n\nPerbaiki, lalu kirim lagi di sini:\n{}/#/proyek/{trunk}\n", app.settings.app_url))
    };
    mail::queue(&mut tx, &email, 72, &subject, &body).await?;
    tx.commit().await?;
    Ok(StatusCode::NO_CONTENT)
}
