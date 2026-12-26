import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

/** A small photo. The hat is what tells a changed copy from the one it was made from. */
const Photo = ({ hat }: { hat?: boolean }) => <>
  <rect width="34" height="34" rx="3" strokeWidth="3" fill="var(--accent)" />
  <path d={hat ? "M8 30V18l6 3h6l6-3v12z" : "M8 27V13l6 4h6l6-4v14z"} stroke="none" fill="currentColor" />
  {hat && <path d="M10 18 17 3l7 15z" strokeWidth="2" fill="var(--signal)" />}
</>;
const FolderSign = () => <path d="M0 6h13l5 6h20v24H0z" strokeWidth="3" fill="var(--signal)" />;

export type File = string | { name: string; hat: true };
export type Folder = { name: string; files: File[] };
const nameOf = (file: File) => typeof file === "string" ? file : file.name;

/** Folders side by side, each with what is in it. A name without a dot is a folder in a folder. `look` points at a file as "Folder/file", or at a whole folder. */
export function shelves(folders: Folder[], look: string[] = [], whose = "Dini"): Display {
  const wide = (412 - (folders.length-1)*10)/folders.length;
  return { ...picture(<>{folders.map(({ name, files }, i) => <g key={name} transform={`translate(${4 + i*(wide+10)} 4)`}>
    <path d={`M0 6q0-6 6-6h${wide*.62}l14 34H${wide-6}q6 0 6 6v126q0 6-6 6H6q-6 0-6-6z`} strokeWidth="4" fill={look.includes(name) ? "var(--tone-hint)" : "var(--signal)"} />
    <text x="12" y="28" fontSize="27" fontWeight="bold" stroke="none">{name}</text>
    <rect x="8" y="42" width={wide-16} height="122" rx="4" strokeWidth="3" fill="var(--text)" />
    {files.map((file, row) => { const own = nameOf(file); return <g key={own} transform={`translate(14 ${50 + row*56})`}>
      {look.includes(`${name}/${own}`) && <rect x="-2" y="-4" width={wide-24} height="50" rx="4" strokeWidth="3" fill="var(--tone-hint)" />}
      <g transform="translate(4 8)">{own.includes(".") ? <Photo hat={typeof file !== "string"} /> : <FolderSign />}</g>
      <text x="48" y="33" fontSize={own.length > 9 ? 22 : 25} fontWeight="bold" stroke="none">{own}</text>
    </g>; })}
    {!files.length && <text x={wide/2} y="112" fontSize="25" stroke="none" textAnchor="middle">kosong</text>}
  </g>)}</>, folders.map(({ name, files }) => `Folder ${name}: ${files.map(file => nameOf(file) + (typeof file === "string" ? "" : " bertopi")).join(", ") || "kosong"}.`).join(" ")), legend: [`Folder di HP ${whose}`] };
}

/** From the outermost folder down to the file, one step to the right each time. */
export function trail(steps: string[], look: number[] = [], whose = "Dini"): Display {
  const top = (180 - steps.length*44)/2;
  return { ...picture(<>
    <path d={`M20 ${top+30}V${top + steps.length*44 - 34}`} strokeWidth="5" /><path d={`M10 ${top + steps.length*44 - 44}l10 14 10-14z`} fill="currentColor" strokeWidth="3" />
    <text x="4" y={top+20} fontSize="22" stroke="none">luar</text><text x="4" y={top + steps.length*44 - 4} fontSize="22" stroke="none">dalam</text>
    {steps.map((step, i) => { const file = step.includes("."); return <g key={i} transform={`translate(${78 + i*30} ${top + i*44})`}>
      <rect width="236" height="39" rx="4" strokeWidth="3" fill={look.includes(i) ? "var(--tone-hint)" : "var(--text)"} />
      <g transform={file ? "translate(8 5) scale(.86)" : "translate(8 2) scale(.86)"}>{file ? <Photo /> : <FolderSign />}</g>
      <text x="52" y="29" fontSize="26" fontWeight="bold" stroke="none">{step}</text>
    </g>; })}
  </>, `Dari luar ke dalam: ${steps.join(", lalu ")}.`), legend: [`Letak file di HP ${whose}`] };
}

/** A place as it is written, with the way to read it under it. Never broken in two lines, or the break reads as a step. */
export const written = (place: string, whose = "Dini"): Display => ({ ...picture(<>
  <rect x="4" y="34" width="412" height="56" rx="5" strokeWidth="3" fill="var(--text)" />
  <text x="210" y="71" fontSize={place.length > 30 ? 21 : 26} fontWeight="bold" stroke="none" textAnchor="middle">{place}</text>
  <text x="8" y="136" fontSize="27" stroke="none">luar</text><text x="412" y="136" fontSize="27" stroke="none" textAnchor="end">dalam</text>
  <path d="M70 127h250" strokeWidth="5" /><path d="M316 115l18 12-18 12z" fill="currentColor" strokeWidth="3" />
</>, `Letaknya ditulis ${place}, dari luar ke dalam.`), legend: [`Letak file di HP ${whose}`] });

const lost = (): Experiment => ({
  ask: "Folder Sekolah berisi dua file foto: jadwal.jpg dan moci.jpg.", more: "Folder ini tempat file, bukan kumpulan ikon di layar utama.", task: "Raka memindahkan moci.jpg ke folder Kucing.",
  display: shelves([{ name: "Sekolah", files: ["jadwal.jpg", "moci.jpg"] }, { name: "Kucing", files: [] }]), says: "Eh, Raka!",
  moves: [{ label: "Pindahkan moci.jpg", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Besoknya Dini membuka folder Sekolah. moci.jpg tidak ada.", more: "Raka lupa memberi tahu.", task: "Cari nama file-nya di seluruh HP.",
    display: shelves([{ name: "Sekolah", files: ["jadwal.jpg"] }]), says: "Fotonya terhapus?!",
    moves: [{ label: "Cari moci.jpg", next: () => ({
      feedback: "seen", ask: "moci.jpg ketemu di folder Kucing.", more: "Fotonya sama seperti kemarin. Yang berubah cuma foldernya.",
      display: shelves([{ name: "Sekolah", files: ["jadwal.jpg"] }, { name: "Kucing", files: ["moci.jpg"] }], ["Kucing/moci.jpg"]), says: "Oh, cuma pindah.", mood: "Senang", complete: true, go: "Pelajari letaknya",
    }) }],
  }) }],
});

export const FolderHpKejadian = trials("kejadian", null, lost);
