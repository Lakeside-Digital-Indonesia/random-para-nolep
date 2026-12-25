# Real Browser Performance Benchmark Harness (`apps/learn`)

Harness berbasis Playwright + Chrome DevTools Protocol (CDP) untuk mengukur performa rendering nyata pada `apps/learn` (khususnya rute `#/skill` dan navigasi `#/` ↔ `#/skill`) sebelum dan sesudah optimasi rendering (P01–P05).

## Struktur File

- [`run.cjs`](./run.cjs) — CLI utama (`--url`, `--scenario`, `--runs`, `--out`, `--compare`, `--label`, `--viewport`, `--dpr`, `--gpu`).
- [`scenarios.cjs`](./scenarios.cjs) — Implementasi 6 skenario wajib:
  1. `motion-off`: Gerak Mati (`motion: "off"`) di `#/skill`.
  2. `motion-on`: Gerak Hidup (`motion: "on"`) di `#/skill`.
  3. `zoom-sweep`: Zoom berulang via event `wheel` di rentang skala `SkillTree.tsx` (`0.03 ↔ 1.7`).
  4. `pan-fast`: Pan cepat via drag `pointermove` melintasi peta.
  5. `open-close`: Siklus navigasi menu `/` ↔ `#/skill` (5 siklus) + GC via `HeapProfiler.collectGarbage`.
  6. `cpu-throttle-6x`: Throttling CPU `6×` (`Emulation.setCPUThrottlingRate({ rate: 6 })`) dengan kombinasi diam, pan, dan zoom.
- [`cdp.cjs`](./cdp.cjs) — Manajemen sesi Playwright terisolasi, CDP session (`Performance.getMetrics`, `HeapProfiler.collectGarbage`, `Emulation.setCPUThrottlingRate`), serta instrumentasi non-invasif via `addInitScript`.
- [`compare.cjs`](./compare.cjs) — Membandingkan JSON baseline vs kandidat (delta absolut dan persentase).

## Isolasi Data Progres & Jaringan

Mengikuti pola [`packages/design/tokens/check.cjs`](../../../../packages/design/tokens/check.cjs):
- `page.route` memblokir seluruh request ke `/api` dan origin eksternal.
- `addInitScript` mengganti `window.localStorage` dengan `Map` read-only yang hanya menyediakan `rpn.learn.settings.v1` (`texture`, `size`, `motion`). Setiap upaya menulis/menghapus storage melempar error dan menggagalkan benchmark.

## Cara Menjalankan

Jalankan preview server terisolasi terlebih dahulu (contoh port khusus `4631` untuk production build):

```bash
# Dari worktree target (mis. apps/learn)
bun run preview --host 127.0.0.1 --port 4631 --strictPort
```

Lalu jalankan harness (Chromium lewat `CHROMIUM_PATH` atau `/usr/bin/chromium`):

```bash
# Jalankan seluruh 6 skenario (3 run per skenario) dan simpan JSON
node apps/learn/tests/performance/run.cjs \
  --url http://127.0.0.1:4631 \
  --runs 3 \
  --label baseline-ea8368f \
  --out apps/learn/tests/performance/baseline-desktop.json

# Uji viewport mobile DPR 2
node apps/learn/tests/performance/run.cjs \
  --url http://127.0.0.1:4631 \
  --viewport 360x740 \
  --dpr 2 \
  --scenario zoom-sweep,pan-fast,cpu-throttle-6x

# Bandingkan baseline vs kandidat
node apps/learn/tests/performance/run.cjs \
  --url http://127.0.0.1:4631 \
  --label p03-candidate \
  --compare apps/learn/tests/performance/baseline-desktop.json

# Atau bandingkan dua file JSON yang sudah ada
node apps/learn/tests/performance/compare.cjs baseline.json candidate.json --md diff.md
```

## Zoom di HP

`zoom-sweep` memakai roda mouse, yang melompat di antara beberapa ukuran saja. Orang mencubit di HP, dan cubitan melewati semua ukuran di antaranya. Pakai `pinch` dan `pinch-low` untuk menilai HP. Keduanya selalu 360×740 pada DPR 2.

`pinch-low` memperlambat CPU sampai laptop ini setara HP kelas bawah. Angkanya dicari [`calibrate.cjs`](./calibrate.cjs) tiap kali jalan, dengan cara kalibrasi DevTools Chrome, dan dicetak di awal. `pinch-6x` masih bisa dipanggil dengan `--scenario pinch-6x` untuk membaca laporan lama, tapi 6x artinya beda di tiap laptop dan tiap jam. Ukuran lengkap per kelas HP ada di [`mobile/ukur.cjs`](./mobile/ukur.cjs), hasilnya di [docs/design/mobile.md](../../../../docs/design/mobile.md).

`--strict` keluar dengan kode 1 kalau sasaran di `GOALS` terlewat. Sasaran itu menjaga hasil P01, P03 dan P04.

Sesudah mengubah cara peta mengikuti jari, bandingkan posisi akhirnya dengan build lama:

```bash
node apps/learn/tests/performance/camera.cjs --url http://127.0.0.1:<build baru> --against http://127.0.0.1:<build lama>
```

## Arti Metrik Utama

| Metrik | Sumber | Arti |
|---|---|---|
| `rafCallbacks` / `rafRateHz` | Wrapper `requestAnimationFrame` | Jumlah callback rAF dan frekuensinya selama jendela ukur. Pada `motion-off` idealnya mendekati `0` setelah tampilan stabil (P01). |
| `frameTimeP50Ms` / `P95` / `P99` / `Max` | Delta antar timestamp rAF | Distribusi interval antar frame (ms). Target 60 Hz = `16.67 ms`. |
| `jitterStddevMs` / `jitterP95MinusP50Ms` | Sebaran delta rAF | Stabilitas jarak antar frame; makin kecil makin mulus. |
| `droppedOver25ms` / `droppedOver50ms` | Delta rAF > 25 ms / > 50 ms | Jumlah frame terlambat / terlewat terhadap anggaran 60 Hz. |
| `eventToFrameP50Ms` / `P95` / `Max` | Listener pasif `pointermove`/`wheel` → `rAF` berikutnya | Latensi input hingga frame berikutnya mulai diproses di main thread. |
| `canvasCreated` / `canvasAllocatedMiB` | Hook `document.createElement('canvas')` + ukuran buffer 2D | Jumlah kanvas offscreen baru dan estimasi total byte buffer `width × height × 4` (RGBA8) selama skenario (mis. cache sprite saat zoom). |
| `clearRectCount` / `drawImageCount` / `fillRectCount` | Proxy non-invasif `CanvasRenderingContext2D.prototype` | Frekuensi API 2D dipanggil; dapat dimatikan dengan `--no-canvas-proxy`. |
| `taskDurationMs` / `scriptDurationMs` | CDP `Performance.getMetrics` | Total waktu CPU main-thread Blink (`TaskDuration`) dan eksekusi JS V8 (`ScriptDuration`) selama jendela ukur. |
| `layoutCount` / `layoutDurationMs` / `recalcStyleCount` | CDP `Performance.getMetrics` | Jumlah & durasi reflow serta style recalculation (untuk mendeteksi layout thrashing saat pan/zoom). |
| `longTasksCount` / `longTasksTotalMs` / `cls` | `PerformanceObserver` (`longtask`, `layout-shift`) | Tugas main-thread `> 50 ms` yang memblokir input dan akumulasi pergeseran layout. |
| `jsHeapDeltaKiB` / `nodesDelta` / `listenersDelta` / `liveTrackedCanvasesDelta` | CDP `Performance.getMetrics` + `HeapProfiler.collectGarbage` + DOM/WeakRef | Retensi memori, node DOM, event listener, dan objek kanvas tersisa setelah siklus buka-tutup `#/` ↔ `#/skill`. |

## Peringatan Software Rendering vs GPU Nyata & Keterbatasan Headless

1. **Mode default `--gpu software` (`--disable-gpu --num-raster-threads=1`):**
   - Sesuai dengan konfigurasi deterministik di [`packages/design/tokens/check.cjs`](../../../../packages/design/tokens/check.cjs) dan berguna untuk menghindari ketergantungan driver GPU di lingkungan headless/sandbox.
   - Namun, pada software rasterization (SwiftShader / CPU rasterizer), pekerjaan rasterisasi kanvas, komposit `mask-image` (`tinta.webp`), dan SVG `drop-shadow` dibebankan ke CPU alih-alih GPU. Karena itu, **angka absolut waktu frame di mode `--gpu software` jauh lebih lambat dibanding perangkat dengan akselerasi GPU**, dan bottleneck CPU vs GPU bisa bergeser.
   - Gunakan `--gpu auto` pada mesin ber-GPU atau pengujian perangkat Android fisik (USB DevTools) untuk memverifikasi biaya GPU/compositor yang sesungguhnya.
2. **Keterbatasan benchmark headless:**
   - Scheduler rAF di Chromium headless dikendalikan timer compositor virtual/headless yang tidak selalu identik dengan vsync panel fisik 60 Hz / 120 Hz atau thermal throttling ponsel.
   - `canvasAllocatedMiB` adalah estimasi ukuran buffer `width × height × 4` di sisi JS/DOM, bukan pembacaan langsung VRAM GPU driver.
   - Gunakan hasil headless ini untuk **perbandingan A/B relatif** pada mesin dan flag yang sama (baseline vs kandidat), bukan sebagai pengganti pengujian akhir pada perangkat mobile fisik (P06).
