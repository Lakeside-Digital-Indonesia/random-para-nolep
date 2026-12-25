//! Accounts in known states, to look at screens without playing for a week. Local only.
use sqlx::PgPool;
use uuid::Uuid;

use argon2::{Argon2, PasswordHasher};

use crate::error::{Error, inside};

pub const PASSWORD: &str = "kucing suka ngoding";
/// For playing around in. Its password is far too easy, which is one more reason this never runs on a server.
pub const ADMIN: (&str, &str) = ("admin@admin.com", "admin123");
const ALL: [&str; 9] = ["penjawab", "isi", "struktur", "alamat", "jarak", "layar", "periksa-ai", "online", "bengkel"];

/// Name, then each pass as (lesson, days ago), then a lesson left at a part.
type Sample = (&'static str, Vec<(&'static str, i32)>, Option<(&'static str, i32)>);

pub async fn create(db: &PgPool) -> Result<Vec<String>, Error> {
    let samples: Vec<Sample> = vec![
        ("contoh_baru", vec![], None),
        ("contoh_jalan", vec![("isi", 2), ("struktur", 1)], Some(("alamat", 3))),
        ("contoh_tes_ulang", vec![("isi", 12), ("isi", 3), ("struktur", 9), ("jarak", 8), ("alamat", 1)], None),
        ("contoh_lulus", ALL.iter().map(|lesson| (*lesson, 2)).collect(), None),
        ("contoh_siap_proyek", ALL.iter().map(|lesson| (*lesson, 2)).chain(crate::project::exams("frontend").unwrap().iter().map(|exam| (*exam, 1))).collect(), None),
        ("contoh_nempel", ALL.iter().flat_map(|lesson| [(*lesson, 20), (*lesson, 5)]).chain([("ujian-isi-halaman", 4), ("ujian-tampilan", 4)]).collect(), None),
    ];
    let hash = Argon2::default().hash_password(PASSWORD.as_bytes()).map_err(inside)?.to_string();
    let mut made = vec![];
    for (name, passes, place) in samples {
        let (id, email) = (Uuid::new_v4(), format!("{name}@contoh.test"));
        let mut tx = db.begin().await?;
        sqlx::query("DELETE FROM users WHERE email = $1").bind(&email).execute(&mut *tx).await?;
        sqlx::query("INSERT INTO users (id, email, password_hash, username) VALUES ($1, $2, $3, $4)").bind(id).bind(&email).bind(&hash).bind(name).execute(&mut *tx).await?;
        for (lesson, days) in passes {
            sqlx::query("INSERT INTO events (user_id, id, at, lesson, scene, kind) VALUES ($1, $2, now() - make_interval(days => $3), $4, 'akhir', 'passed')").bind(id).bind(Uuid::new_v4()).bind(days).bind(lesson).execute(&mut *tx).await?;
        }
        if name != "contoh_baru" {
            sqlx::query("INSERT INTO events (user_id, id, at, lesson, scene, kind, ok, thought, truth) VALUES ($1, $2, now() - interval '1 day', 'isi', 'cari-judul', 'guess', false, 'Baris foto bikin tulisan besar', 'Baris itu bikin gambar')").bind(id).bind(Uuid::new_v4()).execute(&mut *tx).await?;
        }
        if let Some((lesson, part)) = place {
            sqlx::query("INSERT INTO places (user_id, lesson, part, changed_at) VALUES ($1, $2, $3, now())").bind(id).bind(lesson).bind(part).execute(&mut *tx).await?;
        }
        tx.commit().await?;
        made.push(email);
    }
    // Unlike the others it is left alone when it exists, so what was tried in it stays.
    let hash = Argon2::default().hash_password(ADMIN.1.as_bytes()).map_err(inside)?.to_string();
    sqlx::query("INSERT INTO users (id, email, password_hash, username, admin) VALUES ($1, $2, $3, 'admin', true) ON CONFLICT (email) DO UPDATE SET admin = true").bind(Uuid::new_v4()).bind(ADMIN.0).bind(hash).execute(db).await?;
    Ok(made)
}
