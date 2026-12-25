use std::io::Cursor;

use axum::{Json, body::Bytes, extract::{Path, State}, http::header, response::{IntoResponse, Response}};
use image::{ImageReader, Limits, codecs::jpeg::JpegEncoder, imageops::FilterType};
use uuid::Uuid;

use crate::{App, account::{Me, User, user}, error::{Error, inside}};

const SIDE: u32 = 512;

/// Reads the pixels and draws them anew, so nothing else in the file is ever stored.
fn redraw(bytes: &[u8]) -> Result<Vec<u8>, Error> {
    let mut reader = ImageReader::new(Cursor::new(bytes)).with_guessed_format().map_err(|_| Error::NotAPicture)?;
    let mut limits = Limits::default();
    limits.max_image_width = Some(4096);
    limits.max_image_height = Some(4096);
    limits.max_alloc = Some(80_000_000);
    reader.limits(limits);
    let picture = reader.decode().map_err(|_| Error::NotAPicture)?.resize_to_fill(SIDE, SIDE, FilterType::Triangle).to_rgb8();
    let mut out = Vec::new();
    JpegEncoder::new_with_quality(&mut out, 85).encode_image(&picture).map_err(inside)?;
    Ok(out)
}

pub async fn put(State(app): State<App>, Me(id): Me, body: Bytes) -> Result<Json<User>, Error> {
    app.limits.check(format!("photo {id}"), 20, std::time::Duration::from_secs(3600))?;
    let _turn = app.hashing.acquire().await.map_err(inside)?;
    let picture = tokio::task::spawn_blocking(move || redraw(&body)).await.map_err(inside)??;
    sqlx::query("INSERT INTO photos (user_id, id, body) VALUES ($1, $2, $3) ON CONFLICT (user_id) DO UPDATE SET id = excluded.id, body = excluded.body").bind(id).bind(Uuid::new_v4()).bind(picture).execute(&app.db).await?;
    Ok(Json(user(&app.db, id).await?))
}

pub async fn delete(State(app): State<App>, Me(id): Me) -> Result<Json<User>, Error> {
    sqlx::query("DELETE FROM photos WHERE user_id = $1").bind(id).execute(&app.db).await?;
    Ok(Json(user(&app.db, id).await?))
}

/// Only the owner for now. Others may look once photos can be reported and approved.
/// Never stored by the browser, or the next person on it could still open the photo.
pub async fn get(State(app): State<App>, Me(id): Me, Path(photo): Path<Uuid>) -> Result<Response, Error> {
    let body: Option<Vec<u8>> = sqlx::query_scalar("SELECT body FROM photos WHERE id = $1 AND user_id = $2").bind(photo).bind(id).fetch_optional(&app.db).await?;
    Ok(([(header::CONTENT_TYPE, "image/jpeg"), (header::X_CONTENT_TYPE_OPTIONS, "nosniff"), (header::CACHE_CONTROL, "private, no-store")], body.ok_or(Error::NotFound)?).into_response())
}
