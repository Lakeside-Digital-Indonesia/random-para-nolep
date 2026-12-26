import type { Display, Experiment } from "../../lessons/Experiment";
import { picture, trials } from "../../lessons/dasar";

const CAMERA = 3;
type Camera = "open" | "waiting";
type Desk = { camera?: Camera; freed?: "G" | "M"; look?: "G" | "M" };

/** Every app keeps its own places, so what comes free is seen where it was. This part has no name for the boxes yet. */
function desk(game: boolean, music: boolean, { camera, freed, look }: Desk = {}): Display {
  const owners = "GGGGMM  ".split("");
  const work = owners.map(owner => owner === "G" && game || owner === "M" && music ? owner : "");
  const free = work.filter(app => !app).length, missing = camera === "waiting" ? CAMERA - free : 0;
  let left = camera ? CAMERA : 0;
  const boxes = work.map((app, i) => app ? { app, waits: false, fresh: false } :
    left-- > 0 ? { app: "K", waits: camera === "waiting", fresh: false } : { app: "", waits: false, fresh: owners[i] === freed });
  for (let i = 0; i < missing; i++) boxes.push({ app: "K", waits: true, fresh: false });
  const running = [game && "Game 4", music && "Musik 2", camera === "open" && "Kamera 3"].filter(Boolean).join(", ");
  return {
    ...picture(<>
      {boxes.map(({ app, waits, fresh }, i) => {
        const outside = i >= 8, lit = look && app === look;
        return <g key={i} transform={outside ? "translate(392 100) rotate(7)" : `translate(${34 + i%4*84} ${12 + Math.floor(i/4)*84})`}>
          <rect width="74" height="74" rx="8" strokeDasharray={waits || fresh ? "9 7" : undefined}
            fill={lit ? "var(--tone-hint)" : !app || waits ? "var(--text)" : app === "M" ? "var(--muted)" : "var(--accent)"} />
          <text x="37" y="52" fontSize="42" fontWeight="bold" stroke="none" textAnchor="middle">{fresh ? "+" : app}</text>
        </g>;
      })}
      {missing > 0 && <path d="M376 92v86" strokeWidth="6" />}
    </>, "8 kotak kerja. " + (running ? running + ", " : "") + "kosong " + (free - (camera === "open" ? CAMERA : 0)) + "." +
      (missing ? " Kamera belum muat, kurang " + missing + "." : "")),
    legend: [game && "G game", music && "M musik", camera && "K kamera", freed && "+ baru kosong"].filter(item => typeof item === "string"),
    ...(missing > 0 && { view: "0 0 490 180" }),
  };
}

function start(): Experiment {
  return {
    ask: "Dini mau foto sambil dengar lagu. Kamera perlu 3 kotak kerja.",
    more: "HP di simulasi ini punya 8 kotak.", task: "Tekan “Buka kamera” dan lihat apa yang terjadi.",
    display: desk(true, true), says: "Senyum, Moci!",
    moves: [{ label: "Buka kamera", next: full }],
  };
}

function full(): Experiment {
  return {
    feedback: "seen", mood: "Kaget",
    ask: "Kamera nggak muat. Ia perlu 3 kotak, yang kosong cuma 2.",
    task: "Cari tahu dulu siapa yang memakai kotak lainnya.",
    display: desk(true, true, { camera: "waiting" }), says: "Kok nggak bisa?",
    moves: [
      { label: "Periksa game", next: () => inspect("G") },
      { label: "Periksa musik", next: () => inspect("M") },
      { label: "Atur aplikasi", next: () => adjust(true, true) },
    ],
  };
}

/** What the boxes hold. Which app has to go is left to the learner. */
function inspect(app: "G" | "M"): Experiment {
  const game = app === "G";
  return {
    ask: game ? "Game memakai 4 kotak untuk data arena, pemain, suara dan skor." : "Musik memakai 2 kotak untuk data lagu yang diputar dan daftar lagunya.",
    more: "Selama aplikasinya terbuka, datanya tetap menempati kotak itu.",
    display: desk(true, true, { look: app }), says: game ? "Banyak juga isinya." : "Laguku di situ.",
    moves: [
      { label: game ? "Periksa musik" : "Periksa game", next: () => inspect(game ? "M" : "G") },
      { label: "Atur aplikasi", next: () => adjust(true, true) },
    ],
  };
}

function adjust(game: boolean, music: boolean, freed?: "G" | "M"): Experiment {
  return {
    ask: "Dini mau foto sambil dengar lagu. Kamera perlu 3 kotak.",
    task: "Atur game dan musik, lalu tekan “Buka kamera” kalau sudah siap.",
    display: desk(game, music, { freed }), says: "Enaknya gimana?",
    moves: [
      { label: game ? "Tutup game" : "Buka game", next: () => adjust(!game, music, game ? "G" : undefined) },
      { label: music ? "Hentikan musik" : "Putar musik", next: () => adjust(game, !music, music ? "M" : undefined) },
      { label: "Buka kamera", next: () => game && music ? full() : guess(game, music) },
    ],
  };
}

function guess(game: boolean, music: boolean): Experiment {
  const free = 8 - (game ? 4 : 0) - (music ? 2 : 0), left = free - CAMERA;
  // One forgets the camera, the other forgets the app that still runs. With nothing running, the other still counts the music.
  const other = game || music ? 8 - CAMERA : left - 2;
  return {
    feedback: "guess",
    ask: "Kamera akan memakai 3 kotak yang kosong.",
    more: "Hitung dulu.", task: "Sesudah kamera terbuka, berapa kotak yang masih kosong?",
    display: desk(game, music), says: "Tebak dulu, yuk.",
    moves: [left, free, other].sort((a, b) => a - b).map(n => ({
      label: n + " kotak", next: () => opened(game, music, n, free),
      assessment: n === left ? "correct" as const : {
        thought: "Dari " + free + " kotak kosong, sesudah kamera terbuka tersisa " + n + ".",
        truth: "Kamera memakai 3 kotak, jadi " + free + " - 3 = " + left + ".",
      },
    })),
  };
}

function opened(game: boolean, music: boolean, n: number, free: number): Experiment {
  return {
    ask: "Dugaanmu " + n + ". Tadi kosong " + free + ", kamera (K) memakai 3, jadi sisa " + (free - CAMERA) + ".",
    more: "Kamera sudah terbuka.", task: "Apa keinginan Dini sudah terpenuhi semua?",
    display: desk(game, music, { camera: "open" }), says: "Kameranya nyala!",
    moves: [{ label: "Cek lagunya", next: () => check(game, music) }],
  };
}

function check(game: boolean, music: boolean): Experiment {
  const display = desk(game, music, { camera: "open" });
  if (!music) return {
    feedback: "seen", mood: "Kaget",
    ask: "Ruangnya cukup buat kamera, tapi lagunya berhenti.",
    more: "Dini mau foto sambil dengar lagu.", task: "Coba atur lagi aplikasinya.",
    display, says: "Yah, sepi.",
    moves: [{ label: "Atur lagi", next: () => adjust(game, music) }],
  };
  return {
    feedback: "right",
    ask: "Game melepas 4 kotak. Kamera muat dan musik (M) tetap jalan.",
    more: "Menghentikan musik juga memberi cukup ruang, tapi Dini jadi foto tanpa lagu.",
    display, says: "Siap foto!", complete: true,
  };
}

export const MemoriKejadian = trials("kejadian", 1, start);
