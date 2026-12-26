//! Signing in with Google. Only the address and Google's own id for the person are taken.
use std::{sync::Arc, time::Duration};

use axum::{Json, extract::{Query, State}, http::{HeaderMap, HeaderValue, StatusCode, header::{CACHE_CONTROL, LOCATION, SET_COOKIE}}, response::{IntoResponse, Response}};
use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use uuid::Uuid;

use crate::{App, account, error::{Error, inside}, limit::From};

const NAME: &str = "rpn_google";
/// Held by someone Google has vouched for, until they give the password of the account with their address.
const JOIN: &str = "rpn_sambung";
const MINUTES: i64 = 10;
const WINDOW: Duration = Duration::from_secs(15 * 60);

pub struct Google {
    pub id: String,
    pub secret: String,
    /// Where the person is sent to choose an account.
    pub auth_url: String,
    /// Where the code they come back with is traded for who they are.
    pub token_url: String,
    http: reqwest::Client,
}
impl Google {
    pub fn new(id: String, secret: String) -> Result<Self, String> {
        // The same certificates and cipher code as the mail, so the image needs neither a certificate store nor a second TLS library.
        let roots = rustls::RootCertStore::from_iter(webpki_roots::TLS_SERVER_ROOTS.iter().cloned());
        #[allow(deprecated)] // ring is what the mail uses. Its warning is about ciphers Google does not need from us.
        let provider = rustls::crypto::ring::default_provider();
        let tls = rustls::ClientConfig::builder_with_provider(Arc::new(provider))
            .with_safe_default_protocol_versions().map_err(|error| error.to_string())?
            .with_root_certificates(roots).with_no_client_auth();
        // An answer that sends us elsewhere is not an answer from Google.
        let http = reqwest::Client::builder().tls_backend_preconfigured(tls).timeout(Duration::from_secs(10)).redirect(reqwest::redirect::Policy::none())
            .build().map_err(|error| error.to_string())?;
        Ok(Self { id, secret, auth_url: "https://accounts.google.com/o/oauth2/v2/auth".into(), token_url: "https://oauth2.googleapis.com/token".into(), http })
    }
}

/// Why someone is sent back to the sign-in screen without being signed in.
enum Stop {
    /// They said no at Google. Nothing to explain.
    Cancelled,
    Failed,
    /// The address already has an account with a password. They are asked for it, and carry this token until then.
    Join(String),
    TooMany,
}
impl std::convert::From<Error> for Stop {
    fn from(error: Error) -> Self {
        match error {
            Error::TooMany => Stop::TooMany,
            Error::Inside(reason) => { tracing::error!(%reason, "google sign-in failed"); Stop::Failed }
            _ => Stop::Failed,
        }
    }
}

fn cookie(app: &App, name: &str, value: &str, seconds: i64) -> HeaderValue {
    let secure = if app.settings.local { "" } else { "; Secure" };
    HeaderValue::from_str(&format!("{name}={value}; Path=/api/google; HttpOnly; SameSite=Lax; Max-Age={seconds}{secure}")).expect("value is hex")
}
fn go(to: &str) -> Response {
    match HeaderValue::from_str(to) {
        Ok(to) => (StatusCode::SEE_OTHER, [(LOCATION, to), (CACHE_CONTROL, HeaderValue::from_static("no-store"))]).into_response(),
        Err(error) => inside(error).into_response(),
    }
}
fn back(app: &App, stop: Stop) -> Response {
    let why = match &stop { Stop::Cancelled => "", Stop::Failed => "/google-gagal", Stop::Join(_) => "/google-sambung", Stop::TooMany => "/google-sering" };
    let mut answer = go(&format!("{}/#/masuk{why}", app.settings.app_url));
    answer.headers_mut().append(SET_COOKIE, cookie(app, NAME, "", 0));
    if let Stop::Join(token) = &stop { answer.headers_mut().append(SET_COOKIE, cookie(app, JOIN, token, MINUTES * 60)); }
    answer
}
fn redirect_uri(app: &App) -> String {
    format!("{}/api/google/callback", app.settings.app_url)
}

/// Sends the person to Google, and remembers in their browser what was sent along.
pub async fn start(State(app): State<App>) -> Response {
    let Some(google) = &app.settings.google else { return Error::NotFound.into_response() };
    // Not counted: nothing is guessed or fetched here, and any page could spend a whole school's share with a row of pictures.
    let begin = || -> Result<Response, Error> {
        let (state, verifier) = (account::random()?, account::random()?);
        let challenge = URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()));
        let to = reqwest::Url::parse_with_params(&google.auth_url, [
            ("client_id", google.id.as_str()), ("redirect_uri", &redirect_uri(&app)), ("response_type", "code"), ("scope", "openid email"),
            ("state", &state), ("code_challenge", &challenge), ("code_challenge_method", "S256"),
            // Someone with several Google accounts gets to choose, also the second time.
            ("prompt", "select_account"),
        ]).map_err(inside)?;
        let mut answer = go(to.as_str());
        answer.headers_mut().append(SET_COOKIE, cookie(&app, NAME, &format!("{state}.{verifier}"), MINUTES * 60));
        Ok(answer)
    };
    begin().unwrap_or_else(|error| back(&app, error.into()))
}

#[derive(Deserialize)]
pub struct Back { code: Option<String>, state: Option<String>, error: Option<String> }
#[derive(Deserialize)]
struct Tokens { id_token: String }
#[derive(Deserialize)]
struct Claims { iss: String, aud: String, sub: String, exp: i64, email: Option<String>, #[serde(default)] email_verified: serde_json::Value }

/// Reads what Google says about the person. The token came straight from Google over TLS, so its signature is not checked again.
fn read(google: &Google, token: &str) -> Result<(String, String), Error> {
    let body = token.split('.').nth(1).ok_or(Error::Bad)?;
    let claims: Claims = serde_json::from_slice(&URL_SAFE_NO_PAD.decode(body).map_err(|_| Error::Bad)?).map_err(|_| Error::Bad)?;
    let ours = claims.aud == google.id && matches!(claims.iss.as_str(), "https://accounts.google.com" | "accounts.google.com") && claims.exp > chrono::Utc::now().timestamp();
    // An address Google has not checked could be anyone's.
    let checked = matches!(&claims.email_verified, serde_json::Value::Bool(true)) || claims.email_verified == "true";
    if !ours || !checked || claims.sub.is_empty() || claims.sub.len() > 255 { return Err(Error::Bad); }
    Ok((claims.sub, account::email(&claims.email.ok_or(Error::Bad)?)?))
}

async fn person(app: &App, google: &Google, ip: &str, headers: &HeaderMap, back: Back) -> Result<Uuid, Stop> {
    if let Some(error) = &back.error {
        // Saying no is theirs to do. Anything else is ours to hear about.
        if error != "access_denied" { tracing::warn!(error = %error.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '_').take(40).collect::<String>(), "google sent someone back"); }
        return Err(Stop::Cancelled);
    }
    // Only the browser that was sent to Google from here holds this, so a link made by someone else ends here.
    let (state, verifier) = account::cookie_of(headers, NAME).and_then(|kept| kept.split_once('.')).ok_or(Stop::Failed)?;
    let (Some(code), Some(came)) = (back.code, back.state) else { return Err(Stop::Failed) };
    if state.len() != 64 || came != state { return Err(Stop::Failed); }

    // Counted where we call Google, and only for a browser we sent there. A class behind one address signs in together.
    app.limits.check(format!("google {ip}"), 120, WINDOW)?;
    let answer = google.http.post(&google.token_url).form(&[
        ("code", code.as_str()), ("client_id", &google.id), ("client_secret", &google.secret), ("redirect_uri", &redirect_uri(app)),
        ("grant_type", "authorization_code"), ("code_verifier", verifier),
    ]).send().await.map_err(inside)?;
    if !answer.status().is_success() {
        // Google names the case in `error`: a wrong secret, a redirect address it does not know, a code used twice.
        let status = answer.status();
        let named = answer.json::<serde_json::Value>().await.ok().and_then(|body| body["error"].as_str().map(str::to_owned)).unwrap_or_default();
        return Err(inside(format!("google answered {status} {named}")).into());
    }
    let (sub, email) = read(google, &answer.json::<Tokens>().await.map_err(inside)?.id_token).inspect_err(|_| tracing::warn!("google vouched for nobody we can take in"))?;

    const KNOWN: &str = "SELECT id FROM users WHERE google_sub = $1";
    if let Some(id) = sqlx::query_scalar(KNOWN).bind(&sub).fetch_optional(&app.db).await.map_err(Error::from)? { return Ok(id); }
    // The unique address decides, so two arrivals at once make one account.
    let made: Option<Uuid> = sqlx::query_scalar("INSERT INTO users (id, email, google_sub) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING id")
        .bind(Uuid::new_v4()).bind(&email).bind(&sub).fetch_optional(&app.db).await.map_err(Error::from)?;
    if let Some(id) = made { return Ok(id); }
    // Pressed twice: the other one made the account a moment ago.
    if let Some(id) = sqlx::query_scalar(KNOWN).bind(&sub).fetch_optional(&app.db).await.map_err(Error::from)? { return Ok(id); }
    // The address has an account with a password. Nobody verified that address when it was made, so Google's word alone does not open it.
    let owner: Option<Uuid> = sqlx::query_scalar("SELECT id FROM users WHERE email = $1 AND google_sub IS NULL AND password_hash IS NOT NULL").bind(&email).fetch_optional(&app.db).await.map_err(Error::from)?;
    let token = account::random()?;
    sqlx::query("INSERT INTO joins (token_hash, user_id, google_sub, expires_at) VALUES ($1, $2, $3, now() + make_interval(mins => $4))")
        .bind(account::digest(&token)).bind(owner.ok_or(Stop::Failed)?).bind(&sub).bind(MINUTES as i32).execute(&app.db).await.map_err(Error::from)?;
    Err(Stop::Join(token))
}

/// Where Google sends the person back to. They always end up in the app, signed in or told why not.
pub async fn callback(State(app): State<App>, From(ip): From, headers: HeaderMap, Query(came): Query<Back>) -> Response {
    let Some(google) = &app.settings.google else { return Error::NotFound.into_response() };
    let id = match person(&app, google, &ip, &headers, came).await { Ok(id) => id, Err(stop) => return back(&app, stop) };
    match account::open(&app, id).await {
        Ok(session) => {
            // The sign-in screen sends them on: to choosing a name the first time, to the menu after that.
            let mut answer = go(&format!("{}/#/masuk", app.settings.app_url));
            answer.headers_mut().append(SET_COOKIE, session);
            answer.headers_mut().append(SET_COOKIE, cookie(&app, NAME, "", 0));
            answer
        }
        Err(error) => back(&app, error.into()),
    }
}

#[derive(Serialize)]
pub struct Waiting { email: String }
#[derive(Deserialize)]
pub struct Password { password: String }

/// Whose account is waiting to be joined. Only the browser that just came back from Google can ask.
pub async fn waiting(State(app): State<App>, headers: HeaderMap) -> Result<Json<Waiting>, Error> {
    if app.settings.google.is_none() { return Err(Error::NotFound); }
    let token = account::cookie_of(&headers, JOIN).ok_or(Error::Gone)?;
    let email: Option<String> = sqlx::query_scalar("SELECT u.email FROM joins j JOIN users u ON u.id = j.user_id WHERE j.token_hash = $1 AND j.expires_at > now()").bind(account::digest(token)).fetch_optional(&app.db).await?;
    Ok(Json(Waiting { email: email.ok_or(Error::Gone)? }))
}

/// Joins the Google account to the one with the same address, for someone who knows that account's password too.
pub async fn join(State(app): State<App>, From(ip): From, headers: HeaderMap, Json(body): Json<Password>) -> Result<Response, Error> {
    if app.settings.google.is_none() { return Err(Error::NotFound); }
    app.limits.check(format!("join {ip}"), 60, WINDOW)?;
    let used = account::digest(account::cookie_of(&headers, JOIN).ok_or(Error::Gone)?);
    let found: Option<(Uuid, String, Option<String>)> = sqlx::query_as("SELECT j.user_id, j.google_sub, u.password_hash FROM joins j JOIN users u ON u.id = j.user_id WHERE j.token_hash = $1 AND j.expires_at > now()").bind(&used).fetch_optional(&app.db).await?;
    let (id, sub, stored) = found.ok_or(Error::Gone)?;
    // Counted for the account as well, so coming back from Google again buys no more guesses.
    app.limits.check(format!("join {id}"), 10, WINDOW)?;
    if body.password.len() > 1024 || !account::matches(&app, body.password, stored).await? { return Err(Error::Unauthorized); }

    let mut tx = app.db.begin().await?;
    // The delete decides, so pressing twice joins once.
    let live: Option<Uuid> = sqlx::query_scalar("DELETE FROM joins WHERE token_hash = $1 AND expires_at > now() RETURNING user_id").bind(&used).fetch_optional(&mut *tx).await?;
    if live.is_none() { return Err(Error::Gone); }
    match sqlx::query("UPDATE users SET google_sub = $2 WHERE id = $1 AND google_sub IS NULL").bind(id).bind(&sub).execute(&mut *tx).await {
        Ok(done) if done.rows_affected() == 1 => {}
        // Joined to another Google account meanwhile, or this Google account went to another address.
        Ok(_) => return Err(Error::Clash("google")),
        Err(sqlx::Error::Database(error)) if error.is_unique_violation() => return Err(Error::Clash("google")),
        Err(error) => return Err(error.into()),
    }
    sqlx::query("DELETE FROM joins WHERE user_id = $1").bind(id).execute(&mut *tx).await?;
    tx.commit().await?;
    let mut answer = account::enter(&app, id).await?;
    answer.headers_mut().append(SET_COOKIE, cookie(&app, JOIN, "", 0));
    Ok(answer)
}
