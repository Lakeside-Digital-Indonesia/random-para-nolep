import { useState, useSyncExternalStore } from "react";
import { ActionButton, NavLink } from "./Form";
import { useAccount } from "./lib/account";
import { journal } from "./lib/journal";
import { useEnded } from "./lib/sync";
import css from "./Ended.module.css";

/** Says that the session ended by itself. From then on play belongs to a guest, and nothing else on the page shows that. */
export function Ended({ playing }: { /** Leaving the page would lose an answer. */ playing: boolean }) {
  const { status } = useAccount(), ended = useEnded() && status === "ready", [later, setLater] = useState(false), kept = useSyncExternalStore(journal.subscribe, journal.isKept);
  if (!ended && later) setLater(false);
  return (
    <div role="status" className={css.place}>
      {ended && !later && <div className={css.note} data-ended>
        <p><b>Kamu sudah keluar dari akun.</b> {kept ? "Yang kamu mainkan sekarang tersimpan di browser ini, dan ikut ke akun yang masuk berikutnya." : "Browser ini menolak menyimpan, jadi yang kamu mainkan sekarang hilang saat halaman ditutup."}</p>
        <div>
          <ActionButton variant="quiet" onClick={() => { setLater(true); document.querySelector<HTMLElement>(".gear")?.focus(); }}>Nanti saja</ActionButton>
          <NavLink variant="primary" href="#/masuk" {...(playing && { target: "_blank", rel: "noopener" })}>{playing ? "Masuk di tab baru" : "Masuk lagi"}</NavLink>
        </div>
      </div>}
    </div>
  );
}
