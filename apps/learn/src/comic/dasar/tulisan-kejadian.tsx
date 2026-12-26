import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

/** What stands on a page, from the top down. `room` is kept free for something that has not come yet. */
export type Block = { name: string; kind: "text" | "button" | "photo" | "ad" | "room"; /** Rows it takes, one when left out. */ tall?: number };
const tones = { text: "var(--text)", button: "var(--accent)", photo: "var(--tone-hint)", ad: "var(--signal)", room: "var(--muted)" };
const ROWS = 4;
/**
 * Four rows of a screen, numbered. Whatever comes in pushes the rest down, and what no longer fits is below the screen.
 * The finger stays at its row, since that is where somebody aimed.
 */
export function layout(blocks: Block[], legend: string[], { finger, look }: { finger?: number; look?: string } = {}): Display {
  let row = 1;
  const placed = blocks.map(block => { const from = row; row += block.tall ?? 1; return { ...block, from, tall: block.tall ?? 1 }; }), shown = placed.filter(({ from }) => from <= ROWS);
  const at = (from: number) => 4 + (from-1)*44;
  return { ...picture(<>
    <rect x="28" y="0" width="332" height="180" rx="8" strokeWidth="4" fill="var(--muted)" />
    {Array.from({ length: ROWS }, (_, i) => <text key={i} x="14" y={at(i+1) + 29} fontSize="25" stroke="none" textAnchor="middle">{i+1}</text>)}
    {shown.map(({ name, kind, from, tall }) => { const high = Math.min(tall, ROWS+1-from)*44 - 6; return <g key={name} transform={`translate(34 ${at(from)})`}>
      <rect width="320" height={high} rx={kind === "button" ? 14 : 4} strokeWidth={look === name ? 6 : 3} strokeDasharray={kind === "room" ? "9 8" : undefined} fill={tones[kind]} />
      <text x="160" y={high/2 + 9} fontSize="26" fontWeight={kind === "text" ? undefined : "bold"} stroke="none" textAnchor="middle">{name}</text>
    </g>; })}
    {finger && <g transform={`translate(384 ${at(finger) + 19})`}><path d="M24-9H-2q-14 0-14 9t14 9h26z" strokeWidth="4" fill="var(--text)" /></g>}
  </>, shown.map(({ name, from, tall }) => `Baris ${from}${tall > 1 ? ` sampai ${Math.min(ROWS, from+tall-1)}` : ""}: ${name}.`).join(" ") + (finger ? ` Jarinya di baris ${finger}.` : "")), legend };
}

export const TITLE: Block = { name: "Album Moci", kind: "text" }, DELETE: Block = { name: "Hapus", kind: "button" }, SAVE: Block = { name: "Simpan", kind: "button" }, PHOTO: Block = { name: "Foto", kind: "photo" };

const shift = (): Experiment => ({
  ask: "Dini menulis komentar di halaman Album Moci. Tulisan dan tombolnya sudah tampil, fotonya belum.", task: "Tekan Simpan.",
  display: layout([TITLE, DELETE, SAVE], ["Layar HP Dini", "Jari di baris 3"], { finger: 3 }), says: "Tinggal disimpan.",
  moves: [{ label: "Tekan Simpan", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Tepat sebelum ditekan, fotonya muncul. Kedua tombol turun satu baris.", more: "Jari Dini tetap di baris 3, dan sekarang di situ ada Hapus.", task: "Lihat hasilnya.",
    display: layout([TITLE, PHOTO, DELETE, SAVE], ["Layar HP Dini", "Jari di baris 3"], { finger: 3, look: "Hapus" }), says: "Eh, eh!",
    moves: [{ label: "Lihat hasilnya", next: () => ({
      feedback: "seen", mood: "Bingung", ask: "Komentar Dini terhapus.", more: "Ia menekan tempat yang benar, tapi isinya sudah berpindah.",
      display: layout([TITLE, PHOTO, SAVE], ["Layar HP Dini", "Terhapus"]), says: "Bukan salahku!", complete: true, go: "Cari sebabnya",
    }) }],
  }) }],
});

export const TulisanKejadian = trials("kejadian", null, shift);
