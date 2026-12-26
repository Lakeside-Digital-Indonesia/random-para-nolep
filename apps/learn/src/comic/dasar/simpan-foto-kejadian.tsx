import type { ReactNode } from "react";
import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

/** How much red, green and blue, each from 0 to 255. */
export type Colour = readonly [red: number, green: number, blue: number];
/** The one colour that is no token: it is made from the numbers the learner reads. */
export const shade = ([r, g, b]: Colour) => `rgb(${r} ${g} ${b})`;
export const grey = (value: number): Colour => [value, value, value];
/** Column and row, both from 1, the way they are written beside the drawing. */
export type Spot = readonly [column: number, row: number];

/** Rows of brightness: 0 is black, 255 is white. A cat with two eyes. */
export const MOCI = [
  [0, 180, 180, 180, 0],
  [0, 0, 0, 0, 0],
  [0, 255, 0, 255, 0],
  [180, 0, 0, 0, 180],
];
export const at = (rows: number[][], [column, row]: Spot) => rows[row-1]![column-1]!;
export const put = (rows: number[][], [column, row]: Spot, value: number) => rows.map((line, y) => line.map((was, x) => x === column-1 && y === row-1 ? value : was));

/** The picture itself, with the numbers of its columns and rows when there is something to find. */
export function Pixels({ rows, x, y, size, axes, look }: { rows: Colour[][]; x: number; y: number; size: number; axes?: boolean; look?: Spot }): ReactNode {
  return <g transform={`translate(${x} ${y})`}>
    {rows.map((line, row) => line.map((colour, column) => <rect key={`${column}-${row}`} x={column*size} y={row*size} width={size} height={size} strokeWidth="1" stroke="var(--muted)" fill={shade(colour)} />))}
    {axes && <g stroke="none" fontSize="20" textAnchor="middle">
      {rows[0]!.map((_, column) => <text key={column} x={(column+.5)*size} y="-7">{column+1}</text>)}
      {rows.map((_, row) => <text key={row} x="-12" y={(row+.5)*size + 7}>{row+1}</text>)}
    </g>}
    {look && <g fill="none"><rect x={(look[0]-1)*size} y={(look[1]-1)*size} width={size} height={size} strokeWidth="9" /><rect x={(look[0]-1)*size} y={(look[1]-1)*size} width={size} height={size} strokeWidth="4" stroke="var(--tone-hint)" /></g>}
  </g>;
}
export const told = (rows: number[][]) => rows.map((line, i) => `Baris ${i+1}: ${line.join(", ")}.`).join(" ");
/** What is kept on the left, what the screen makes of it on the right. The numbers are readable without the colours. */
export function both(rows: number[][], legend = ["Yang disimpan", "Di layar"], look?: Spot, /** Marks the number too. Without it the learner has to find the number. */ found = true): Display {
  return { ...picture(<>
    <g transform="translate(24 28)">
      <g stroke="none" fontSize="20" textAnchor="middle">
        {rows[0]!.map((_, column) => <text key={column} x={column*43 + 20} y="-7">{column+1}</text>)}
        {rows.map((_, row) => <text key={row} x="-12" y={row*37 + 24}>{row+1}</text>)}
      </g>
      {rows.map((line, row) => line.map((value, column) => {
        const lit = found && look && look[0] === column+1 && look[1] === row+1;
        return <g key={`${column}-${row}`} transform={`translate(${column*43} ${row*37})`}>
          <rect width="40" height="34" rx="3" strokeWidth={lit ? 4 : 2} fill={lit ? "var(--tone-hint)" : "var(--text)"} />
          <text x="20" y="25" fontSize="21" fontWeight="bold" stroke="none" textAnchor="middle">{value}</text>
        </g>;
      }))}
    </g>
    <Pixels rows={rows.map(line => line.map(grey))} x={270} y={38} size={29} axes look={look} />
  </>, `${told(rows)}${look ? ` Ditandai: kolom ${look[0]}, baris ${look[1]}.` : ""}`), legend };
}

const small = (): Experiment => ({
  ask: "Moci adalah kucing di game Dini. Dini menggambar wajahnya di HP, kecil sekali.", task: "Perbesar untuk melihat dari apa gambar itu tersusun.",
  display: { ...picture(<>
    <rect x="160" y="8" width="100" height="164" rx="12" fill="var(--text)" />
    <Pixels rows={MOCI.map(line => line.map(grey))} x={190} y={74} size={8} />
  </>, "Gambar kecil wajah Moci di layar HP."), legend: ["Layar HP Dini"] }, says: "Mirip, kan?",
  moves: [{ label: "Perbesar", next: () => ({
    feedback: "seen", ask: "Gambarnya tersusun dari petak. Satu petak cuma punya satu warna.", task: "Gambar ini lebarnya 5 petak dan tingginya 4 petak.",
    display: { ...picture(<Pixels rows={MOCI.map(line => line.map(grey))} x={105} y={6} size={42} />, "Wajah Moci dari 5 kali 4 petak."), legend: ["Diperbesar"] }, says: "Kotak-kotak semua!",
    moves: [{ label: "Lihat yang disimpan", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "HP menyimpan bilangan, satu untuk tiap petak.", task: "Petak di kolom 1, baris 1 berwarna hitam. Bilangannya 0.",
      display: both(MOCI, undefined, [1, 1]), says: "Moci jadi bilangan?", complete: true, go: "Ubah bilangannya",
    }) }],
  }) }],
});

export const SimpanFotoKejadian = trials("kejadian", null, small);
