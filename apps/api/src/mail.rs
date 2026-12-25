//! Letters go through a table, so signing up or asking for a link never waits on the mail service.
use std::time::Duration;

use lettre::{AsyncSmtpTransport, AsyncTransport, Message, Tokio1Executor, message::Mailbox};
use sqlx::{PgConnection, PgPool};

use crate::error::Error;

/// After `hours` a letter still waiting is dropped, because it would say something no longer true.
pub async fn queue(db: &mut PgConnection, to: &str, hours: i32, subject: &str, body: &str) -> Result<(), Error> {
    sqlx::query("INSERT INTO mails (recipient, subject, body, expires_at) VALUES ($1, $2, $3, now() + make_interval(hours => $4))").bind(to).bind(subject).bind(body).bind(hours).execute(db).await?;
    Ok(())
}

pub type Post = AsyncSmtpTransport<Tokio1Executor>;

/// Sends one waiting letter. False when there is none.
pub async fn send_one(db: &PgPool, post: &Post, from: &Mailbox) -> Result<bool, Box<dyn std::error::Error + Send + Sync>> {
    // Claimed by pushing the next try away, so the sending itself holds no lock.
    let letter: Option<(i64, String, String, String)> = sqlx::query_as(
        "UPDATE mails SET attempts = attempts + 1, next_at = now() + make_interval(secs => 30 * power(2, least(attempts, 6)))
         WHERE id = (SELECT id FROM mails WHERE next_at <= now() AND expires_at > now() ORDER BY next_at LIMIT 1 FOR UPDATE SKIP LOCKED)
         RETURNING id, recipient, subject, body").fetch_optional(db).await?;
    let Some((id, to, subject, body)) = letter else { return Ok(false) };
    post.send(Message::builder().from(from.clone()).to(to.parse()?).subject(subject).body(body)?).await?;
    sqlx::query("DELETE FROM mails WHERE id = $1").bind(id).execute(db).await?;
    Ok(true)
}

pub async fn deliver(db: PgPool, post: Post, from: Mailbox) {
    loop {
        match send_one(&db, &post, &from).await {
            Ok(true) => continue,
            Ok(false) => {}
            // Never the address or the text: the text holds a working link.
            Err(error) => tracing::warn!(%error, "a letter was not sent, it will be tried again"),
        }
        tokio::time::sleep(Duration::from_secs(3)).await;
    }
}
