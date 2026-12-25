// Synthetic benchmark 3: treeOf([]) bounds computation vs cached bounds
// Approximates the structure of treeOf([]) from apps/learn/src/lib/tree.ts + progressOf([])
const lessonsMeta = [
  { id: "penjawab", code: "DASAR-01", mark: "?", needs: [], scenesLen: 4 },
  { id: "isi", code: "WEB-01", mark: "h1", needs: [], scenesLen: 7 },
  { id: "struktur", code: "WEB-02", mark: "ul", needs: ["isi"], scenesLen: 7 },
  { id: "alamat", code: "WEB-03", mark: "src", needs: ["isi"], scenesLen: 7 },
  { id: "jarak", code: "WEB-04", mark: "px", needs: ["isi"], scenesLen: 6 },
  { id: "layar", code: "WEB-05", mark: "100%", needs: ["jarak"], scenesLen: 7 },
  { id: "periksa-ai", code: "WEB-06", mark: "AI", needs: ["struktur", "layar"], scenesLen: 6 },
  { id: "online", code: "WEB-07", mark: "404", needs: ["alamat"], scenesLen: 7 },
  { id: "bengkel", code: "WEB-08", mark: "!", needs: ["layar", "struktur", "alamat"], scenesLen: 1 },
];

const PLAN = [
  { id: "wawasan", name: "Cara Kerja", mark: "?!", at: [680, -1010] as [number, number], needs: [], subs: [
    { id: "komputer", turn: 198, skills: [{ id: "nurut" }, { id: "aplikasi" }, { id: "simpan-foto" }] },
    { id: "ngobrol", turn: 270, skills: [{ id: "pesan" }, { id: "nyasar" }, { id: "ngelag" }] },
    { id: "server-itu", turn: 330, skills: ["penjawab", { id: "seribu" }] },
    { id: "halaman", turn: 54, skills: [{ id: "tulisan" }, { id: "bereaksi" }, { id: "ingat" }] },
    { id: "siapa", turn: 126, skills: [{ id: "klik" }, { id: "pilih" }] },
  ] },
  { id: "frontend", name: "Frontend", mark: "FE", at: [0, 0] as [number, number], needs: [], subs: [
    { id: "isi-halaman", turn: 150, skills: ["isi", "struktur", "alamat"] },
    { id: "tampilan", turn: 217, skills: ["jarak", "layar"] },
    { id: "interaksi", turn: 283, skills: [{ id: "logika" }, { id: "javascript" }, { id: "baca-error" }] },
    { id: "cara-kerja", turn: 350, skills: ["periksa-ai", "bengkel", { id: "git" }] },
  ] },
  { id: "backend", name: "Backend", mark: "BE", at: [1360, 0] as [number, number], needs: [], subs: [
    { id: "server", turn: 190, skills: ["online", { id: "log" }] },
    { id: "data", turn: 257, skills: [{ id: "api" }, { id: "database" }] },
    { id: "keamanan", turn: 323, skills: [{ id: "login" }, { id: "aman" }] },
    { id: "tahan-banting", turn: 30, skills: [{ id: "pulih" }, { id: "ukur" }, { id: "mentok" }] },
  ] },
  { id: "fullstack", name: "Fullstack", mark: "FS", at: [680, 640] as [number, number], needs: ["frontend", "backend"], subs: [
    { id: "satukan", turn: 150, skills: [{ id: "sambung" }, { id: "aplikasi-utuh" }] },
    { id: "dipakai", turn: 30, skills: [{ id: "dengar" }, { id: "benerin" }] },
  ] },
];

const out = (x: number, y: number, turn: number, far: number) => {
  const a = (turn * Math.PI) / 180;
  return { x: Math.round(x + Math.cos(a) * far), y: Math.round(y + Math.sin(a) * far) };
};

function computeBoundsLikeShow() {
  const skills = lessonsMeta.map((lesson) => ({ lesson, state: "open", due: null }));
  const trunks = PLAN.map(({ at: [x, y], ...plan }) => {
    const subs = plan.subs.map((sub) => {
      const spot = out(x, y, sub.turn, 300), step = sub.skills.length > 2 ? 52 : 60;
      const own = sub.skills.map((leaf, i) => {
        const place = out(spot.x, spot.y, sub.turn + (i - (sub.skills.length - 1) / 2) * step, 168);
        if (typeof leaf !== "string") return { kind: "skill", ...place, state: "none" };
        const found = skills.find((s) => s.lesson.id === leaf)!;
        return { kind: "skill", ...place, state: found.state };
      });
      return { kind: "sub", ...spot, skills: own };
    });
    return { kind: "trunk", x, y, subs };
  });
  const all = trunks.flatMap((t) => [t, ...t.subs]);
  const hold = (n: number, of: number[]) => Math.max(Math.min(...of) - 200, Math.min(Math.max(...of) + 200, n));
  return {
    x: hold(500, all.map((o) => o.x)),
    y: hold(200, all.map((o) => o.y)),
  };
}

const cached = { minX: -459, maxX: 1859, minY: -1510, maxY: 990 };
function computeBoundsCached(x: number, y: number) {
  return {
    x: Math.max(cached.minX, Math.min(cached.maxX, x)),
    y: Math.max(cached.minY, Math.min(cached.maxY, y)),
  };
}

// Warmup
for (let i = 0; i < 500; i++) { computeBoundsLikeShow(); computeBoundsCached(500, 200); }

const N = 10000;
const t0 = performance.now();
let sum1 = 0;
for (let i = 0; i < N; i++) { const b = computeBoundsLikeShow(); sum1 += b.x + b.y; }
const t1 = performance.now();

const t2 = performance.now();
let sum2 = 0;
for (let i = 0; i < N; i++) { const b = computeBoundsCached(500, 200); sum2 += b.x + b.y; }
const t3 = performance.now();

// Count exact node totals in PLAN
const trunkCount = PLAN.length;
const subCount = PLAN.reduce((a, t) => a + t.subs.length, 0);
const skillCount = PLAN.reduce((a, t) => a + t.subs.reduce((b, s) => b + s.skills.length, 0), 0);

console.log({
  trunkCount, subCount, skillCount, totalNodes: trunkCount + subCount + skillCount,
  recompute10kMs: +(t1 - t0).toFixed(3),
  cached10kMs: +(t3 - t2).toFixed(3),
  speedupRatio: +((t1 - t0) / Math.max(0.0001, t3 - t2)).toFixed(1),
  sum1, sum2,
});
