use std::{env, net::SocketAddr, time::Duration};

use lettre::{AsyncSmtpTransport, Tokio1Executor};
use rpn_api::{Settings, app, google::Google, mail, router, samples, sweep};
use sqlx::postgres::PgPoolOptions;

type Outcome = Result<(), Box<dyn std::error::Error + Send + Sync>>;

fn need(name: &str) -> String {
    env::var(name).unwrap_or_else(|_| panic!("{name} belum diisi, lihat .env.example"))
}

#[tokio::main]
async fn main() -> Outcome {
    // Missing is fine on a server. Unreadable is not: the settings after the broken line would be lost.
    match dotenvy::dotenv() {
        Err(error) if !error.not_found() => return Err(format!(".env nggak bisa dibaca: {error}").into()),
        _ => {}
    }
    tracing_subscriber::fmt().with_max_level(tracing::Level::INFO).init();
    // Anything but "lokal" is treated as a real server.
    let local = env::var("APP_ENV").is_ok_and(|value| value == "lokal");
    let db = PgPoolOptions::new().max_connections(10).acquire_timeout(Duration::from_secs(5)).connect(&need("DATABASE_URL")).await?;
    sqlx::migrate!().run(&db).await?;

    match env::args().nth(1).as_deref() {
        None => {}
        Some("contoh") if local => {
            let made = samples::create(&db).await.map_err(|error| format!("{error:?}"))?;
            println!("Akun contoh siap. Kata sandi semuanya: {}\n{}\n\nAkun coba-coba: {} / {}", samples::PASSWORD, made.join("\n"), samples::ADMIN.0, samples::ADMIN.1);
            return Ok(());
        }
        // The only way to become one, so nobody can do it from outside.
        Some("admin") => {
            let email = env::args().nth(2).ok_or("Pakai: rpn-api admin <email>")?.to_lowercase();
            let done = sqlx::query("UPDATE users SET admin = true WHERE email = $1").bind(&email).execute(&db).await?.rows_affected();
            println!("{}", if done == 1 { format!("{email} sekarang admin.") } else { format!("Nggak ada akun {email}. Daftar dulu lewat app.") });
            return Ok(());
        }
        Some("contoh") => return Err("Akun contoh cuma boleh di laptop (APP_ENV=lokal).".into()),
        Some(other) => return Err(format!("Perintah nggak dikenal: {other}").into()),
    }

    let post = AsyncSmtpTransport::<Tokio1Executor>::from_url(&need("SMTP_URL"))?.timeout(Some(Duration::from_secs(20))).build();
    tokio::spawn(mail::deliver(db.clone(), post, need("MAIL_FROM").parse()?));
    tokio::spawn(sweep(db.clone()));

    let filled = |name: &str| env::var(name).ok().filter(|value| !value.is_empty());
    let google = match (filled("GOOGLE_CLIENT_ID"), filled("GOOGLE_CLIENT_SECRET")) {
        (Some(id), Some(secret)) => Some(Google::new(id, secret)?),
        (None, None) => None,
        _ => return Err("GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET harus terisi dua-duanya atau kosong dua-duanya.".into()),
    };
    tracing::info!("masuk dengan Google {}", if google.is_some() { "nyala" } else { "mati" });
    let settings = Settings {
        app_url: need("APP_URL").trim_end_matches('/').to_owned(),
        local,
        trust_proxy: env::var("TRUST_PROXY").is_ok_and(|value| value == "1"),
        limit_scale: env::var("LIMIT_SCALE").ok().and_then(|value| value.parse().ok()).unwrap_or(1),
        google,
    };
    let listener = tokio::net::TcpListener::bind(need("LISTEN")).await?;
    tracing::info!("listening on {}", listener.local_addr()?);
    axum::serve(listener, router(app(db, settings)).into_make_service_with_connect_info::<SocketAddr>())
        .with_graceful_shutdown(async { tokio::signal::ctrl_c().await.ok(); })
        .await?;
    Ok(())
}
