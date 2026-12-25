# Canvas 2D untuk RPN Learn

Baca panduan ini saat membuat adegan komik, mengubah glitch, mengatur kamera, atau menyelidiki animasi yang tersendat. Acuan kode saat ini: [glitch.ts](../apps/learn/src/lib/glitch.ts), [motion.ts](../apps/learn/src/lib/motion.ts), [SkillTree.tsx](../apps/learn/src/SkillTree.tsx), [Portrait.tsx](../apps/learn/src/comic/Portrait.tsx), [draw.ts](../apps/learn/src/comic/draw.ts), [Crowd.tsx](../apps/learn/src/comic/ramai/Crowd.tsx), dan [settings.ts](../apps/learn/src/lib/settings.ts).

## Prinsip satu adegan

1. Bangun versi tanpa animasi dulu. Simpan teks, dialog, kode, kontrol, dan hasil di HTML; pakai CSS untuk tata letak dan SVG untuk diagram statis. Pakai Canvas 2D untuk gambar yang berubah bersama.
2. Di materi tidak ada animasi yang berjalan sendiri (pengecualian yang dipilih Bryan di [DESIGN.md](../DESIGN.md): menu, poster penuh, dan skill tree). **Gerak Mati** (`isCalm()` di `settings.ts`) atau `prefers-reduced-motion: reduce` langsung menampilkan keadaan akhir.
3. Pisahkan hitungan posisi dari penggambaran. Gunakan waktu aktual callback dan seed tetap (seperti `roll()` di `glitch.ts`) agar hasil sama di layar 60 Hz maupun 120 Hz.
4. Uji di 320×568, huruf besar, gerak mati, dan keyboard. Pengguna harus tetap bisa menyelesaikan alur tanpa bergantung pada piksel canvas.

Catatan [DESIGN.md](../DESIGN.md): aturan bagian Learn sudah cocok dengan satu canvas glitch 12 Hz di `glitch.ts`. Kalimat worker di bagian umum `## Motion` mengacu pada halaman landing; di Learn belum ada `OffscreenCanvas` atau worker.

## Batas antara JJ native dan Canvas 2D browser

Chrome menggambar Canvas 2D lewat Blink ke [Skia](https://skia.org/) dengan jalur raster CPU atau GPU. Pola dari repo saudara `video-factory` (`35e5ddda`) diadaptasi tanpa ketergantungan checkout JJ:

| Praktik JJ native (`video-factory`) | Penerapan Canvas 2D browser di RPN |
|---|---|
| Layout dari TypeScript, JJ melukis (`drawlist-v2.ts`) | Hitung geometri saat ukuran/data berubah; hindari serialisasi JSON per frame. |
| Penanda frame identik (`same`) dan reuse layer | Berhenti menjadwalkan `requestAnimationFrame` saat diam (`motionLoop`). |
| Cache path SVG terbatas (`drawlist_geometry.py`) | Reuse `Path2D` statis dan `CanvasPattern` halftone (`paths` & `tones` di `comic/draw.ts`). |
| Modul murni bebas dependensi layar (`motion-kit`) | `draw()` menerima konteks, pose, dan tekstur tanpa mengimpor React/progres. |
| Ukur durasi per fase (`docs/renderer.md`) | Pisahkan biaya JS, recalc style, layout, dan interval frame (`tests/performance`). |

Optimasi native JJ (`skia.Paint(shader=...)`, SkSL, GL `rects32`, NVENC) tidak tersedia di Canvas 2D browser. Angka laporan JJ (record passthrough 56,80 → 0,07 ms; throughput 16,9 → 336 fps) adalah pipeline native JJ, bukan performa RPN.

## Contoh posisi paket (rancangan)

Contoh ini belum dipakai di produksi dan memakai koordinat CSS setelah transform resolusi dipasang:

```ts
export function packetX(elapsedMs: number, from: number, to: number) {
  const t = Math.min(1, Math.max(0, elapsedMs / 600));
  return from + (to - from) * t;
}

export function drawPacket(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x - 6, y - 4, 12, 8);
  ctx.restore();
}
```

Verifikasi dengan `bun -e` untuk `packetX(t, 20, 220)` pada `-1, 0, 300, 600, 900` ms menghasilkan `[20, 20, 120, 220, 220]`. Pada Gerak Mati, langsung gunakan nilai akhir.

## Implementasi saat ini (pasca P01 dan P03)

- **Penjadwal (`motionLoop` di [motion.ts](../apps/learn/src/lib/motion.ts))**: satu ID `requestAnimationFrame` (`null` saat kosong). `next` maju kelipatan `interval` tanpa memutar ulang frame terlewat. Loop berhenti saat `stopped`, `document.hidden`, `prefers-reduced-motion: reduce`, atau `!active()`. `invalidate()` menggabungkan perubahan kamera ke frame berikutnya; `refresh()` menggambar statis sekali (bila terlihat) lalu `sync()`; `stop()` melepas listener `visibilitychange` dan `change`.
- **Glitch skill tree (`mountGlitch` di [glitch.ts](../apps/learn/src/lib/glitch.ts))**: `FRAME = 1000 / 12` (12 Hz), aktif hanya bila `torn.length > 0 && !isCalm()`. Memakai `pen.setTransform(dpr, 0, 0, dpr, 0, 0)`, `pen.clearRect(0, 0, w, h)`, dan `pen.imageSmoothingEnabled = false`. Buffer dibatasi `sharp = Math.min(2, devicePixelRatio || 1)` dan diubah ukurannya hanya bila `w`, `h`, atau `sharp` berubah; `look()` menggeser via `canvas.style.transform` lalu memanggil `clock.invalidate()`.
- **Cache sprite dan palet (`glitch.ts`)**: sprite `Map` berkunci `(tint ?? look) + wide`, dengan nama token sebagai tint, memakai 13 tingkat lebar `widths = [12, 18, 24, 36, 48, 72, 96, 144, 192, 288, 384, 480, 648]` tanpa eviksi saat zoom. Tint `--accent` dan `--signal` dipakai bersama lintas status. Culling membuang node di luar layar; node `< 14` px digambar utuh; `dust()` hanya untuk `node.size > 150`. Warna datang dari [palette.ts](../apps/learn/src/lib/palette.ts). `recolour()` mengosongkan sprite dan menggambar ulang saat tema berganti, tanpa mengulang robekan.
- **Kamera (`SkillTree` di [SkillTree.tsx](../apps/learn/src/SkillTree.tsx))**: `show()` membaca `clientWidth`/`clientHeight` sebelum menulis `transform` dan memasang `--up` hanya pada `.trunk .name, .guide-cat span, .node:focus`. `treeOf([])` masih dihitung ulang di `show()` (prioritas rendah, P04 ditunda Bryan sampai tiket lain selesai). `fly()` memakai `requestAnimationFrame` terpisah berdurasi 320 ms (langsung `show(to)` saat `isCalm()`). `useEffect(..., [motion])` memanggil `tears.current?.paint()`.
- **Potret komik (`Portrait` di [Portrait.tsx](../apps/learn/src/comic/Portrait.tsx) dan `draw` di [draw.ts](../apps/learn/src/comic/draw.ts))**: belum memakai `motionLoop`. `Portrait` mengelola transisi pose 480 ms sendiri lewat `useLayoutEffect` (`frame = 0` saat kosong), membekukan waktu dengan `hiddenAt` saat tab tersembunyi, menyelesaikan animasi lewat `finish()` saat `prefers-reduced-motion` berubah, dan membatasi buffer `ResizeObserver` ke DPR 2. `draw()` memakai `resetTransform()`, skala `canvas.width / (mini ? 248 : 320)`, cache `Path2D` statis (`paths`), dan `CanvasPattern` halftone 8×8 (`tones`, mode `"full"`/`"light"`; `"off"` mengembalikan warna kertas). Tinta dan kertas masuk sebagai argumen dari token `--comic-ink` dan `--comic-paper`, dan ikut menjadi kunci cache halftone.
- **Antrean orang (`Crowd` di [Crowd.tsx](../apps/learn/src/comic/ramai/Crowd.tsx))**: satu huruf per orang di satu canvas, juga dengan `requestAnimationFrame` sendiri. Jalan sekali sesudah ditekan, paling lama 5,2 detik, lalu berhenti. Waktu dibekukan saat tab tersembunyi. Gerak Mati langsung menggambar akhirnya. DPR dibatasi 2.
- **Anggaran buffer**: RGBA8 memakai `lebar × tinggi × 4` byte piksel fisik. Pada 360×740 CSS: ~4,06 MiB di DPR 2 dan ~9,15 MiB di DPR 3. Glitch, potret dan antrean membatasi buffernya ke DPR 2, jadi angka DPR 3 hanya berlaku kalau batas itu dilepas. Hindari `getImageData` untuk hit test; gunakan geometri. Uji worker/OffscreenCanvas hanya bila main thread terbukti menjadi penghambat di HP asli.

## Bukti performa dan batasnya

Pisahkan tiga tingkat bukti berikut:

1. **Simulasi sintetis (bukan browser/perangkat)** — `bun test src/lib/glitch.test.ts src/lib/motion.test.ts` lulus (2 tes, 25 ekspektasi, di `36dc21d`): jam 60 Hz 600 langkah menghasilkan 120 draw dan 0 callback sesudah pause/stop; `mountGlitch` memakai 4 sprite untuk 2 status, menggabungkan repaint kamera, dan 0 rAF saat tenang/kosong/stop. `bun run docs/design/simulations/f02c_glitch_compare.ts` pada daftar kosong (10 detik, 60 Hz) kini menghasilkan `raf: 0` dan `clearRect: 0` pada loop (2 `clearRect` hanya saat inisialisasi `set()` dan `paint()`; di pra-P01 `11cc489`, simulasi lama mencatat 600 callback dan 101 `clearRect`). Angka 1.557 kanvas / 465,86 MiB / rasio ~490× di [code-audit.md](design/code-audit.md) juga merupakan simulasi sintetis.
2. **Chromium headless (emulasi software, bukan HP fisik)** — Sumber: [baseline-desktop.json](../apps/learn/tests/performance/baseline-desktop.json) (pra P01/P03) vs [p03.json](../apps/learn/tests/performance/p03.json) (`49e84ba`), Chromium 152 headless SwiftShader (`--disable-gpu --num-raster-threads=1`), i5-13500HX, median 3 run. Skenario `pinch`/`pinch-6x` selalu 360×740 DPR 2 ([scenarios.cjs](../apps/learn/tests/performance/scenarios.cjs)); [baseline-hp.json](../apps/learn/tests/performance/baseline-hp.json) hanya memuat 4 skenario tanpa `pinch`. `cpu-throttle-6x` memakai roda mouse, sehingga tidak mewakili cubitan HP.

| Skenario | Metrik dan satuan | Awal | P03 (`49e84ba`) |
|---|---|---:|---:|
| `motion-off` (1395×700, DPR 1) | `rafCallbacks` / 4 dtk | 240 | 0 |
| `motion-on` (1395×700, DPR 1) | `clearRectCount` / 4 dtk | 42 | 48 |
| `zoom-sweep` (1395×700, DPR 1) | `canvasCreated` | 129 | 42 |
| `cpu-throttle-6x` (1395×700, DPR 1, CPU 6×) | `frameTimeP95Ms` (`droppedOver25ms`) | 33,3 (44) | 33,3 (52) |
| `pinch` (360×740, DPR 2) | `frameTimeP95Ms` | 16,72 | 16,7 |
| `pinch-6x` (360×740, DPR 2, CPU 6×) | `canvasCreated` | 522 | 43 |
| `pinch-6x` | Alokasi buffer kumulatif (MiB, estimasi) | 164,824 | 15,281 |
| `pinch-6x` | `frameTimeP95Ms` (`droppedOver25ms`) | 133,4 (131) | 33,4 (56) |
| `pinch-6x` | `recalcStyleDurationMs` | 7512,598 | 638,716 |

`canvasAllocatedMiB` adalah estimasi alokasi kumulatif `width × height × 4` di JS/DOM, bukan puncak VRAM. Tidak semua membaik: di `cpu-throttle-6x`, frame di atas 25 ms naik dari 44 ke 52 walau p95 sama.

`glitch.ts` dan `draw.ts` berubah lagi sesudah `49e84ba`, untuk warna tema dan temuan audit visual. Tabelnya belum diukur ulang. Yang ada cuma satu putaran `bun run cek` di `a43e85b`, jadi jangan disandingkan dengan median di tabel: `pinch-6x` membuat 46 canvas (15,194 MiB), p95 33,4 ms, dan 10 frame di atas 25 ms.

3. **HP asli — belum terukur**: dicoba Bryan, aman, tanpa angka. Performa GPU, latensi sentuh, target 60 fps (`p95 ≤ 16,67 ms`), ketajaman DPR 2 vs 3, dan thermal throttling di perangkat Android/iOS fisik belum diukur (menunggu P06).

## Cara menguji ulang

- Dari `apps/learn`: `bunx tsc --noEmit`, `bun test`, `bun run build`.
- Benchmark browser: ikuti [tests/performance/README.md](../apps/learn/tests/performance/README.md), gunakan preview loopback terisolasi (jangan memakai port 4500/4600 milik Bryan), lalu jalankan `node tests/performance/run.cjs --url http://127.0.0.1:<port> --strict --compare tests/performance/baseline-desktop.json`.
- Untuk klaim percepatan, bandingkan `median awal / median kandidat` pada kondisi setara. Klaim 100× hanya sah bila rasio metrik terukur mencapai 100 dengan kualitas visual, resolusi, dan fungsi yang sama.

Referensi: [MDN optimasi canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas), [Chrome Performance](https://developer.chrome.com/docs/devtools/performance/reference), [debug Android lewat USB](https://developer.chrome.com/docs/devtools/remote-debugging/).
