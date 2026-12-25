use axum::{Json, http::StatusCode, response::{IntoResponse, Response}};

/// What a request can fail with. The app decides the words; this only says which case it is.
#[derive(Debug)]
pub enum Error {
    Bad,
    Unauthorized,
    Gone,
    Taken(&'static str),
    /// Not possible in the state things are in.
    Clash(&'static str),
    NotAPicture,
    TooMany,
    NotFound,
    Inside(String),
}

impl IntoResponse for Error {
    fn into_response(self) -> Response {
        let (status, code) = match &self {
            Error::Bad => (StatusCode::BAD_REQUEST, "bad"),
            Error::Unauthorized => (StatusCode::UNAUTHORIZED, "unauthorized"),
            Error::Gone => (StatusCode::GONE, "gone"),
            Error::Taken(field) | Error::Clash(field) => (StatusCode::CONFLICT, *field),
            Error::NotAPicture => (StatusCode::UNSUPPORTED_MEDIA_TYPE, "not_a_picture"),
            Error::TooMany => (StatusCode::TOO_MANY_REQUESTS, "too_many"),
            Error::NotFound => (StatusCode::NOT_FOUND, "not_found"),
            Error::Inside(reason) => {
                tracing::error!(%reason, "request failed");
                (StatusCode::INTERNAL_SERVER_ERROR, "inside")
            }
        };
        (status, Json(serde_json::json!({ "error": code }))).into_response()
    }
}

impl From<sqlx::Error> for Error {
    fn from(error: sqlx::Error) -> Self {
        Error::Inside(error.to_string())
    }
}
pub fn inside(error: impl std::fmt::Display) -> Error {
    Error::Inside(error.to_string())
}
