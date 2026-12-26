import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { home } from "./aplikasi-kejadian";

export const SITE = "klub-moci.contoh";
/** What of a page has arrived. A photo that was asked for and did not come leaves its frame. */
export type Page = { text?: boolean; style?: boolean; photo?: "there" | "lost" };
/** The window of the app that opens pages. The window belongs to the app, and only what is inside comes from a site. */
export function win(address: string, page: Page, legend: string[], blank = "", title = "Klub Moci"): Display {
  const { text, style, photo } = page;
  return { ...picture(<>
    <rect x="8" y="6" width="404" height="168" rx="12" strokeWidth="5" fill={style ? "var(--accent)" : "var(--text)"} />
    <path d="M8 58h404" strokeWidth="4" /><rect x="10" y="8" width="400" height="48" rx="10" stroke="none" fill="var(--muted)" />
    <circle cx="34" cy="32" r="9" strokeWidth="4" fill="var(--signal)" />
    <rect x="58" y="14" width="342" height="36" rx="6" strokeWidth="3" fill="var(--text)" />{address && <text x="72" y="40" fontSize="24" fontWeight="bold" stroke="none">{address}</text>}
    {text && (style ? <><rect x="24" y="72" width="230" height="34" rx="4" strokeWidth="4" fill="var(--signal)" /><text x="36" y="98" fontSize="25" fontWeight="bold" stroke="none">{title}</text></> : <text x="24" y="92" fontSize="25" stroke="none">{title}</text>)}
    {text && <path d={style ? "M26 126h220M26 148h170" : "M24 112h206M24 130h150"} fill="none" strokeWidth={style ? 7 : 4} />}
    {photo && <rect x="288" y="72" width="108" height="86" rx="4" strokeWidth="4" strokeDasharray={photo === "lost" ? "9 8" : undefined} fill={photo === "there" ? "var(--tone-hint)" : "none"} />}
    {photo === "there" && <path d="M318 146v-46l12 10h24l12-10v46z" strokeWidth="4" fill="var(--text)" />}
    {photo === "lost" && <path d="M326 100l32 32M358 100l-32 32" strokeWidth="6" />}
    {blank && <text x="210" y="126" fontSize="30" fontWeight="bold" stroke="none" textAnchor="middle">{blank}</text>}
  </>, `Kolom alamat ${address || "kosong"}. ${[text && (style ? "Tulisannya ada, dengan warna dan jarak" : "Tulisannya ada, tapi polos"), photo && (photo === "there" ? "fotonya tampak" : "fotonya tidak muncul"), blank].filter(Boolean).join(", ") || "Isinya kosong"}.`), legend };
}

const offline = (): Experiment => ({
  ask: "Internet di rumah Dini sedang mati. Ia mau membaca halaman Klub Moci.", more: "Jelajah adalah aplikasi untuk membuka halaman web.", task: "Buka Jelajah.",
  display: home(["Kamera", "Lagu", "Jelajah"]), says: "Bisa dibuka, nggak?",
  moves: [{ label: "Buka Jelajah", next: () => ({
    feedback: "seen", ask: "Jelajah terbuka seperti biasa. Kolom alamat dan tombolnya ada.", more: "Semua itu memang sudah ada di HP Dini.", task: "Sekarang buka halaman Klub Moci.",
    display: win("", {}, ["Aplikasi Jelajah"]), says: "Lho, terbuka.",
    moves: [{ label: "Buka Klub Moci", next: () => ({
      feedback: "seen", mood: "Bingung", ask: "Halamannya tidak muncul, tapi Jelajah tetap terbuka.", more: "Jadi aplikasinya satu hal, dan halamannya hal lain.",
      display: win(SITE, {}, ["Aplikasi Jelajah"], "tidak tersambung"), says: "Aplikasinya hidup, kok.", complete: true, go: "Lihat apa kerjanya",
    }) }],
  }) }],
});

export const PembukaKejadian = trials("kejadian", null, offline);
