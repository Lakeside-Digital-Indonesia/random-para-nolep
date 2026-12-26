use std::{sync::LazyLock, time::Duration};

use argon2::{Argon2, PasswordHasher, PasswordVerifier, password_hash::phc::PasswordHash};
use axum::{Json, extract::{FromRequestParts, State}, http::{HeaderMap, HeaderValue, StatusCode, header::{COOKIE, SET_COOKIE}, request::Parts}, response::{IntoResponse, Response}};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use sqlx::{FromRow, PgConnection};
use uuid::Uuid;

use crate::{App, error::{Error, inside}, limit::From, mail};

const NAME: &str = "rpn_sesi";
const DAYS: i32 = 90;
const MINUTE: Duration = Duration::from_secs(60);

/// What the owner of an account sees of it.
#[derive(Serialize, FromRow, Clone)]
#[cfg_attr(test, derive(ts_rs::TS), ts(export))]
pub struct User {
    #[cfg_attr(test, ts(type = "string"))]
    pub id: Uuid,
    pub username: Option<String>,
    pub email: String,
    pub photo: Option<String>,
    /// May look at and decide on projects.
    pub admin: bool,
}
#[derive(Serialize)]
#[cfg_attr(test, derive(ts_rs::TS), ts(export))]
pub struct Session {
    pub user: Option<User>,
    /// Whether signing in with Google is set up.
    pub google: bool,
}

const USER: &str = "SELECT u.id, u.username, u.email, '/api/photo/' || p.id AS photo, u.admin FROM users u LEFT JOIN photos p ON p.user_id = u.id WHERE u.id = $1";
pub async fn user(db: &sqlx::PgPool, id: Uuid) -> Result<User, Error> {
    Ok(sqlx::query_as(USER).bind(id).fetch_one(db).await?)
}

pub fn random() -> Result<String, Error> {
    let mut bytes = [0u8; 32];
    getrandom::fill(&mut bytes).map_err(inside)?;
    Ok(hex::encode(bytes))
}
pub(crate) fn digest(token: &str) -> Vec<u8> {
    Sha256::digest(token.as_bytes()).to_vec()
}

pub(crate) fn cookie_of<'a>(headers: &'a HeaderMap, name: &str) -> Option<&'a str> {
    headers.get_all(COOKIE).iter().filter_map(|value| value.to_str().ok()).flat_map(|value| value.split(';'))
        .find_map(|pair| pair.trim().strip_prefix(name)?.strip_prefix('='))
}
fn token(headers: &HeaderMap) -> Option<&str> {
    cookie_of(headers, NAME)
}

/// The person behind the request. Asking for this makes a route private.
pub struct Me(pub Uuid);
impl FromRequestParts<App> for Me {
    type Rejection = Error;
    async fn from_request_parts(parts: &mut Parts, app: &App) -> Result<Self, Error> {
        let token = token(&parts.headers).ok_or(Error::Unauthorized)?;
        let id: Option<Uuid> = sqlx::query_scalar("SELECT user_id FROM sessions WHERE token_hash = $1 AND expires_at > now()").bind(digest(token)).fetch_optional(&app.db).await?;
        id.map(Me).ok_or(Error::Unauthorized)
    }
}

/// Someone who may decide on projects. To everyone else these routes do not exist.
pub struct Admin(pub Uuid);
impl FromRequestParts<App> for Admin {
    type Rejection = Error;
    async fn from_request_parts(parts: &mut Parts, app: &App) -> Result<Self, Error> {
        let Me(id) = Me::from_request_parts(parts, app).await?;
        let admin: bool = sqlx::query_scalar("SELECT admin FROM users WHERE id = $1").bind(id).fetch_one(&app.db).await?;
        if admin { Ok(Admin(id)) } else { Err(Error::NotFound) }
    }
}

fn cookie(app: &App, value: &str, seconds: i64) -> HeaderValue {
    let secure = if app.settings.local { "" } else { "; Secure" };
    HeaderValue::from_str(&format!("{NAME}={value}; Path=/; HttpOnly; SameSite=Lax; Max-Age={seconds}{secure}")).expect("token is hex")
}
/// Always a new token, so one planted beforehand is worth nothing. Returns the cookie that carries it.
pub(crate) async fn open(app: &App, id: Uuid) -> Result<HeaderValue, Error> {
    let token = random()?;
    sqlx::query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))").bind(digest(&token)).bind(id).bind(DAYS).execute(&app.db).await?;
    Ok(cookie(app, &token, DAYS as i64 * 86_400))
}
pub(crate) async fn enter(app: &App, id: Uuid) -> Result<Response, Error> {
    let session = open(app, id).await?;
    let user = user(&app.db, id).await?;
    Ok(([(SET_COOKIE, session)], Json(user)).into_response())
}

async fn hash(app: &App, password: String) -> Result<String, Error> {
    let _turn = app.hashing.acquire().await.map_err(inside)?;
    tokio::task::spawn_blocking(move || Argon2::default().hash_password(password.as_bytes()).map(|hash| hash.to_string()).map_err(inside)).await.map_err(inside)?
}
/// Checked when the address is unknown, so both answers take as long.
static NOBODY: LazyLock<String> = LazyLock::new(|| Argon2::default().hash_password(b"nobody has this password").expect("hash").to_string());
pub(crate) async fn matches(app: &App, password: String, stored: Option<String>) -> Result<bool, Error> {
    let _turn = app.hashing.acquire().await.map_err(inside)?;
    tokio::task::spawn_blocking(move || {
        let known = stored.is_some();
        let stored = stored.unwrap_or_else(|| NOBODY.clone());
        let right = PasswordHash::new(&stored).is_ok_and(|hash| Argon2::default().verify_password(password.as_bytes(), &hash).is_ok());
        known && right
    }).await.map_err(inside)
}

pub(crate) fn email(raw: &str) -> Result<String, Error> {
    let email = raw.trim().to_lowercase();
    let (name, host) = email.rsplit_once('@').ok_or(Error::Bad)?;
    let fine = !name.is_empty() && host.contains('.') && !host.starts_with('.') && !host.ends_with('.') && email.len() <= 254 && !email.contains(|c: char| c.is_whitespace() || c.is_control());
    if fine && email.parse::<lettre::Address>().is_ok() { Ok(email) } else { Err(Error::Bad) }
}
fn strong(password: &str) -> Result<(), Error> {
    // Counted like the browser counts, in UTF-16.
    if (8..=128).contains(&password.encode_utf16().count()) { Ok(()) } else { Err(Error::Bad) }
}

#[derive(Deserialize)]
pub struct Credentials { email: String, password: String }
#[derive(Deserialize)]
pub struct Address { email: String }
#[derive(Deserialize)]
pub struct Username { username: String }
#[derive(Deserialize)]
pub struct Reset { token: String, password: String }

pub async fn session(State(app): State<App>, me: Result<Me, Error>) -> Result<Json<Session>, Error> {
    let user = match me {
        Ok(Me(id)) => Some(user(&app.db, id).await?),
        Err(Error::Unauthorized) => None,
        Err(error) => return Err(error),
    };
    Ok(Json(Session { user, google: app.settings.google.is_some() }))
}

pub async fn signup(State(app): State<App>, From(ip): From, Json(body): Json<Credentials>) -> Result<Response, Error> {
    app.limits.check(format!("signup {ip}"), 20, MINUTE * 60)?;
    let email = email(&body.email)?;
    strong(&body.password)?;
    let hash = hash(&app, body.password).await?;
    // The unique email decides, so two signups at once cannot both win.
    let id: Option<Uuid> = sqlx::query_scalar("INSERT INTO users (id, email, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING id").bind(Uuid::new_v4()).bind(email).bind(hash).fetch_optional(&app.db).await?;
    enter(&app, id.ok_or(Error::Taken("email"))?).await
}

pub async fn login(State(app): State<App>, From(ip): From, Json(body): Json<Credentials>) -> Result<Response, Error> {
    app.limits.check(format!("login {ip}"), 60, MINUTE * 15)?;
    let email = email(&body.email).map_err(|_| Error::Unauthorized)?;
    app.limits.check(format!("login {ip} {email}"), 10, MINUTE * 15)?;
    if body.password.len() > 1024 { return Err(Error::Unauthorized); }
    let found: Option<(Uuid, Option<String>)> = sqlx::query_as("SELECT id, password_hash FROM users WHERE email = $1").bind(email).fetch_optional(&app.db).await?;
    let (id, stored) = found.map_or((None, None), |(id, hash)| (Some(id), hash));
    if !matches(&app, body.password, stored).await? { return Err(Error::Unauthorized); }
    enter(&app, id.ok_or(Error::Unauthorized)?).await
}

pub async fn logout(State(app): State<App>, headers: HeaderMap) -> Result<Response, Error> {
    if let Some(token) = token(&headers) {
        sqlx::query("DELETE FROM sessions WHERE token_hash = $1").bind(digest(token)).execute(&app.db).await?;
    }
    Ok((StatusCode::NO_CONTENT, [(SET_COOKIE, cookie(&app, "", 0))]).into_response())
}

pub async fn username(State(app): State<App>, Me(id): Me, Json(body): Json<Username>) -> Result<Json<User>, Error> {
    let name = body.username;
    if !(3..=20).contains(&name.len()) || !name.bytes().all(|b| matches!(b, b'a'..=b'z' | b'0'..=b'9' | b'_')) { return Err(Error::Bad); }
    match sqlx::query("UPDATE users SET username = $2 WHERE id = $1").bind(id).bind(name).execute(&app.db).await {
        Err(sqlx::Error::Database(error)) if error.is_unique_violation() => return Err(Error::Taken("username")),
        done => done?,
    };
    Ok(Json(user(&app.db, id).await?))
}

/// Answers the same whether or not the address is known.
pub async fn forgot(State(app): State<App>, From(ip): From, Json(body): Json<Address>) -> Result<StatusCode, Error> {
    let email = email(&body.email)?;
    app.limits.check(format!("forgot {ip}"), 10, MINUTE * 60)?;
    app.limits.check(format!("forgot {email}"), 3, MINUTE * 60)?;
    let id: Option<Uuid> = sqlx::query_scalar("SELECT id FROM users WHERE email = $1").bind(&email).fetch_optional(&app.db).await?;
    if let Some(id) = id {
        let token = random()?;
        let mut tx = app.db.begin().await?;
        sqlx::query("INSERT INTO resets (token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '1 hour')").bind(digest(&token)).bind(id).execute(&mut *tx).await?;
        let link = format!("{}/#/atur-ulang/{token}", app.settings.app_url);
        mail::queue(&mut tx, &email, 1, "Atur ulang kata sandi", &format!("Halo,\n\nAda yang minta kata sandi baru untuk akunmu di Random Para Nolep. Bikin yang baru lewat tautan ini:\n\n{link}\n\nTautannya berlaku satu jam dan cuma bisa dipakai sekali. Kalau bukan kamu yang minta, abaikan saja. Kata sandimu nggak berubah.\n")).await?;
        tx.commit().await?;
    }
    Ok(StatusCode::NO_CONTENT)
}

pub async fn reset(State(app): State<App>, From(ip): From, Json(body): Json<Reset>) -> Result<StatusCode, Error> {
    app.limits.check(format!("reset {ip}"), 20, MINUTE * 15)?;
    strong(&body.password)?;
    let used = digest(&body.token);
    // Looked at first, so a stale link costs no hashing. The delete below is what decides.
    let open: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM resets WHERE token_hash = $1 AND expires_at > now())").bind(&used).fetch_one(&app.db).await?;
    if !open { return Err(Error::Gone); }
    let hash = hash(&app, body.password).await?;
    let mut tx = app.db.begin().await?;
    let id: Option<Uuid> = sqlx::query_scalar("DELETE FROM resets WHERE token_hash = $1 AND expires_at > now() RETURNING user_id").bind(&used).fetch_optional(&mut *tx).await?;
    let id = id.ok_or(Error::Gone)?;
    sqlx::query("UPDATE users SET password_hash = $2 WHERE id = $1").bind(id).bind(hash).execute(&mut *tx).await?;
    close(&mut tx, id).await?;
    tx.commit().await?;
    Ok(StatusCode::NO_CONTENT)
}
/// Signs every device out and voids the other reset links, and a Google account waiting to be joined under the old password.
async fn close(db: &mut PgConnection, id: Uuid) -> Result<(), Error> {
    sqlx::query("DELETE FROM sessions WHERE user_id = $1").bind(id).execute(&mut *db).await?;
    sqlx::query("DELETE FROM resets WHERE user_id = $1").bind(id).execute(&mut *db).await?;
    sqlx::query("DELETE FROM joins WHERE user_id = $1").bind(id).execute(&mut *db).await?;
    Ok(())
}
