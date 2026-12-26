import type { ReactNode } from "react";
import { type Display, type Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { hp, type Rule } from "./nurut-kejadian";

/** A guess is judged when + has been pressed, not when it is made. */
function press(guess: string, where: string, display: Display, result: () => Experiment): Experiment {
  return {
    feedback: "guess",
    ask: "Dugaanmu: " + guess + ". " + where,
    task: "Tekan + untuk membuktikannya. Perhatikan angka Suara dan Foto.",
    display, says: "Kita buktikan.",
    moves: [{ label: "Tekan +", next: result }],
  };
}

/** 1/4. Twice Dini wants one thing and the phone does another, so what she wants cannot be what decides. */
function wish(): Experiment {
  const display = hp({ app: "kamera", volume: 3, photos: 1 });
  const shot = (ok: boolean): Experiment => ({
    feedback: ok ? "right" : "wrong", mood: "Kaget",
    ask: "Foto bertambah dari 1 jadi 2. Suara tetap 3.",
    task: (ok ? "Dini ingin lagu lebih keras, tapi HP memotret." : "Suara tidak naik, walau itu yang Dini inginkan.") + " Sekarang buka lagu dan uji tombol yang sama.",
    display: hp({ app: "kamera", volume: 3, photos: 2 }, { gained: "photos" }), says: "Lho, malah motret.",
    moves: [{ label: "Buka lagu", next: yawn }],
  });
  return {
    feedback: "guess",
    ask: "Kamera masih terbuka. Kali ini Dini ingin lagunya lebih keras, lalu menekan +.",
    task: "Tebak dulu sebelum mencoba. Apa yang berubah?",
    display, says: "Kerasin, dong.",
    moves: [
      { label: "Suara naik", assessment: {
        thought: "Dini ingin lagu lebih keras saat kamera terbuka, jadi tombol + menaikkan suara.",
        truth: "Yang terbuka kamera, jadi HP memotret. Foto jadi 2 dan suara tetap 3.",
      }, next: () => press("suara naik", "Kamera masih terbuka.", display, () => shot(false)) },
      { label: "Foto bertambah", assessment: "correct", next: () => press("foto bertambah", "Kamera masih terbuka.", display, () => shot(true)) },
    ],
  };
}

function yawn(): Experiment {
  const display = hp({ app: "lagu", volume: 3, photos: 2 });
  const louder = (ok: boolean): Experiment => ({
    feedback: ok ? "right" : "wrong", mood: "Kaget",
    ask: "Suara naik dari 3 ke 4. Foto tetap 2.",
    task: (ok ? "Dini ingin memotret, tapi HP menaikkan suara." : "Foto tidak bertambah, walau itu yang Dini inginkan.") + " Dua kali hasilnya bukan yang ia mau.",
    display: hp({ app: "lagu", volume: 4, photos: 2 }, { gained: "volume" }), says: "Mocinya keburu pergi.",
    moves: [{ label: "Cari sebabnya", next: () => decides() }],
  });
  return {
    feedback: "guess",
    ask: "Lagu terbuka lagi. Moci menguap lucu dan Dini ingin memotretnya, lalu menekan +.",
    task: "Tebak lagi. Apa yang berubah?",
    display, says: "Cepat, foto!",
    moves: [
      { label: "Suara naik", assessment: "correct", next: () => press("suara naik", "Lagu masih terbuka.", display, () => louder(true)) },
      { label: "Foto bertambah", assessment: {
        thought: "Dini ingin memotret saat lagu terbuka, jadi tombol + mengambil foto.",
        truth: "Yang terbuka lagu, jadi HP menaikkan suara. Suara jadi 4 dan foto tetap 2.",
      }, next: () => press("foto bertambah", "Lagu masih terbuka.", display, () => louder(false)) },
    ],
  };
}

/** `slip` says what was wrong with the reason just picked. */
function decides(slip?: string): Experiment {
  return {
    ask: slip ?? "Di kamera fotonya bertambah. Di lagu suaranya naik. Dua-duanya bukan yang Dini mau.",
    task: "Pilih yang menentukan hasil tombol +.",
    display: hp({ app: "lagu", volume: 4, photos: 2 }), says: slip ? "Bukan itu, ya." : "Terus siapa yang nentuin?",
    moves: [
      { label: "Keinginan Dini", assessment: {
        thought: "Hasil tombol + ditentukan oleh keinginan Dini.",
        truth: "Dini ingin lagu lebih keras tapi HP memotret, lalu ingin memotret tapi suaranya yang naik. Keinginannya tidak sampai ke HP.",
      }, next: () => decides("Dua kali Dini ingin satu hal, dan dua kali HP melakukan hal lain.") },
      { label: "Tombol + punya satu tugas", assessment: {
        thought: "Tombol + hanya punya satu tugas, apa pun yang sedang terbuka.",
        truth: "Tombol yang sama memotret saat kamera terbuka dan menaikkan suara saat lagu terbuka.",
      }, next: () => decides("Tombol yang sama tadi memotret, lalu menaikkan suara. Itu dua tugas.") },
      { label: "Aplikasi yang terbuka", assessment: "correct", next: () => ({
        ask: "Saat + ditekan, yang sampai ke HP hanya sinyal listrik dari tombol itu. HP tidak tahu maunya Dini.",
        task: "Aplikasi yang terbuka menentukan langkah HP sesudahnya. Langkah itu disebut [instruksi].",
        display: hp({ app: "lagu", volume: 4, photos: 2 }, { camera: "foto" }), says: "Oh, tergantung aplikasinya.", complete: true,
      }) },
    ],
  };
}

/** 2/4. The screen is out of sight, so the instruction that ran has to be read from the two counts. */
function pocket(): Experiment {
  return {
    ask: "HP masuk saku. Dini menekan + tanpa melihat layarnya.",
    task: "Tekan +, lalu bandingkan angka Suara dan Foto dengan yang sekarang.",
    display: hp({ app: null, volume: 4, photos: 2 }, { camera: "foto" }), says: "Tadi buka apa, ya?",
    moves: [{ label: "Tekan +", next: () => ran() }],
  };
}

function ran(slip?: string): Experiment {
  return {
    feedback: slip ? undefined : "seen",
    ask: slip ?? "Suara tetap 4. Foto bertambah dari 2 jadi 3.",
    task: "Layarnya belum kelihatan. Pilih instruksi yang baru saja dijalankan HP.",
    display: hp({ app: null, volume: 4, photos: 3 }, { camera: "foto", gained: "photos" }), says: "Yang mana, nih?",
    moves: [
      { label: "Instruksi lagu", assessment: {
        thought: "Foto bertambah dan suara tetap, jadi HP menjalankan instruksi lagu.",
        truth: "Instruksi lagu menaikkan suara, padahal suara tetap 4. Yang bertambah foto, jadi instruksi kamera yang dijalankan.",
      }, next: () => ran("Instruksi lagu menaikkan suara. Suaranya tetap 4, fotonya yang bertambah.") },
      { label: "Instruksi kamera", assessment: "correct", next: () => ({
        ask: "Yang terbuka ternyata kamera.",
        task: "Ikuti angka di gambar: 1 HP mendeteksi tombol +, 2 kamera menjalankan instruksinya, 3 foto jadi 3. Suara tetap, karena instruksi lagu tidak dijalankan.",
        display: hp({ app: "kamera", volume: 4, photos: 3 }, { camera: "foto", gained: "photos", trace: "kamera" }), says: "Pantas fotonya nambah.", complete: true,
      }) },
      { label: "Dua-duanya", assessment: {
        thought: "Sekali + ditekan, HP menjalankan instruksi lagu dan instruksi kamera sekaligus.",
        truth: "Kalau dua-duanya dijalankan, suara ikut naik. Suara tetap 4, jadi hanya instruksi kamera yang dijalankan.",
      }, next: () => ran("Kalau dua-duanya dijalankan, suara ikut naik. Suaranya tetap 4.") },
    ],
  };
}

/** 3/4. Another photo is what the phone did with the instruction that was kept, so it is shown as a result and not as a mistake. */
function swap(): Experiment {
  const camera = (rule: Rule, photos = 3, zoom = false) => hp({ app: "kamera", volume: 4, photos, zoom }, { camera: rule });
  const test = (rule: Rule): Experiment => ({
    feedback: "guess",
    ask: rule === "zoom" ? "Instruksi + di kamera sekarang: perbesar gambar." : "Instruksi + di kamera tetap: ambil foto.",
    task: "Tekan + untuk mengujinya. Perhatikan layar HP dan angka Foto.",
    display: camera(rule), says: "Coba, ya.",
    moves: [{ label: "Tekan +", next: () => rule === "zoom" ? {
      feedback: "right",
      ask: "Moci terlihat lebih besar. Foto tetap 3.",
      task: "Tombol dan sinyalnya sama. Yang kamu ganti instruksi kamera, jadi hasilnya ikut berganti. Di HP lain, + di kamera bisa punya instruksi yang berbeda sejak awal.",
      display: hp({ app: "kamera", volume: 4, photos: 3, zoom: true }, { camera: "zoom", trace: "kamera" }), says: "Kelihatan jelas!", complete: true,
    } : {
      feedback: "seen", mood: "Bingung",
      ask: "HP memotret lagi. Foto jadi 4, dan Moci di layar sama besarnya.",
      task: "HP menjalankan instruksi yang kamu pilih. Hapus foto tambahan itu, lalu pilih instruksi lain.",
      display: hp({ app: "kamera", volume: 4, photos: 4 }, { camera: "foto", gained: "photos" }), says: "Masih kecil…",
      moves: [{ label: "Hapus dan pilih lagi", next: swap }],
    } }],
  });
  return {
    ask: "Dini ingin melihat kacamata Moci lebih dekat, tanpa menambah foto.",
    task: "Pilih instruksi untuk tombol + di kamera.",
    display: camera("foto"), says: "Kacamatanya mana?",
    moves: [
      { label: "Ambil foto", next: () => test("foto") },
      { label: "Perbesar gambar", assessment: "correct", next: () => test("zoom") },
    ],
  };
}

/** 4/4. The instruction of one app was changed. Does the other one follow? */
function back(): Experiment {
  const display = hp({ app: "lagu", volume: 4, photos: 3 });
  const louder = (ok: boolean): Experiment => ({
    feedback: ok ? "right" : "wrong",
    ask: "Suara naik dari 4 ke 5. Foto tetap 3, dan tidak ada yang membesar.",
    task: (ok ? "" : "Suaranya tetap naik. ") + "Yang kamu ganti hanya instruksi kamera. Instruksi lagu tidak ikut berubah.",
    display: hp({ app: "lagu", volume: 5, photos: 3 }, { camera: "zoom", gained: "volume", trace: "lagu" }), says: "Makin kencang!",
    moves: [{ label: "Coba kasus lain", next: notes }],
  });
  return {
    feedback: "guess",
    ask: "Instruksi + di kamera sudah kamu ganti. Dini kembali ke lagu dan menekan +.",
    task: "Tebak dulu. Apa yang terjadi pada suara?",
    display, says: "Balik ke lagu!",
    moves: [
      { label: "Suara naik ke 5", assessment: "correct", next: () => press("suara naik ke 5", "Lagu terbuka.", display, () => louder(true)) },
      { label: "Suara tetap 4", assessment: {
        thought: "Sesudah instruksi + di kamera diganti jadi perbesar gambar, tombol + di lagu tidak lagi menaikkan suara.",
        truth: "Yang diganti hanya instruksi kamera. Di lagu, + tetap menaikkan suara dari 4 ke 5.",
      }, next: () => press("suara tetap 4", "Lagu terbuka.", display, () => louder(false)) },
    ],
  };
}

type Chat = "kirim" | "baris";
/** Lines in the notes, messages sent in the chat, and lines in the box where the next one is typed. */
type Desk = { notes: number; sent: number; draft: number };
type Shown = { gained?: keyof Desk; rules?: Chat; look?: boolean };
const enter = { kirim: "kirim", baris: "baris baru" };

/** Nothing leaves this drawing: the chat is two counts and a box. */
function desk({ notes, sent, draft }: Desk, { gained, rules, look }: Shown = {}): Display {
  const pane = (x: number, name: string, count: string, rule: string | false, inside: ReactNode) => <g transform={`translate(${x} 6)`}>
    <rect width="198" height="168" rx="5" fill="var(--text)" strokeWidth="3" />
    <rect width="198" height="30" rx="5" strokeWidth="3" />
    <g stroke="none" fill="var(--text)" fontSize="19">
      <text x="9" y="22" fontWeight="bold">{name}</text>
      <text x="189" y="22" textAnchor="end">{count}</text>
    </g>
    {rule && <g>
      <rect y="30" width="198" height="24" strokeWidth="3" fill={look ? "var(--tone-hint)" : "var(--accent)"} />
      <text x="99" y="48" fontSize="17" fontWeight="bold" stroke="none" textAnchor="middle">{"Enter: " + rule}</text>
      {look && <path d="M8 35l10 7-10 7z" stroke="none" />}
    </g>}
    {inside}
  </g>;
  const fresh = (x: number, y: number) => <text x={x} y={y} fontSize="18" fontWeight="bold" stroke="none" textAnchor="middle">+</text>;
  const typed = Math.min(draft, 2), box = 152 - typed*17;
  return {
    art: <>
      {pane(6, "Catatan", notes + " baris", !!rules && enter.baris, Array.from({ length: notes }, (_, i) => {
        const added = gained === "notes" && i === notes-1;
        return <g key={i} transform={`translate(12 ${64+i*21})`}>
          <rect width={added ? 174 : [130, 96, 150, 110][i%4]} height={added ? 16 : 13} rx="3" strokeWidth={added ? 3 : 0}
            strokeDasharray={added ? "6 5" : undefined} fill={added ? "var(--text)" : undefined} />
          {added && fresh(87, 14)}
        </g>;
      }))}
      {pane(216, "Obrolan", sent + " pesan", !!rules && enter[rules], <>
        {Array.from({ length: sent }, (_, i) => {
          const added = gained === "sent" && i === sent-1;
          return <g key={i} transform={`translate(${added ? 96 : [86, 112, 96][i%3]} ${60+i*21})`}>
            <rect width={added ? 90 : [100, 74, 90][i%3]} height="16" rx="6" strokeWidth="3"
              strokeDasharray={added ? "6 5" : undefined} fill={added ? "var(--text)" : "var(--accent)"} />
            {added && fresh(45, 14)}
          </g>;
        })}
        <rect x="8" y={box} width="182" height={typed*17+8} rx="4" strokeWidth="3" fill="var(--text)" />
        {Array.from({ length: typed }, (_, i) => {
          const added = gained === "draft" && i === typed-1;
          return <g key={i} transform={`translate(15 ${box+6+i*17})`}>
            {added ? fresh(84, 13) : <rect width="96" height="11" rx="3" strokeWidth="0" />}
            {added && <rect width="168" height="13" rx="3" strokeWidth="2" strokeDasharray="6 5" fill="none" />}
          </g>;
        })}
      </>)}
    </>,
    label: "Catatan " + notes + " baris" + (gained === "notes" ? ", tadi " + (notes-1) : "") + ". Obrolan " + sent + " pesan terkirim" +
      (gained === "sent" ? ", tadi " + (sent-1) : "") + ", kotak ketik " + draft + " baris" + (gained === "draft" ? ", tadi " + (draft-1) : "") + "." +
      (rules ? " Enter di catatan: " + enter.baris + ". Enter di obrolan: " + enter[rules] + "." : ""),
    legend: ["Catatan " + notes + " baris", "Terkirim " + sent],
  };
}

function notes(): Experiment {
  return {
    ask: "Kasus lain. Dini menulis di catatan dan di obrolan. Dua-duanya memakai tombol Enter.",
    task: "Tekan Enter di catatan dulu. Obrolan ini tiruan, jadi tidak ada pesan yang benar-benar terkirim.",
    display: desk({ notes: 2, sent: 1, draft: 1 }), says: "Nulis daftar belanja.",
    moves: [{ label: "Enter di catatan", next: () => ({
      feedback: "seen",
      ask: "Catatan dapat baris baru. Dari 2 jadi 3 baris.",
      task: "Tekan Enter di obrolan. Perhatikan jumlah pesan terkirim.",
      display: desk({ notes: 3, sent: 1, draft: 1 }, { gained: "notes" }), says: "Baris baru.",
      moves: [{ label: "Enter di obrolan", next: () => ({
        feedback: "seen", mood: "Kaget",
        ask: "Obrolan mengirim ketikan Dini. Pesan terkirim dari 1 jadi 2.",
        task: "Dini ingin menulis pesan dua baris. Ganti instruksi Enter di obrolan jadi baris baru.",
        display: desk({ notes: 3, sent: 2, draft: 1 }, { gained: "sent" }), says: "Eh, kekirim!",
        moves: [{ label: "Ganti instruksi obrolan", next: () => both(0) }],
      }) }],
    }) }],
  };
}

const start: Desk = { notes: 3, sent: 2, draft: 1 };
const guesses = { baris: "Dua-duanya baris baru", kirim: "Obrolan mengirim" };

/** The chat's instruction changes sides after every miss, so the other button is never the answer that is left. */
function both(misses: number, marked = false): Experiment {
  const chat: Chat = misses % 2 ? "kirim" : "baris", shown = marked ? { rules: chat, look: true } : {};
  const after: Desk = chat === "baris" ? { notes: 4, sent: 2, draft: 2 } : { notes: 4, sent: 3, draft: 1 };
  const result = (ok: boolean): Experiment => ({
    feedback: ok ? "right" : "wrong",
    ask: chat === "baris" ? "Obrolan dapat baris baru. Kotak ketik jadi 2 baris, pesan terkirim tetap 2." : "Obrolan mengirim ketikannya. Pesan terkirim dari 2 jadi 3.",
    task: ok ? "Dugaanmu cocok dengan dua hasil itu. Sekarang cari sebabnya."
      : "Obrolan menjalankan instruksinya yang sekarang: " + enter[chat] + ". Coba lagi dengan keadaan lain.",
    display: desk(after, { gained: chat === "baris" ? "draft" : "sent", rules: chat }), says: ok ? "Tuh, kan." : "Lho, kok gitu?",
    moves: ok ? [{ label: "Cari sebabnya", next: () => why(chat, after) }] : [{ label: "Coba lagi", next: () => both(misses+1, marked) }],
  });
  const tryIt = (pick: Chat): Experiment => ({
    feedback: "guess",
    ask: "Dugaanmu: " + guesses[pick].toLowerCase() + ".",
    task: "Tekan Enter di catatan untuk mulai membuktikannya.",
    display: desk(start, shown), says: "Kita buktikan.",
    moves: [{ label: "Enter di catatan", next: () => ({
      feedback: "guess",
      ask: "Catatan dapat baris baru. Dari 3 jadi 4 baris.",
      task: "Tekan Enter di obrolan. Perhatikan pesan terkirim dan kotak ketiknya.",
      display: desk({ ...start, notes: 4 }, { ...shown, gained: "notes" }), says: "Sekarang obrolan.",
      moves: [{ label: "Enter di obrolan", next: () => result(pick === chat) }],
    }) }],
  });
  return {
    feedback: "guess",
    ask: (misses ? "Tulisan kembali seperti tadi. " : "") + "Instruksi Enter di obrolan sekarang: " + enter[chat] + ".",
    task: "Tebak hasil Enter di catatan, lalu di obrolan.",
    display: desk(start, shown), says: marked ? "Catatan nggak diganti." : misses ? "Coba sekali lagi." : "Semoga nggak kekirim.",
    moves: [
      ...(["baris", "kirim"] as const).map(pick => ({
        label: guesses[pick], next: () => tryIt(pick),
        assessment: pick === chat ? "correct" as const : {
          thought: "Instruksi Enter di obrolan sekarang " + enter[chat] + ". Saat Enter ditekan: " + guesses[pick].toLowerCase() + ".",
          truth: chat === "baris" ? "Obrolan menjalankan instruksi barunya dan membuat baris baru. Pesan terkirim tetap 2."
            : "Obrolan menjalankan instruksinya yang sekarang dan mengirim. Pesan terkirim jadi 3.",
        },
      })),
      ...(misses >= 2 && !marked ? [{ label: "Minta petunjuk", assessment: "hint" as const, next: (): Experiment => ({
        ask: "Instruksi Enter di catatan tidak pernah diganti. Yang kamu ganti hanya milik obrolan.",
        task: "Baca instruksi tiap aplikasi di gambar, lalu tebak lagi.",
        display: desk(start, { rules: chat, look: true }), says: "Baca labelnya.",
        moves: [{ label: "Tebak lagi", next: () => both(misses, true) }],
      }) }] : []),
    ],
  };
}

function why(chat: Chat, now: Desk, slip?: string): Experiment {
  const same = chat === "baris", again = (text: string) => () => why(chat, now, text);
  return {
    feedback: slip ? undefined : null,
    ask: slip ?? (same ? "Enter membuat baris baru di catatan dan di obrolan." : "Enter membuat baris baru di catatan, tapi mengirim di obrolan."),
    task: "Pilih penjelasan yang cocok untuk dua hasil itu.",
    display: desk(now), says: "Kenapa bisa gitu?",
    moves: [
      same ? { label: "Semua aplikasi diganti", assessment: {
        thought: "Enter membuat baris baru di catatan dan di obrolan karena tombolnya diganti untuk semua aplikasi.",
        truth: "Yang diganti hanya instruksi Enter di obrolan. Catatan sudah membuat baris baru sebelum ada yang diganti.",
      }, next: again("Catatan sudah membuat baris baru sebelum ada yang diganti.") } : { label: "Enter punya satu tugas", assessment: {
        thought: "Enter hanya punya satu tugas, di aplikasi mana pun.",
        truth: "Tombol yang sama membuat baris baru di catatan dan mengirim di obrolan.",
      }, next: again("Enter membuat baris baru di catatan dan mengirim di obrolan. Itu dua tugas.") },
      { label: "HP tahu maunya Dini", assessment: {
        thought: "Hasil tombol Enter mengikuti yang Dini mau.",
        truth: "Waktu Dini ingin baris baru di obrolan, pesannya malah terkirim. HP hanya menerima sinyal bahwa Enter ditekan.",
      }, next: again("Dini ingin baris baru, tapi pesannya terkirim. Maunya tidak sampai ke HP.") },
      { label: "Tiap aplikasi punya instruksinya", assessment: "correct", next: () => ({
        ask: "Tombolnya satu, instruksinya milik tiap aplikasi.",
        task: "Kamu hanya mengganti instruksi obrolan, jadi catatan tidak ikut berubah. Di HP lain, tombol yang sama bisa punya instruksi berbeda.",
        display: desk(now, { rules: chat }), says: "Sekarang aku paham!", complete: true,
      }) },
    ],
  };
}

export const NurutCoba = trials("coba", 1, wish, pocket, swap, back);
