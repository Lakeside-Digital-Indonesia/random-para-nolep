import { Tag } from "../toys/Code";
import { Mini } from "../toys/Mini";
import type { Question } from "./Ingat";
import type { Turn } from "./Langkah";
import { type Card, Try } from "./Teori";

export const onlineCards: Card[] = [
  {
    name: "Server yang membagikan",
    text: "File di laptopmu biasanya cuma bisa dibuka dari laptopmu. Biar orang lain bisa, file-nya ditaruh di [server]. Dia menerima [request] lewat internet, lalu mengirim [response].",
    code: "browser   minta menu.html\nserver    kirim menu.html",
    rule: "[Browser] meminta, server membalas.",
    Demo: () => <Try label="Letak file" options={[["laptop", "File di laptop"], ["server", "File di server"]]}>{(where) => <><p>Laptopmu: <b>kebuka</b></p><p>HP temanmu: <b>{where === "server" ? "kebuka" : "nggak bisa"}</b></p><p className="verdict-note" data-ok={where === "server" || undefined}>{where === "server" ? "Bisa dibuka siapa saja" : "Cuma buat kamu"}</p></>}</Try>,
  },
  {
    name: "Domain itu nama web",
    text: "Server sebenarnya punya alamat berupa nomor. [Domain] dibuat supaya orang cukup ingat nama. [DNS] yang mencarikan nomornya.",
    code: "kopi-raka.contoh   203.0.113.7",
    rule: "Nama nggak ketemu? Cek ejaannya, lalu cek domain-nya tersambung ke mana.",
    Demo: () => <Try label="Isi DNS" options={[["ada", "Sudah tersambung"], ["kosong", "Belum tersambung"]]}>{(state) => <><p>Tanya: kopi-raka.contoh?</p><p>Jawab: <b>{state === "ada" ? "203.0.113.7" : "nggak tahu"}</b></p><p className="verdict-note" data-ok={state === "ada" || undefined}>{state === "ada" ? "Lanjut ke server" : "Berhenti di sini"}</p></>}</Try>,
  },
  {
    name: "Halaman depan: index.html",
    text: "Orang sering cuma mengetik nama webnya, tanpa nama file. Server biasanya lalu mencari file bernama index.html.",
    code: "kopi-raka.contoh            index.html\nkopi-raka.contoh/menu.html  menu.html",
    rule: "Halaman depan diberi nama index.html.",
    Demo: () => <Try label="Nama file halaman depan" options={[["halaman.html", "Bernama halaman.html"], ["index.html", "Bernama index.html"]]}>{(file) => <><p>Dibuka: <b>kopi-raka.contoh</b></p><p>Di server: <b>{file}</b></p><p className="verdict-note" data-ok={file === "index.html" || undefined}>{file === "index.html" ? "Kebuka" : "404"}</p></>}</Try>,
  },
  {
    name: "Response selalu punya kode",
    text: "Setiap response dari server disertai kode. 200 berarti ada, 404 berarti yang diminta nggak ada, dan 500 berarti servernya sendiri bermasalah.",
    code: "200  ada\n404  nggak ada\n500  server bermasalah",
    rule: "404 berarti servernya hidup, filenya yang nggak ada.",
    Demo: () => <Try label="Keadaan server" options={[["200", "Filenya ada"], ["404", "Filenya nggak ada"], ["mati", "Servernya mati"]]}>{(state) => <><p className="big">{state === "mati" ? "..." : state}</p><p>{state === "200" ? "Halamannya dikirim." : state === "404" ? "Server-nya membalas, tapi file-nya nggak ada." : "Nggak ada response, jadi nggak ada kodenya juga."}</p></>}</Try>,
  },
  {
    name: "Satu baris buat HP",
    text: <>Tanpa baris khusus bernama <code>viewport</code>, HP mengira layarnya lebar, lalu mengecilkan halamannya. Barisnya ditaruh di <code>head</code>, catatan untuk browser yang nggak tampil di halaman.</>,
    code: <><Tag>&lt;meta name="</Tag>viewport<Tag>"</Tag>{"\n  "}<Tag>content="</Tag>width=device-width<Tag>"&gt;</Tag></>,
    rule: "Pasang di tiap halaman yang bakal dibuka dari HP.",
    Demo: () => <Try label="Tag viewport" options={[["tanpa", "Tanpa viewport"], ["pakai", "Pakai viewport"]]}>{(way) => <Mini shrunk={way === "tanpa"}><p><b>Kopi Raka</b></p><p>Buka tiap sore di teras.</p></Mini>}</Try>,
  },
];

export const onlineTurns: Turn[] = [
  { think: "Browser cuma punya nama kopi-raka.contoh. Dia belum tahu nomor servernya, jadi harus tanya buku alamat.", ask: "Tanya ke mana dulu?", options: ["DNS", "Isi server"], answer: 0, no: "Isi server belum bisa dibuka kalau servernya belum ketemu", card: 1 },
  { think: "DNS menjawab 203.0.113.7.", ask: "Nomor itu alamat apa?", options: ["Alamat file menu.html", "Alamat servernya"], answer: 1, no: "DNS cuma tahu server, bukan isi di dalamnya", card: 1 },
  { think: "Server nyala dan mencari menu.html. Lihat isinya, cuma ada index.html.", ask: "Kode response-nya apa?", options: ["200", "404", "500"], answer: 1, no: "Servernya sehat, cuma filenya nggak ada", card: 3 },
  { think: "menu.html baru saja di-[upload].", ask: "Sekarang kode response-nya apa?", options: ["200", "404", "500"], answer: 0, no: "Filenya sudah ada di server", card: 3 },
];
export const onlineQuestions: Question[] = [
  { ask: "Komputer yang membagikan halamanmu?", answer: "server", fact: "komputer yang membagikan halaman", card: 0 },
  { ask: "Yang mencarikan nomor server?", answer: "dns", fact: "mencarikan nomor server", card: 1 },
  { ask: "Kode kalau filenya nggak ada?", answer: "404", fact: "filenya nggak ada", card: 3 },
  { ask: "Nama file untuk halaman depan?", answer: "index.html", also: ["index"], fact: "halaman depan", card: 2 },
  { ask: "Tag supaya halaman pas di HP, namanya?", answer: "viewport", also: ["meta", "metaviewport"], fact: "supaya pas di HP", card: 4 },
];
