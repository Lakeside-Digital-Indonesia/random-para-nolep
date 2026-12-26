//! The learn app's server: accounts, photos and progress.
pub mod account;
pub mod error;
pub mod google;
pub mod limit;
pub mod mail;
pub mod photo;
pub mod project;
pub mod samples;
pub mod sync;

use std::{sync::Arc, time::Duration};

use axum::{Json, Router, extract::DefaultBodyLimit, http::StatusCode, routing::{delete, get, post, put}};
use sqlx::PgPool;

pub struct Settings {
    pub app_url: String,
    /// Local runs have no HTTPS and may create sample accounts.
    pub local: bool,
    pub trust_proxy: bool,
    pub limit_scale: u32,
    /// Left out, nobody is offered Google and its routes do not exist.
    pub google: Option<google::Google>,
}

pub struct Inner {
    pub db: PgPool,
    pub settings: Settings,
    pub limits: limit::Limits,
    /// Password hashing takes 19 MB each time, so only a few run at once.
    pub hashing: tokio::sync::Semaphore,
}
pub type App = Arc<Inner>;

pub fn app(db: PgPool, settings: Settings) -> App {
    Arc::new(Inner { limits: limit::Limits::new(settings.limit_scale), db, settings, hashing: tokio::sync::Semaphore::new(3) })
}

pub fn router(app: App) -> Router {
    Router::new()
        .route("/api/session", get(account::session))
        .route("/api/signup", post(account::signup))
        .route("/api/login", post(account::login))
        .route("/api/logout", post(account::logout))
        .route("/api/username", post(account::username))
        .route("/api/forgot", post(account::forgot))
        .route("/api/reset", post(account::reset))
        .route("/api/google/start", get(google::start))
        .route("/api/google/callback", get(google::callback))
        .route("/api/google/join", get(google::waiting).post(google::join))
        .route("/api/sync", post(sync::sync).layer(DefaultBodyLimit::max(1_000_000)))
        .route("/api/photo", put(photo::put).delete(photo::delete).layer(DefaultBodyLimit::max(1_000_000)))
        .route("/api/photo/{id}", get(photo::get))
        .route("/api/projects", get(project::mine).post(project::send))
        .route("/api/projects/{id}", delete(project::withdraw))
        .route("/api/admin/projects", get(project::waiting))
        .route("/api/admin/projects/{id}", post(project::decide))
        .fallback(|| async { (StatusCode::NOT_FOUND, Json(serde_json::json!({ "error": "not_found" }))) })
        .layer(DefaultBodyLimit::max(16_000))
        .with_state(app)
}

/// Clears what has run out, once an hour.
pub async fn sweep(db: PgPool) {
    loop {
        for query in ["DELETE FROM sessions WHERE expires_at < now()", "DELETE FROM resets WHERE expires_at < now()", "DELETE FROM mails WHERE expires_at < now()", "DELETE FROM joins WHERE expires_at < now()"] {
            if let Err(error) = sqlx::query(query).execute(&db).await {
                tracing::warn!(%error, "sweep failed");
            }
        }
        tokio::time::sleep(Duration::from_secs(3600)).await;
    }
}
