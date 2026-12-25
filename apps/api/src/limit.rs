//! Counts tries in memory. One process serves everyone, so nothing needs to be shared.
use std::{collections::HashMap, net::SocketAddr, sync::Mutex, time::{Duration, Instant}};

use axum::{extract::{ConnectInfo, FromRequestParts}, http::request::Parts};

use crate::{App, error::Error};

pub struct Limits {
    scale: u32,
    seen: Mutex<HashMap<String, (Instant, u32)>>,
}

impl Limits {
    pub fn new(scale: u32) -> Self {
        Self { scale: scale.max(1), seen: Mutex::default() }
    }
    /// Counts one try under `key` and refuses once there were more than `most` in the window.
    pub fn check(&self, key: String, most: u32, window: Duration) -> Result<(), Error> {
        let now = Instant::now();
        let mut seen = self.seen.lock().unwrap();
        // Bounded, so made-up addresses cannot fill the memory.
        if seen.len() > 50_000 {
            seen.retain(|_, (until, _)| *until > now);
            if seen.len() > 50_000 { seen.clear(); }
        }
        let entry = seen.entry(key).or_insert((now + window, 0));
        if entry.0 <= now { *entry = (now + window, 0); }
        entry.1 += 1;
        if entry.1 > most * self.scale { Err(Error::TooMany) } else { Ok(()) }
    }
}

/// Where a request comes from. The header is believed only behind our own proxy, and only its last entry.
pub struct From(pub String);

impl FromRequestParts<App> for From {
    type Rejection = std::convert::Infallible;
    async fn from_request_parts(parts: &mut Parts, app: &App) -> Result<Self, Self::Rejection> {
        let passed = || Some(parts.headers.get_all("x-forwarded-for").iter().next_back()?.to_str().ok()?.rsplit(',').next()?.trim().to_owned());
        let direct = || parts.extensions.get::<ConnectInfo<SocketAddr>>().map(|info| info.0.ip().to_string());
        Ok(From(app.settings.trust_proxy.then(passed).flatten().or_else(direct).unwrap_or_default()))
    }
}
