import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

export const count = (value: number) => value.toLocaleString("id-ID", { maximumFractionDigits: 2 });
/** Seconds for a file in megabytes over a line in megabits a second. Nothing else is counted, so it is the fastest it can be. */
export const seconds = (mb: number, line: number) => mb * 8 / line;

/** How much of the video is there. */
function loaded(done: number, total: number, legend: string[]): Display {
  return { ...picture(<>
    <text x="210" y="60" fontSize="42" fontWeight="bold" stroke="none" textAnchor="middle">{count(done)} dari {total} MB</text>
    <rect x="20" y="86" width="380" height="54" rx="8" strokeWidth="5" fill="var(--text)" />
    {done > 0 && <rect x="26" y="92" width={368*done/total} height="42" rx="4" strokeWidth="3" fill="var(--accent)" />}
  </>, `Terunduh ${count(done)} dari ${total} MB.`), legend };
}

export type Part = [name: string, line: number];
/** The parts a file goes through, one after the other. The wider the part, the more fits through it in a second. */
export function tube(parts: Part[], legend: string[], look?: number): Display {
  const most = Math.max(...parts.map(([, line]) => line)), wide = 412/parts.length;
  return { ...picture(<>{parts.map(([name, line], i) => {
    const tall = 16 + 62*Math.sqrt(line/most), x = 4 + i*wide;
    return <g key={name}>
      <rect x={x} y={92 - tall/2} width={wide} height={tall} strokeWidth="4" fill={look === i ? "var(--tone-hint)" : "var(--accent)"} />
      <path d={`M${x + wide/2 - 16} 92h30m-9-9 9 9-9 9`} strokeWidth="5" fill="none" />
      <text x={x + wide/2} y="32" fontSize="22" fontWeight="bold" stroke="none" textAnchor="middle">{name}</text>
      <text x={x + wide/2} y="168" fontSize="27" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
    </g>;
  })}</>, `${parts.map(([name, line]) => `${name} ${line} Mbps`).join(", ")}.${look === undefined ? "" : ` Yang ditandai ${parts.at(look)![0]}.`}`), legend };
}

const fast = (): Experiment => ({
  ask: "Dini mau mengunduh video Moci, ukurannya 10 MB. Internet di rumahnya 10 Mb per detik.", more: "10 dan 10. Dini menebak satu detik langsung selesai.", task: "Mulai unduh, lalu tunggu satu detik.",
  display: loaded(0, 10, ["Video Moci"]), says: "Satu detik, pasti!",
  moves: [{ label: "Unduh 1 detik", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Sesudah satu detik baru 1,25 MB yang terunduh. Masih jauh dari 10 MB.", task: "Tunggu sampai selesai.",
    display: loaded(1.25, 10, ["Sesudah 1 detik"]), says: "Kok baru segitu?",
    moves: [{ label: "Tunggu sampai selesai", next: () => ({
      feedback: "seen", mood: "Bingung", ask: "Videonya selesai sesudah 8 detik, delapan kali lebih lama dari tebakan Dini.", more: "Internetnya tidak rusak. Coba perhatikan tulisannya: MB dan Mb.",
      display: loaded(10, 10, ["Sesudah 8 detik"]), says: "Hurufnya beda!", complete: true, go: "Cari beda MB dan Mb",
    }) }],
  }) }],
});

export const BandwidthKejadian = trials("kejadian", null, fast);
