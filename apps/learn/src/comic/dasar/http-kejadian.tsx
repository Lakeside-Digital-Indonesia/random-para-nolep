import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

export const SITE = "klub-moci.contoh";
/** A page as the visitor sees it: what is in the address bar, and the largest words on the page. */
export function page(path: string, big: string, small: string, legend: string[], look?: boolean): Display {
  return { ...picture(<>
    <rect x="10" y="8" width="400" height="164" rx="10" strokeWidth="4" fill="var(--text)" />
    <rect x="22" y="20" width="376" height="38" rx="19" strokeWidth="3" fill={look ? "var(--tone-hint)" : "var(--text)"} />
    <text x="40" y="47" fontSize="23" fontWeight="bold" stroke="none">{SITE + path}</text>
    <path d="M10 70h400" strokeWidth="3" />
    <text x="210" y="118" fontSize="42" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
    <text x="210" y="154" fontSize="25" stroke="none" textAnchor="middle">{small}</text>
  </>, `Alamat ${SITE + path}. ${big}. ${small}.`), legend };
}

const opening = (): Experiment => ({
  ask: `Dini mau melihat halaman foto di situs ${SITE}. Ia mengetik alamatnya sendiri.`, more: "Yang terketik /fotto, dengan dua huruf t.", task: "Buka alamat itu.",
  display: page("/fotto", "...", "belum dibuka", ["Layar HP Dini"], true), says: "Foto Moci, yuk!",
  moves: [{ label: "Buka /fotto", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Yang muncul tulisan: 404, halaman tidak ada.", more: "Dini mengira situsnya mati.", task: "Coba buka halaman depannya.",
    display: page("/fotto", "404", "halaman tidak ada", ["Layar HP Dini"]), says: "Yah, situsnya mati.",
    moves: [{ label: "Buka halaman depan", next: () => ({
      feedback: "seen", mood: "Bingung", ask: "Halaman depannya terbuka. Jadi situsnya hidup.", more: "Kalau begitu, angka 404 tadi juga dikirim oleh situs yang hidup itu.",
      display: page("/", "Klub Moci", "selamat datang", ["Layar HP Dini"]), says: "Terus, 404 itu dari siapa?", complete: true, go: "Lihat isi kirimannya",
    }) }],
  }) }],
});

export const HttpKejadian = trials("kejadian", null, opening);
