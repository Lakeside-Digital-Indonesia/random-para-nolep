import { useEffect, useState } from "react";
import { AdminPage } from "./Admin";
import { drafts } from "./drafts";
import { ActionButton, Alert, Bar, Board, Field, NavLink, Screen, Submit, useForm } from "./Form";
import { account, Refused, useAccount } from "./lib/account";
import { leave, sync, useSync } from "./lib/sync";
import { progressOf } from "./lib/progress";
import { useJournal } from "./lib/useJournal";
import { PhotoPicker } from "./PhotoPicker";
import { Profile } from "./Profile";
import css from "./Profile.module.css";
import { ProjectPage } from "./Proyek";
import { Steps } from "./Side";

const ROUTES = ["masuk", "daftar", "lupa", "atur-ulang", "kenalan", "akun", "proyek", "admin"] as const;
type Name = (typeof ROUTES)[number];
const nameOf = (route: string) => ROUTES.find((name) => name === route.split("/")[0]);
export const isGate = (route: string) => !!nameOf(route);

/** Everything about having an account. Each screen sends people on once it no longer applies to them. */
export function Gate({ route }: { route: string }) {
  const name = nameOf(route)!;
  const { status, user } = useAccount();
  const inside = ["kenalan", "akun", "proyek", "admin"].includes(name);
  const away = status !== "ready" ? null
    : inside && !user ? "#/masuk"
    : user && !user.username && name !== "kenalan" ? "#/kenalan"
    : user?.username && !["akun", "atur-ulang", "proyek", "admin"].includes(name) ? (name === "masuk" && user.admin && drafts.any() ? "#/admin" : "#/")
    : null;
  useEffect(() => { if (away) location.replace(away); }, [away]);
  if (status === "loading" || away) return <div className="home gate"><Bar /><main><div className="form"><p role="status">Sebentar...</p></div></main></div>;
  if (status === "off") return <Off />;
  if (name === "daftar") return <Signup />;
  if (name === "lupa") return <Forgot />;
  if (name === "atur-ulang") return <Reset token={route.split("/")[1] ?? ""} />;
  if (name === "kenalan") return <Meet />;
  if (name === "proyek") return <ProjectPage key={user!.id} trunk={route.split("/")[1] ?? ""} />;
  if (name === "admin") return <AdminPage key={user!.id} />;
  if (name === "akun") return <Mine />;
  const came = route.split("/")[1] ?? "";
  return came === "google-sambung" ? <Join /> : <Login came={came} />;
}

function Off() {
  const [busy, setBusy] = useState(false), [tries, setTries] = useState(0);
  const again = async () => { setBusy(true); await account.load(); setBusy(false); setTries((count) => count + 1); };
  return (
    <Screen name="off" tone="ulang" mark="?" pose="tanya" title="Akun belum bisa dibuka" head="Main tetap jalan" detail={<p>Progresmu tersimpan di browser ini.</p>}>
      <Board action={<ActionButton busy={busy} onClick={again}>Coba lagi</ActionButton>} more={<NavLink href="#/">Balik ke menu</NavLink>}>
        <p>Servernya nggak menjawab. Progresmu nggak hilang, dan kamu tetap bisa main.</p>
        <p role="status">{tries > 0 && !busy && "Masih belum menjawab. Coba lagi beberapa menit lagi."}</p>
      </Board>
    </Screen>
  );
}

const mailError = (email: string) => (!email ? "Tulis emailmu dulu." : /^\S+@\S+\.\S+$/.test(email) ? undefined : "Alamatnya belum lengkap. Contoh: nama@email.com");
const passError = (password: string) => (password.length < 8 ? `Baru ${password.length} huruf. Minimal 8.` : password.length > 128 ? "Kepanjangan. Maksimal 128 huruf." : undefined);

/** Google's own mark and wording, as its sign-in rules ask. */
const Google = () => {
  const { google } = useAccount();
  return google && <>
    <a className="google" href="/api/google/start">
      <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>
      Lanjutkan dengan Google
    </a>
    <p className="or">atau pakai email</p>
  </>;
};
/** Why Google sent someone back here without signing them in. The server picks the case, in apps/api/src/google.rs. */
const GOOGLE_SAYS: Record<string, string> = {
  "google-gagal": "Masuk lewat Google belum berhasil. Coba lagi, atau pakai email dan kata sandi.",
  "google-sering": "Kebanyakan percobaan. Tunggu beberapa menit, lalu coba lagi.",
};
/** The way to the other of the two screens, under the form, where people look for it. */
const Other = ({ ask, href, children }: { ask: string; href: string; children: string }) => <p>{ask} <NavLink href={href}>{children}</NavLink></p>;

function Signup() {
  const all = useJournal(), { made, passed } = progressOf(all);
  const { errors, busy, props } = useForm((read) => ({ email: mailError(read("email")), password: passError(read("password")) }), (read) => account.signup(read("email"), read("password")),
    (code) => (code === 409 ? { email: "Email ini nggak bisa dipakai daftar. Kalau sudah punya akun, masuk saja." } : {}));
  return (
    <Screen name="daftar" tone="lanjut" mark={`${passed.size}/${made.length}`} pose="sapa" title={all.length ? "Simpan progresmu" : "Bikin akun"}
      head={all.length ? "Ini yang disimpan" : "Mulai dari nol"} detail={<><p>{all.length ? `${passed.size} dari ${made.length} materi lulus, plus catatanmu.` : "Main dulu tanpa akun juga boleh."}</p>{all.length > 0 && <Steps at={passed.size} of={made.length} />}</>}>
      <Board form={props} action={<Submit busy={busy}>Bikin akun</Submit>} more={<Other ask="Sudah punya akun?" href="#/masuk">Masuk</Other>}>
        <Google />
        <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <Field label="Kata sandi" name="password" type="password" autoComplete="new-password" hint="Minimal 8 huruf. Kalimat pendek juga boleh." error={errors.password} />
        <Alert>{errors.form}</Alert>
      </Board>
    </Screen>
  );
}

function Login({ came = "" }: { came?: string }) {
  const { errors, busy, props } = useForm((read) => ({ email: mailError(read("email")), password: read("password") ? undefined : "Tulis kata sandimu dulu." }), (read) => account.login(read("email"), read("password")),
    (code) => (code === 401 ? { form: "Email atau kata sandinya nggak cocok." } : {}));
  return (
    <Screen name="masuk" tone="peta" mark="Hai" pose="keren" title="Masuk"
      head="Main tanpa akun bisa" detail={<p>Akun cuma buat menyimpan progres dan pindah perangkat.</p>}>
      <Board form={props} action={<Submit busy={busy}>Masuk</Submit>} more={<><NavLink href="#/lupa">Lupa kata sandi</NavLink><Other ask="Belum punya akun?" href="#/daftar">Bikin akun</Other></>}>
        {drafts.any() && <p role="status">Kamu sudah keluar dari akun. Catatan proyek yang belum kamu kirim masih ada di tab ini. Masuk lagi untuk melanjutkannya.</p>}
        <Alert>{Object.hasOwn(GOOGLE_SAYS, came) && GOOGLE_SAYS[came]}</Alert>
        <Google />
        <Field label="Email" name="email" type="email" autoComplete="username" error={errors.email} />
        <Field label="Kata sandi" name="password" type="password" autoComplete="current-password" error={errors.password} />
        <Alert>{errors.form}</Alert>
      </Board>
    </Screen>
  );
}

/** Someone Google vouched for, whose address already has an account with a password. That password joins the two. */
function Join() {
  /** Not known yet, the address, or null once the ten minutes are over. */
  const [email, setEmail] = useState<string | null>();
  useEffect(() => { account.waiting().then((one) => setEmail(one.email), () => setEmail(null)); }, []);
  const { errors, busy, props } = useForm((read) => ({ password: read("password") ? undefined : "Tulis kata sandimu dulu." }), async (read) => {
    try { await account.join(read("password")); } catch (error) {
      if (error instanceof Refused && error.code === 410) return setEmail(null);
      throw error;
    }
  }, (code) => (code === 401 ? { password: "Kata sandinya nggak cocok." } : code === 409 ? { form: "Akun ini sudah tersambung ke akun Google lain." } : {}));
  return (
    <Screen name="sambung" tone="lanjut" mark="+" pose="fokus" title="Sambungkan Google" told head="Cukup sekali" detail={<p>Habis ini kamu bisa masuk pakai Google atau kata sandi.</p>}>
      <Board form={props} action={email === null ? <NavLink variant="primary" href="#/masuk">Balik ke Masuk</NavLink> : <Submit busy={busy}>Sambungkan</Submit>}
        more={email !== null && <><NavLink href="#/lupa">Lupa kata sandi</NavLink><NavLink href="#/masuk">Batal</NavLink></>}>
        <div role="status">
          {email === undefined && <p>Sebentar...</p>}
          {email === null && <p>Waktunya habis. Ulangi dari tombol Google di layar Masuk.</p>}
        </div>
        {email && <>
          <p><b>{email}</b> sudah punya akun di sini. Tulis kata sandi akun itu, dan Google-mu tersambung ke sana.</p>
          <Field label="Kata sandi" name="password" type="password" autoComplete="current-password" error={errors.password} />
          <Alert>{errors.form}</Alert>
        </>}
      </Board>
    </Screen>
  );
}

function Forgot() {
  const [sent, setSent] = useState("");
  const { errors, busy, props } = useForm((read) => ({ email: mailError(read("email")) }), async (read) => { await account.forgot(read("email")); setSent(read("email")); }, () => ({}));
  return (
    <Screen name="lupa" tone="ulang" mark="***" pose="tanya" title="Lupa kata sandi" bar={<a href="#/masuk">Masuk</a>}
      head="Lupa itu wajar" detail={<p>Progresmu tetap ada. Yang diganti cuma kata sandinya.</p>}>
      <Board form={props} action={sent ? <NavLink variant="primary" href="#/masuk">Balik ke Masuk</NavLink> : <Submit busy={busy}>Kirim tautan</Submit>}>
        <div role="status">{sent && <p>Kalau <b>{sent}</b> terdaftar, tautannya sampai dalam beberapa menit. Nggak ada? Cek folder spam. Nggak ada juga? Mungkin kamu daftar pakai email lain.</p>}</div>
        {!sent && <>
          <p>Kami kirim tautan buat bikin kata sandi baru.</p>
          <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
          <Alert>{errors.form}</Alert>
        </>}
      </Board>
    </Screen>
  );
}

function Reset({ token }: { token: string }) {
  const [state, setState] = useState<"ask" | "done" | "stale">("ask");
  const { errors, busy, props } = useForm((read) => ({ password: passError(read("password")) }), async (read) => {
    try { await account.reset(token, read("password")); } catch (error) {
      if (error instanceof Refused && error.code === 410) return setState("stale");
      throw error;
    }
    setState("done");
    // Changing it signs every device out, this one too.
    await account.load();
  }, () => ({}));
  return (
    <Screen name="atur-ulang" tone="lanjut" mark="***" pose="fokus" title="Kata sandi baru" told head="Semua perangkat keluar" detail={<p>Habis ini kamu masuk lagi pakai kata sandi baru.</p>}>
      <Board form={props} action={state === "ask" ? <Submit busy={busy}>Ganti kata sandi</Submit> : <NavLink variant="primary" href={state === "done" ? "#/masuk" : "#/lupa"}>{state === "done" ? "Masuk" : "Minta tautan baru"}</NavLink>}>
        <div role="status">
          {state === "done" && <p>Kata sandinya sudah diganti.</p>}
          {state === "stale" && <p>Tautan ini sudah dipakai atau kedaluwarsa. Minta yang baru.</p>}
        </div>
        {state === "ask" && <>
          <Field label="Kata sandi baru" name="password" type="password" autoComplete="new-password" hint="Minimal 8 huruf. Kalimat pendek juga boleh." error={errors.password} />
          <Alert>{errors.form}</Alert>
        </>}
      </Board>
    </Screen>
  );
}

function Meet() {
  const { errors, busy, props } = useForm((read) => ({ username: /^[a-z0-9_]{3,20}$/i.test(read("username")) ? undefined : "Pakai 3 sampai 20 huruf, angka, atau garis bawah. Tanpa spasi." }), (read) => account.username(read("username").toLowerCase()),
    (code) => (code === 409 ? { username: "Sudah dipakai orang lain. Coba yang lain." } : {}));
  return (
    <Screen name="kenalan" tone="catatan" mark="@" pose="fokus" title="Mau dipanggil apa?" told
      head="Yang dilihat orang" detail={<p>Cuma username dan foto. Emailmu nggak pernah ditampilkan.</p>}>
      {/* The photo stays outside the form, or Enter while cropping would send the name. */}
      <Board action={<Submit busy={busy} form="meet">Pakai ini</Submit>}>
        <PhotoPicker />
        <form {...props} id="meet">
          <Field label="Username" name="username" maxLength={20} autoComplete="off" hint="Nggak harus nama asli." error={errors.username} />
          <Alert>{errors.form}</Alert>
        </form>
      </Board>
    </Screen>
  );
}

function Mine() {
  const { user } = useAccount();
  const all = useJournal(), { made, passed } = progressOf(all);
  const [error, setError] = useState(""), [going, setGoing] = useState(false), state = useSync();
  const out = async () => {
    if (going) return;
    setGoing(true); setError("");
    const undo = drafts.forget();
    try { await leave(); } catch { undo(); setError("Belum keluar. Progresmu harus tersimpan dulu, tapi servernya nggak menjawab. Coba lagi."); setGoing(false); }
  };
  return (
    <Screen name="akun" tone="peta" mark={`${passed.size}/${made.length}`} pose="keren" title={user!.username!} bar={<a href="#/">Menu</a>} told
      head="Progresmu" detail={<><p>{passed.size} dari {made.length} materi lulus</p><Steps at={passed.size} of={made.length} /></>}>
      <div className={css.card} data-board>
        <div><PhotoPicker />{user!.admin && <a className="textlink" href="#/admin">Periksa kiriman proyek</a>}</div>
        <Profile />
        <section aria-labelledby="p-akun">
          <h2 id="p-akun">Akun</h2>
          <p className={css.mail}><span>Email, cuma kamu yang lihat</span>{user!.email}</p>
          <p role="status">{{ idle: "Progresmu sudah tersimpan di akun.", busy: "Menyimpan progres...", waiting: "Progres terbarumu masih di browser ini." }[state]} {state === "waiting" && <button type="button" className="textlink" onClick={() => sync().catch(() => {})}>Kirim sekarang</button>}</p>
          <Alert>{error}</Alert>
          <button type="button" className="quiet" aria-disabled={going} onClick={out}>{going ? "Sebentar..." : "Keluar dari akun"}</button>
          <p className="tip">Setelah keluar, browser ini kosong lagi. Progresmu kembali waktu kamu masuk.</p>
        </section>
      </div>
    </Screen>
  );
}
