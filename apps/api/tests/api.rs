//! Against a real Postgres. Every test gets a database of its own.
use axum::{Router, body::Body, http::{Request, StatusCode, header}};
use http_body_util::BodyExt;
use lettre::{AsyncSmtpTransport, Tokio1Executor};
use rpn_api::{Settings, app, mail, router, samples};
use serde_json::{Value, json};
use sqlx::PgPool;
use tower::ServiceExt;

const PASS: &str = "kucing suka ngoding";

fn server(db: &PgPool, scale: u32) -> Router {
    router(app(db.clone(), Settings { app_url: "http://app.test".into(), local: false, trust_proxy: true, limit_scale: scale }))
}
struct Answer { status: StatusCode, cookie: Option<String>, header: String, cache: String, bytes: Vec<u8> }
impl Answer {
    fn json(&self) -> Value { serde_json::from_slice(&self.bytes).unwrap_or(Value::Null) }
}
async fn send(app: &Router, method: &str, path: &str, cookie: Option<&str>, kind: &str, body: Vec<u8>) -> Answer {
    let mut request = Request::builder().method(method).uri(path).header(header::CONTENT_TYPE, kind);
    if let Some(cookie) = cookie { request = request.header(header::COOKIE, format!("lain=1; {cookie}")); }
    let answer = app.clone().oneshot(request.body(Body::from(body)).unwrap()).await.unwrap();
    let status = answer.status();
    let header = answer.headers().get(header::SET_COOKIE).map(|value| value.to_str().unwrap().to_owned()).unwrap_or_default();
    let cache = answer.headers().get(header::CACHE_CONTROL).map(|value| value.to_str().unwrap().to_owned()).unwrap_or_default();
    let cookie = header.split(';').next().filter(|pair| pair.len() > 12).map(str::to_owned);
    Answer { status, cookie, header, cache, bytes: answer.into_body().collect().await.unwrap().to_bytes().to_vec() }
}
async fn post(app: &Router, path: &str, cookie: Option<&str>, body: Value) -> Answer {
    send(app, "POST", path, cookie, "application/json", body.to_string().into_bytes()).await
}
async fn get(app: &Router, path: &str, cookie: Option<&str>) -> Answer { send(app, "GET", path, cookie, "", vec![]).await }
async fn join(app: &Router, email: &str) -> String {
    let answer = post(app, "/api/signup", None, json!({ "email": email, "password": PASS })).await;
    assert_eq!(answer.status, 200);
    answer.cookie.unwrap()
}
fn passed(id: &str, lesson: &str) -> Value {
    json!({ "id": id, "v": 1, "at": "2026-12-20T10:00:00.123Z", "lesson": lesson, "scene": "akhir", "kind": "passed" })
}
const A: &str = "11111111-1111-4111-8111-111111111111";
const B: &str = "22222222-2222-4222-8222-222222222222";

#[sqlx::test]
async fn joining_leaving_and_coming_back(db: PgPool) {
    let app = server(&db, 1);
    let joined = post(&app, "/api/signup", None, json!({ "email": " Moci@Contoh.TEST ", "password": PASS })).await;
    assert_eq!(joined.json()["email"], "moci@contoh.test");
    for part in ["HttpOnly", "SameSite=Lax", "Secure", "Path=/"] { assert!(joined.header.contains(part), "{part}"); }
    let cookie = joined.cookie.unwrap();
    assert_eq!(get(&app, "/api/session", Some(&cookie)).await.json()["user"]["email"], "moci@contoh.test");
    assert_eq!(get(&app, "/api/session", None).await.json()["user"], Value::Null);

    // Neither the password nor the token is kept as it is.
    let stored: String = sqlx::query_scalar("SELECT password_hash FROM users").fetch_one(&db).await.unwrap();
    assert!(stored.starts_with("$argon2id$"));
    let token = cookie.split('=').nth(1).unwrap();
    let kept: Vec<u8> = sqlx::query_scalar("SELECT token_hash FROM sessions").fetch_one(&db).await.unwrap();
    assert!(kept.len() == 32 && kept != token.as_bytes());

    assert_eq!(post(&app, "/api/logout", Some(&cookie), json!({})).await.status, 204);
    assert_eq!(get(&app, "/api/session", Some(&cookie)).await.json()["user"], Value::Null);
    let wrong = post(&app, "/api/login", None, json!({ "email": "moci@contoh.test", "password": "salah semua ini" })).await;
    let unknown = post(&app, "/api/login", None, json!({ "email": "siapa@contoh.test", "password": PASS })).await;
    assert_eq!((wrong.status, &wrong.bytes), (unknown.status, &unknown.bytes));
    assert_eq!(wrong.status, 401);
    assert_eq!(post(&app, "/api/login", None, json!({ "email": "MOCI@contoh.test", "password": PASS })).await.status, 200);
}

#[sqlx::test]
async fn refuses_bad_and_taken(db: PgPool) {
    let app = server(&db, 100);
    let me = join(&app, "satu@contoh.test").await;
    let other = join(&app, "dua@contoh.test").await;
    assert_eq!(post(&app, "/api/signup", None, json!({ "email": "SATU@contoh.test", "password": PASS })).await.status, 409);
    for (email, password) in [("bukan-email", PASS), ("a@b", PASS), ("a b@c.test", PASS), ("tiga@contoh.test", "pendek")] {
        assert_eq!(post(&app, "/api/signup", None, json!({ "email": email, "password": password })).await.status, 400, "{email}");
    }
    for (password, status) in [("tujuh77", 400), ("delapan8", 200)] {
        assert_eq!(post(&app, "/api/signup", None, json!({ "email": "batas@contoh.test", "password": password })).await.status, status);
    }
    assert_eq!(post(&app, "/api/username", Some(&me), json!({ "username": "moci" })).await.json()["username"], "moci");
    assert_eq!(post(&app, "/api/username", Some(&other), json!({ "username": "moci" })).await.status, 409);
    for bad in ["ab", "Moci", "ada spasi", "é_é_é", "aaaaaaaaaaaaaaaaaaaaa"] {
        assert_eq!(post(&app, "/api/username", Some(&other), json!({ "username": bad })).await.status, 400, "{bad}");
    }
    assert_eq!(post(&app, "/api/username", None, json!({ "username": "tamu" })).await.status, 401);
    assert_eq!(post(&app, "/api/sync", None, json!({ "since": 0, "events": [], "places": [] })).await.status, 401);
}

#[sqlx::test]
async fn two_signups_at_once_make_one_account(db: PgPool) {
    let app = server(&db, 100);
    let body = json!({ "email": "bareng@contoh.test", "password": PASS });
    let (a, b) = tokio::join!(post(&app, "/api/signup", None, body.clone()), post(&app, "/api/signup", None, body));
    let mut codes = [a.status.as_u16(), b.status.as_u16()];
    codes.sort();
    assert_eq!(codes, [200, 409]);
}

#[sqlx::test]
async fn an_expired_session_is_no_session(db: PgPool) {
    let app = server(&db, 1);
    let cookie = join(&app, "lama@contoh.test").await;
    sqlx::query("UPDATE sessions SET expires_at = now() - interval '1 second'").execute(&db).await.unwrap();
    assert_eq!(get(&app, "/api/session", Some(&cookie)).await.json()["user"], Value::Null);
    assert_eq!(post(&app, "/api/username", Some(&cookie), json!({ "username": "moci" })).await.status, 401);
}

#[sqlx::test]
async fn progress_is_kept_once_and_apart(db: PgPool) {
    let app = server(&db, 100);
    let (me, other) = (join(&app, "aku@contoh.test").await, join(&app, "kamu@contoh.test").await);
    let push = json!({ "since": 0, "events": [passed(A, "isi")], "places": [{ "lesson": "struktur", "at": 3, "changed": "2026-12-20T10:00:00Z" }] });
    let first = post(&app, "/api/sync", Some(&me), push.clone()).await.json();
    let again = post(&app, "/api/sync", Some(&me), push).await.json();
    assert_eq!(first["events"].as_array().unwrap().len(), 1);
    assert_eq!(first["events"][0], passed(A, "isi"));
    assert_eq!(first["events"], again["events"]);

    // Another device asks only for what is new.
    let news = post(&app, "/api/sync", Some(&me), json!({ "since": first["seq"], "events": [passed(B, "alamat")], "places": [] })).await.json();
    assert_eq!(news["events"].as_array().unwrap().len(), 1);
    assert_eq!(news["events"][0]["lesson"], "alamat");
    assert_eq!(news["places"][0]["at"], 3);

    // Someone else sees nothing, and the same id from them does not touch ours.
    let theirs = post(&app, "/api/sync", Some(&other), json!({ "since": 0, "events": [passed(A, "bengkel")], "places": [] })).await.json();
    assert_eq!(theirs["events"].as_array().unwrap().len(), 1);
    assert_eq!(theirs["places"], json!([]));
    let mine = post(&app, "/api/sync", Some(&me), json!({ "since": 0, "events": [], "places": [] })).await.json();
    assert_eq!(mine["events"][0]["lesson"], "isi");
}

#[sqlx::test]
async fn progress_meant_for_another_account_is_refused_whole(db: PgPool) {
    let app = server(&db, 100);
    let (me, other) = (join(&app, "aku@contoh.test").await, join(&app, "kamu@contoh.test").await);
    let id = get(&app, "/api/session", Some(&me)).await.json()["user"]["id"].clone();
    let push = |account: Value| json!({ "since": 0, "account": account, "events": [passed(A, "isi")], "places": [{ "lesson": "struktur", "at": 3, "changed": "2026-12-20T10:00:00Z" }] });
    let kept = async || -> (i64, i64) { sqlx::query_as("SELECT (SELECT count(*) FROM events), (SELECT count(*) FROM places)").fetch_one(&db).await.unwrap() };

    let refused = post(&app, "/api/sync", Some(&other), push(id.clone())).await;
    assert_eq!((refused.status.as_u16(), refused.json()["error"].as_str()), (409, Some("other_account")));
    assert_eq!(post(&app, "/api/sync", Some(&other), push(json!("bukan-id"))).await.status, 409);
    assert_eq!(kept().await, (0, 0));

    assert_eq!(post(&app, "/api/sync", Some(&me), push(id)).await.status, 200);
    assert_eq!(kept().await, (1, 1));
    // A page from before this was asked.
    assert_eq!(post(&app, "/api/sync", Some(&other), push(Value::Null)).await.status, 200);
    assert_eq!(kept().await, (2, 2));
}

#[sqlx::test]
async fn the_newest_bookmark_wins_and_broken_entries_are_skipped(db: PgPool) {
    let app = server(&db, 100);
    let me = join(&app, "aku@contoh.test").await;
    let place = |at: i32, changed: &str| json!({ "since": 0, "events": [], "places": [{ "lesson": "isi", "at": at, "changed": changed }] });
    post(&app, "/api/sync", Some(&me), place(5, "2026-12-20T10:00:00Z")).await;
    let late = post(&app, "/api/sync", Some(&me), place(2, "2026-12-19T10:00:00Z")).await.json();
    assert_eq!(late["places"][0]["at"], 5);
    let mut odd = passed(B, "isi");
    odd["kind"] = json!("menang");
    let mut future = passed(A, "isi");
    future["at"] = json!("2999-01-01T00:00:00Z");
    future["thought"] = json!(format!("nol\u{0}{}", "x".repeat(900)));
    let answer = post(&app, "/api/sync", Some(&me), json!({ "since": 0, "events": [passed("bukan-uuid", "isi"), odd, future], "places": [] })).await;
    assert_eq!(answer.status, 200);
    let events = answer.json()["events"].as_array().unwrap().clone();
    assert_eq!(events.len(), 1);
    assert!(events[0]["at"].as_str().unwrap() < "2100");
    assert_eq!(events[0]["thought"].as_str().unwrap().len(), 500);
}

#[sqlx::test]
async fn a_long_history_arrives_in_parts(db: PgPool) {
    let app = server(&db, 100);
    let me = join(&app, "rajin@contoh.test").await;
    sqlx::query("INSERT INTO events (user_id, id, at, lesson, scene, kind) SELECT u.id, gen_random_uuid(), now(), 'isi', 'x', 'solved' FROM users u, generate_series(1, 2100)").execute(&db).await.unwrap();
    let first = post(&app, "/api/sync", Some(&me), json!({ "since": 0, "events": [], "places": [] })).await.json();
    assert_eq!((first["events"].as_array().unwrap().len(), &first["more"]), (2000, &json!(true)));
    let rest = post(&app, "/api/sync", Some(&me), json!({ "since": first["seq"], "events": [], "places": [] })).await.json();
    assert_eq!((rest["events"].as_array().unwrap().len(), &rest["more"]), (100, &json!(false)));
}

#[sqlx::test]
async fn a_photo_is_redrawn_and_private(db: PgPool) {
    let app = server(&db, 100);
    let (me, other) = (join(&app, "aku@contoh.test").await, join(&app, "kamu@contoh.test").await);
    let mut file = vec![];
    image::RgbImage::from_pixel(900, 600, image::Rgb([200, 30, 90])).write_to(&mut std::io::Cursor::new(&mut file), image::ImageFormat::Jpeg).unwrap();
    // A made-up location block right after the start of the file, where cameras put it.
    let secret = b"Exif\0\0LOKASI-RUMAH";
    let mut tagged = file[..2].to_vec();
    tagged.extend([0xff, 0xe1, 0, secret.len() as u8 + 2]);
    tagged.extend(secret);
    tagged.extend(&file[2..]);
    let path = send(&app, "PUT", "/api/photo", Some(&me), "image/jpeg", tagged).await.json()["photo"].as_str().unwrap().to_owned();
    let shown = get(&app, &path, Some(&me)).await;
    assert_eq!(shown.cache, "private, no-store");
    assert!(!shown.bytes.windows(6).any(|part| part == b"LOKASI"));
    let picture = image::load_from_memory(&shown.bytes).unwrap();
    assert_eq!((picture.width(), picture.height()), (512, 512));
    assert_eq!(get(&app, &path, Some(&other)).await.status, 404);
    assert_eq!(get(&app, &path, None).await.status, 401);
    assert_eq!(send(&app, "PUT", "/api/photo", Some(&me), "image/jpeg", b"<svg onload=alert(1)>".to_vec()).await.status, 415);
    assert_eq!(send(&app, "PUT", "/api/photo", Some(&me), "image/jpeg", vec![0; 1_000_001]).await.status, 413);
    assert_eq!(send(&app, "DELETE", "/api/photo", Some(&me), "", vec![]).await.json()["photo"], Value::Null);
    assert_eq!(get(&app, &path, Some(&me)).await.status, 404);
}

#[sqlx::test]
async fn a_reset_link_works_once_and_signs_everyone_out(db: PgPool) {
    let app = server(&db, 100);
    let cookie = join(&app, "lupa@contoh.test").await;
    assert_eq!(post(&app, "/api/forgot", None, json!({ "email": "nggak.ada@contoh.test" })).await.status, 204);
    assert_eq!(sqlx::query_scalar::<_, i64>("SELECT count(*) FROM mails").fetch_one(&db).await.unwrap(), 0);
    assert_eq!(post(&app, "/api/forgot", None, json!({ "email": "lupa@contoh.test" })).await.status, 204);
    let body: String = sqlx::query_scalar("SELECT body FROM mails").fetch_one(&db).await.unwrap();
    let token = body.split("http://app.test/#/atur-ulang/").nth(1).unwrap().split_whitespace().next().unwrap();
    // Too short must not use the link up.
    assert_eq!(post(&app, "/api/reset", None, json!({ "token": token, "password": "pendek" })).await.status, 400);
    let new = json!({ "token": token, "password": "kata sandi baru" });
    let (a, b) = tokio::join!(post(&app, "/api/reset", None, new.clone()), post(&app, "/api/reset", None, new));
    let mut codes = [a.status.as_u16(), b.status.as_u16()];
    codes.sort();
    assert_eq!(codes, [204, 410]);
    assert_eq!(get(&app, "/api/session", Some(&cookie)).await.json()["user"], Value::Null);
    assert_eq!(post(&app, "/api/login", None, json!({ "email": "lupa@contoh.test", "password": PASS })).await.status, 401);
    assert_eq!(post(&app, "/api/login", None, json!({ "email": "lupa@contoh.test", "password": "kata sandi baru" })).await.status, 200);
}

#[sqlx::test]
async fn a_letter_waits_when_the_mail_service_is_down(db: PgPool) {
    let app = server(&db, 100);
    join(&app, "surat@contoh.test").await;
    post(&app, "/api/forgot", None, json!({ "email": "surat@contoh.test" })).await;
    let nobody = AsyncSmtpTransport::<Tokio1Executor>::from_url("smtp://127.0.0.1:1").unwrap().build();
    assert!(mail::send_one(&db, &nobody, &"halo@contoh.test".parse().unwrap()).await.is_err());
    let (tries, later): (i32, bool) = sqlx::query_as("SELECT attempts, next_at > now() FROM mails").fetch_one(&db).await.unwrap();
    assert_eq!((tries, later), (1, true));
}

#[sqlx::test]
async fn guessing_is_slowed_down(db: PgPool) {
    let app = server(&db, 1);
    join(&app, "target@contoh.test").await;
    let guess = json!({ "email": "target@contoh.test", "password": "tebak tebak saja" });
    for _ in 0..10 { assert_eq!(post(&app, "/api/login", None, guess.clone()).await.status, 401); }
    assert_eq!(post(&app, "/api/login", None, guess).await.status, 429);
}

#[sqlx::test]
async fn removing_a_person_removes_everything(db: PgPool) {
    samples::create(&db).await.unwrap();
    samples::create(&db).await.unwrap();
    assert_eq!(sqlx::query_scalar::<_, i64>("SELECT count(*) FROM users").fetch_one(&db).await.unwrap(), 7);
    let app = server(&db, 1);
    assert_eq!(post(&app, "/api/login", None, json!({ "email": samples::ADMIN.0, "password": samples::ADMIN.1 })).await.json()["username"], "admin");
    sqlx::query("DELETE FROM users").execute(&db).await.unwrap();
    let left: i64 = sqlx::query_scalar("SELECT (SELECT count(*) FROM events) + (SELECT count(*) FROM places) + (SELECT count(*) FROM sessions)").fetch_one(&db).await.unwrap();
    assert_eq!(left, 0);
}

// ---------------------------------------------------------------- projects, following the table in docs/skill-tree.md

/// Someone who passed every exam of Frontend, and an admin.
async fn sender_and_admin(app: &Router, db: &PgPool) -> (String, String) {
    let (me, admin) = (join(app, "pengirim@contoh.test").await, join(app, "admin@contoh.test").await);
    sqlx::query("UPDATE users SET admin = true WHERE email = 'admin@contoh.test'").execute(db).await.unwrap();
    let events: Vec<Value> = rpn_api::project::exams("frontend").unwrap().iter().enumerate().map(|(i, exam)| passed(&format!("{i}0000000-0000-4000-8000-000000000000"), exam)).collect();
    post(app, "/api/sync", Some(&me), json!({ "since": 0, "events": events, "places": [] })).await;
    (me, admin)
}
fn work() -> Value { json!({ "trunk": "frontend", "code_url": "https://github.com/moci/halaman", "live_url": "", "story": "Paling susah bikin muat di HP." }) }
async fn first(app: &Router, who: &str) -> Value { get(app, "/api/projects", Some(who)).await.json()[0].clone() }
async fn decide(app: &Router, admin: &str, id: &Value, accept: bool, remark: &str) -> StatusCode {
    post(app, &format!("/api/admin/projects/{}", id.as_str().unwrap()), Some(admin), json!({ "accept": accept, "remark": remark })).await.status
}

#[sqlx::test]
async fn a_project_goes_back_and_forth_and_is_accepted(db: PgPool) {
    let app = server(&db, 100);
    let (me, admin) = sender_and_admin(&app, &db).await;
    assert_eq!(post(&app, "/api/projects", Some(&me), work()).await.status, 201);
    assert_eq!(post(&app, "/api/projects", Some(&me), work()).await.status, 409);
    let one = first(&app, &me).await;
    assert_eq!((&one["status"], &one["live_url"], &one["username"]), (&json!("waiting"), &Value::Null, &Value::Null));

    assert_eq!(decide(&app, &admin, &one["id"], false, "  ").await, 400);
    assert_eq!(decide(&app, &admin, &one["id"], false, "Fotonya belum punya alt.").await, 204);
    assert_eq!(decide(&app, &admin, &one["id"], true, "").await, 409);
    let back = first(&app, &me).await;
    assert_eq!((&back["status"], &back["remark"]), (&json!("returned"), &json!("Fotonya belum punya alt.")));
    assert_eq!(send(&app, "DELETE", &format!("/api/projects/{}", back["id"].as_str().unwrap()), Some(&me), "", vec![]).await.status, 409);

    assert_eq!(post(&app, "/api/projects", Some(&me), work()).await.status, 201);
    let two = first(&app, &me).await;
    let before = post(&app, "/api/sync", Some(&me), json!({ "since": 0, "events": [], "places": [] })).await.json()["seq"].clone();
    assert_eq!(decide(&app, &admin, &two["id"], true, "").await, 204);
    assert_eq!(decide(&app, &admin, &two["id"], false, "Eh, berubah pikiran").await, 409);
    assert_eq!(post(&app, "/api/projects", Some(&me), work()).await.status, 409);
    // It reaches every device the way all progress does.
    let news = post(&app, "/api/sync", Some(&me), json!({ "since": before, "events": [], "places": [] })).await.json();
    assert_eq!((&news["events"][0]["lesson"], &news["events"][0]["kind"]), (&json!("proyek-frontend"), &json!("passed")));
    let letters: Vec<String> = sqlx::query_scalar("SELECT subject FROM mails ORDER BY id").fetch_all(&db).await.unwrap();
    assert_eq!(letters, ["Proyek Frontend kamu perlu diperbaiki", "Proyek Frontend kamu diterima"]);
}

#[sqlx::test]
async fn nobody_can_accept_themselves(db: PgPool) {
    let app = server(&db, 100);
    let (me, admin) = sender_and_admin(&app, &db).await;
    // By pretending in the progress.
    let lie = post(&app, "/api/sync", Some(&me), json!({ "since": 0, "events": [passed(A, "proyek-frontend")], "places": [] })).await.json();
    assert!(!lie.to_string().contains("proyek-"));
    // By using the admin routes.
    post(&app, "/api/projects", Some(&me), work()).await;
    let id = first(&app, &me).await["id"].clone();
    assert_eq!(decide(&app, &me, &id, true, "").await, 404);
    assert_eq!(get(&app, "/api/admin/projects", Some(&me)).await.status, 404);
    assert_eq!(get(&app, "/api/admin/projects", None).await.status, 401);
    // By being the admin.
    sqlx::query("INSERT INTO events (user_id, id, at, lesson, scene, kind) SELECT a.id, gen_random_uuid(), now(), e.lesson, 'akhir', 'passed' FROM users a, events e WHERE a.admin").execute(&db).await.unwrap();
    assert_eq!(post(&app, "/api/projects", Some(&admin), work()).await.status, 201);
    assert_eq!(decide(&app, &admin, &first(&app, &admin).await["id"], true, "").await, 409);
}

#[sqlx::test]
async fn a_project_needs_the_exams_and_real_addresses(db: PgPool) {
    let app = server(&db, 100);
    let early = join(&app, "buru2@contoh.test").await;
    assert_eq!(post(&app, "/api/projects", Some(&early), work()).await.status, 409);
    let (me, _) = sender_and_admin(&app, &db).await;
    for bad in ["javascript:alert(1)", "http://contoh.test", "https://", "https://localhost/x", "https://a@b.com", "https://x.com/\"><script>", "https://x.com/a b", "github.com/moci"] {
        let mut work = work();
        work["code_url"] = json!(bad);
        assert_eq!(post(&app, "/api/projects", Some(&me), work).await.status, 400, "{bad}");
    }
    for (key, value) in [("code_url", ""), ("story", " "), ("trunk", "backend")] {
        let mut work = work();
        work[key] = json!(value);
        assert_eq!(post(&app, "/api/projects", Some(&me), work).await.status, 400, "{key}");
    }
}

#[sqlx::test]
async fn one_send_and_one_verdict_when_pressed_twice(db: PgPool) {
    let app = server(&db, 100);
    let (me, admin) = sender_and_admin(&app, &db).await;
    let (a, b) = tokio::join!(post(&app, "/api/projects", Some(&me), work()), post(&app, "/api/projects", Some(&me), work()));
    let mut codes = [a.status.as_u16(), b.status.as_u16()];
    codes.sort();
    assert_eq!(codes, [201, 409]);
    let id = first(&app, &me).await["id"].clone();
    let (a, b) = tokio::join!(decide(&app, &admin, &id, true, ""), decide(&app, &admin, &id, false, "Perbaiki"));
    let mut codes = [a.as_u16(), b.as_u16()];
    codes.sort();
    assert_eq!(codes, [204, 409]);
    assert_eq!(sqlx::query_scalar::<_, i64>("SELECT count(*) FROM mails").fetch_one(&db).await.unwrap(), 1);
}

#[sqlx::test]
async fn a_waiting_project_can_be_taken_back_by_its_sender_only(db: PgPool) {
    let app = server(&db, 100);
    let (me, admin) = sender_and_admin(&app, &db).await;
    post(&app, "/api/projects", Some(&me), work()).await;
    let path = format!("/api/projects/{}", first(&app, &me).await["id"].as_str().unwrap());
    assert_eq!(send(&app, "DELETE", &path, Some(&admin), "", vec![]).await.status, 409);
    assert_eq!(get(&app, "/api/admin/projects", Some(&admin)).await.json().as_array().unwrap().len(), 1);
    assert_eq!(send(&app, "DELETE", &path, Some(&me), "", vec![]).await.status, 204);
    assert_eq!(post(&app, "/api/projects", Some(&me), work()).await.status, 201);
}
