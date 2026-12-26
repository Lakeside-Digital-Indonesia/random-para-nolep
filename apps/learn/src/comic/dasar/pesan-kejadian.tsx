import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

/** Three pieces that also read as a sentence in the order they arrive, so nothing looks broken when it is. */
export const CAT = ["MOCI", "MAKAN", "IKAN"];

/** What one piece carries. Without a number it is only a strip of the message. `lost` is a place where nothing arrived. */
export type Piece = { text: string; number?: number; to?: string; lost?: boolean };

/** Pieces next to each other, the first one on the left. `look` points at pieces by their place. */
export function pieces(list: Piece[], legend: string[], look: number[] = []): Display {
  const gap = 8, wide = Math.min(132, (412 - gap*(list.length-1))/list.length), left = (420 - wide*list.length - gap*(list.length-1))/2;
  const numbered = list.some(({ number }) => number), tall = numbered ? list.some(({ to }) => to) ? 152 : 112 : 70, top = (180 - tall)/2 + 4;
  return { ...picture(<>{list.map(({ text, number, to, lost }, i) => <g key={i} transform={`translate(${left + i*(wide+gap)} ${top})`}>
    <rect width={wide} height={tall} rx="6" strokeWidth={look.includes(i) ? 5 : 3} strokeDasharray={lost ? "7 6" : undefined} fill={look.includes(i) ? "var(--tone-hint)" : lost ? "var(--text)" : "var(--accent)"} />
    {number && <text x={wide/2} y="34" fontSize="25" fontWeight="bold" stroke="none" textAnchor="middle">No. {number}</text>}
    {number && <path d={`M0 47h${wide}`} strokeWidth="3" />}
    <text x={wide/2} y={numbered ? 88 : 46} fontSize={Math.min(33, wide/(Math.max(3, text.length)*.72))} fontWeight="bold" stroke="none" textAnchor="middle">{lost ? "?" : text}</text>
    {to && <path d={`M0 110h${wide}`} strokeWidth="3" />}
    {to && <text x={wide/2} y="139" fontSize="23" stroke="none" textAnchor="middle">{to}</text>}
  </g>)}</>, list.map(({ text, number, to, lost }) => `${number ? `Nomor ${number}: ` : ""}${lost ? "belum datang" : text}${to ? `, ${to}` : ""}.`).join(" ")), legend };
}

/** A message never goes straight from one phone to the other. The name of whoever has it now is lit. */
function road(at: 0 | 1 | 2, line: string, legend: string[]): Display {
  const stops = ["HP Dini", "Perantara", "HP Raka"];
  return { ...picture(<>
    {stops.map((name, i) => <g key={name} transform={`translate(${4 + i*144} 22)`}>
      <rect width="124" height="70" rx="8" strokeWidth={i === at ? 5 : 3} fill={i === at ? "var(--accent)" : "var(--text)"} />
      <text x="62" y="43" fontSize="22" fontWeight="bold" stroke="none" textAnchor="middle">{name}</text>
      {i > 0 && <path d="M-17 35h13m-6-6 6 6-6 6" fill="none" strokeWidth="4" />}
    </g>)}
    <text x="210" y="146" fontSize="32" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
  </>, `Jalurnya HP Dini, komputer perantara, lalu HP Raka. Sekarang di ${stops.at(at)}: ${line}.`), legend };
}

const typed = (): Experiment => ({
  ask: "Dini mengetik pesan untuk Raka: MOCI MAKAN IKAN.", more: "Pesan ini lewat komputer perantara dulu, baru sampai ke HP Raka.", task: "Potong pesannya sebelum dikirim.",
  display: road(0, CAT.join(" "), ["Jalur pesan"]), says: "Raka harus tahu!",
  moves: [{ label: "Potong pesannya", next: () => ({
    feedback: "seen", ask: "Sekarang ada tiga potongan. Tiap potongan berangkat sendiri-sendiri.", task: "Kirim ketiganya ke HP Raka.",
    display: pieces(CAT.map(text => ({ text })), ["Di HP Dini"]), says: "Kecil-kecil, ya.",
    moves: [{ label: "Kirim potongannya", next: () => ({
      feedback: "seen", ask: "Ketiganya sampai, tapi IKAN datang duluan dan MOCI paling akhir.", more: "Potongan yang berangkat belakangan bisa sampai lebih dulu.", task: "Baca sesuai urutan datangnya.",
      display: pieces([...CAT].reverse().map(text => ({ text })), ["Datang pertama", "Datang terakhir"]), says: "Sudah sampai semua.",
      moves: [{ label: "Baca di HP Raka", next: () => ({
        feedback: "seen", mood: "Kaget", ask: "Di HP Raka terbaca IKAN MAKAN MOCI. Semua katanya ada, tapi artinya terbalik.", more: "HP Raka perlu tahu mana potongan yang pertama.",
        display: road(2, [...CAT].reverse().join(" "), ["Yang terbaca"]), says: "Moci dimakan ikan?!", complete: true, go: "Cari cara menyusunnya",
      }) }],
    }) }],
  }) }],
});

export const PesanKejadian = trials("kejadian", null, typed);
