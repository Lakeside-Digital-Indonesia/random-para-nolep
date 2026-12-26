import type { Display, Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { Phone } from "../Props";

const photos = { asli: "foto asli", bintang: "foto berbintang", hati: "foto berbintang dan hati" };
const empties = { mati: "mati", menu: "galeri tertutup", kosong: "kosong", tertutup: "belum diperiksa" };
/** A photo, the words of a note, or why there is neither. `tertutup` keeps the storage shut until there is a guess. */
export type Content = keyof typeof photos | keyof typeof empties | string[];
const nameOf = (what: Content) => Array.isArray(what) ? "catatan " + what.join(" dan ") : what in photos ? photos[what as keyof typeof photos] : empties[what as keyof typeof empties];

/** Drawn around its own middle. */
function Inside({ what, size }: { what: Content; size: number }) {
  if (Array.isArray(what)) return <>{what.map((word, i) => <text key={word} y={(i - (what.length-1)/2)*27 + 9} fontSize="26" fontWeight="bold" stroke="none" textAnchor="middle">{word}</text>)}</>;
  if (what === "tertutup") return <text y={size*.3} fontSize={size*.85} fontWeight="bold" stroke="none" textAnchor="middle">?</text>;
  if (what === "menu") return <path d="M-25 0l25-24 25 24v25h-50Z" />;
  if (what === "mati" || what === "kosong") return null;
  return <g transform={`scale(${size/72}) translate(-36 -36)`}>
    <image href="/foto/moci.png" width="72" height="72" />
    {what !== "asli" && <path d="M58 0l6 14 16 1-12 10 4 16-14-9-14 9 4-16-12-10 16-1Z" strokeWidth="2" fill="var(--signal)" />}
    {what === "hati" && <path d="M12 76C-22 54-8 34 12 47C32 34 46 54 12 76Z" strokeWidth="2" fill="var(--accent)" />}
  </g>;
}

/** The phone and its storage at one moment. */
export function scene(screen: Content, saved: Content): Display {
  return {
    art: <>
      <g transform="translate(43 0)"><Phone dead={screen === "mati"}><g transform="translate(57 89)"><Inside what={screen} size={68} /></g></Phone></g>
      <rect x="236" y="20" width="136" height="136" rx="10" fill="var(--accent)" />
      <rect x="254" y="38" width="100" height="100" fill={saved === "tertutup" ? "var(--accent)" : "var(--text)"} />
      <g transform="translate(304 88)"><Inside what={saved} size={76} /></g>
    </>,
    label: `Layar HP: ${nameOf(screen)}. Penyimpanan: ${nameOf(saved)}.`,
    legend: ["Layar HP", "Penyimpanan"],
  };
}

export type Moment = { did: string; at?: string; screen: Content; saved: Content };
/** What was on the screen and in the storage after each thing that happened. */
export function history(moments: Moment[], open = true): Display {
  const rows = moments.map(one => [one.screen, open ? one.saved : "tertutup" as const] as const);
  return {
    view: `0 0 ${102 + 84*moments.length} 184`,
    art: <>
      {["Layar", "Simpanan"].map((name, i) => <text key={name} x="0" y={90 + 70*i} fontSize="20" fontWeight="bold" stroke="none">{name}</text>)}
      {moments.map(({ did, at }, column) => <g key={did + at} transform={`translate(${140 + 84*column} 0)`}>
        {at && <text y="21" fontSize="26" fontWeight="bold" stroke="none" textAnchor="middle">{at}</text>}
        <text y={at ? 43 : 36} fontSize={at ? 21 : 24} fontWeight="bold" stroke="none" textAnchor="middle">{did}</text>
        {rows[column]!.map((what, row) => <g key={row} transform={`translate(0 ${82 + 70*row})`}>
          <rect x="-40" y="-32" width="80" height="64" rx="5" strokeWidth="3" fill={what === "mati" ? "var(--panel)" : row ? "var(--accent)" : "var(--text)"} />
          <Inside what={what} size={52} />
        </g>)}
      </g>)}
    </>,
    label: moments.map(({ did, at }, i) => `${at ? at + " " : ""}${did}. Layar ${nameOf(rows[i]![0])}, penyimpanan ${nameOf(rows[i]![1])}.`).join(" "),
    legend: ["Riwayat"],
  };
}

/** What a wrong choice believes. The numbers stay out, so the notes can see the same belief come back in another round. */
const beliefs = {
  layar: ["Yang tampil di layar bisa dibuka lagi walau belum disimpan.", "Yang bisa dibuka lagi hanya yang selesai disimpan."],
  tutup: ["Menutup galeri menghapus foto yang tersimpan.", "Menutup galeri hanya menutup tampilannya."],
  mati: ["HP mati menghapus yang sudah disimpan.", "Yang selesai disimpan tetap ada tanpa listrik."],
  asli: ["Setelah HP mati, foto asli selalu kembali.", "Yang muncul adalah versi terakhir yang selesai disimpan."],
  sebentar: ["Bintang bertahan karena HP cuma mati sebentar.", "Yang selesai disimpan tetap ada, berapa pun lamanya HP mati."],
  ingat: ["Layar mengingat foto terakhir walau HP mati.", "Layar kosong saat HP mati. Galeri membaca lagi dari penyimpanan."],
  otomatis: ["Simpan otomatis aktif, jadi edit terakhir pasti tersimpan.", "Edit sesudah penyimpanan terakhir bisa hilang. Tunggu tanda selesainya."],
  terlambat: ["Edit sebelum penyimpanan otomatis tidak ikut tersimpan.", "Semua edit sebelum penyimpanan selesai ikut tersimpan."],
  pertama: ["Kata yang ditulis lebih dulu yang tersimpan.", "Urutan kata tidak menentukan. Yang menentukan adalah kapan Simpan selesai."],
  terakhir: ["Kata yang ditulis terakhir menentukan isi catatan.", "Yang menentukan adalah kapan Simpan selesai."],
  habis: ["Saat baterai habis menentukan isi catatan.", "Yang menentukan adalah kapan Simpan selesai."],
  baru: ["Catatan hilang karena masih baru.", "Catatan baru pun bertahan kalau selesai disimpan."],
  cepat: ["Catatan hilang karena baterai terlalu cepat habis.", "Aplikasi yang menunggu diminta tidak menyimpan sendiri, berapa pun lamanya."],
} as const;
/** The right choice has a label only. A wrong one says what does not fit here, and which belief it shows. */
export type Choice = [label: string] | [label: string, wrong: string, belief: keyof typeof beliefs];
export const judge = (belief?: keyof typeof beliefs) => belief ? { thought: beliefs[belief][0], truth: beliefs[belief][1] } : "correct" as const;
export type Round = {
  ask: string; more?: string; task: string; says: string; before: Display;
  choices: Choice[];
  after: Display; found: string; why: string;
};
type Quiz = { rounds: Round[]; hint: [ask: string, more: string]; need?: number; done: (turn: number, misses: number) => Experiment };
/**
 * Every miss leads to the next round, and neighbours have different answers. With `need: 2` the same button every
 * time never gets through. Switching every time does, but only for someone whose first guess was right.
 */
export function quiz(all: Quiz, turn = 0, misses = 0, streak = 0, hinted = false): Experiment {
  const { rounds, hint, need = 1, done } = all, round = rounds[turn % rounds.length]!;
  return {
    feedback: "guess", ask: round.ask, more: round.more, task: round.task, says: round.says, display: round.before,
    moves: [
      ...round.choices.map(([label, wrong, belief]) => ({
        label, assessment: judge(belief),
        next: (): Experiment => ({
          ask: round.found, more: wrong ?? round.why, display: round.after, says: wrong ? "Lho, kok begitu?" : "Pas!",
          moves: [wrong ? { label: "Coba keadaan lain", next: () => quiz(all, turn+1, misses+1, 0, hinted) }
            : streak+1 < need ? { label: "Coba keadaan lain", next: () => quiz(all, turn+1, misses, streak+1, hinted) }
            : { label: "Lanjut", next: () => done(turn, misses) }],
        }),
      })),
      ...(misses >= 2 && !hinted ? [{ label: "Minta petunjuk", assessment: "hint" as const, next: (): Experiment => ({
        ask: hint[0], more: hint[1], display: round.before, says: "Pelan-pelan.",
        moves: [{ label: "Coba lagi", next: () => quiz(all, turn, misses, streak, true) }],
      }) }] : []),
    ],
  };
}

const opened = { more: "Galeri dibuka lagi.", task: "Apa isinya?" };
const gallery: Quiz = {
  need: 2, hint: ["Bedakan yang tampil di layar dan yang masuk penyimpanan.", "Galeri mengambil foto dari penyimpanan. Apakah Simpan sempat selesai?"],
  rounds: [
    { ask: "Dini menutup aplikasi sebelum menekan Simpan.", ...opened, says: "Tadi fotonya ada.", before: scene("menu", "tertutup"),
      choices: [["Foto Moci", "Foto tadi baru tampil di layar. Dini belum memasukkannya ke penyimpanan.", "layar"], ["Kosong"]],
      after: scene("kosong", "kosong"), found: "Galeri kosong.", why: "Aplikasi ini hanya menyimpan saat diminta. Foto tadi baru tampil di layar." },
    { ask: "Dini memotret lagi dan menekan Simpan sampai selesai. Lalu ia menutup galeri.", ...opened, says: "Kali ini kusimpan.", before: scene("menu", "tertutup"),
      choices: [["Foto Moci"], ["Kosong", "Menutup galeri hanya menutup tampilannya. Foto di penyimpanan tidak ikut terhapus.", "tutup"]],
      after: scene("asli", "asli"), found: "Foto Moci muncul lagi.", why: "Galeri membacanya dari penyimpanan. Menutup galeri tidak menghapus foto." },
    { ask: "Di HP lain yang masih kosong, Moci dipotret. HP mati sebelum Simpan ditekan.", more: "HP dinyalakan dan galeri dibuka.", task: "Apa isinya?", says: "Baterainya habis.", before: scene("mati", "tertutup"),
      choices: [["Foto Moci", "Layar tidak menyimpan apa-apa. Saat HP mati, foto yang hanya tampil di sana hilang.", "layar"], ["Kosong"]],
      after: scene("kosong", "kosong"), found: "Galeri kosong.", why: "Foto itu belum masuk penyimpanan saat HP mati." },
    { ask: "Di HP lain, foto Moci selesai disimpan. Sesudah itu HP mati.", more: "HP dinyalakan dan galeri dibuka.", task: "Apa isinya?", says: "Mati lagi.", before: scene("mati", "tertutup"),
      choices: [["Foto Moci"], ["Kosong", "HP mati tidak mengosongkan penyimpanan. Foto yang selesai disimpan tetap ada.", "mati"]],
      after: scene("asli", "asli"), found: "Foto Moci muncul lagi.", why: "Penyimpanan tetap menyimpan foto walau HP mati." },
  ],
  done: () => ({
    ask: "Foto di layar dan foto di penyimpanan adalah dua hal berbeda.", more: "Untuk tahu apa yang bisa dibuka lagi, periksa penyimpanannya.",
    display: scene("asli", "asli"), says: "Sekarang aman.", complete: true,
  }),
};
const shoot = (): Experiment => ({
  ask: "Dini baru memotret Moci. Fotonya tampil di layar.", task: "Tutup aplikasinya, lalu tebak apa yang bisa dibuka lagi.",
  display: scene("asli", "tertutup"), says: "Lucu banget!", moves: [{ label: "Tutup aplikasi", next: () => quiz(gallery) }],
});

type Saved = "asli" | "bintang";
const restart = (did: string, saved: Saved) => {
  const display = history([{ did, screen: "bintang", saved }, { did: "Mati", screen: "mati", saved }, { did: "Nyala", screen: saved, saved }]);
  return { before: display, after: display, says: "Bandingkan barisnya." };
};
const cause: Quiz = {
  hint: ["Lihat baris bawah pada saat HP mati.", "Baris itu tidak berubah sampai HP menyala. Bandingkan dengan foto yang muncul."],
  rounds: [
    { ask: "Bintang ditempel, lalu HP mati dan dinyalakan lagi.", task: "Kenapa bintangnya hilang?", ...restart("Bintang", "asli"),
      choices: [
        ["HP mati menghapus edit", "Edit yang selesai disimpan tetap ada walau HP mati.", "mati"],
        ["Bintang belum tersimpan"],
        ["Foto asli selalu kembali", "Foto asli muncul karena itu isi penyimpanannya. Isi yang lain akan memunculkan foto yang lain.", "asli"],
      ],
      found: "Saat HP mati, penyimpanan hanya berisi foto asli.", why: "Bintang baru ada di layar, dan layar kosong saat HP mati." },
    { ask: "Simpan ditekan, lalu HP mati dan dinyalakan lagi.", task: "Kenapa bintangnya bertahan?", ...restart("Simpan", "bintang"),
      choices: [
        ["HP mati cuma sebentar", "Lamanya tidak berpengaruh. Penyimpanan tidak perlu listrik untuk mempertahankan isinya.", "sebentar"],
        ["Layar mengingat fotonya", "Layar gelap waktu HP mati. Ia mendapat foto lagi dari baris bawah.", "ingat"],
        ["Bintang sudah tersimpan"],
      ],
      found: "Saat HP mati, penyimpanan sudah berisi foto berbintang.", why: "Galeri membaca isi penyimpanan untuk menampilkan foto lagi." },
  ],
  done: () => ({
    ask: "Yang muncul lagi adalah isi penyimpanan, bukan yang terakhir tampil di layar.", more: "Batal, tutup dan mati tidak mengubah isinya. Simpan yang mengubahnya.",
    display: scene("bintang", "bintang"), says: "Simpan dulu, ya.", complete: true,
  }),
};
const edit = (): Experiment => ({
  ask: "Foto asli sudah tersimpan. Dini menempel bintang.", task: "Pilih tindakan, lalu lihat isi penyimpanan.",
  display: scene("bintang", "asli"), says: "Moci dapat bintang!",
  moves: [
    { label: "Batalkan edit", next: () => ({
      feedback: "seen", ask: "Edit dibatalkan. Layar menampilkan foto asli.", more: "Penyimpanan sama seperti tadi.", task: "Coba tindakan lain, atau cari sebabnya.",
      display: scene("asli", "asli"), says: "Balik lagi!", moves: after,
    }) },
    { label: "Simpan edit", next: () => ({
      feedback: "seen", ask: "Penyimpanan ikut berubah.", task: "Sekarang matikan HP untuk mengujinya.",
      display: scene("bintang", "bintang"), says: "Sudah kusimpan.", moves: [{ label: "Matikan HP", next: () => off("bintang") }],
    }) },
    { label: "Matikan HP", next: () => off("asli") },
  ],
});
const after = [{ label: "Ulangi dari awal", next: edit }, { label: "Cari sebabnya", next: () => quiz(cause) }];
const off = (saved: Saved): Experiment => ({
  feedback: "seen", ask: "HP mati. Layarnya gelap.", task: "Nyalakan lagi untuk melihat foto mana yang muncul.",
  display: scene("mati", saved), says: "Gelap.", moves: [{ label: "Nyalakan HP", next: () => ({
    feedback: "seen", ask: `Galeri menampilkan ${nameOf(saved)}.`, task: "Coba tindakan lain, atau cari sebabnya.",
    display: scene(saved, saved), says: saved === "asli" ? "Bintangnya mana?" : "Masih ada!", moves: after,
  }) }],
});

export const SimpanKejadian = trials("kejadian", 1, shoot, edit);
