import { type Item, MenuView } from "../MenuView";
import { Steps } from "../Side";

/** Written out, since the list of lessons would bring the journal into the gallery. catalog.test.ts compares it. */
const made = 58;

export function MenuExample({ state }: { state: string }) {
  const fresh = state === "Baru", done = state === "Tamat";
  const passed = done ? made : fresh ? 0 : 4;
  const title = state === "Judul panjang" ? "Kenapa halaman yang tadi bisa dibuka sekarang tidak menjawab?" : "Siapa yang menjawab?";
  const about = "Kenapa halaman bisa dibuka, dan kenapa kadang nggak";
  const items: Item[] = [];
  if (!done) items.push({
    id: "lanjut", word: fresh ? "Mulai" : "Lanjut", href: "#/penjawab", mark: "01", pose: "sapa",
    tape: { front: title, back: about, label: "DASAR-01" }, fill: fresh ? 0 : 0.5,
    detail: <><p className="serial">DASAR-01</p><h2>{title}</h2>{fresh ? <p>{about}. Nggak perlu ngerti komputer dulu.</p> : <><p>Bagian 2 dari 2</p><Steps at={1} of={2} /></>}</>,
  });
  const summary = `${passed} dari ${made} materi yang ada sudah lulus`;
  items.push({
    id: "peta", word: "Skill", href: "#/skill", count: [`${passed}/${made}`, summary], mark: `${passed}/${made}`, pose: "keren",
    tape: { front: "Skill tree", back: summary, label: `SKILL ${passed}/${made}` }, fill: passed / made,
    detail: <><h2>Skill tree</h2><p>{summary}</p><Steps at={passed} of={made} /></>,
  });
  if (!fresh) items.push({
    id: "catatan", word: "Catatanku", href: "#/catatan", mark: "0", pose: "fokus",
    tape: { front: "Kukira, ternyata", back: "0 tebakan meleset", label: "CATATAN" },
    detail: <><h2>Kukira, ternyata</h2><p>Belum ada tebakan yang meleset.</p></>,
  });
  return <MenuView fresh={fresh} items={items}>{fresh && <a href="#/catatan">Muat progres</a>}</MenuView>;
}
