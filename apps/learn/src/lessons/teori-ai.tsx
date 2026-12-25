import type { Question } from "./Ingat";
import { type Card, Try } from "./Teori";

export const aiCards: Card[] = [
  {
    name: "Yakin belum tentu benar",
    text: "AI bisa salah, bahkan mengarang. Yang bikin susah, kalimatnya bisa tetap terdengar yakin padahal isinya salah.",
    code: "AI: Nomor teleponnya sudah saya rapikan.",
    rule: "Kalimat AI bukan bukti. Hasilnya yang dilihat.",
    Demo: () => <Try label="Nomor telepon" options={[["lama", "Nomor aslinya"], ["baru", "Setelah AI"]]}>{(way) => <><p className="mid">Bengkel Pak Jo</p><p>{way === "lama" ? "0812 3456 7890" : "0812-3456-7980"}</p>{way === "baru" && <p className="verdict-note">Dua angkanya ketuker</p>}</>}</Try>,
  },
  {
    name: "Pegang permintaannya",
    text: "Sebelum menilai, ingat dulu apa yang diminta. Hasil yang kelihatan bagus belum tentu yang dibutuhkan.",
    code: "Diminta: perbesar jam buka.",
    rule: "Cocokkan dengan permintaan, bukan dengan bagus atau nggaknya.",
    Demo: () => <Try label="Hasil AI" options={[["awal", "Sebelum"], ["ai", "Hasil AI"]]}>{(way) => (way === "awal" ? <><p>Buka jam 8 pagi.</p><p>Minggu libur.</p></> : <><p className="big">Buka jam 8 pagi.</p><p className="verdict-note">Info Minggu libur hilang</p></>)}</Try>,
  },
  {
    name: "Baca tanda − dan +",
    text: "Tanda − itu kode lama yang dibuang, tanda + itu kode baru. Kalau cuma ada +, berarti kodenya ditambah. Kalau cuma ada −, berarti dihapus.",
    code: "- Servis Rp50.000\n+ Servis Rp60.000",
    rule: "Cari yang ikut berubah padahal nggak diminta.",
    Demo: () => <Try label="Versi" options={[["lama", "Kode lama (−)"], ["baru", "Kode baru (+)"]]}>{(way) => <><p className="mid">Bengkel Pak Jo</p><p>Servis Rp{way === "lama" ? "50" : "60"}.000</p></>}</Try>,
  },
  {
    name: "Minta yang jelas",
    text: "Bagian yang nggak kamu sebut bisa ditebak sendiri oleh AI. Sebutkan apa yang mau diubah, lalu apa yang jangan disentuh.",
    code: "Perbesar jam bukanya.\nYang lain jangan diubah.",
    rule: "Dua hal: yang diubah, dan yang dibiarkan.",
    Demo: () => <Try label="Permintaan" options={[["kabur", "\"Rapikan dong\""], ["jelas", "Pakai permintaan jelas"]]}>{(way) => (way === "kabur" ? <><p>Bengkel Jo Premium</p><p>Buka setiap saat.</p><p className="verdict-note">Nama dan jamnya diubah</p></> : <><p>Bengkel Pak Jo</p><p className="big">Buka jam 8 pagi.</p></>)}</Try>,
  },
];
export const aiQuestions: Question[] = [
  { ask: "Kode baru dari AI ditandai apa?", answer: "+", fact: "kode baru", card: 2 },
  { ask: "Hasilnya nggak sesuai permintaan. Terima atau tolak?", answer: "tolak", fact: "kalau nggak sesuai permintaan", card: 1 },
  { ask: "Kode lama yang dibuang ditandai apa?", answer: "-", fact: "kode lama yang dibuang", card: 2 },
  { ask: "Sebelum dipakai, hasil AI harus di...?", answer: "cek", also: ["dicek", "periksa", "diperiksa", "uji", "diuji", "tes", "dites"], fact: "sebelum hasil AI dipakai", card: 0 },
];
