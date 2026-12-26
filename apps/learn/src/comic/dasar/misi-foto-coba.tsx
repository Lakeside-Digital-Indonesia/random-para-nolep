import { trials } from "../../lessons/dasar";
import { arrived, card, photoCauses, photoClues, photoHint, type Sending, tries, where } from "./misi-foto-kejadian";
import { type Mission, mission } from "./misi-video-kejadian";

/** The claim on the first screen is about the signal, while the refusal proves that the signal works. */
const refused: Mission<Sending> = {
  start: { size: 12, free: 900, via: "Wi-Fi", out: true, limit: 5 },
  ask: "Foto lomba di HP Kakak juga gagal terkirim.", more: "Kata AI, sinyalnya jelek. Atau [server]-nya?", says: "AI-nya yakin banget.",
  view: (_, solved) => card(solved, "HP Kakak"), clues: photoClues("HP Kakak"), legend: "HP Kakak", causes: photoCauses,
  goal: "Di halaman lombanya tertulis: foto paling besar 5 MB. Foto Kakak 12 MB.",
  acts: [tries.move, tries.mobile, { ...tries.shrink, next: now => ({ ...now, size: 3 }) }],
  solved: arrived, hint: photoHint, done: { ask: "Fotonya diperkecil jadi 3 MB. Kali ini kodenya 201.", more: "Sinyalnya tidak bersalah. Kode 413 tadi justru bukti bahwa kirimannya sampai ke server.", says: "Baca kodenya dulu." },
};
/** The refusal waits behind the broken line, so either action helps and is not enough. */
const both: Mission<Sending> = {
  start: { size: 9, free: 700, via: "Wi-Fi", out: false, limit: 5 },
  ask: "Foto ikan di HP Paman gagal terkirim.", more: where, says: "Ikannya besar, lho.",
  view: (_, solved) => card(solved, "HP Paman"), clues: photoClues("HP Paman"), legend: "HP Paman", causes: photoCauses,
  goal: "Paman boleh memakai data seluler, dan fotonya boleh diperkecil.",
  acts: [
    { ...tries.mobile, next: now => ({ ...now, via: "data seluler", out: true }), ask: "Sekarang lewat data seluler, tapi fotonya masih gagal terkirim.", more: "Jalur ke luarnya sudah jalan. Data selulernya tetap dipakai." },
    tries.move,
    { ...tries.shrink, next: now => ({ ...now, size: 3 }), ask: "Fotonya sekarang 3 MB, tapi masih gagal terkirim.", more: "Kirimannya belum sampai ke server. Foto kecilnya tetap dipakai." },
  ],
  solved: arrived, hint: `${photoHint} Bisa dua sebab.`, done: { ask: "Lewat data seluler, foto 3 MB itu terkirim. Kode 201 datang.", more: "Server baru bisa menerima atau menolak sesudah jaringannya jalan. Karena itu, periksa lagi sesudah tiap tindakan.", says: "Ikannya sampai!" },
};

export const MisiFotoCoba = trials("coba", 3, mission(refused), mission(both));
