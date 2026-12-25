/**
 * Complaints about a site that will not open. Each is a small world with one
 * thing wrong; a request is really run through it, so any repair that works is right.
 */
export type World = {
  site: string;
  /** What the friend opened. An empty path asks for the front page. */
  link: { host: string; path: string };
  /** The number the name points to, or null when it points nowhere yet. */
  number: string | null;
  on: boolean;
  files: string[];
};
export type Repair = "nama" | "arah" | "nyala" | "upload" | "index" | "file";
export const REPAIRS: Record<Repair, { name: string; apply: (world: World) => World }> = {
  nama: { name: "Betulkan nama web di link", apply: (w) => ({ ...w, link: { ...w.link, host: w.site } }) },
  arah: { name: "Sambungkan domain ke server", apply: (w) => ({ ...w, number: NUMBER }) },
  nyala: { name: "Nyalakan servernya", apply: (w) => ({ ...w, on: true }) },
  upload: { name: "Upload file yang diminta", apply: (w) => (w.files.includes(asked(w)) ? w : { ...w, files: [...w.files, asked(w)] }) },
  index: { name: "Ganti nama halaman.html jadi index.html", apply: (w) => ({ ...w, files: w.files.map((file) => (file === "halaman.html" ? "index.html" : file)) }) },
  file: { name: "Betulkan nama file di link", apply: (w) => ({ ...w, link: { ...w.link, path: w.files.find((file) => file.toLowerCase() === w.link.path.toLowerCase()) ?? w.link.path } }) },
};
/** From the range set aside for examples, so it never belongs to anyone. */
export const NUMBER = "203.0.113.7";
export const asked = (world: World) => world.link.path || "index.html";

export type Answer = { /** How far it came: 1 DNS, 2 server, 3 file. */ at: 1 | 2 | 3; ok: boolean; text: string };
export function request(world: World): Answer {
  if (world.link.host !== world.site) return { at: 1, ok: false, text: `Nama ${world.link.host} nggak terdaftar` };
  if (!world.number) return { at: 1, ok: false, text: "Domain-nya ada, tapi belum tersambung ke server mana pun" };
  if (!world.on) return { at: 2, ok: false, text: "Server-nya nggak mengirim response sama sekali" };
  if (!world.files.includes(asked(world))) return { at: 3, ok: false, text: `404, ${asked(world)} nggak ada di server` };
  return { at: 3, ok: true, text: `200, ${asked(world)} dikirim` };
}

export type Complaint = { id: string; says: string; world: World; offers: Repair[]; why: string };
const SITES = ["kopi-raka.contoh", "kos-moci.contoh", "bengkel-jo.contoh"];
const make = (id: string, says: string, offers: Repair[], why: string, wrong: (site: string) => Partial<World>) => (site: string): Complaint =>
  ({ id, says, offers, why, world: { site, link: { host: site, path: "menu.html" }, number: NUMBER, on: true, files: ["index.html", "menu.html"], ...wrong(site) } });
export const complaints: Record<string, (site: string) => Complaint> = {
  "salah-nama": make("salah-nama", "Katanya webnya nggak ketemu.", ["nyala", "nama", "upload"], "Nama web di link-nya salah ketik", (site) => ({ link: { host: site.replace(".", "a."), path: "menu.html" } })),
  "belum-diarahkan": make("belum-diarahkan", "Domainnya udah kubeli, kok nggak kebuka?", ["file", "nyala", "arah"], "Domain-nya belum disambungkan ke server", () => ({ number: null })),
  "server-mati": make("server-mati", "Muter terus, nggak muncul-muncul.", ["nyala", "arah", "upload"], "Servernya mati", () => ({ on: false })),
  "belum-diunggah": make("belum-diunggah", "Halaman promonya kosong.", ["arah", "index", "upload"], "promo.html belum di-upload ke server", (site) => ({ link: { host: site, path: "promo.html" } })),
  "bukan-index": make("bukan-index", "Aku ketik nama webnya doang, malah 404.", ["index", "nyala", "nama"], "Halaman depannya belum bernama index.html", (site) => ({ link: { host: site, path: "" }, files: ["halaman.html", "menu.html"] })),
  "beda-huruf": make("beda-huruf", "Menunya nggak ada, katanya.", ["nama", "file", "index"], "Di link tertulis Menu.html, padahal filenya menu.html", (site) => ({ link: { host: site, path: "Menu.html" } })),
};
const mix = <T,>(list: T[]) => list.map((item) => [Math.random(), item] as const).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
/** All six in a new order, each on some site. */
export const deck = () => mix(Object.values(complaints)).map((one, i) => one(SITES[i % SITES.length]!));
export const firstThree = () => ["salah-nama", "server-mati", "belum-diunggah"].map((id, i) => complaints[id]!(SITES[i]!));
