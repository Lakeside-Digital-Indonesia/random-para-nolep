import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { ActionButton, Alert, Area, Submit } from "./Form";
import { drafts } from "./drafts";
import { call, Refused } from "./lib/account";
import type { Project } from "./lib/api/Project";
import type { Verdict } from "./lib/api/Verdict";
import { tasks } from "./lessons/proyek";
import { Block, Empty, Page } from "./Page";
import { Links } from "./Proyek";
import { createSubmitGuard } from "./ui/controls/useForm";
import css from "./Admin.module.css";

const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const since = (sent: string) => { const days = Math.floor((Date.now() - Date.parse(sent)) / 86_400_000); return days > 0 ? `${days} hari menunggu` : "Baru hari ini"; };

/** Buttons change under the finger, after a decision and when accepting asks first. This long, a tap may still be meant for what was there. */
const PAUSE = 600;
type Held = { id: string; accept: boolean } | null;
type Take = (one: Project, verdict: Verdict) => Promise<string>;

const codeOf = (reason: unknown) => (reason instanceof Refused ? reason.code : 0);
const BARRED = "Halaman ini cuma untuk admin.", LEFT = "Kamu sudah keluar dari akun. Masuk lagi di tab baru, lalu coba lagi di sini.";
const doneWith = (one: Project, accept: boolean) => (accept ? `Proyek ${one.username} diterima.` : `Proyek ${one.username} dikembalikan dengan catatanmu.`);
/** A remark the way the server keeps it, see words() in apps/api/src/project.rs. */
const plain = (text: string | null) => (text ?? "").replaceAll("\0", "").trim();

/** Projects waiting for a decision, oldest first. */
export function AdminPage() {
  const [list, setList] = useState<Project[] | null>(null), [error, setError] = useState(""), [loading, setLoading] = useState(true), [told, setTold] = useState({ say: "" });
  /** The project whose acceptance is being asked about. One at a time, or one left open moves up under a finger. */
  const [asking, setAsking] = useState("");
  const status = useRef<HTMLParagraphElement>(null);
  /** Gives back what is on the server now, or nothing when it did not come. What is on the page then stays, with what was being written. */
  const load = async () => {
    setLoading(true);
    try {
      const now = (await call("GET", "admin/projects")) as Project[];
      drafts.keep(now.filter((one) => one.status === "waiting").map((one) => one.id));
      setList(now); setError("");
      return now;
    } catch (reason) {
      const code = codeOf(reason);
      if (code === 404) setList(null);
      setError(code === 404 ? BARRED : code === 401 ? LEFT : list ? "Servernya nggak menjawab, jadi daftarnya belum yang terbaru." : "Daftarnya belum bisa dimuat. Servernya nggak menjawab.");
      return null;
    } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);
  // One for the whole queue, held until the blocks have moved and stood still for a moment.
  const guard = useRef(createSubmitGuard()), [held, setHeld] = useState<Held>(null);
  const hold = (what: Held, move: () => Promise<void>) => guard.current.run(async () => {
    setHeld(what);
    try {
      await move();
      // Counted from when the move is drawn, which can take a slow phone a while.
      await new Promise((done) => requestAnimationFrame(() => setTimeout(done, PAUSE)));
    } finally { setHeld(null); }
  });
  /** Says what went wrong, or nothing. */
  const take: Take = async (one, verdict) => {
    let wrong = "";
    setAsking((id) => (id === one.id ? id : ""));
    await hold({ id: one.id, accept: verdict.accept }, async () => {
      try { await call("POST", `admin/projects/${one.id}`, verdict); }
      catch (reason) {
        const code = codeOf(reason);
        // No answer does not mean it was not decided. Asking again is safe, the server decides only once.
        if (code !== 409) { wrong = code === 401 ? LEFT : code === 404 ? BARRED : "Belum ada kabar dari server, jadi belum tentu terkirim. Coba lagi. Nggak akan terkirim dua kali."; return; }
        const now = await load(), it = now?.find((other) => other.id === one.id);
        // The block goes once it no longer waits, so what happened is said above the queue.
        if (!now || it?.status === "waiting") wrong = "Nggak bisa diputuskan. Mungkin sudah diputuskan, dibatalkan, atau ini kirimanmu sendiri.";
        else if (!it) setTold({ say: `Kiriman ${one.username} sudah nggak menunggu. Mungkin sudah diputuskan atau dibatalkan.` });
        // The same decision with the same words is this one, of which only the answer got lost.
        else if ((it.status === "accepted") === verdict.accept && plain(it.remark) === plain(verdict.remark)) setTold({ say: doneWith(one, verdict.accept) });
        else setTold({ say: `Proyek ${one.username} sudah ${it.status === "accepted" ? "diterima" : "dikembalikan"} lebih dulu. Keputusan barusan nggak dipakai.` });
        return;
      }
      drafts.write(one.id, "");
      // Known already, so it leaves the queue even when the new list does not come.
      setList((all) => all?.map((other) => (other.id === one.id ? { ...other, status: verdict.accept ? "accepted" : "returned" } : other)) ?? null);
      await load();
      setTold({ say: doneWith(one, verdict.accept) });
    });
    return wrong;
  };
  const again = () => hold({ id: "", accept: false }, async () => { if (await load()) setTold({ say: "Daftarnya sudah yang terbaru." }); });
  // The decided block took the focus with it. Someone already writing in another one keeps theirs.
  useEffect(() => { if (told.say && document.activeElement === document.body) status.current?.focus(); }, [told]);
  const waiting = list?.filter((one) => one.status === "waiting") ?? [], decided = list?.filter((one) => one.status !== "waiting") ?? [];
  return (
    <Page bar={<a href="#/akun">Akun</a>} title={<>Periksa <em>proyek</em></>}>
      <p ref={status} role="status" tabIndex={-1} className={css.told}>{told.say}</p>
      {error && <div className={css.failed}><Alert>{error}</Alert><ActionButton variant="quiet" busy={loading} aria-disabled={!!held} onClick={again}>Coba lagi</ActionButton></div>}
      {!list ? !error && <p>Memuat kiriman...</p> : <>
        {waiting.length ? <><p className={css.lead}>{waiting.length} menunggu. Yang paling lama ada di atas.</p>
          <ul className={css.queue} data-queue>{waiting.map((one) => <Review key={one.id} one={one} held={held} take={take} asking={asking === one.id} ask={setAsking} />)}</ul></>
          : <Empty pose="keren"><p>Nggak ada yang menunggu. Kiriman baru muncul di sini.</p></Empty>}
        {decided.length > 0 && <section className={css.decided} aria-labelledby="diputuskan" data-decided><h2 id="diputuskan">Baru diputuskan</h2>
          <ul>{decided.map((one) => <li key={one.id} data-ok={one.status === "accepted"}><b>{one.username}</b><small>{tasks[one.trunk]?.name}: {one.status === "accepted" ? "diterima" : "perlu diperbaiki"}</small></li>)}</ul></section>}
      </>}
    </Page>
  );
}

function Review({ one, held, take, asking, ask: setAsking }: { one: Project; held: Held; take: Take; /** Accepting is final and sends an email, so it asks first. */ asking: boolean; ask: (id: string) => void }) {
  const [remark, setRemark] = useState(() => drafts.read(one.id)), [missing, setMissing] = useState<{ say: string } | null>(null), [error, setError] = useState("");
  // On a phone the list would push the next one far down, so there it opens on a tap.
  const [wide] = useState(() => matchMedia("(min-width:700px)").matches);
  /** The buttons on the left decide at once. They wait after every change, for a second tap that was meant for the right. */
  const [was, setWas] = useState(asking), [calm, setCalm] = useState(true), foot = useRef<HTMLDivElement>(null), asked = useRef(asking), backed = useRef(false);
  if (was !== asking) { setWas(asking); setCalm(false); }
  const id = `r-${one.id}`, task = tasks[one.trunk], busy = held?.id === one.id ? held : null;
  // Once the complaint is on the page, so it is read out with the field.
  useEffect(() => { if (missing) document.getElementById(id)?.focus(); }, [missing, id]);
  // The safe answer takes the focus, and going back gives it to the button that asked. Closed by a decision elsewhere, it stays
  // where it is: Safari gives a clicked button no focus, so an empty focus does not mean it was here.
  useEffect(() => {
    if (asking === asked.current) return;
    asked.current = asking;
    if (asking || backed.current) foot.current?.querySelector<HTMLElement>("[data-first]")?.focus();
    backed.current = false;
  }, [asking]);
  useEffect(() => {
    if (calm) return;
    let timer = 0;
    const frame = requestAnimationFrame(() => { timer = window.setTimeout(() => setCalm(true), PAUSE); });
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, [asking, calm]);
  const ask = () => { if (held) return; setError(""); setMissing(null); setAsking(one.id); };
  const back = () => { if (!busy) { backed.current = true; setAsking(""); } };
  const decide = async (accept: boolean) => {
    if (held) return;
    setError(""); setMissing(null);
    if (!accept && !remark.trim()) return setMissing({ say: "Tulis dulu apa yang perlu diperbaiki." });
    setError(await take(one, { accept, remark: remark.trim() || null }));
  };
  return (
    <Block as="li" id={`p-${one.id}`} title={one.username} aside={<p className={css.since}>{since(one.sent_at)}</p>}>
      <div className={css.halves}>
        <div>
          <p className={css.sent}>{task?.name}, {day.format(new Date(one.sent_at))}</p>
          <Links project={one} />
          <h3>Bagian paling susah</h3>
          <p className={css.story}>{one.story}</p>
        </div>
        {task && <details open={wide}><summary>Yang harus ada</summary><ul className="rules">{task.checks.map((check) => <li key={check}>{check}</li>)}</ul></details>}
      </div>
      <form onSubmit={(event: FormEvent) => { event.preventDefault(); if (!asking) ask(); }}>
        <div className={css.remark}>
          <Area id={id} label={`Catatan untuk ${one.username}`} hint="Wajib diisi kalau minta perbaikan." error={missing?.say} maxLength={1000} value={remark} onChange={(event) => { setRemark(event.target.value); drafts.write(one.id, event.target.value); setMissing(null); }} />
          <Alert>{error}</Alert>
        </div>
        {asking
          ? <div ref={foot} className={css.verdict} role="group" aria-labelledby={`q-${one.id}`} onKeyDown={(event: KeyboardEvent) => { if (event.key === "Escape") back(); }}>
            <p id={`q-${one.id}`}>Terima proyek {one.username}? Dia langsung dapat email, dan ini nggak bisa dibatalkan.</p>
            {/* On the left, away from where "Terima" was, so a double tap ends on the answer that changes nothing. */}
            <ActionButton busy={busy?.accept === true} aria-disabled={!calm || !!held} onClick={() => decide(true)}>Ya, terima</ActionButton>
            <ActionButton variant="quiet" data-first aria-disabled={!!busy} onClick={back}>Nggak jadi</ActionButton>
          </div>
          : <div ref={foot} className={css.verdict}>
            <ActionButton variant="quiet" busy={busy?.accept === false} aria-disabled={!calm || !!held} onClick={() => decide(false)}>Minta perbaikan</ActionButton>
            <Submit data-first aria-disabled={!!held}>Terima</Submit>
          </div>}
      </form>
    </Block>
  );
}
