import { type ReactNode, useEffect, useState } from "react";
import { ActionButton, Board, NavLink, Screen } from "./Form";
import type { Book, Lesson } from "./lessons";
import { SettingsButton } from "./Top";
import css from "./Fetched.module.css";

/**
 * Waits for the one file a computer lesson is in. It holds the whole lesson and its review, so nothing more is needed from
 * the network once it is open.
 */
export function Fetched({ lesson, load, children }: { lesson: Lesson; load: () => Promise<Book>; children: (book: Book) => ReactNode }) {
  const [book, setBook] = useState<Book | null>(null), [failed, fail] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => {
    let here = true;
    load().then((it) => { if (here) setBook(it); }, () => { if (here) fail(true); });
    return () => { here = false; };
  }, [load]);
  if (book) return children(book);
  if (!failed) return <div className="play">
    <header className="bar"><a href="#/">Keluar</a><span className="serial">{lesson.code}</span><SettingsButton /></header>
    <main><p role="status" className={css.wait}>Sebentar...</p></main>
  </div>;
  // A browser may remember that a file failed, or the file may be gone since a release. Loading the page again settles both.
  const again = () => { setBusy(true); load().then(setBook, () => { if (navigator.onLine) location.reload(); else setBusy(false); }); };
  return (
    <Screen name={`gagal-${lesson.id}`} tone="catatan" mark={lesson.code.slice(-2)} pose="tanya" title="Materinya belum terbuka" bar={<a href="#/">Menu</a>} kind="end" tape={{ front: "Belum terbuka", back: lesson.name }}
      detail={<><p className="serial">{lesson.code}</p><h2>{lesson.name}</h2><p>{lesson.about}</p></>}>
      <Board action={<ActionButton busy={busy} onClick={again}>Coba lagi</ActionButton>} more={<NavLink href="#/">Kembali ke menu</NavLink>}>
        <p>Isinya gagal diunduh. Cek internetmu, lalu coba lagi. Progresmu masih tersimpan.</p>
      </Board>
    </Screen>
  );
}
