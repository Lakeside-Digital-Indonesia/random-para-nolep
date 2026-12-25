# Audit Performa Animasi, Canvas 2D, dan Rendering Browser (F02-C)

> Lampiran historis untuk [ringkasan F02](code-audit.md). Baris dan cuplikan mengacu ke `ea8368f`. Gunakan ringkasan untuk prioritas terbaru.

**Revisi yang diaudit:** `ea8368f` (`ea8368f0d756fae7f8f7af01c32db12fca3de8e9`, branch `desain/F02-C`)
**Cakupan:** `apps/learn` (target utama desain sistem) dan `apps/landing` (sebagai pembanding arsitektur rendering & inventaris animasi), serta transfer praktik dari `video-factory` (`jj-engine`, read-only).
**Sifat dokumen:** Audit kode sumber, analisis pipeline rendering browser, estimasi memori deterministik, dan simulasi sintetis di `docs/design/simulations/`. Pengukuran aplikasi penuh di browser nyata dan perangkat fisik dijadwalkan pada tiket [F03](../tickets/foundation/F03-baseline.md) dan [P06](../tickets/performance/P06-mobile.md).

---

## 1. Executive Summary

Secara arsitektural, proyek RPN sudah menghindari beberapa jebakan klasik rendering web:
- **`apps/learn` (`SkillTree`):** seluruh efek robekan glitch dipusatkan ke satu `<canvas>` ([`glitch.ts`](../../apps/learn/src/lib/glitch.ts)), sedangkan pita berjalan (`.strip`) dan roda gigi (`.gear-of`) di menu memakai animasi CSS `transform`.
- **`apps/landing`:** adegan WebGL2 dijalankan di `OffscreenCanvas` pada Web Worker dengan *backpressure* (`waiting() > 1`), *adaptive resolution scaling* (`quality *= 0.75` saat latensi `> 45 ms`), dan berhenti menjadwalkan `requestAnimationFrame` saat diam ([`field.ts`](../../apps/landing/src/lib/field.ts), [`renderer.ts`](../../apps/landing/src/lib/renderer.ts)).

Inspeksi dan simulasi berikut menghasilkan kandidat pengukuran. Semua hitungan callback, rasio waktu, alokasi dan proyeksi di lampiran ini berasal dari simulasi atau estimasi kecuali jika ditandai sebagai hasil browser.

1. **Scheduler `mountGlitch` tidak pernah berhenti saat diam atau Gerak Mati:** Loop `requestAnimationFrame` selalu menjadwalkan dirinya sendiri di awal callback sebelum memeriksa `isCalm()` atau `torn.length === 0`. Pada simulasi 10 detik:
   - **60 Hz + Gerak Mati:** **600 callback rAF** terbuang (`1.200` pada 120 Hz).
   - **60 Hz + Gerak Hidup + daftar node kosong:** **600 callback rAF** dan **101 `clearRect` penuh** terbuang (`114` pada 120 Hz).
   - Selain itu, cek `now - last < 1000/12` mengalami *phase drift* di 60 Hz sehingga laju aktual glitch turun menjadi **10,1 Hz** (`101/120` tick dalam 10 detik), bukan 12 Hz.
2. **Cache sprite `glitch.ts` mengalami *thrashing* ekstrem saat zoom:** `sprites` memakai kunci `${look}${wide}` (menduplikasi kanvas `cyan` dan `pink` identik untuk setiap `look`) dengan kebijakan eviksi `if (sprites.size > 80) sprites.clear()`. Dalam simulasi zoom bolak-balik (`0.03 ↔ 1.7`) pada DPR ≥ 2, `sprites.clear()` terpanggil **6 kali**, memicu pembuatan **1.557 kanvas offscreen** dengan total churn alokasi buffer **465,86 MiB** hanya dalam satu siklus zoom.
3. **Prioritas rendah.** Kalkulasi batas memanggil treeOf([]) berulang. Review laptop mencatat sekitar 12 µs per panggilan. Ukur layout saat pinch terpisah dari biaya fungsi ini.
4. **Animasi properti layout & filter mahal di `apps/learn`:**
   - `.guide-cat` menganimasikan `left` dan `top` (`steps(6)`), memicu Layout/Paint berulang.
   - `HowWide` ([`layar.tsx`](../../apps/learn/src/lessons/layar.tsx#L73-L84)) memanggil React `setWidth` di dalam `rAF` selama 1,7–2,5 detik, memicu re-render komponen React + reflow DOM (`width` & `zoom`) 60–120 kali/detik.
   - `.world .light` menganimasikan `stroke-dashoffset` pada SVG `<line>` dengan dua `filter: drop-shadow(...)` bertumpuk selama 5,4 detik per pilihan node.
   - `.strip.ghost` (`24vw` stroke text dengan `will-change: transform`) dan `.play::before`/`.notes::before` (`position: fixed` dengan `mask-image` `tinta.webp`) menciptakan layer komposit besar dan berat untuk GPU mobile kelas rendah.
5. **Ketidaklengkapan dukungan `prefers-reduced-motion` dan listener media query:**
   - `isCalm()` di [`settings.ts`](../../apps/learn/src/lib/settings.ts#L17) tidak memasang listener perubahan `matchMedia("(prefers-reduced-motion: reduce)")` dan memanggil `matchMedia()` ulang di setiap pengecekan.
   - Animasi stempel `.dock:has(.say[data-tone])::before` (`skin.css:118`) dan transisi `.stage-night`/`.sky`/`.lid` (`style.css:920-931`) belum dinonaktifkan pada `@media (prefers-reduced-motion: reduce)`.
6. **Batas klaim.** Belum ada percepatan aplikasi 100× yang dibuktikan.

---

## 2. Inventaris Seluruh Animasi

Inventaris berikut mencakup seluruh animasi, transisi, loop visual, interaksi pointer, dan interaksi scroll yang ditemukan pada kode sumber `apps/learn` dan `apps/landing`.

### 2.1 `apps/learn` — CSS Animations & Keyframes

| Nama & Lokasi | Tujuan Visual | Trigger | Durasi | Frekuensi | Kondisi Berhenti | `prefers-reduced-motion` | `Gerak Mati` (`[data-motion=off]`) | Potensi Biaya CPU / GPU / Memori |
|---|---|---|---|---|---|---|---|---|
| `call` (`style.css:47,54`) | Reveal teks instruksi dari kiri ke kanan via `clip-path: inset()` | Mount / perubahan `key={step}` pada `.instruction` | `0.36s` (`steps(7)`) | Sekali per langkah | Selesai 1× atau `[data-done]` (`animation: none`) | Ya (`style.css:289` → `none`) | Ya (`skin.css:42` → `.01ms`) | Rendah–Sedang: `clip-path` memicu repaint/compositor clip per step (7 kali). |
| `call` pada `.halt` (`style.css:557`) | Munculkan badge error rute server | Status rute `stop` di [`online.tsx`](../../apps/learn/src/lessons/online.tsx) | `0.32s` (`steps(7)`) | Sekali saat stop | Selesai 1× | Ya (`style.css:289` → `none`) | Ya (`skin.css:42`) | Rendah: 7 langkah repaint pada kotak kecil. |
| `come` (`style.css:131,133`) | Kucing pelanggan naik ke lane di `CatQueue` & `Workshop` | Mount `.cat[data-phase=in]` | `0.42s` (`ease-out`) | Per kucing (`820ms` di `CatQueue`, `650ms` di `Workshop`) | Selesai 1× | Ya (`style.css:289` → `none`) | Ya (`skin.css:42`) | Rendah: `transform: translateY` (compositor-only), maks 4 kucing aktif. |
| `run` pada `.world .light` (`style.css:353-356`) | Pulsa cahaya mengalir sepanjang garis skill tree | Pilihan node atau skill baru lulus (`sent` / `fresh`) | `1.8s` per putaran (`delay` berjenjang) | `3×` (atau `1×` jika `[data-once]`) | Selesai 3 putaran (`~5.5–6.7s`) | Ya (`style.css:475` → `display: none`) | Ya (`skin.css:43` → `display: none`) | **Tinggi (GPU/Paint):** animasi `stroke-dashoffset` SVG + ganda `filter: drop-shadow(...)` pada 1–15+ garis sekaligus. |
| `loosen` pada `[data-fresh] .hex i` (`style.css:411-412`) | Efek heksagon bergetar saat baru terbuka | Kunjungan skill tree setelah prasyarat lulus | `1s` (`steps(6)`), delay `1.2s` | Sekali | Selesai 1× (catatan: di-hide oleh `skin.css:128` kecuali node lulus) | Ya (`style.css:475` → `animation: none`) | Ya (`skin.css:42`) | Rendah–Sedang: `transform` + `filter: drop-shadow`, tapi tersembunyi di node non-whole oleh `skin.css:128`. |
| `rip` pada `.plane, .torn` (`style.css:814,818`) | Panel sisi terang masuk menyamping saat menu berganti | Perubahan `key={name}` di `Side.tsx` | `0.3s` (`steps(6)`) | Sekali per pilihan menu/layar | Selesai 1× | Ya (`@media (prefers-reduced-motion:no-preference)`) | Ya (`skin.css:42`) | Sedang (GPU/Raster): menggeser container besar dengan `clip-path: polygon(...)` dan `.ink` webp mask. |
| `pop` pada `.stand img` (`style.css:815,819`) | Kucing RPN melenting masuk | Perubahan `key={name}` di `Side.tsx` | `0.3s` (`cubic-bezier`) | Sekali per pilihan | Selesai 1× | Ya (`no-preference`) | Ya (`skin.css:42`) | Rendah: `transform: translateX scale` pada gambar AVIF 520×520. |
| `slam` pada `a[data-on]::after` (`style.css:816,820`) | Blok menu aktif terpotong masuk | Item menu mendapat `[data-on]` | `0.2s` (`steps(5)`) | Sekali per ganti pilihan | Selesai 1× | Ya (`no-preference`) | Ya (`skin.css:42`) | Rendah: `clip-path: inset()` pada pseudo-element berlatar solid. |
| `there`, `back`, `wait` pada `.letter` (`style.css:939-945`) | Paket bergerak antara HP Dini, Laptop Raka, dan Server | Klik "Buka halaman Raka" di `Panggung.tsx` | `0.9s` (`linear`) atau `0.43s` × 3 (`steps(2)`) | Sekali per permintaan | Timer `useTrip` selesai (`900ms` / `1300ms`) | Ya (`no-preference`) | Ya (`skin.css:42`) | Sangat rendah: `transform: translate()` pada satu elemen `<g>` di SVG kecil (`360×230`). |
| `turn` pada `.gear-of` (`skin.css:72,87`) | Roda gigi di sisi terang berputar perlahan | Render `Menu` / `Gate` / `Screen` dengan tekstur aktif | `60s` (`linear`) | **Tak terbatas (`infinite`)** | Unmount layar / `[data-texture=off\|light]` | Ya (`skin.css:90` → `animation: none`) | Ya (`skin.css:42` → `.01ms`) | Sedang (GPU/Layer): `will-change: transform` mempromosikan `<svg class="sight">` (`112%` tinggi sisi kanan) ke layer GPU permanen. |
| `run-by` pada `.strip p` (`.front`, `.back`, `.ghost`, `.status`) (`skin.css:79-86`) | Pita teks berjalan ala ZZZ di Menu, Gate, dan Status Bar SkillTree | Mount komponen `<Strip>` (kecuali `[data-texture=off]`) | `~17–108s` (`--time`, ghost `3×`) | **Tak terbatas (`infinite`)** | Unmount / `[data-texture=off]` (`.status` tetap tampil kecuali `[data-texture=off]`) | Ya (`skin.css:90` → `animation: none`) | Ya (`skin.css:42` → `.01ms`) | **Tinggi (GPU Memori):** 3 strip bersamaan di Menu + `will-change: transform`. `.strip.ghost` (`24vw` font stroke) membuat tekstur GPU sangat lebar. |
| `pull` pada `[data-on] .chevrons` (`skin.css:89`) | Panah `>>>` di item menu aktif berdenyut ke kanan | Item menu aktif (`[data-on]`) | `1.1s` (`steps(4)`) | **Tak terbatas (`infinite`)** | Ganti halaman / Menu unmount | Ya (`skin.css:90` → `animation: none`) | Ya (`skin.css:42`) | Rendah–Sedang: `transform: translateX(9px)`, tanpa `will-change`, namun tetap bangun tiap `275ms` selamanya di Menu. |
| `stamp` pada `.dock:has(.say[data-tone])::before` (`skin.css:118-121`) | Stempel "MANTAP" / "BELUM" menghantam dock materi | Munculnya `.say[data-tone=right\|wrong]` | `0.22s` (`steps(3)`) | Sekali per perubahan tone | Selesai 1× | **TIDAK** (tidak masuk daftar `@media (prefers-reduced-motion: reduce)`) | Ya (`skin.css:42`) | Rendah: `scale: 2.2` + `opacity: 0` pada pseudo-element kecil. |

### 2.2 `apps/learn` — CSS Transitions

| Nama & Lokasi | Tujuan Visual | Trigger | Durasi | Frekuensi | Kondisi Berhenti | `prefers-reduced-motion` | `Gerak Mati` | Potensi Biaya CPU / GPU / Memori |
|---|---|---|---|---|---|---|---|---|
| `.card.solo` (`style.css:106`) | Menunjukkan perubahan `padding` vs `margin` secara bertahap | Klik opsi di [`jarak.tsx`](../../apps/learn/src/lessons/jarak.tsx) `InsideOrOutside` | `0.18s` | Sekali per klik | Selesai `0.18s` | Ya (`style.css:289`) | Ya (`skin.css:42`) | Rendah: animasi `padding`/`margin` memicu Layout, tapi hanya pada 1 kartu statis selama 180ms. |
| `.cat` (`style.css:127`) | Kucing keluar/pindah slot | Perubahan `data-phase="out"` / `left` | `0.42s` (`transform`), `0.3s` (`opacity`) | Per kucing | Selesai transisi | Ya (`style.css:289`) | Ya (`skin.css:42`) | Rendah: hanya `transform` dan `opacity`. |
| `[data-healed] .cells i` (`style.css:148`) | Piksel rusak menyusut & menghilang saat halaman Bengkel sembuh | `solved === true` di [`bengkel.tsx`](../../apps/learn/src/lessons/bengkel.tsx) | `0.3s` (`steps(4)`) + delay acak ≤`420ms` | Sekali saat menang | Selesai `~0.72s` | Ya (`style.css:289`) | Ya (`skin.css:42`) | Rendah–Sedang: 34 elemen `<i>` menganimasikan `transform: scaleX(0)` & `opacity`. |
| `:is(.trunk,.node.sub) .hex i` (`style.css:415-416`) | Robekan node induk/sub menutup saat `settled` | Perubahan `--broken` di `SkillTree.tsx` | `0.9s` (`steps(7)`), delay `1.05s`/`1.65s` | Sekali saat masuk SkillTree | Selesai (Catatan: di-hide oleh `skin.css:128` untuk node belum lulus!) | Ya (`style.css:475`) | Ya (`skin.css:42`) | **Redundan:** masih dihitung di style pada elemen yang di-`visibility: hidden !important`. |
| `.guide-cat` (`style.css:423`) | Kucing penunjuk melompat ke skill berikutnya | Perubahan `stand.x`/`stand.y` saat `settled` | `0.5s` (`steps(6)`), delay `2.3s` | Sekali saat masuk SkillTree | Selesai `2.8s` | Ya (`style.css:475`) | Ya (`skin.css:42`) | **Sedang–Tinggi (Layout):** transisi `left` dan `top` di dalam `.world` memicu Layout setiap step. |
| `.stage-night`, `.sky`, `.lid` (`style.css:920,924,931`) | Latar malam, bintang muncul, tutup laptop menutup | Toggle tombol Laptop Raka di `penjawab.tsx` | `0.5s` / `0.45s` (`steps`) | Per klik toggle | Selesai `0.5s` | **TIDAK** (tidak ada aturan reduce) | Ya (`skin.css:42`) | Rendah: `background` / `opacity` / `transform: scaleY(0)` pada SVG kecil. |
| `.gear:active` (`skin.css:12`) & `[data-on]:active::after` (`style.css:777`) | Efek tombol tertekan (`translate: 0 2px` / `6px 6px`) | State `:active` | Instan (0s) | Saat ditekan | Dilepas | N/A (instan) | N/A | Diabaikan (instan, `translate`). |

### 2.3 `apps/learn` — Web Animations API, `requestAnimationFrame`, `setTimeout`, Canvas, & Pointer

| Kategori & Lokasi | Tujuan Visual | Trigger | Durasi | Frekuensi | Kondisi Berhenti | `prefers-reduced-motion` | `Gerak Mati` | Potensi Biaya CPU / GPU / Memori |
|---|---|---|---|---|---|---|---|---|
| **WAAPI:** `node.animate(...)` ([`Scene.tsx:53`](../../apps/learn/src/lessons/Scene.tsx#L53)) | Menarik perhatian ke kotak jawaban `.say` baru | Perubahan `textContent` pada `.say[data-tone]` | `320ms` (`steps(7)`) | Sekali per jawaban baru | Selesai `320ms` | Ya (`isCalm()`) | Ya (`isCalm()`) | Rendah (`clipPath: inset` pada 1 kotak pesan). Catatan: `useEffect` tanpa dependency array dijalankan setiap render untuk mengecek `textContent`. |
| **rAF:** `mountGlitch` `loop` ([`glitch.ts:100-106`](../../apps/learn/src/lib/glitch.ts#L100-L106)) | Efek glitch irisan heksagon & partikel debu di Skill Tree | Mount `SkillTree` (selama `!list`) | Berkelanjutan | **60 / 120 Hz** (paint ~12 Hz target, aktual 10,1 Hz @ 60 Hz) | **TIDAK PERNAH berhenti** sampai unmount (`stop()`), meski `isCalm()` atau `torn.length === 0`! | Dicek inside loop (`isCalm()` skip `paint()`, tapi rAF terus berjalan!) | Sama: skip `paint()`, tapi rAF tetap 60/120 callback/detik | **Kritis:** `74.970 drawImage` + `11.789 fillRect` per 10s saat aktif (at `wawasan`), 600–1.200 callback/10s saat diam, plus *cache thrashing* sprite saat zoom. |
| **rAF:** `fly` kamera ([`SkillTree.tsx:101-111`](../../apps/learn/src/SkillTree.tsx#L101-L111)) | Animasi kamera *fly-to* menuju node terpilih | Klik node / tombol arah / klik `.pointer` / tombol "Semua" | `320ms` (`easeOutCubic`) | 60 / 120 Hz selama `320ms` | `t >= 1` atau `cancelAnimationFrame` saat drag/wheel/unmount | Ya (`isCalm()` → `show(to)` langsung) | Ya (`isCalm()`) | **Tinggi:** memanggil `show()` tiap frame → memanggil `treeOf([])` + menulis transform CSS + memanggil `tears.paint()` sinkron di 60/120 Hz! |
| **rAF:** `settled` 1-frame ([`SkillTree.tsx:39`](../../apps/learn/src/SkillTree.tsx#L39)) | Memicu transisi penyembuhan dari progres lama (`earlier`) ke baru | Perubahan `all` di `SkillTree` | 1 frame (`~16ms`) | Sekali per perubahan journal | Otomatis selesai 1 tick / cleanup `cancelAnimationFrame` | Aman (hanya flip state boolean) | Aman | Sangat rendah (1× re-render `SkillTree`). |
| **rAF:** `HowWide` `step` ([`layar.tsx:73-84`](../../apps/learn/src/lessons/layar.tsx#L73-L84)) | Simulasi layar membesar-mengecil otomatis saat menguji lebar CSS | Klik salah satu dari 3 pilihan lebar | `1700ms` atau `2500ms` | **60 / 120 Hz** | `t >= 1` atau unmount (`cancelAnimationFrame`) | Ya (`isCalm()` → `finish()` langsung) | Ya (`isCalm()`) | **Tinggi (React + Layout):** memanggil `setWidth()` di React tiap frame (60–120 rerender/s) yang mengubah CSS `width` & `zoom`. |
| **Canvas 2D:** `PhotoPicker` `Crop` ([`PhotoPicker.tsx:56-62`](../../apps/learn/src/PhotoPicker.tsx#L56-L62)) | Pratinjau crop foto profil `512×512` | Pilih file foto, drag canvas, geser slider zoom, tombol panah | Instan per event | On-demand saat `view` berubah | Tidak ada loop | N/A | N/A | Sedang (Memori): menyimpan `ImageBitmap` foto asli (bisa >45 MiB untuk kamera 12 MP) + buffer `512×512` (1 MiB) + `toBlob` saat simpan. |
| **`setTimeout`:** `CatQueue` `come` ([`kucing.tsx:68-95`](../../apps/learn/src/lessons/kucing.tsx#L68-L95)) | Antrean kucing berjalan menguji tombol Pesan/Batal | Otomatis saat masuk scene `antrean-kucing` | Siklus `820ms` + animasi `1700ms` | Setiap `820ms` | `paused`, `served >= 26` (`~21s`), atau unmount; skip jika `document.hidden` | Tidak langsung (simulasi gameplay, ada tombol Jeda) | Tidak (simulasi gameplay) | **Sedang:** tiap `820ms` memanggil `getBoundingClientRect()` 6× lalu memicu beberapa setter state React. |
| **`setTimeout`:** `useOpening` ([`bengkel.tsx:65-77`](../../apps/learn/src/lessons/bengkel.tsx#L65-L77)) | 3 kucing memeriksa halaman Bengkel satu per satu | Klik tombol "Buka tokonya" | `3 × 650ms = 1950ms` | 3 langkah per klik | Selesai 3 langkah atau `leave()`/`unmount` | Tidak (tetap `3 × 650ms`) | Tidak | Rendah: 3 update state berjarak 650ms. |
| **`setTimeout`:** `Desk` `go` ([`online.tsx:81-84`](../../apps/learn/src/lessons/online.tsx#L81-L84)) & `useTrip` (`Panggung.tsx:20-32` (sudah dihapus)) | Animasi paket berjalan langkah demi langkah | Klik "Kirim permintaan" / "Buka halaman Raka" | `420ms`/step (`online.tsx`); `900ms + 900/1300ms` (`Panggung.tsx`) | 2–4 langkah per aksi | Selesai langkah atau unmount (`clearTimeout`) | Ya di `online.tsx` (`isCalm()`); **TIDAK** di `Panggung.tsx` (`useTrip` tetap menunggu 1.8–2.2 detik!) | Ya di `online.tsx`; **TIDAK** di `Panggung.tsx` | Sangat rendah secara CPU/GPU, tapi `useTrip` menghambat pengguna Gerak Mati dengan delay 1.8–2.2s. |
| **`setTimeout`:** `useHold` ([`Code.tsx:25-39`](../../apps/learn/src/toys/Code.tsx#L25-L39)) | Auto-repeat tombol `−`/`+` saat ditahan | Pointer down pada tombol `Amount` | Delay `380ms`, lalu tiap `110ms` | ~9 Hz selama ditahan | Pointer up/leave/cancel atau unmount | N/A (input pengguna) | N/A | Rendah: memicu re-render React & `Preview` debounce `350ms`. |
| **Pointer-driven:** Pan/Pinch/Wheel [`SkillTree.tsx:143-200`](../../apps/learn/src/SkillTree.tsx#L143-L200) | Menggeser dan zoom peta skill tree | `pointerdown`/`move`, `wheel` | Selama interaksi | Unthrottled (bisa 120–240 Hz di HP) | `pointerup`/`cancel` | N/A | N/A | **Tinggi:** memanggil `show()` (dan `zoom()` saat 2 jari) secara sinkron tiap event pointer tanpa rAF batching. |
| **Pointer-driven:** `Drag` ([`Drag.tsx:44-52`](../../apps/learn/src/toys/Drag.tsx#L44-L52)) | Tarik handle `padding`, `gap`, dan lebar layar `Stretch` | `pointerdown`/`move` | Selama drag | Per event `pointermove` | `pointerup`/`cancel` | N/A | N/A | Sedang: tiap `pointermove` memicu state update di `PullApart` atau `FindTheWide`/`LetThemWrap` (reflow halaman demo). |
| **Pointer-driven:** `Menu` hover/tap ([`Menu.tsx:127-128`](../../apps/learn/src/Menu.tsx#L127-L128)) | Ganti baris menu aktif & warna panel sisi kanan | `pointermove` (mouse) / `pointerdown`+`click` (touch) | Instan + animasi CSS `rip`/`pop`/`slam` | Saat pointer pindah item | Pointer keluar / diam | CSS mengikuti `no-preference` | CSS mengikuti `data-motion=off` | Sedang: pergantian `key={name}` me-remount `.art`, `.print`, `<img>` dan memicu animasi `rip`/`pop`/`slam`. |

### 2.4 `apps/landing` — Ringkasan Animasi & Interaksi

| Nama & Lokasi | Tujuan Visual | Trigger | Durasi | Frekuensi | Kondisi Berhenti | `prefers-reduced-motion` | Potensi Biaya CPU / GPU / Memori |
|---|---|---|---|---|---|---|---|
| Scroll-driven timelines `--kamar`, `--filosofi`, `--kota` ([`RoomScene.astro`](../../apps/landing/src/components/RoomScene.astro#L193-L247), [`Rooms.astro`](../../apps/landing/src/components/Rooms.astro#L97-L143), [`City.astro`](../../apps/landing/src/components/City.astro#L161-L187)) | Parallax kamar, zoom ke monitor, transisi 6 kamar, reveal skyline | Scroll halaman (via CSS `animation-timeline: view()`) | Dikendalikan posisi scroll | Sinkron compositor scroll | Keluar range scroll atau layar `<600px` / `>2400px` | Ya (`@media (prefers-reduced-motion:no-preference)`) | Umumnya berjalan di compositor, **kecuali** fallback `.room:not([data-live])` (`scale(8)`) yang memperbesar layer dengan filter `drop-shadow` hingga 8×. |
| CSS `boot` & `cursor` ([`RoomScene.astro:120-127`](../../apps/landing/src/components/RoomScene.astro#L120-L127)) | Layar monitor boot + kursor kedip | Load halaman | `0.55s` (`steps(6)`) & `1s × 3` | Sekali / 3× | Selesai | Ya (`no-preference`) | Sangat rendah. |
| CSS `tilt` & `cheer` ([`Learning.astro:148-153`](../../apps/landing/src/components/Learning.astro#L148-L153)) & `on` ([`404.astro:37-40`](../../apps/landing/src/pages/404.astro#L37-L40)) | Maskot miring/melompat saat jawab soal; jendela 404 menyala | Perubahan `[data-mood]` / load 404 | `0.38–0.4s` / `0.3s` | Sekali per aksi / load | Selesai 1× | Ya (`no-preference`) | Sangat rendah (`rotate`, `translate`, `background`). |
| CSS `transition` `.map i` ([`TopicMap.astro:35-36`](../../apps/landing/src/components/TopicMap.astro#L35-L36)) & `.primary svg` ([`RoomScene.astro:121`](../../apps/landing/src/components/RoomScene.astro#L121)) | Ikon naik `-6px` / panah geser `4px` | `:hover` / `:focus-visible` | `0.2s` / `0.18s` | On hover | Keluar hover | Ya (`no-preference`) | Sangat rendah (hanya `transform` / `translate`). |
| WAAPI `spark.animate` & `target.animate` ([`Learning.astro:73-81`](../../apps/landing/src/components/Learning.astro#L73-L81)) | Percikan cahaya terbang dari jawaban ke jendela | Jawaban benar di kuis landing | `620ms` + `420ms` | Sekali per jawaban benar | Selesai & `.remove()` | Ya (`if (calm.matches) return`) | Rendah (`transform` untuk spark; `filter: brightness(3)` + `scale` untuk target 6 steps). |
| WebGL2 Worker Canvas (`mountField` di [`field.ts`](../../apps/landing/src/lib/field.ts), [`renderer.ts`](../../apps/landing/src/lib/renderer.ts), [`render.worker.ts`](../../apps/landing/src/lib/render.worker.ts)) | Efek CRT, lampu pointer, gelombang klik, kamera 2.5D/3D pada `#awal`, `#filosofi`, `#kota` | Pointer move/click, scroll (`nudge`), `rpn:pick`, `rpn:panes` | Dinamis (lamp ease + wave `1900ms` + `settle=3` frame) | rAF saat bergerak atau `visible` | Berhenti menjadwalkan rAF saat `lamp` & `waves` diam (`moving === false`) | Ya (`textured.ts` cek `prefers-reduced-motion: reduce`) | **Sedang (Main thread DOM read):** `room.ts` membaca `getBoundingClientRect()` **8×/frame** & menulis `button.style.width/height`; WebGL berjalan terisolasi di Worker dengan *adaptive quality*. |
| Pointer painting [`City.astro:71-92`](../../apps/landing/src/components/City.astro#L71-L92) | Menggambar warna jendela pada grid 6×5 | `pointerdown`/`move` pada `.grid` | Selama drag | Per `pointermove` (interpolasi tiap 12px dengan `elementFromPoint`) | `pointerup`/`cancel` | N/A | Rendah–Sedang: memanggil `document.elementFromPoint` tiap 12px drag dan `cells.forEach` set CSS var + `rpn:panes`. |

---

## 3. Tabel Potensi Biaya Rendering (Browser Pipeline)

| Masalah & Lokasi | Fase Pipeline Terdampak | Mekanisme Biaya | Skenario Pemicu | Dampak Nyata |
|---|---|---|---|---|
| **Forced synchronous layout saat pinch 2-jari** ([`SkillTree.tsx:193-194,114`](../../apps/learn/src/SkillTree.tsx#L193-L194)) | JavaScript → Style → **Layout** → Paint | `move()` memanggil `show()` (menulis `sheet.style.transform`, `--up`, `data-far`, `sign.style.left/top` + `canvas.style.transform`), lalu langsung memanggil `zoom()` yang memanggil `pane.current.getBoundingClientRect()`, memaksa browser menyelesaikan layout sebelum melanjutkan ke `show()` kedua. | Pinch-to-zoom 2 jari di HP pada Skill Tree | 2× eksekusi `show()`, 2× `treeOf([])`, 2× `paint()` kanvas, dan 1× *reflow* paksa per event `pointermove`. |
| **Repeated DOM measurement & layout write di `room.ts`** ([`room.ts:65-80`](../../apps/landing/src/lib/room.ts#L65-L80)) | JavaScript → **Layout** → Paint | `view()` dipanggil tiap frame rAF selama mouse/scroll bergerak dan memanggil `getBoundingClientRect()` 8 kali (`.room`, `#awal`, `.wall`, 5× `.layer`), lalu menulis `button.style.width` dan `button.style.height`. | Gerak pointer atau scroll di section hero landing | Membaca geometri layout 8×/frame dan memicu invalidasi layout pada `.ping` saat scroll/pointer. |
| **Repeated DOM measurement di `CatQueue`** ([`kucing.tsx:56-62`](../../apps/learn/src/lessons/kucing.tsx#L56-L62)) | JavaScript → **Layout** | `press()` memanggil `getBoundingClientRect()` 6 kali (`.phone`, `.orders` children, row acak) setiap 820ms. | Bermain `antrean-kucing` di materi `jarak` | Terukur aman karena interval 820ms dan berhenti pada `PATIENCE=26`, tapi tetap memicu sync layout jika ada perubahan DOM tertunda. |
| **Animasi properti layout: `.guide-cat`** (`style.css:423`) | Style → **Layout** → Paint → Composite | `transition: left .5s steps(6) 2.3s, top .5s steps(6) 2.3s` mengubah `left` dan `top` pada elemen di dalam `.world`. | Masuk SkillTree setelah menyelesaikan materi | 6× recalculation posisi layout dalam `.world` selama transisi 500ms. |
| **Animasi properti layout + React rerender: `HowWide`** ([`layar.tsx:73-84`](../../apps/learn/src/lessons/layar.tsx#L73-L84)) | **JS (React)** → Style → **Layout** → Paint → Raster | Loop rAF memanggil `setWidth(Math.round(...))` pada 60/120 Hz selama 1,7–2,5 detik, me-render ulang tree React dan mengubah `width` & `zoom` di `Stretch`. | Mengklik pilihan lebar di materi `layar` (`HowWide`) | 102–300 kali reflow penuh container demo `.screen` dalam satu uji coba; berisiko *jank* berat di HP lambat. |
| **Alokasi objek berulang per frame: `treeOf([])` di `show()`** ([`SkillTree.tsx:68`](../../apps/learn/src/SkillTree.tsx#L68)) | **JavaScript** (+ GC pressure) | `show()` memanggil `treeOf([])` + `progressOf([])` + `.flatMap()` + `.map()` di setiap frame pan, zoom, atau `fly()`. | Setiap drag, wheel, atau animasi kamera Skill Tree | Mengalokasikan puluhan objek & array per event; memakan 53,19 ms per 10k iterasi (hanya kalkulasi geometri, belum termasuk `progressOf`). |
| **Filter & SVG path repaint: `.world .light`** (`style.css:353-356`) | Style → **Paint** → **Rasterization** → Composite | Animasi `stroke-dashoffset` SVG digabung dengan `filter: drop-shadow(0 0 5px #47ffff) drop-shadow(0 0 12px #47ffff)` pada banyak `<line>` sekaligus. | Memilih skill induk/sub di Skill Tree (berjalan 3 putaran / ~6s) | SVG stroke tidak bisa di-composite tanpa raster ulang ketika `stroke-dashoffset` berubah; 2× blur shadow memperberat GPU tile rasterization di HP. |
| **Excessive `will-change` & Large Compositing Layer** (`skin.css:72,79,84,113,196`) | **Rasterization** → **Compositing** (VRAM) | Menu memiliki 3× `.strip p` + 1× `.gear-of` dengan `will-change: transform` + animasi `infinite`. `.strip.ghost` memakai font `clamp(8rem, 24vw, 24rem)` (`-webkit-text-stroke`) yang sangat lebar. `.play::before` & `.notes::before` memakai `position: fixed; inset: 0` + `mask: url(tinta.webp)`. | Membuka Menu, Materi, atau Catatan dengan `Tekstur: Penuh` | Meningkatkan konsumsi memori tekstur GPU (tile backing store) dan beban alpha-mask compositing saat scroll di HP kelas rendah. |
| Cache sprite | JS, raster, memori | Eviksi massal saat melewati 80 entri | Ukur ulang saat zoom di browser |
| **Background work tidak perlu (`mountGlitch` idle rAF)** ([`glitch.ts:100-106`](../../apps/learn/src/lib/glitch.ts#L100-L106)) | **JavaScript** (wakeup per vsync) | Menjadwalkan `requestAnimationFrame` tanpa henti meski `isCalm()` bernilai `true` atau `torn` kosong atau tab tersembunyi/tertutup modal. | Membuka Skill Tree dalam mode Gerak Mati / reduced motion / semua skill lulus | 60–120 wakeup JS per detik terus-menerus → menguras baterai & mencegah CPU turun ke *deep idle* di HP. |
| **Selector universal `[data-motion=off] *`** (`skin.css:42`) | **Style Recalculation** | `[data-motion=off] *,[data-motion=off] *::before,[data-motion=off] *::after` mengecilkan durasi ke `.01ms !important` alih-alih `animation: none`. | Mengaktifkan `Gerak: Mati` | Masih membuat objek animasi CSS 0,01ms & memicu style match ke seluruh pseudo-element DOM saat toggle. |

---

## 4. Audit Canvas 2D

Audit ini membedah [`apps/learn/src/lib/glitch.ts`](../../apps/learn/src/lib/glitch.ts), integrasinya dengan [`SkillTree.tsx`](../../apps/learn/src/SkillTree.tsx), [`settings.ts`](../../apps/learn/src/lib/settings.ts), serta permukaan Canvas 2D lain di [`PhotoPicker.tsx`](../../apps/learn/src/PhotoPicker.tsx) dan helper 2D di [`apps/landing/src/lib/room-gl.ts`](../../apps/landing/src/lib/room-gl.ts).

### 4.1 Verifikasi Ulang Temuan Awal & Simulasi Sintetis (`glitch.ts`)

Temuan awal pada [`docs/canvas-2d.md`](../canvas-2d.md) diverifikasi ulang terhadap kode `ea8368f` menggunakan skrip simulasi sintetis di `docs/design/simulations/` dengan jam virtual, `requestAnimationFrame` tiruan, konteks 2D tiruan penghitung panggilan API, serta data **56 node nyata** dari `PLAN` di [`tree.ts`](../../apps/learn/src/lib/tree.ts) (4 trunk, 15 sub, 37 skill; skenario user baru dengan 9 materi aktif dan 28 skill placeholder `none`).

> **Catatan metodologi:** Angka di bawah adalah **hasil simulasi sintetis** di Bun runtime terhadap kode asli `glitch.ts`, bukan pengukuran waktu GPU perangkat fisik.

| Skenario Simulasi (Durasi 10 detik) | Refresh Rate | Callback `rAF` | `clearRect` (Loop) | `drawImage` (Loop) | `fillRect` (Loop) | `fillStyle = ...` (Loop) |
|---|---:|---:|---:|---:|---:|---:|
| Daftar `torn` kosong, **Gerak Mati** | 60 Hz | **600** | 0 (+2 init) | 0 | 0 | 0 |
| Daftar `torn` kosong, **Gerak Hidup** | 60 Hz | **600** | **101** (+2 init) | 0 | 0 | 0 |
| 56 node (`wawasan`, `360×740`, `k=0.85`), **Gerak Mati** | 60 Hz | **600** | 0 (+2 init) | 0 | 0 | 0 |
| 56 node (`wawasan`, `360×740`, `k=0.85`), **Gerak Hidup** | 60 Hz | **600** | **101** (+2 init) | **74.970** | **11.789** | **11.789** |
| 56 node (`frontend`, `320×568`, `k=0.85`), **Gerak Hidup** | 60 Hz | **600** | **101** (+2 init) | **31.611** | **8.223** | **8.223** |
| 56 node (`fit all`, `360×740`, `k=0.14`), **Gerak Hidup** | 60 Hz | **600** | **101** (+2 init) | **40.979** | **38.447** | **38.447** |
| 56 node (`wawasan`, `360×740`, `k=0.85`), **Gerak Hidup** | 120 Hz | **1.200** | **114** (+2 init) | **84.600** | **13.335** | **13.335** |
| 56 node (`wawasan`, `360×740`, `k=0.85`), **Gerak Mati** | 120 Hz | **1.200** | 0 (+2 init) | 0 | 0 | 0 |

**Temuan kritis dari simulasi & inspeksi kode:**
1. **Gerak Mati tetap menyalakan 600–1.200 callback rAF/10 detik:** Terkonfirmasi 100%. `loop()` memanggil `frame = requestAnimationFrame(loop)` di baris 101 sebelum memeriksa `isCalm()` di baris 102.
2. **Bug *phase drift* pada interval 12 Hz (`FRAME = 1000 / 12`):** Pada 60 Hz (`16,6667 ms/frame`), 5 frame = `83,3333 ms`. Karena akumulasi *floating-point* pada `now - last < FRAME` (`83.3333... < 83.3333...` sering kalah 1 ULP atau `last = now` menggeser fase ke kelipatan 6 frame = `100 ms`), jumlah eksekusi `paint()` selama 10 detik turun dari target `120` menjadi **101 kali (~10,1 Hz, hilang 15,8% tick)** pada 60 Hz, dan **114 kali (~11,4 Hz)** pada 120 Hz!
3. **Double `paint()` pada inisialisasi:** Di `SkillTree.tsx` baris 130–138, `tears.current.set(torn)` memanggil `paint()`, lalu baris berikutnya `show(...)` memanggil `tears.current.look(...)` yang memanggil `paint()` **lagi** sebelum browser sempat menampilkan frame pertama (`+2 init` `clearRect`, `792 drawImage` terbuang pada mount `wawasan`).
4. **Dampak `dust()` di zoom jauh (`k=0.14`):** Pada zoom-all (`360×740`, `k=0.14`), semua node kecil (`size < 14`) masuk jalur cepat 1 `drawImage`, namun `fillRect` justru melonjak ke **38.447 kali** (380 `fillRect` per tick!), karena keempat trunk masuk viewport sehingga `dust()` menggambar 90 partikel × ~4 trunk, dan `fillStyle` disetel ulang untuk **setiap satu partikel**.

### 4.2 Simulasi Sprite Generation, Reuse, dan Cache Eviction

Di [`glitch.ts:34-43`](../../apps/learn/src/lib/glitch.ts#L34-L43):
- Setiap `spriteOf(look, size)` membuat **3 `<canvas>` offscreen terpisah**: `main`, `cyan` (`#47ffff`), dan `pink` (`#ff56e0`), dengan kunci `key = "${look}${wide}"` di mana `wide = Math.max(12, Math.round((size * dpr) / 12) * 12)`.
- **Duplikasi tidak perlu:** `cyan` dan `pink` sama sekali **tidak bergantung pada `look`**—keduanya adalah heksagon solid cyan dan pink berukuran `wide`. Karena dikunci di bawah `${look}${wide}`, kanvas `cyan` dan `pink` digambar dan disimpan ulang hingga 7–8 kali untuk ukuran `wide` yang persis sama!
- **Eviksi destruktif (`sprites.size > 80` → `sprites.clear()`):** Pada simulasi zoom bolak-balik 240 langkah (`0.03 → 1.7 → 0.03`) dengan 62 node sintetis (`DPR 1`, `2`, `3`):
  - **DPR 1:** `sprites.clear()` terpanggil **2×**, menciptakan **639 kanvas** (213 grup), churn **57,78 MiB**.
  - **Simulasi DPR 2 dan DPR 3 (dibatasi ke 2):** `sprites.clear()` terpanggil **6×**, menciptakan **1.557 kanvas** (519 grup), churn **465,86 MiB**!
  - Menghapus seluruh `Map` sekaligus menyebabkan frame tepat setelah `clear()` harus mem-build ulang semua sprite yang sedang tampil di layar.

### 4.3 Estimasi Resolusi, DPR, Redraw, Culling, Draw Call, dan Peluang `Path2D` / `OffscreenCanvas`

- **Resolusi & DPR:** `sharp = Math.min(2, devicePixelRatio || 1)` sudah membatasi buffer kanvas hingga maksimal DPR 2. Ini langkah yang tepat untuk mobile DPR 3–4 (menghemat 56–75% piksel dibanding DPR native). Namun pada HP kelas rendah dengan DPR 2–3, `640×1024` / `720×1368` tetap bisa diturunkan ke DPR `1.5` saat animasi/interaksi bila terdeteksi lambat (seperti `field.ts`).
- **Full vs Partial Redraw:** `paint()` selalu melakukan `clearRect(0, 0, w, h)` penuh. Karena saat zoom-out atau ketika `dust()` menyebar hingga radius `480px * k` di sekitar trunk, area kotor hampir mencakup seluruh layar, redraw penuh tetap masuk akal selama tidak dijalankan saat diam (`isCalm()` / `torn.length === 0`). Opsi *partial redraw* (hanya *bounding box* node aktif) baru menguntungkan jika hanya 1–2 node yang masih glitch di layar besar, misalnya saat progres hampir tamat.
- **Viewport Culling:** `one()` memiliki culling (`cx + size < 0 || cx - size > w || cy + size < 0 || cy - size > h`). Sebaliknya, **`dust()` sama sekali tidak melakukan pre-cull pada trunk**—jika trunk berada jauh di luar layar, `dust()` tetap menjalankan 90 iterasi trigonometri (`Math.cos`/`Math.sin`) dan `roll()` per trunk hanya untuk meng-cull tiap partikel satu per satu!
- **Draw Call Count & State Changes:** Pada `wawasan` (`360×740`, `k=0.85`), satu frame glitch membutuhkan rata-rata **~742 `drawImage`** (karena tinggi irisan rata-rata ~6 px pada trunk 162 px menghasilkan ~25–30 baris × 3 sprite `cyan`/`pink`/`main`) dan **~117 `fillRect`** dengan **~117 pergantian `pen.fillStyle`**. Mengelompokkan `fillRect` berdasarkan 4 warna `COLOURS` memangkas perubahan state `fillStyle` dari ~117–380 per tick menjadi **maksimal 4 kali per tick**.
- **Peluang `Path2D`:**
  - `draw()` di `glitch.ts` membangun ulang path heksagon dari 6 titik dengan `lineTo` untuk setiap sprite kanvas yang dibuat. Menyimpan satu unit `Path2D` heksagon (atau per `wide`) tidak menghemat banyak dibanding caching sprite, **kecuali** jika status `none`/`whole` atau fallback `size < 14` digambar langsung via `Path2D` yang di-scale tanpa perlu membuat 3 offscreen `<canvas>` per ukuran!
  - Untuk `apps/landing`, `room-gl.ts` sudah memakai `new Path2D(...)` untuk kabel lantai.
- **Peluang `OffscreenCanvas` dan Worker:**
  - Di `apps/landing`, penggunaan `OffscreenCanvas` + WebGL2 Worker (`render.worker.ts`) **sudah tepat dan beralasan**: inisialisasi WebGL2 shader compilation bisa memblokir main thread ~250 ms, dan data kamera cukup dikirim satu arah per frame.
  - Di `apps/learn` (`glitch.ts`), memindahkan kanvas 2D ke Web Worker **TIDAK disarankan saat ini**. Alasannya: (1) DOM `.node` (56 tombol HTML + SVG garis) digeser oleh CSS `transform` pada `.world` di main thread, sedangkan `<canvas class="tears">` harus presisi menimpa node tersebut pada piksel yang sama setiap frame pan/zoom. Memisahkannya ke worker memunculkan *desynchronization* / lag 1 frame antara teks/tombol HTML dan robekan heksagon kanvas (efek visual "mengambang terpisah" saat drag cepat). (2) Pekerjaan 12 Hz di `glitch.ts` murah setelah perbaikan cache sprite, culling `dust()`, dan penghentian loop saat diam.

### 4.4 Audit `settings.ts` & `PhotoPicker.tsx`

- **[`settings.ts`](../../apps/learn/src/lib/settings.ts):**
  - `isCalm()` memanggil `matchMedia("(prefers-reduced-motion: reduce)")` di setiap pemanggilan tanpa menyimpan referensi `MediaQueryList` yang sama, dan `useSettings()` tidak berlangganan event `change` pada `MediaQueryList` tersebut. Jika pengguna mengubah pengaturan *Reduce Motion* di OS saat halaman Skill Tree sedang terbuka, tampilan dan loop `glitch.ts` tidak ikut bereaksi hingga reload/interaksi lain (berbeda dengan [`textured.ts`](../../apps/landing/src/lib/textured.ts) yang sudah memasang `calm.addEventListener("change", sync)`).
- **[`PhotoPicker.tsx`](../../apps/learn/src/PhotoPicker.tsx):**
  - `createImageBitmap(file, { imageOrientation: "from-image" })` men-decode foto resolusi penuh kamera HP (misal 12 MP = `4000×3000` ≈ **45,78 MiB** uncompressed di RAM/GPU) meskipun kanvas crop hanya berukuran `512×512` (1 MiB). Browser modern mendukung opsi `resizeWidth` / `resizeQuality` atau downsampling bertahap jika sumber terlalu besar, dan `useEffect` di `Crop` memanggil `getContext("2d")!` ulang tanpa reuse atau membatasi pointer event. (Meski hanya aktif saat dialog upload foto dibuka, di HP RAM 2–3 GB dekode foto 48 MP saat membuka `<dialog>` bisa memicu *memory pressure*).

---

## 5. Audit Camera dan Skill Tree ([`SkillTree.tsx`](../../apps/learn/src/SkillTree.tsx))

Inspeksi [`SkillTree.tsx`](../../apps/learn/src/SkillTree.tsx) (baris 65–283) mengungkap lima sumber pemborosan CPU dan layout pada interaksi peta:

1. **Pemanggilan `treeOf([])` di dalam `show()` (baris 68):**
   - Koordinat trunk dan sub di `PLAN` (`apps/learn/src/lib/tree.ts`) bersifat **statis pada runtime**. Namun setiap kali kamera bergeser 1 piksel (`pointermove`, `wheel`, `fly()`, `ResizeObserver`), `show()` memanggil `treeOf([])`, yang menjalankan `progressOf([])` + trigonometri 56 node + `flatMap` + 2× `.map()` hanya untuk mendapatkan batas `[minX, maxX, minY, maxY]`.
   - Simulasi 10.000 kalkulasi batas menghasilkan 53,187 ms dan 0,109 ms pada run awal. Rasio sekitar 490× hanya berlaku untuk potongan kode sintetis tersebut.
2. **Forced Synchronous Layout + Double Redraw pada 2-Finger Pinch (baris 193–194 & 114):**
   - Pada `move(event)` ketika `other` terdeteksi (pinch dua jari di layar sentuh HP):
     1. Baris 193 memanggil `show(...)` → menulis `sheet.style.transform`, `--up`, `data-far`, `sign.style.*`, serta memanggil `tears.current?.look(...)` → menulis `canvas.style.transform` dan menjalankan `paint()`.
     2. Baris 194 langsung memanggil `zoom(...)` → baris 114 memanggil `pane.current!.getBoundingClientRect()` (memaksa browser menghitung ulang layout yang baru saja dikotori!) → lalu memanggil `show(...)` **untuk kedua kalinya** dalam event `pointermove` yang sama!
   - Seharusnya `pan` dan `pinch-zoom` digabung menjadi satu perhitungan `View` baru, membaca ukuran dari cache `size.current` (atau sebelum mutasi DOM), lalu memanggil `show()` **hanya satu kali**.
3. **Tidak ada *pointer throttling* / rAF coalescing:**
   - `onPointerMove={move}` langsung menjalankan `show()` + `tears.paint()` secara sinkron pada setiap event input. Di ponsel 120 Hz atau touch controller 240 Hz, browser dapat mengirim lebih dari satu event `pointermove` dalam satu interval vsync, menyebabkan beberapa `paint()` kanvas sia-sia sebelum frame disajikan.
4. **Posisi `<canvas class="tears">` di dalam `.world` + `canvas.style.transform`:**
   - `<canvas class="tears">` diletakkan di dalam `<div class="world">` yang ber-`transform: translate(...) scale(k)`. Akibatnya, `glitch.ts` `look()` harus memperbarui `canvas.style.transform = scale(1 / view.k) translate(...)` di setiap frame agar kanvas kembali sejajar dengan viewport `.pane`!
   - Selain memaksa browser mengalikan matriks transform terbalik `M_world * M_world^-1` pada layer kanvas besar di setiap frame pan/zoom, saat `k` kecil (`0.03`), `.world` men-scale down `0.03×` lalu `.tears` men-scale up `33.3×`—kondisi yang pada beberapa compositor GPU mobile memicu ketidaktepatan sub-piksel atau alokasi ulang tile raster. Memindahkan `<canvas class="tears">` keluar menjadi saudara langsung `.world` di dalam `.pane` (`position: absolute; inset: 0`) menghilangkan seluruh kebutuhan `canvas.style.transform`!
5. **Pembacaan `box.clientWidth` & `box.clientHeight` berulang + DOM node tersembunyi:**
   - `show()` membaca `box.clientWidth` dan `box.clientHeight` langsung dari DOM di tiap call padahal `size.current` sudah dilacak lewat `ResizeObserver`.
   - Saat panel `About` dibuka atau ditutup di HP (height `.pane` berubah drastis), `useLayoutEffect` memanggil `settle()` dan lalu bisa memanggil `fly(to)` lagi.
   - Di DOM `.world`, terdapat 56 `<button class="node">`, masing-masing membawa `<Hex>` dengan 3 `<i>` (`56 × 3 = 168` elemen `<i>`), yang mayoritas di-`visibility: hidden !important` oleh `skin.css:128`, namun tetap ikut kalkulasi CSS dan layout box.

---

## 6. Estimasi Memori Mobile dari Simulasi

Perhitungan di bawah didasarkan pada buffer piksel RGBA8 (`lebar_fisik × tinggi_fisik × 4` byte) dengan dimensi aktual komponen di `apps/learn` dan `apps/landing` serta verifikasi skrip `docs/design/simulations/f02c_mem.ts`.

### 6.1 Memori Buffer Canvas pada Dimensi Target (320×568, 360×740, 942×416, 1395×644)

Pada `SkillTree`, header `.bar` memakan `56 px` tinggi (`pane` = `height - 56 px`). Di `glitch.ts`, `sharp = Math.min(2, devicePixelRatio || 1)`. Di `apps/landing` (`field.ts`), `ratio = Math.min(1.75, devicePixelRatio || 1) * quality`.

| Viewport CSS | DPR Fisik | Effective DPR (`glitch.ts`) | Ukuran Buffer `tears` (px fisik) | 1 Buffer RGBA8 `tears` | Estimasi Double-Buffer Browser (`tears` 2×) | Jika DPR Tidak Di-cap (1 Buffer) | `landing` WebGL2 1 Buffer (`min(1.75, DPR)`) |
|---|---:|---:|---|---:|---:|---:|---:|
| `320×512` (pane `320×568`) | 1 | 1 | `320×512` | **0,63 MiB** | 1,25 MiB | 0,63 MiB | 0,63 MiB (`320×512`) |
| `320×512` (pane `320×568`) | 2 | 2 | `640×1024` | **2,50 MiB** | 5,00 MiB | 2,50 MiB | 1,91 MiB |
| `320×512` (pane `320×568`) | 3 | 2 | `640×1024` | **2,50 MiB** | 5,00 MiB | 5,63 MiB | 1,91 MiB |
| `320×512` (pane `320×568`) | 4 | 2 | `640×1024` | **2,50 MiB** | 5,00 MiB | 10,00 MiB | 1,91 MiB |
| `360×684` (pane `360×740`) | 1 | 1 | `360×684` | **0,94 MiB** | 1,88 MiB | 0,94 MiB | 0,94 MiB |
| `360×684` (pane `360×740`) | 2 | 2 | `720×1368` | **3,76 MiB** | 7,51 MiB | 3,76 MiB | 2,88 MiB |
| `360×684` (pane `360×740`) | 3 | 2 | `720×1368` | **3,76 MiB** | 7,51 MiB | 8,45 MiB | 2,88 MiB |
| `360×684` (pane `360×740`) | 4 | 2 | `720×1368` | **3,76 MiB** | 7,51 MiB | 15,03 MiB | 2,88 MiB |
| `942×416` (pane `942×472`) | 1 / 2 | 1 / 2 | `942×416` / `1884×832` | **1,49 / 5,98 MiB** | 2,99 / 11,96 MiB | 1,49 / 5,98 MiB | 1,49 / 4,58 MiB |
| `1395×644` (pane `1395×700`) | 1 / 2 | 1 / 2 | `1395×644` / `2790×1288` | **3,43 / 13,71 MiB** | 6,85 / 27,42 MiB | 3,43 / 13,71 MiB | 3,43 / 10,49 MiB |

*(Jika dihitung pada viewport penuh `360×740` tanpa dikurangi bar 56px, 1 buffer DPR 2 = **4,06 MiB**, DPR 3 uncapped = **9,15 MiB**, DPR 4 uncapped = **16,26 MiB**.)*

### 6.2 Memori Cache Sprite & Aset Ter-decode (`apps/learn`)

1. **Sprite Cache (`glitch.ts`):**
   - Setiap entri `sprites` (`main` + `cyan` + `pink`) membutuhkan `3 × wide × round(wide × 66/62) × 4` byte:
     - Skill (`wide=108`, DPR 2, `k=0.8`): `108×115 × 3 × 4` = **145,5 KiB (0,14 MiB)**/entri.
     - Sub (`wide=168`, DPR 2, `k=0.8`): `168×179 × 3 × 4` = **352,4 KiB (0,34 MiB)**/entri.
     - Trunk (`wide=300`, DPR 2, `k=0.8`): `300×319 × 3 × 4` = **1,10 MiB**/entri.
     - Trunk saat zoom dekat (`wide=648`, DPR 2, `k=1.7`): `648×690 × 3 × 4` = **5,12 MiB**/entri!
   - **Risiko batas jumlah entri tanpa batas byte:** `sprites.size > 80` hanya membatasi *jumlah key*, bukan *byte*. Jika 40 entri di cache berukuran zoom dekat (`wide=400..648`), cache sprite saja bisa menembus **80–150+ MiB** sebelum `clear()` terpicu—dan saat zoom-sweep seperti di simulasi kami, alokasi kumulatif sebelum GC menyentuh **465,86 MiB**!
2. **Aset Gambar Ter-decode (`apps/learn/src/assets/` + `landing` yang diimpor):**
   - `tinta.webp` (`55 KB` di disk, `720×720` RGBA): **~1,98 MiB** ter-decode (+ copy mask/layer di compositor pada `.play::before`, `.notes::before`, `.ink`).
   - `kucing-sapa/fokus/keren/tanya.avif` (`18–23 KB` di disk; atribut HTML `width=520 height=520`): jika gambar berdimensi 520×520 ter-decode, masing-masing **~1,03 MiB** (~4,12 MiB jika ke-4 pose dimuat).
   - `skyline.avif` (`127 KB` di disk, latar `.pane::before`): dimuat oleh `SkillTree` dengan `background-size: cover`.
   - `PhotoPicker` saat crop foto kamera 12 MP (`4000×3000`): **~45,78 MiB** untuk `ImageBitmap` + `1 MiB` untuk kanvas `512×512`.

### 6.3 Analisis Skenario Mobile (60 Hz vs 120 Hz, Low-End, Throttling, Baterai)

- **Layar 120 Hz (ProMotion / Android AMOLED 120 Hz):**
  - Karena `mountGlitch` selalu menjadwalkan `rAF` setiap vsync, layar 120 Hz memicu **120 callback JS per detik** (1.200 per 10 detik) meskipun glitch hanya menggambar 12 Hz dan bahkan saat `Gerak: Mati`!
  - `HowWide` ([`layar.tsx:73`](../../apps/learn/src/lessons/layar.tsx#L73)) dan `fly` ([`SkillTree.tsx:101`](../../apps/learn/src/SkillTree.tsx#L101)) memakai waktu `performance.now()` (`t = (now - start) / trip`), jadi **kecepatan animasi tidak berubah** pada 120 Hz (praktik yang benar!). Namun, biaya CPU/React/Layout-nya berlipat ganda: `HowWide` mencoba memicu 120 React render + reflow per detik, yang hampir pasti gagal memenuhi anggaran frame **8,33 ms** pada perangkat mobile menengah/rendah.
- **Perangkat Kelas Rendah, CPU Throttling, & Thermal Throttling:**
  - Kombinasi `.world .light` (SVG `stroke-dashoffset` + ganda `drop-shadow`) + 56 tombol DOM + kanvas `tears` (742 `drawImage` per glitch tick) + layer `tinta.webp` `mask-image` menyebabkan GPU tile memory penuh dan *main thread* sibuk. Dalam sesi >2 menit di HP murah (RAM 2–4 GB), *thermal throttling* akan menurunkan clock CPU/GPU sehingga frame time `fly()` maupun transisi Menu (`rip` + 3 `.strip` `will-change` + `.gear-of`) melewati 16,67 ms dan terasa tersendat.
- **Memory Pressure & Battery Usage:**
  - Loop rAF abadi di `mountGlitch` + 4 animasi CSS `infinite` di Menu/Gate (3 `.strip` + `.gear-of` + `.chevrons`) menjaga compositor dan timer GPU tetap aktif saat user diam membaca, mengurangi peluang layar memasuki *idle refresh rate* (LTPO 1–10 Hz pada HP modern) dan menguras baterai secara konstan.

---

## 7. Antipattern yang Ditemukan

1. **Unconditional `requestAnimationFrame` reschedule:** `glitch.ts:101` memanggil `requestAnimationFrame(loop)` sebelum cek `isCalm()` dan sebelum cek apakah ada pekerjaan yang perlu digambar.
2. **All-or-nothing cache wipe (`sprites.clear()`):** `glitch.ts:39` membuang seluruh 81 entri cache sekaligus tanpa LRU atau batas byte, dan menduplikasi kanvas `cyan`/`pink` untuk setiap `look`.
3. **Recalculating static layout inside hot camera loop:** `SkillTree.tsx:68` memanggil `treeOf([])` pada setiap update kamera `show()`.
4. **Interleaved Read-Write-Read (Forced Synchronous Layout) saat pinch:** `SkillTree.tsx:193-194` memanggil `show()` → `zoom()` (`getBoundingClientRect()`) → `show()` dalam satu handler `pointermove`.
5. **Animating Layout Properties & React State per rAF:** `.guide-cat` menganimasikan `left`/`top` (`style.css:423`); `HowWide` memanggil React `setWidth` di 60/120 Hz (`layar.tsx:79`); `room.ts` menulis `button.style.width/height` tiap rAF.
6. **SVG `stroke-dashoffset` + stacked `drop-shadow`:** `.world .light` (`style.css:353`) memaksa repaint/re-blur SVG setiap frame di 3 putaran penuh.
7. **Unculled particle loop:** `glitch.ts:87` `dust()` tidak mengecek visibilitas trunk sebelum loop 90 partikel + mengubah `fillStyle` di setiap partikel.
8. **Counter-transformed Canvas inside Transformed DOM Container:** `<canvas class="tears">` diletakkan di dalam `.world` lalu dikembalikan ke koordinat layar dengan `scale(1/k) translate(...)` per frame.
9. **Universal CSS `*` override untuk motion setting:** `skin.css:42` memakai `.01ms !important` pada `*`, `*::before`, `*::after` alih-alih `animation: none` pada selektor/token gerak, serta meninggalkan inkonsistensi di `@media (prefers-reduced-motion: reduce)` (`.stamp`, `.stage-night`).
10. **Uncached `matchMedia` & Missing Listener:** `settings.ts:17` tidak mendengarkan perubahan preferensi OS secara live.

---

## 8. Praktik JJ Engine yang Relevan & Batas Native Skia

Berdasarkan inspeksi read-only pada `video-factory` (`video-factory/docs/renderer.md`, `video-factory/packages/motion-kit/README.md`, `video-factory/packages/contracts/src/drawlist-v2.ts`, `video-factory/workers/jj-engine/src/jj_engine/drawlist_geometry.py`, dan `video-factory/workers/jj-engine/src/jj_engine/drawlist.py`):

### 8.1 Praktik yang Relevan untuk Browser RPN

| Praktik JJ Engine | Bukti Sumber di `video-factory` | Adaptasi Konkret ke RPN Browser |
|---|---|---|
| **Precomputation & pemisahan emitter vs painter** | `docs/renderer.md`: TypeScript menghitung seluruh tata letak, JJ hanya melukis. `motion-kit`: fungsi gambar murni bebas React/DOM. | Hitung batas koordinat `TREE_BOUNDS` dan posisi node sekali saat data `all` berubah, bukan di dalam `show()` saat kamera bergerak. Pisahkan kalkulasi `View` dari `glitch.ts`. |
| **Geometry & path caching dengan LRU terbatas** | `drawlist_geometry.py:211` `@lru_cache(maxsize=1024)` untuk `svg_path` dan `_length`. | Ganti `sprites.clear()` di `glitch.ts` dengan **LRU Cache terbatas byte** (misal maks 16–24 MiB) + kuantisasi LOD diskrit, dan simpan satu `Path2D` heksagon. |
| **Static layer reuse (`same: true`)** | `drawlist.py`: frame identik menandai `{"f", "same": true}` untuk langsung memakai hasil frame sebelumnya tanpa render ulang. | Jika `isCalm()` atau `torn.length === 0` atau seluruh animasi `harm` selesai dan kamera diam, jangan panggil `paint()` dan **hentikan jadwal `rAF` sepenuhnya** sampai state/kamera/resize/visibilitas berubah. |
| **Deterministic timeline berbasis waktu lokal** | `motion-kit/README.md` & `drawlist-v2.ts`: posisi dihitung eksplisit dari nomor frame/waktu lokal, bukan delta frame. | Di `glitch.ts`, hitung `tick = Math.floor((now - origin) / FRAME)` atau gunakan `setTimeout` presisi menuju langkah 12 Hz berikutnya + 1 rAF (menghilangkan drift 10,1 Hz vs 11,4 Hz di 60/120 Hz). |
| **Batching berdasarkan state & properti seragam** | `drawlist_geometry.py` `batch_rects`: mengelompokkan ribuan rect agar meminimalkan objek per-item dan state switch. | Di `glitch.ts`, kelompokkan `fillRect` untuk specks dan `dust` berdasarkan 4 warna `COLOURS` (maks 4 kali set `fillStyle` per frame alih-alih 117–380 kali), dan satukan sprite `cyan`/`pink` lintas `look`. |
| **Frame skipping / backpressure & adaptive quality** | `docs/renderer.md` & sudah diadaptasi di `apps/landing/src/lib/field.ts` (`waiting() > 1`, `quality *= 0.75`). | Terapkan *rAF coalescing* untuk input pointer `SkillTree` (maks 1 update kamera/paint per vsync) dan pertimbangkan adaptive DPR (`1.5` atau `1.0`) jika `paint()` + `show()` melewati batas anggaran frame di HP lambat. |
| **Phase-based profiling** | `docs/renderer.md`: `REEL_PHASES` & pemisahan waktu `parse`, `paint`, dan `flushAndSubmit`. | Di F03/P06, ukur terpisah durasi `pointer/JS` (`show` + `treeOf`), `Canvas 2D draw`, `Layout/Style`, dan `Compositing/Frame Presentation` (Chrome Trace Frames) sebelum mengubah algoritma gambar. |

### 8.2 Optimasi Native Skia yang TIDAK Dapat Diterapkan Langsung ke Canvas 2D Browser

Sesuai [`docs/canvas-2d.md`](../canvas-2d.md) dan `video-factory/docs/renderer.md`:
1. **`skia.Paint(Shader=...)` konstruktor vs `setShader`:** Mengatasi masalah spesifik Python binding `skia-python` yang meng-copy shader & gambar saat `setShader()` dipanggil (56,80 → 0,07 ms). Browser Canvas 2D memakai objek `CanvasPattern`/`CanvasGradient` native C++ melalui Blink tanpa copy binding Python.
2. **SkSL custom fragment shaders (`use.effect`, `shader`, `tube-screen.ts`):** Canvas 2D tidak memiliki API SkSL. Efek piksel per-fragment di browser hanya mungkin lewat WebGL/WebGL2 (seperti yang sudah dipakai di `apps/landing`).
3. **Jalur GL `rects32` biner + `moderngl` instanced quads (`BULK_MIN_QUADS = 512`) & `drawVertices` mesh ring:** Canvas 2D tidak mengekspos vertex buffer atau instanced rendering OpenGL secara langsung; tiap `fillRect` tetap melewati command buffer 2D Blink/Skia.
4. **GPU texture history (`layer.keep` / `use.age`) dan `NVENC` hardware video encoding:** Tidak ada padanan di Canvas 2D API (selain menyimpan offscreen canvas manual di RAM/VRAM).

---

## 9. Hipotesis pengukuran

Ukur scheduler dahulu, lalu zoom. Catat perangkat, DPR, versi browser, interaksi, frame terlambat dan alokasi kumulatif. Pisahkan pengukuran memori puncak.

---

## 10. Rekomendasi Per Tiket Performance (P01–P06)

### P01 · Animation Lifecycle ([`P01-lifecycle.md`](../tickets/performance/P01-lifecycle.md))
- **Masalah nyata:** `mountGlitch` selalu menjadwalkan `rAF` 60/120 Hz meski `isCalm()` aktif, `torn` kosong, tab `hidden`, atau modal Settings terbuka; `settings.ts` tidak memantau perubahan `prefers-reduced-motion` OS; `useTrip` (`Panggung.tsx`) mengabaikan `isCalm()`; `stamp` (`skin.css:118`) dan `.stage-night` (`style.css:920-931`) belum mengikuti `prefers-reduced-motion: reduce`; `[data-motion=off] *` memakai `.01ms` alih-alih `none`.
- **Bukti:** [`glitch.ts:100-106`](../../apps/learn/src/lib/glitch.ts#L100-L106), simulasi `docs/design/simulations/` (600 callback/10s @ 60Hz, 1.200 @ 120Hz), [`settings.ts:17`](../../apps/learn/src/lib/settings.ts#L17), `skin.css:42,118`, `style.css:920-931`, `Panggung.tsx:20-32` (sudah dihapus).
- **Potensi manfaat:** **0 callback rAF** saat diam/Gerak Mati/tab hidden; pengurangan wakeup CPU idle 100%; kepatuhan penuh aksesibilitas gerak.
- **Biaya implementasi:** Kecil (1–2 hari; ubah scheduler on-demand + `visibilitychange` + `MediaQueryList` listener + sinkron CSS reduce-motion).
- **Risiko visual:** Sangat rendah (saat `Gerak: Mati` dihidupkan ulang di tengah jalan, pastikan `paint()` dipanggil sekali untuk menampilkan posisi akhir).
- **Metode benchmark:** Hitung `rAF` callback dan `clearRect` dalam 10 detik diam (Chrome DevTools Performance / instrumen tes unit dengan jam tiruan) pada Gerak Mati, reduced motion, tab hidden, dan 20× siklus buka/tutup.
- **Kriteria penerimaan:** 0 `rAF` callback dan 0 `clearRect` dalam 10 detik setelah tampilan awal stabil pada Gerak Mati, `prefers-reduced-motion: reduce`, dan daftar `torn` kosong; toggle Gerak Hidup ↔ Mati dan perubahan OS *reduced motion* langsung bereaksi tanpa reload.

### P02 · CSS Compositing ([`P02-compositing.md`](../tickets/performance/P02-compositing.md))
- **Masalah nyata:** `.world .light` menganimasikan `stroke-dashoffset` SVG dengan 2× `filter: drop-shadow(...)`; `.guide-cat` menganimasikan `left`/`top`; `.strip.ghost` (`24vw` stroke text) + 3 strip lain memakai `will-change: transform` membentuk layer GPU raksasa; `.play::before`/`.notes::before` memakai `position: fixed` + `mask-image`; `HowWide` me-render ulang React & mengubah CSS `width`/`zoom` 60–120×/detik; `168` elemen `<i>` di `.hex` tetap di DOM dalam kondisi `visibility: hidden`.
- **Bukti:** `style.css:353,423`, `skin.css:72-89,113,128,196`, [`layar.tsx:73-84`](../../apps/learn/src/lessons/layar.tsx#L73-L84).
- **Potensi manfaat:** Menghilangkan rasterisasi SVG filter berulang saat memilih node di peta, mengurangi memory GPU compositor pada Menu & Materi, menghilangkan reflow React 60–120 Hz di `HowWide`.
- **Biaya implementasi:** Sedang (pindahkan `.guide-cat` ke `transform: translate3d(...)`, hilangkan/ganti `drop-shadow` animasi `.light` dengan warna/opacity/canvas atau satu pass ringan, batasi `will-change` dan ukuran tekstur `.strip.ghost`, optimalkan `HowWide` dengan throttling atau CSS transition).
- **Risiko visual:** Sedang (glow pada garis `.light` dan tekstur `tinta.webp` perlu dicek screenshot sebelum-sesudah agar karakter visual cybercore Y2K tetap sesuai `DESIGN.md`).
- **Metode benchmark:** Rekam Chrome DevTools Rendering (Paint Flashing, Layer Borders, Layers memory) & Performance trace 10 detik untuk Menu diam, klik node di SkillTree (animasi `.light`), dan interaksi `HowWide` pada `360×740` & `1395×700` dengan CPU 6× throttle.
- **Kriteria penerimaan:** Zero *Layout Shift* / *Layout* berulang selama animasi `.guide-cat` dan `light`; pengurangan total GPU layer memory di Menu & Materi; main thread Menu diam tetap < 12% dan p95 frame interval ≤ 16,67 ms pada 60 Hz (target baseline).

### P03 · Canvas Glitch ([`P03-glitch.md`](../tickets/performance/P03-glitch.md))
- **Simulasi.** 1.557 canvas dan 465,86 MiB alokasi kumulatif pada skenario sintetis. Review browser menunjukkan 288 canvas dan sekitar 84 MB. Uji apakah eviksi cache memang bertepatan dengan frame terlambat.
- **Bukti:** [`glitch.ts:34-120`](../../apps/learn/src/lib/glitch.ts#L34-L120), hasil `docs/design/simulations/f02c_zoom_bench.ts` dan `docs/design/simulations/f02c_glitch_compare.ts`.
- **Manfaat yang dicari.** Frame zoom lebih stabil tanpa penurunan ketajaman. Besarnya belum diketahui.
- **Biaya implementasi:** Kecil–Sedang (1–2 hari di `glitch.ts`: pisahkan cache `tint` cyan/pink berdasarkan `wide`, ganti `sprites.clear()` menjadi LRU berbatas byte + kuantisasi skala LOD yang lebih kasar, batch `fillRect` per warna `COLOURS`, tambah bounding check di `dust()`, perbaiki scheduler 12 Hz via `setTimeout` + 1 rAF atau step waktu deterministik).
- **Risiko visual:** Rendah (LOD kuantisasi yang terlalu kasar bisa sedikit mengubah ketajaman tepi heksagon; uji visual pada `k=0.14`, `0.62`, `0.85`, `1.7`).
- **Metode benchmark:** Jalankan skrip simulasi zoom sweep & idle 10 detik + trace Chrome Performance saat drag & zoom-sweep 10 detik di `360×740` dan `1395×700`.
- **Verifikasi.** Bandingkan jalur zoom identik sebelum dan sesudah, serta pastikan Gerak Mati tidak menjadwalkan callback berulang.

### P04 · Camera and Geometry ([`P04-camera.md`](../tickets/performance/P04-camera.md))
- **Prioritas rendah.** Cache batas kamera hanya bila trace menunjukkan biaya material. Periksa kemungkinan layout sinkron dan penggambaran ganda saat pinch secara terpisah.
- **Bukti:** [`SkillTree.tsx:68-87,114,193-194`](../../apps/learn/src/SkillTree.tsx#L68-L87), [`room.ts:65-80`](../../apps/landing/src/lib/room.ts#L65-L80), hasil `docs/design/simulations/f02c_tree_bench.ts`.
- **Potensi manfaat.** Kurangi pekerjaan kamera yang terduplikasi bila terbukti di trace.
- **Biaya implementasi:** Kecil–Sedang (1–2 hari; pindahkan `.tears` keluar `.world`, cache `TREE_BOUNDS` dan gunakan `size.current`, gabung pan+pinch sebelum 1× `show()`, bungkus input `move`/`wheel` dengan coalescing rAF).
- **Risiko visual:** Rendah (verifikasi keselarasan piksel kanvas `.tears` terhadap `.node` HTML pada seluruh rentang zoom `0.03..1.7` dan resize panel `About`).
- **Metode benchmark:** Trace Chrome Performance selama 10 detik skenario pinch-zoom + pan cepat + `fly()` di viewport `360×740` (CPU 6×) dan Android fisik.
- **Kriteria penerimaan:** 0 peringatan *Forced reflow* di Chrome DevTools trace selama pan & pinch; maks 1 eksekusi `show()` dan 1 `paint()` per frame vsync; tidak ada pergeseran posisi antara heksagon kanvas dan label DOM `.node`.

### P05 · Asset and Memory ([`P05-assets.md`](../tickets/performance/P05-assets.md))
- **Masalah nyata:** `PhotoPicker` men-decode foto resolusi penuh kamera (bisa ~45,78 MiB untuk 12 MP) untuk output crop `512×512`; `sprites` cache tidak dibatasi oleh byte; gambar `.stand`/`.mate` (`kucing-*.avif` 520×520) dan `skyline.avif` / `tinta.webp` dimuat meskipun saat `Tekstur: Mati` (di `Side`, gambar kucing tetap dipakai, tapi `tinta.webp`, `dinding.svg`, `skyline.avif` hanya ornamen); di `Menu`, pergantian `key={name}` me-remount elemen gambar & `.print`.
- **Bukti:** [`PhotoPicker.tsx:16`](../../apps/learn/src/PhotoPicker.tsx#L16), [`glitch.ts:39`](../../apps/learn/src/lib/glitch.ts#L39), [`Side.tsx:15-17`](../../apps/learn/src/Side.tsx#L15-L17), hasil perhitungan `docs/design/simulations/f02c_mem.ts`.
- **Potensi manfaat:** Menurunkan puncak memori upload foto >10× di HP RAM 2 GB; membatasi jejak RAM cache glitch secara deterministik (misal ≤ 16 MiB); menghindari unduhan/decode ornamen (`tinta.webp`, `skyline.avif`, `grain.webp`) saat `Tekstur: Mati` atau `Save-Data` aktif.
- **Biaya implementasi:** Kecil–Sedang (downscale input `createImageBitmap` di `PhotoPicker` ke maks `1024×1024` bila didukung, atau canvas temp; tambah byte-budget LRU di `glitch.ts`; audit lazy/conditional texture CSS).
- **Risiko visual:** Rendah (pastikan foto profil crop `512×512` tetap tajam saat di-zoom 4× jika max source ~`2048px`).
- **Metode benchmark:** Chrome Memory Heap Snapshot & Task Manager (JS Heap + GPU/Image Memory) pada skenario: 20× siklus buka/tutup SkillTree, zoom sweep, dan upload foto 12 MP simulasi pada Mode Tekstur Penuh vs Mati.
- **Kriteria penerimaan:** Puncak memori cache sprite glitch tidak melebihi batas byte yang ditetapkan; tidak ada pertumbuhan memori/listener setelah 20 siklus buka/tutup SkillTree; aset ornamen `tinta.webp`/`grain.webp` tidak diunduh saat mulai dengan `Tekstur: Mati`.

### P06 · Mobile Performance ([`P06-mobile.md`](../tickets/performance/P06-mobile.md))
- **Masalah nyata:** Belum ada pengukuran nyata pada HP fisik kelas rendah/menengah (Android DPR 2–3, 60 Hz dan 120 Hz, `320×568` & `360×740`) maupun uji degradasi termal setelah beberapa menit. HP kelas rendah rentan terhadap frame drop dari gabungan layer `tinta.webp` `mask-image`, filter `.world .light`, 120 Hz wakeup, dan tekanan RAM.
- **Bukti:** Seluruh matriks `320×568`, `360×740`, DPR 1–4 pada bagian 6, serta belum adanya trace perangkat fisik di `ea8368f`.
- **Potensi manfaat:** Validasi nyata bahwa target 60 fps (`≤ 16,67 ms`/frame) pada Menu & SkillTree benar-benar tercapai di HP sasaran pelajar RPN, dan menentukan apakah DPR cap dinamis (`1.5` atau `1.0` seperti `quality` di `field.ts`) diperlukan untuk HP sangat lemah.
- **Biaya implementasi:** Pengujian & *tuning* (1–2 hari setelah P01–P05 masuk).
- **Risiko visual:** Menurunkan DPR ke `1.5`/`1.0` pada perangkat lambat dapat sedikit melembutkan tepi robekan glitch; wajib didokumentasikan sebagai kompromi kualitas terukur jika diterapkan.
- **Metode benchmark:** USB Remote Debugging Android (`chrome://inspect`) dengan server preview di `127.0.0.1:4501` via port forwarding (screencast dimatikan selama rekam trace), menjalankan skenario diam, pan/zoom, `HowWide`, dan sesi stabilitas 3 menit untuk thermal check.
- **Kriteria penerimaan:** Median FPS ≥ 58–60 fps pada 60 Hz (p95 frame interval ≤ 20 ms saat aktif pan/zoom), 0 overflow horizontal di `320×568` dan `360×740`, konsumsi main thread diam mendekati 0% pada Gerak Mati dan rendah pada Gerak Hidup, serta tanpa degradasi parah setelah 3 menit pemakaian.

---

## 11. Metode Benchmark yang Dapat Direproduksi

Seluruh benchmark di masa depan (**F03** dan **Q05**) dijalankan dari worktree terpisah tanpa mengganggu server Bryan di port `4500` dan `4600`:

### 11.1 Setup Build & Preview Terisolasi
```bash
# Dari worktree uji (misal apps/learn)
bunx tsc --noEmit
bun test
RPN_API=http://127.0.0.1:4601 bun run build
RPN_API=http://127.0.0.1:4601 bun run preview --host 127.0.0.1 --port 4501 --strictPort
```
*(Blokir request `/api` atau jalankan API tes terisolasi di `4601` sesuai aturan [roadmap-design.md](../roadmap-design.md)).*

### 11.2 Protokol Pengukuran Browser & Perangkat Fisik
1. **Kondisi Terkontrol:** Konteks browser bersih, cache hangat dipisah dari muat pertama, pemanasan 2 detik, minimal **5 pengulangan bergantian** antara commit baseline (`ea8368f`) dan kandidat. Catat versi Chrome/WebView, refresh rate (60/120 Hz), model HP, dan kondisi suhu/baterai.
2. **Skenario 10 Detik:**
   - Menu diam (Gerak Hidup vs Gerak Mati vs `prefers-reduced-motion`).
   - SkillTree diam dengan `torn` penuh & `torn` kosong (Gerak Hidup vs Mati).
   - SkillTree pan + pinch-zoom + `fly()` + pilih node (pemicu `.light`).
   - Materi `layar` (`HowWide`) & `jarak` (`CatQueue`).
   - 20 siklus buka/tutup `#/skill` ↔ `#/` untuk deteksi kebocoran listener, kanvas, dan heap.
3. **Matriks Viewport & Pengaturan:** Silangkan `942×472`, `1395×700`, `360×740`, `320×568` × (`Tekstur: Penuh`, `Ringan`, `Mati`) × (`Huruf: Biasa`, `Besar`) × (`Gerak: Nyala`, `Mati`, `reduced-motion`), ditambah uji stres **CPU 6× throttle** di desktop dan **USB Android DevTools** (screencast OFF) di HP fisik.
4. **Metrik Wajib yang Dilaporkan:**
   - Median & p95 *frame interval* dari **Trace Frames** (presentasi nyata, bukan sekadar hitungan callback rAF).
   - Persentase waktu *Main Thread* (Scripting / Layout / Paint / Composite).
   - Jumlah *Forced Reflow*, `rAF` callbacks, `clearRect`/`drawImage`/`fillRect`, serta jumlah sprite kanvas dibuat & dieviksi.
   - Memori puncak (JS Heap + GPU/Image Memory / Native memory) dan byte transfer aset.
   - Untuk metrik biaya yang makin kecil makin baik, hitung rasio `median awal / median kandidat` (klaim 100× hanya valid jika rasio metrik spesifik ≥ 100 dengan kesetaraan visual & fungsi).

### 11.3 Reproduksi simulasi sintetis
Dari akar repo jalankan `bun docs/design/simulations/<nama-skrip>.ts`. Waktu bergantung mesin. Untuk mereproduksi input asli gunakan glitch.ts pada revisi audit.
- `docs/design/simulations/f02c_glitch_compare.ts` — simulasi 56 node `PLAN` & list kosong selama 10 detik pada 60/120 Hz.
- `docs/design/simulations/f02c_zoom_bench.ts` — simulasi zoom sweep `0.03 ↔ 1.7` pada DPR 1, 2, 3 untuk mengukur eviksi `sprites.clear()` dan churn alokasi RGBA8.
- `docs/design/simulations/f02c_tree_bench.ts` — benchmark 10.000× kalkulasi batas koordinat `PLAN` vs konstanta cache.
- `docs/design/simulations/f02c_mem.ts` — kalkulator deterministik memori buffer RGBA8 & sprite.

---

## 12. Temuan Terverifikasi versus Hipotesis

| Pernyataan / Temuan | Status | Sumber Verifikasi |
|---|---|---|
| `mountGlitch` mengeksekusi 600 callback rAF dalam 10s @ 60Hz saat `Gerak: Mati` (0 loop `clearRect`) dan 101 loop `clearRect` saat `Gerak: Hidup` + list kosong | **Terverifikasi (Inspeksi Kode + Simulasi Sintetis)** | [`glitch.ts:100-106`](../../apps/learn/src/lib/glitch.ts#L100-L106), `docs/design/simulations/f02c_glitch_compare.ts` |
| Interval `1000/12` di `glitch.ts` mengalami *phase drift* sehingga hanya mengeksekusi 101 paint/10s (10,1 Hz) di 60 Hz dan 114 paint/10s (11,4 Hz) di 120 Hz | **Terverifikasi (Inspeksi Kode + Simulasi Sintetis)** | [`glitch.ts:14,102-103`](../../apps/learn/src/lib/glitch.ts#L14), `docs/design/simulations/f02c_glitch_compare.ts` |
| `SkillTree` memanggil `paint()` 2× saat mount awal (`set()` lalu `look()`) | **Terverifikasi (Inspeksi Kode + Simulasi Sintetis)** | [`SkillTree.tsx:130-138`](../../apps/learn/src/SkillTree.tsx#L130-L138), [`glitch.ts:107-125`](../../apps/learn/src/lib/glitch.ts#L107-L125) |
| Zoom sweep `0.03↔1.7` (240 langkah, DPR ≥ 2) memicu 6× `sprites.clear()`, 1.557 kanvas baru, dan 465,86 MiB churn alokasi buffer | **Terverifikasi (Simulasi Sintetis)** | [`glitch.ts:34-43`](../../apps/learn/src/lib/glitch.ts#L34-L43), `docs/design/simulations/f02c_zoom_bench.ts` |
| `SkillTree.show()` memanggil `treeOf([])` pada tiap update kamera; kalkulasi batas tanpa cache memakan 53,19 ms vs 0,11 ms per 10k call (~490×) | **Terverifikasi (Inspeksi Kode + Simulasi Sintetis)** | [`SkillTree.tsx:68`](../../apps/learn/src/SkillTree.tsx#L68), `docs/design/simulations/f02c_tree_bench.ts` |
| Pinch 2-jari memicu `show()` → `zoom()` (`getBoundingClientRect()`) → `show()` dalam satu event `pointermove` | **Terverifikasi (Inspeksi Kode)** | [`SkillTree.tsx:114,193-194`](../../apps/learn/src/SkillTree.tsx#L193-L194) |
| `dust()` tidak meng-cull trunk terhadap viewport dan mengganti `fillStyle` tiap partikel | **Terverifikasi (Inspeksi Kode + Simulasi Sintetis)** | [`glitch.ts:87-96`](../../apps/learn/src/lib/glitch.ts#L87-L96), `docs/design/simulations/f02c_glitch_compare.ts` |
| `HowWide` memanggil React `setWidth()` di dalam `rAF` untuk mengubah CSS `width` & `zoom` | **Terverifikasi (Inspeksi Kode)** | [`layar.tsx:73-84`](../../apps/learn/src/lessons/layar.tsx#L73-L84), [`Stretch.tsx:21-22`](../../apps/learn/src/toys/Stretch.tsx#L21-L22) |
| `.guide-cat` menganimasikan `left`/`top`; `.world .light` menganimasikan SVG `stroke-dashoffset` + 2× `drop-shadow` | **Terverifikasi (Inspeksi Kode)** | `style.css:353,423` |
| `.stamp` (`skin.css:118`) & `.stage-night`/`.sky`/`.lid` (`style.css:920-931`) mengabaikan `prefers-reduced-motion: reduce`; `settings.ts` tidak punya listener `matchMedia` | **Terverifikasi (Inspeksi Kode)** | `skin.css:118`, `style.css:920-931`, [`settings.ts:17`](../../apps/learn/src/lib/settings.ts#L17) |
| Animasi `.world .light`, `.strip.ghost`, dan `.play::before` `tinta.webp` mask menyebabkan *frame drop* nyata < 60 fps di HP kelas rendah | **Hipotesis Kuat** (didukung arsitektur pipeline Chromium, belum diukur di trace GPU HP) | Inspeksi CSS & prinsip rasterisasi browser; butuh verifikasi trace F03/P06 |
| Peningkatan FPS keseluruhan aplikasi di HP fisik setelah P01–P05 | **Hipotesis** | Menunggu baseline F03 dan benchmark akhir Q05 |

---

## 13. Hal yang Belum Dapat Dibuktikan

1. **Waktu frame nyata (FPS, p95 interval, % main thread) di browser & HP fisik:** Worktree `ea8368f` tidak memiliki `node_modules` terpasang (sehingga `progress.test.ts` gagal resolusi `react/jsx-runtime` saat `bun test` dijalankan, sedangkan `names.test.ts` lolos) dan audit F02-C dibatasi tanpa menjalankan benchmark GPU berat atau mengubah kode aplikasi.
2. **Dampak memori & rasterisasi aktual Chromium untuk layer CSS:** Besaran VRAM tepat yang dialokasikan oleh GPU compositor Blink/Skia untuk `.strip.ghost`, `.play::before` (`tinta.webp` fixed mask), dan fallback `.room:not([data-live])` (`scale(8)`) pada GPU Mali/Adreno hanya dapat dipastikan melalui Chrome DevTools *Layers* & *Memory* pada perangkat target.
3. **Kurva *thermal throttling* & konsumsi baterai sesi panjang:** Penurunan frekuensi CPU/GPU setelah >3 menit pemakaian di HP kelas rendah saat 120 Hz / 60 Hz harus diuji di perangkat Android fisik lewat USB (bagian dari **P06**).
4. **Dampak nyata downsampling `PhotoPicker` & upload foto kamera HP nyata:** Apakah `createImageBitmap` dengan opsi `resizeWidth` tetap menjaga ketajaman hasil crop `512×512` di berbagai browser mobile (Chrome Android & Safari iOS).
