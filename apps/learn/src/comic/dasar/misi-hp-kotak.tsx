import { type Display, picture } from "../../lessons/Experiment";

/** What the mission and the lab both draw: who is in which box. */
export const names = { K: "Kamera", M: "Musik", G: "Game", E: "Editor", S: "Pemindai", V: "Video", F: "Foto", R: "Rekaman" };
export type Code = keyof typeof names;
export const count = (row: string) => [...new Set(row)].map(code => names[code as Code] + " " + (row.split(code).length - 1));
export const legendOf = (row: string) => [...new Set(row)].map(code => code + " " + names[code as Code]);

type Row = { name: string; items: string; size: number; dashed?: boolean; tone: string };
export function rows(list: Row[], label: string, legend: string[]): Display {
  return { ...picture(<>{list.map(({ name, items, size, dashed, tone }, i) => <g key={name} transform={`translate(4 ${14 + i*82})`}>
    <text x="0" y="41" fontWeight="bold" stroke="none" fontSize="21">{name}</text>
    {items.padEnd(size, " ").split("").map((item, j) => <g key={j} transform={`translate(${82 + 332/size*j} 0)`}>
      <rect width={332/size - 5} height="62" rx="5" strokeWidth="3" strokeDasharray={dashed && item !== " " ? "7 6" : undefined}
        fill={item === " " || dashed ? "var(--text)" : tone} />
      <text x={(332/size - 5)/2} y="42" fontSize="31" fontWeight="bold" stroke="none" textAnchor="middle">{item}</text>
    </g>)}
  </g>)}</>, label), legend, view: `0 0 420 ${list.length*82 + 10}` };
}
