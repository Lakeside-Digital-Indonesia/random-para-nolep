# Audit Arsitektur CSS & Design Tokens (F02-A)

> Lampiran historis untuk [ringkasan F02](code-audit.md). Baris dan cuplikan mengacu ke `ea8368f`. Gunakan ringkasan untuk prioritas terbaru.

- **Proyek:** Random Para Nolep (RPN) — `apps/learn` & `apps/landing`
- **Commit acuan (base SHA):** `ea8368f0d756fae7f8f7af01c32db12fca3de8e9` (`ea8368f`)
- **Branch kerja audit:** `desain/F02-A`
- **Cakupan file CSS utama:**
  - `apps/learn/src/style.css` (958 baris)
  - `apps/learn/src/skin.css` (210 baris)
  - `apps/landing/src/styles/tokens.css` (36 baris), `apps/landing/src/styles/base.css` (19 baris), serta 9 blok `<style>` komponen/halaman Astro (`apps/landing/src/{components,pages}/**/*.astro`, 449 baris)
- **Cakupan non-CSS terkait:** inline `style={{...}}`, literal warna SVG/Canvas/HTML di `apps/learn/src/**`, `apps/learn/index.html`, dan `apps/landing/src/{assets,lib}/**`

---

## 1. Executive Summary

Audit statis pada commit `ea8368f` mengonfirmasi bahwa sistem gaya `apps/learn` tumbuh cepat secara tambal-sulam melalui dua stylesheet global yang saling bertumpuk: `style.css` (958 baris fondasi tata letak dan komponen) dan `skin.css` (210 baris lapisan visual cybercore/brutalist). Total terdapat **1.168 baris CSS global** di `apps/learn` (3.107 deklarasi) dan **504 baris CSS** di `apps/landing` (1.158 deklarasi).

Temuan paling kritis bagi migrasi token (D01) dan CSS Modules (D02):

1. **Bug sintaksis CSS aktif di `skin.css`:** Baris 183 (`[data-texture=light] .play::before,[data-texture=light]`) kehilangan blok `{ display:none; }`, sehingga selektornya bocor lintas komentar ke baris 185 (`:is(.notes,.listed) h1`). Akibatnya, mode `Tekstur: Ringan` gagal menyembunyikan masker `.play::before` dan justru mengganti `background`-nya menjadi kotak putih berbintik bayangan pink di pojok, sementara kotak judul putih `h1` pada `#/catatan`, `#/admin`, dan versi teks skill tree hanya muncul ketika `data-texture="light"` aktif (hilang di `full` maupun `off`).
2. **Konflik token antar-app (`--line` & `--grain`):** [`tokens.css`](../../apps/landing/src/styles/tokens.css#L16) mendefinisikan `--line: #8792c1`, sedangkan `style.css` mendefinisikan `--line: #5b63d8`. Nilai `#5b63d8` justru muncul sebagai literal keras 4× di CSS landing. Selain itu `apps/learn` memelihara 3 token tambahan (`--panel`, `--mono`, `--cut`) dan mekanisme `--grain` yang kontrak atributnya berbeda (`[data-texture=full|light|off]` vs `[data-texture="on"]`).
3. **Ledakan nilai mentah & duplikasi semu:** Dalam CSS `apps/learn` terdapat **324 kemunculan / 97 nilai unik** literal warna hex/rgb/hsl (ditambah 1 ekspresi `color-mix()` dan `transparent`), serta **152 kemunculan / 58 nilai unik** ukuran huruf statis (163 kemunculan / 63 nilai unik jika menyertakan `0`, `118%`, `var()`, dan `calc()`). Banyak warna berbeda hanya tipis di ruang RGB (mis. `#04040f` 56× vs `--bg` `#07081b`; `#a9b0dc` 12× vs `#aab0d8`; `#1b1a66` vs `#1d1a66` vs `#1c1a6b`).
4. **Konflik selektor, `!important`, dan dead CSS yang tertahan:** Sebanyak 20 pasangan `(context, selector)` identik didefinisikan ulang di `skin.css` (14 deklarasi `style.css` ditimpa total), ditambah 2 blok `style.css` (`.needed` di `style.css` & baris 903, serta CSS slice-tearing `.hex i` di `style.css`) yang dinonaktifkan oleh `skin.css` menggunakan `!important` (`visibility: hidden !important`). Dua variabel CSS di TSX (`--full` di [`Profile.tsx`](../../apps/learn/src/Profile.tsx#L27) dan `--lag` di [`SkillTree.tsx`](../../apps/learn/src/SkillTree.tsx#L227)) juga tidak pernah dibaca di CSS.
5. **Risiko `[data-size=big]` (`118%`) & layar kecil (`320×568`, `942×472`):** 6 ukuran teks `px` pada diagram `.stage-night` tidak ikut membesar, tombol `.gear` tingginya hanya `40px` (< `44px`), dan `.moves` di layar belajar memakai `flex-wrap: nowrap` + `white-space: nowrap` sehingga rentan meluap/terpotong di lebar `320px` saat Huruf Besar aktif.

---

## 2. Tabel Metrik Baseline

Seluruh angka di bawah diukur langsung terhadap commit `ea8368f` (lihat [Bagian 10](#10-perintah-reproduksi) untuk skrip reproduksi).

| Metrik | `apps/learn` (CSS) | `apps/landing` (CSS) | Non-CSS UI (`TSX/TS/SVG/HTML`) | Halaman Contoh Pelajar (`kasus-*` / `Preview` / demo) | Total / Catatan |
|---|---:|---:|---:|---:|---|
| Jumlah file stylesheet / `<style>` | 2 (`style.css`, `skin.css`) | 11 (2 `.css` + 9 `.astro`) | — | 1 (`SHELL` di `Preview.tsx`) | 13 sumber CSS app |
| Total baris CSS | 1.168 (958 + 210) | 504 | — | — | 1.672 baris CSS app |
| Total rule block | 1.190 (947 + 243) | 382 | — | — | 1.572 rule block |
| Total deklarasi CSS | 3.107 (2.492 + 615) | 1.158 | — | — | 4.265 deklarasi |
| Literal warna (kemunculan, tanpa `transparent`) | 325 (324 hex + 1 `color-mix`) | 108 | 55 (35 learn + 20 landing) | 29 (27 hex + 2 `rgb()`) | 517 kemunculan |
| Literal warna unik (tanpa `transparent` & `color-mix`) | **97** (69 `style.css`, 43 `skin.css`) | **67** | 40 (23 learn + 17 landing) | 10 (8 hex + 2 `rgb()`) | 156 hex unik di CSS app |
| Ukuran huruf (kemunculan `font-size` + `font`) | 157 (152 statis; +4 `calc()` di `font` = 161) | 50 | — | — | 207 (138 `style.css` + 23 `skin.css` incl `calc`) |
| Ukuran huruf unik | **58** statis (**63** incl `0`, `118%`, `var`, `calc` di `font-size`) | **38** | — | — | 89 unik gabungan CSS |
| Deklarasi `margin*` (kemunculan / unik) | 123 / 52 | 49 / 28 | — | — | 172 kemunculan |
| Deklarasi `padding*` (kemunculan / unik) | 197 / 113 | 40 / 34 | — | — | 237 kemunculan |
| Deklarasi `gap*` (kemunculan / unik) | 149 / 31 | 37 / 27 | — | — | 186 kemunculan |
| Deklarasi `border*` / `outline*` (kemunculan / unik) | 155 / 42 | 31 / 15 | — | — | 186 kemunculan |
| Deklarasi `box-shadow` / `text-shadow` / `filter` | 24 / 23 unik | 32 / 19 unik | — | — | 56 kemunculan |
| Deklarasi `clip-path` (kemunculan / unik) | 39 / 25 unik | 14 / 10 unik | — | — | 53 kemunculan |
| Deklarasi `z-index` (kemunculan / unik) | 28 / 6 unik | 22 / 12 unik | — | — | 50 kemunculan |
| Deklarasi `!important` | 6 (semuanya di `skin.css`) | 1 (`City.astro:147`) | — | — | 7 total |
| Variasi `@media` / `@container` unik | 14 (13 `@media` + 1 `@container`) | 16 `@media` | — | — | — |
| `@keyframes` didefinisikan | 14 (10 `style.css`, 4 `skin.css`) | 18 | — | — | 32 `@keyframes` |

> [!NOTE]
> Angka **97 warna** dan **58 ukuran huruf** di brief lokal Bryan (lihat [cakupan roadmap](../roadmap-design.md)) cocok persis dengan hitungan di atas pada `apps/learn` (CSS literal hex tanpa `transparent`/`color-mix`, serta nilai ukuran huruf non-`var`/`calc`/`0`/`118%`). Nilai tambahan yang sering muncul saat dihitung ulang berasal dari 1× `color-mix()` (`skin.css:57`), `transparent` (24× di learn), serta 5 ekspresi dinamis (`0`, `118%`, `var(--type)`, `calc(...)`).

---

## 3. Inventaris Nilai dan Duplikasi

### 3.1 Warna

#### A. Literal Warna CSS (`apps/learn` & `apps/landing`)

1. **Warna paling sering diulang langsung (bukan lewat token) di `apps/learn`:**
   - `#ffffff` / `#fff`: **44×** (dipakai sebagai latar `.page` / `.screen` / `.friend` / `.barcode` / `.google` / `.paper-of`, sekaligus warna teks tombol/header/strip/ikon)
   - `#04040f`: **56×** (latar gelap kartu/kode/menu/panel `.about`/dialog `.settings`, border gelap `.head` & `.dock` stamp, tinta teks di badge putih, serta 12 varian alpha `#04040f14`, `#04040f1f`, `#04040f2b`, `#04040f33`, `#04040f38`, `#04040f40`, `#04040f4d`, `#04040f66`, `#04040f80`, `#04040f9e`, `#04040fb3`, `#04040fcc`, `#04040fd9`, `#04040ff2`)
   - `#3a30e8`: **27×** (latar `.instruction`, `.home nav li a` fill, `.server-of`, `.orders span`, outline `[data-lit]`, box-shadow `.settings`/`.offer`/`.queue>li`, hover `.needed button`)
   - `#17182b`: **17×** (tinta utama di atas kertas putih `.page`/`.card`/`.screen`/`.friend`/`.versus`, juga border kartu `.card`/`.mini-screen`)
   - `#a9b0dc`: **12×** (teks sekunder/disabled yang lebih redup dari `--muted` `#ccd6ff`)
   - `#ff56e0`: **10×** (literal langsung, padahal `--signal` bernilai sama!)
   - `#47ffff`: **9×** (literal langsung, padahal `--accent` bernilai sama!)
   - `#080327`: **9×** (literal langsung, padahal `--on-accent` bernilai sama!)
   - `#17154a`: **6×** (literal langsung, padahal `--panel` bernilai sama!)

2. **Kelompok warna yang hampir identik (jarak RGB Euclidean $\le 16$):**

| Kelompok | Nilai yang ada | Jarak RGB | Konteks pemakaian |
|---|---|---:|---|
| Void / latar ultra-gelap | `#000000` (5×), `#010313` (landing 2×), `#030615` (landing 1×), `#04040f` (learn 56×), `#040616` (landing 1×), `#050514` (learn 1×), `#05062b` (landing 1×), `#050817` (landing 1×), `#060926` (landing 2×), `#07062a` (learn 1×), `#07081b` (`--bg`), `#080327` (`--on-accent`) | 1.4 – 16.0 | Terpecah antara canvas void, latar komponen, backdrop, dan tinta di atas cyan |
| Surface / indigo gelap | `#0b0a2c` (landing 2×), `#0c0b34` (landing 3×), `#0c0a3a` (learn 1×), `#0d0c2a` (`--surface`), `#0f0d3d` (landing 2×) | 3.5 – 10.1 | Jendela 404/City vs token `--surface` |
| Panel / ungu indigo menengah | `#14115a` (learn 1×), `#17148a` (landing 1×), `#17154a` (`--panel`), `#1a1856` (learn 1×), `#1b1959` (learn 2×), `#1b1780` (learn 1×), `#1b1a66` (landing 1×), `#1c1a6b` (landing 1×), `#1c1a7a` (landing 1×), `#1d1a66` (learn 3×) | 2.0 – 16.8 | Panel, dinding SVG `dinding.svg` (`.shade-*`), latar `.lane`, `.needed button` |
| Garis / ungu aksen lembut | `#46499d` (landing 1×), `#4a3fb0` (learn 2×), `#4a48a8` (learn 1×), `#565a8f` (learn 1×), `#5b63d8` (learn `--line` + landing 4×) | 11.7 – 12.0 | Border header landing, bayangan quote, node `none` |
| Teks redup / abu-biru | `#8792c1` (landing `--line`), `#8f96c4` (learn 2×), `#a9b0dc` (learn 12×), `#aab0d8` (learn 2×) | 4.1 – 9.4 | Border & ikon halaman contoh vs teks sekunder redup di learn |
| Kertas / abu-putih | `#ccd6ff` (`--muted`), `#cfd5f7` (learn 1×), `#cfd5ff` (learn 2×), `#dfe3f6` (learn 3×), `#e6e9fb` (learn 2×), `#eceefb` (learn 2×), `#eef1ff` (`--text`), `#f4ffff` (landing 2×), `#fffdf0` (learn 1×), `#ffffff` (60×) | 3.2 – 15.2 | Kertas, kartu demo, chrome browser `.page>header`, hover state |
| Cyan terang & mid | `#00e0ff` (landing 2×), `#00ffff` (landing 1×), `#47ffff` (`--accent`), `#b9ffff` (learn 2×), `#c7ffff` (landing 1×), `#d8fdff` (landing 1×), `#19a9b8` (learn 1×), `#1b8f9b` (learn 2×) | 14.0 – 39.0 | Split shadow landing, highlight `.lit`, tepi glitch |
| Magenta / pink | `#ff38c8` (landing 7×), `#ff56e0` (`--signal`), `#ff8bea` (learn 1×), `#ff9bee` (learn 2×), `#ff9ceb` (learn 1×), `#ffb3f0` (learn 1×), `#c01fa4` (learn 1×), `#c21d96` (landing 1×), `#d6249f` (learn 1×) | 3.2 – 17.0 | Error text `.bad`, diff `-`, badge `.todo .c-gap`, split shadow, hati SVG |

#### B. Warna Non-CSS (TSX, TS, SVG, HTML) — Membedakan UI RPN vs Halaman Contoh Pelajar

1. **UI RPN Non-CSS (55 kemunculan total: 35 di `learn`, 20 di `landing`):**
   - [`apps/learn/index.html`](../../apps/learn/index.html#L6): `<meta name="theme-color" content="#07081b" />` (sama di `Page.astro:23` landing).
   - [`apps/learn/src/PhotoPicker.tsx`](../../apps/learn/src/PhotoPicker.tsx#L58): `pen.fillStyle = "#07081b"` (canvas crop foto).
   - [`apps/learn/src/toys/Cells.tsx`](../../apps/learn/src/toys/Cells.tsx#L11): `"--ink": ["var(--accent)", "var(--signal)", "var(--text)", "#3a30e8"][i % 4]` — mencampur CSS vars dengan hex mentah `#3a30e8`.
   - [`apps/learn/src/lib/glitch.ts`](../../apps/learn/src/lib/glitch.ts#L9-L43): 19 kemunculan hex di `LOOKS`, `COLOURS`, dan `draw()` (`#565a8f`, `#000000`, `#e5484d`, `#3d0d1c`, `#8d86ff`, `#3129b8`, `#ff56e0`, `#ffffff`, `#17154a`, `#47ffff`, `#eef1ff`, `#3a30e8`) — **menduplikasi definisi warna state di `style.css:371-387`!**
   - [`apps/learn/src/assets/dinding.svg`](../../apps/learn/src/assets/dinding.svg#L1): 6 hex (`#07062a`, `#0c0a3a`, `#14115a`, `#1b1780`, `#221ca0`, `#2b24c4`) — **identik dengan `.board`/`.shade-0..4` di `skin.css:137-141`**.
   - [`apps/learn/src/Gate.tsx`](../../apps/learn/src/Gate.tsx#L53): 4 warna merek resmi Google (`#EA4335`, `#4285F4`, `#FBBC05`, `#34A853`) + `#1f1f1f` di `style.css:857` (wajib dipertahankan sesuai pedoman merek Google).
   - [`apps/landing/src/assets/emblem.svg`](../../apps/landing/src/assets/emblem.svg#L1-L5): fallback `var(--ink,#47ffff)` dan `var(--ear,#ff56e0)`.
   - [`apps/landing/src/lib/panes.ts`](../../apps/landing/src/lib/panes.ts#L6-L9): 4 warna (`#47ffff`, `#ff56e0`, `#eef1ff`, `#ffc46b` kuning lampu).
   - [`apps/landing/src/lib/room.ts`](../../apps/landing/src/lib/room.ts#L60-L62): `#1230a8`, `#e0219f`, `#e6fbff`.
   - [`apps/landing/src/lib/room-gl.ts`](../../apps/landing/src/lib/room-gl.ts#L234-L273): 10 warna fallback Canvas 2D (`#07081b`, `#13218d`, `#232ac8`, `#060a24`, `#477fc4`, `#152d61`, `#152d6100`, `#03061acc`, `#020314`, `#6f9be0`), selain konstanta `vec3(...)` pada GLSL shader (`tube.ts`, `rooms-gl.ts`, `city-gl.ts`, `room-gl.ts`).

2. **Halaman Contoh Milik Pelajar (HARUS dikecualikan dari token UI RPN):**
   - [`apps/learn/src/lessons/kasus-ketik.ts`](../../apps/learn/src/lessons/kasus-ketik.ts#L23-L80): CSS contoh warung Bu Sri (`#17182b`, `#ffffff`, `#3a30e8`, `#f1f1f6` warna gagal kontras).
   - [`apps/learn/src/lessons/kasus-ai.ts`](../../apps/learn/src/lessons/kasus-ai.ts#L33-L55): `#17182b`, `#ffffff`, `#3a30e8`, `#b4b8c9` (warna abu-abu usulan AI yang gagal di bawah matahari).
   - [`apps/learn/src/lessons/ai.tsx`](../../apps/learn/src/lessons/ai.tsx#L38): `[["Warna lama", "#17182b"], ["Warna dari AI", "#b4b8c9"]]` (demonstrasi langsung materi AI vs warna lama).
   - [`apps/learn/src/lessons/kasus-ujian.ts`](../../apps/learn/src/lessons/kasus-ujian.ts#L60-L88) & [`apps/learn/src/lessons/layar.tsx`](../../apps/learn/src/lessons/layar.tsx#L145-L154): `#cfd5ff`, `#ffd3f6`, `#e6e9fb`.
   - [`apps/learn/src/toys/Preview.tsx`](../../apps/learn/src/toys/Preview.tsx#L5): CSS `SHELL` iframe sandbox (reset minimalis untuk HTML/CSS ketikan pelajar).
   - **Perhatian khusus pada `#17182b` & `#3a30e8`:** Kedua hex ini muncul baik di UI frame RPN (`.page`, `.card`, `.screen`, `.instruction`, `.home nav`) **maupun** di kode CSS contoh milik pelajar (`kasus-ketik.ts`, `kasus-ai.ts`, `ai.tsx`). Saat memigrasikan UI RPN ke token, nilai di materi pelajaran jangan ikut diganti ke CSS custom properties (karena `Preview.tsx` berjalan di `iframe` terisolasi yang tidak membaca `:root` app dan pelajar melihat literal hex tersebut di editor!).

#### C. Konflasi Semantik Warna (Satu Nilai untuk Fungsi Berbeda)

| Nilai / Token | Fungsi Semantik Berbeda yang Bercampur | Risiko |
|---|---|---|
| `--signal` (`#ff56e0`) | (1) Jawaban salah / gagal (`[data-tone=wrong]`, `BELUM`, `Keluhan`/`Kukira`), (2) Peringatan kehilangan data (`.warn`), (3) Aksi pilih/fokus sementara di skill tree (`.node[data-state=now][aria-pressed=true]`), (4) Status `again` / perlu tes ulang, (5) Dekorasi/aksen murni (`.about` border, `.home[data-tone=catatan]`) | Memperkuat larangan `DESIGN.md` ("Never a second action colour") justru terlanggar secara halus di node `now` aktif dan border panel; mengubah warna salah otomatis mengubah warna tes ulang & dekorasi menu. |
| `#04040f` (literal 56×) | (1) Latar utama menu `.home` & `.about`, (2) Latar blok kode `.code` / `.diff` / `.editor`, (3) Latar dialog `.settings` & kartu `.wrongs`/`.queue`, (4) Teks gelap di atas badge putih (`.scene h1`, `.home h1`, `.home.gate h1`), (5) Bayangan/border keras (`.head`, `.stamp`), (6) Masker raster alpha (`#04040f14..f2`) | Tidak punya token tersendiri sehingga dibedakan manual dari `--bg` (`#07081b`), membuat konsistensi dark-surface rapuh. |
| `#3a30e8` (literal 27×) | (1) Aksi/fokus instruksi `.instruction` (CTA belajar), (2) Bar progress terisi `.home nav li a` fill, (3) Latar `.head` default (open), (4) Outline elemen terpilih `[data-lit]` & `.blocks button`, (5) Bayangan keras `box-shadow` (`.settings`, `.offer`, `.queue>li`), (6) Warna teks aksen di atas putih (`.options b`, `.landed b`, `.notes h1 em`) | Tidak bisa digelapkan/diterangkan tanpa memengaruhi kontras di latar putih sekaligus latar gelap. |
| `--accent` (`#47ffff`) | (1) CTA utama `.go`, (2) Status lulus (`done`, `firm`, `whole`, `MANTAP`), (3) Tautan standar `a`, (4) Fokus ring `:focus-visible`, (5) Kode `code` & `.serial` | Teks tautan, `<code>`, fokus ring, dan badge "lulus" saling berebut sinyal visual yang sama dengan tombol aksi utama. |
| `#ffffff` (literal 44× di learn) | (1) Latar halaman contoh pelajar putih (`.page`, `.screen`, `.friend`), (2) Latar tombol pilihan `.options button` & badge `h1`, (3) Hover tombol `.go:hover`, (4) Teks putih di atas ungu `#3a30e8` | Mencampur permukaan simulasi browser (terang) dengan elemen UI gelap RPN. |

---

### 3.2 Typography

1. **Font Family (5 variasi di seluruh repo):**
   - `var(--display)` (`Chakra,system-ui,sans-serif`) — 45×
   - `var(--mono)` (`Mono,ui-monospace,monospace`) — 29× (di `landing` masih hardcoded `Mono,monospace` 5× di `base.css`, `TopBar.astro`, `Footer.astro`, `RoomScene.astro`, `Learning.astro` karena `--mono` belum ada di `tokens.css`!)
   - `var(--body)` (`Plex,system-ui,sans-serif`) — 18×
   - `@font-face` di `apps/learn/src/style.css` masih mengarah ke `url(../../landing/public/fonts/*.woff2)`.

2. **Ukuran Huruf (`font-size` & shorthand `font`) — 161 kemunculan di `apps/learn`, 58 statis unik (63 total):**
   - **Sebaran unit di `apps/learn`:** `rem` (131×), `clamp()` (11×), `px` (6×), `em` (4×), `min()` (2×), `0` (1×), `calc()` (1×), `%` (1×), `var()` (1×).
   - **Sebaran unit di `apps/landing`:** `rem` (24×), `clamp()` (19×), `vw` (2×), `min()` (2×), `cqh` (2×), `px` (1×).
   - **Ledakan mikro-variasi `rem` di `apps/learn`** (nilai berdekatan dengan selisih $0.01\text{–}0.05\text{ rem}$, yaitu $< 1\text{ px}$):
     - Skala kecil (`0.72rem`–`0.98rem`): `.72rem`, `.75rem`, `.8rem`, `.85rem`, `.875rem`, `.88rem`, `.9rem`, `.92rem`, `.94rem`, `.95rem`, `.97rem` (**11 nilai berbeda dalam rentang 4px!**)
     - Skala tubuh (`1rem`–`1.25rem`): `1rem`, `1.02rem`, `1.03rem`, `1.05rem`, `1.0625rem`, `1.08rem`, `1.1rem`, `1.12rem`, `1.125rem`, `1.15rem`, `1.2rem`, `1.25rem` (**12 nilai berbeda dalam rentang 4px!**)
     - Skala sub-heading (`1.3rem`–`2rem`): `1.3rem`, `1.35rem`, `1.4rem`, `1.45rem`, `1.5rem`, `1.55rem`, `1.6rem`, `1.7rem`, `1.75rem`, `1.8rem`, `1.9rem`, `2rem` (**12 nilai berbeda!**)
   - **`line-height`:** 14 nilai unik di learn (`1`, `1.02`, `1.05`, `1.1`, `1.15`, `1.2`, `1.25`, `1.3`, `1.35`, `1.4`, `1.45`, `1.5`, `1.55`, `27px`).
   - **`letter-spacing`:** 9 nilai unik di learn (`0`, `.01em`, `-.02em`, `-.03em`, `-.04em`, `-.05em`, `-.06em`, `-.07em`, `-.08em`).
   - **Inkonsistensi `font-weight`:** Beberapa heading memakai `font-weight: 400` untuk `.about h3` (`style.css:435`), sementara `.about .rows h3` di `skin.css:160` menimpa menjadi `700 ... var(--display)`.

3. **Potensi Masalah Saat "Huruf Besar" (`[data-size=big]` = `font-size: 118%`) Aktif:**
   - **Teks `px` kebal terhadap `data-size=big`:** 6 aturan teks diagram SVG di `.stage-night` (`style.css`: `14px`, `13px`, `12px`, `20px`, `22px`) tidak memakai `rem`/`em` sehingga tetap kecil (`12–14px`) saat `data-size=big` aktif.
   - **Kombinasi `rem` + `white-space: nowrap` + `flex-wrap: nowrap` di `320×568`:**
     - Pada `.dock` ponsel (`style.css:280-281`, `style.css:697-698`), `.moves` dipaksa `flex-wrap: nowrap` dan `.go,.quiet` dipaksa `white-space: nowrap`. Ketika Huruf Besar aktif (`1.02rem × 1.18 = 1.20rem ≈ 19.3px`) dan ada 2 tombol aksi (mis. `Colek dikit` + `Lihat teorinya` atau `Lihat teorinya` + `Kunci jawaban`), lebar tombol mudah melampaui `292px` area dalam `320px`.
     - Pada `.top` (`360–479px` vs `480–699px`): `[data-size=big] .top .brand span { display: none; }` di `skin.css:19` hanya aktif di `@media (max-width:479px)`. Pada `480–699px` atau pada layar `.play .bar` yang memuat `Keluar` + `Cara main` + `Teori` + `<ol>` progress + `.gear`, segmen progress `<ol> li` dapat tertekan hingga `min-width: 4px`.
   - **Offset ikon fixed `px` di teks `rem`:** `.todo[data-done] .instruction::before` (`style.css:52`) memakai `top: 11px` tetap; saat Huruf Besar menaikkan tinggi baris `1.15rem` sebesar 18%, posisi vertikal centang bergeser ke atas.
   - **Panel `.about` pada `320×568`:** `skin.css:171` memaksa `.about .needed` menjadi 2 kolom (`repeat(2, minmax(0,1fr))`, lebar per tombol ~`140px`) di bawah `700px` dengan teks `rem` membesar 18%, menyebabkan pembungkusan 3–4 baris di dalam panel `max-height: 54dvh`.
   - **Menu utama `.home nav li a[data-on]`:** `min-height: 96px` bersifat fixed `px`, sementara `font-size: min(calc(104cqw/var(--letters)), 5.6rem)` akan mengembang hingga `6.6rem` jika `var(--letters)` kecil.

---

### 3.3 Spacing, Geometry, Touch Target & Z-Index

1. **Spacing (`margin`, `padding`, `gap`):**
   - `padding`: 113 nilai unik di learn (`1px 7px`, `1px 8px`, `2px 10px`, `2px 12px 3px`, `2px 14px 4px`, `4px 10px 4px 12px`, dll. — nyaris semuanya *one-off*).
   - `margin`: 52 nilai unik; beberapa memakai trik margin negatif untuk merentangkan komponen keluar dari padding induk: `.dock` `margin: 0 calc(-1*clamp(14px,4vw,32px))` (`style.css:235`), `.head` `margin: -12px -16px 4px` / `-18px -24px 2px` (`skin.css:147, 174`), `.foot` `margin: 0 -16px calc(-14px - env(...))` (`skin.css:171, 177`).
   - `gap`: 31 nilai unik di learn (`0`, `2px`, `4px`, `5px`, `6px`, `8px`, `9px`, `10px`, `12px`, `14px`, `16px`, `18px`, `20px`, `22px`, `34px`, dll.).

2. **Border & Outline:**
   - Ketebalan border tidak seragam: `border-width` berkisar `2px`, `3px`, `4px`, hingga `5px` — sering kali `style.css` memasang `2px`/`3px` lalu `skin.css` menimpanya ke `4px` (`skin.css:4, 106, 107, 114, 117, 193, 194`).
   - Fokus ring (`:focus-visible`) konsisten `outline: 3px solid var(--accent); outline-offset: 3px`, namun ada 12 override lokal untuk `outline-offset` (`-2px`, `-3px`, `-4px`, `-5px`, `-6px`, `-10px`, `0`, `2px`, `4px`) dan `outline-color` (`#3a30e8`, `currentColor`, `var(--on-accent)`, `#060926`, `white`).

3. **Clip-path & Bentuk Sudut:**
   - Token `--cut` (`14px` diagonal dua sudut berlawanan) dipakai 8× di `style.css`. Namun varian lain ditulis ulang manual: `7px` (`.me img`), `10px` (`.instruction` hanya kanan bawah), `8px` jajar genjang (`.guide-cat span`), `13px`/`14px`/`18px`/`26px` dan `%` (`94%`/`26%`) di landing, serta `skewX(-14deg)` / `skewX(-16deg)` untuk pita/bar, plus `--tear` & `--tear-under` poligon 30 titik pada menu.
   - Di `skin.css:106, 193`, `.offer` dan `.wrongs li` menghapus `clip-path: var(--cut)` (`clip-path: none`) dan menggantinya dengan `border: 4px` + `box-shadow` keras!

4. **Shadow:**
   - Offset hard-shadow brutalist tidak seragam: `6px 6px 0` (`.wrongs li`, `.ask-big blockquote`), `7px 7px 0` (`.home.gate h1`, `.offer`, `.toy>:is(.page,...)`, `:is(.notes,.listed) h1`), `8px 8px 0` (`.detail`, `.queue>li`), `10px 10px 0` (`.settings`), dan `text-shadow: 2px 0 #ff56e0b3, -2px 0 #47ffff80` (`.top .brand span`, berbeda dari `--split` di landing!).

5. **Kontrol & Touch Target (`< 44px`):**

| Elemen Interaktif | Lokasi | Ukuran Terukur | Status |
|---|---|---|---|
| `.gear` (tombol pengaturan global) | `skin.css:9` | `width: 44px; height: 40px;` | **< 44px tinggi (40px)** di semua halaman `learn`! |
| `div.line` (baris kode interaktif saat diklik) | `style.css:78`, [`Code.tsx:5`](../../apps/learn/src/toys/Code.tsx#L5) | `min-height: 30px;` (hanya `.line.pick` yang `48px`) | `< 44px` ketika `<Line onPick={...}>` tanpa kelas `.pick` |
| `.blocks button` | `style.css:214` | `padding: 0` tanpa `min-height` | Tergantung konten teks di dalam demo `layar.tsx` |
| `.drag span` (handle visual) | `style.css:109` | `min-width: 38px; height: 32px` | Aman karena induk `.drag` berukuran `48×48px` (`style.css:107`) |
| `.explore a::before` / `.rooms` / `.grid button` (landing) | `RoomScene.astro`, `City.astro` | — | Di landing, target sentuh tombol `.grid button`, `label`, `a` sudah `min-height: 44px` |

6. **Z-index & Stacking Context:**
   - `apps/learn` memiliki skala kecil (`-1`, `1`, `2`, `3`, `4`, `5`) yang tersebar di 28 deklarasi tanpa token lapis: `.bar` (`5`), `.dock` (`4`), `.toy>.page,.shop` sticky mobile (`3`), `.drag`/`.pause`/`.guide-cat`/`.lane.low`/`.dock:has(...)::before`/`.gate .form` (`2`), `.about`/`.node.trunk`/`.hex b`/`.cells i` (`1`), latar/mask (`-1`), dengan `isolation: isolate` pada `.pane`, `.play`, `.about`, `.head`, `.home main`, `.home nav li a[data-on]`, `.notes`, `.map`.
   - `apps/landing` menggunakan `z-index` hingga `20` (`.skip` `20`, `TopBar header` `10`, `.spark` `9`, `.explore` `8`, `.hero`/`.ping` `7`, `.chair`/`.pixels`/`.tube` `6`, `.bottle` `5`, `.mattress` `4`, `.desk` `3`, `.screenworld` `2`, dll.).

---

## 4. Konflik Cascade dan Specificity

### 4.1 Override antara `style.css` dan `skin.css`

Kedua file diimpor berurutan di [`apps/learn/src/main.tsx`](../../apps/learn/src/main.tsx#L6-L7). Hasil analisis menemukan **20 pasangan `(context, selector)` identik** yang bertabrakan langsung (14 deklarasi `style.css` ditimpa total), ditambah banyak override dengan selektor yang lebih spesifik di `skin.css`:

| Selektor / Target | `style.css` (nilai awal) | `skin.css` (timpaan) | Dampak |
|---|---|---|---|
| `body` | `background: var(--bg)` (L13) | `background: var(--grain), var(--bg)` (L48) | Mengganti latar polos menjadi tumpukan tekstur |
| `.bar` | `border-bottom: 2px solid var(--line); background: var(--bg)` (L27) | `border-bottom-width: 4px` (L4); `background: ... url(./assets/dinding.svg)` (L208) | Menimpa ketebalan garis dan mengganti latar bar menjadi SVG dinding |
| `.dock` | `border-top: 3px solid var(--line)` (L235) | `border-top-width: 4px` (L117) | Inkonsistensi ketebalan border dasar vs skin |
| `.offer`, `.wrongs li`, `.queue>li`, `.tease` | `background: var(--panel)/var(--surface)`, `clip-path: var(--cut)`, `border: 2px` (L256, 833, 913, 951) | `clip-path: none`, `border: 4px`, `background: #04040f`, `box-shadow: 6/7/8px` (L106-107, 193-194) | Membatalkan seluruh desain `clip-path` dari `style.css` dan mengganti ke hard-shadow |
| `.map[data-open] main` (`>=700px`) | `grid-template-columns: minmax(0,1fr) minmax(270px,31%)` (L469) | `grid-template-columns: minmax(0,1fr) minmax(300px,34%)` (L178) | Mengubah proporsi panel skill tree secara diam-diam |
| `.about` (`>=700px`) | `display: grid`, `border-left: 5px solid var(--signal)`, `gap: 8px` (L452, 470) | `display: flex; flex-direction: column; gap: 10px; border-left: 5px solid #04040f; container-type: inline-size` (L136, 173, 182) | Menukar model layout dari Grid ke Flex dan mengganti warna border |
| `.needed` vs `.about .needed` | `.needed` checkbox `::before`, `grid-template-columns: 1fr 1fr` (`<700px`) (L436-442, 903) | `.about .needed li::before { content: none }`, tombol pill `#1b1959` (L161-171, 198) | Seluruh aturan `.needed` di `style.css` mati/tertutup total |
| `.node ... .hex i` | Slice-tearing CSS & animasi (`L395-420`) | `visibility: hidden !important` (L131) | Mematikan CSS glitch pada skill tree demi canvas `glitch.ts`, tetapi tetap hidup di `Profile.tsx` (`.trunks`/`.badges`) |
| `.listed h2`, `.listed h2 small` | Teks aksen biasa (L460) | Pill putih `background: var(--text); color: #04040f`, `small` `#3a30e8` (L192) | Menimpa warna teks aksen |
| `.pane::before` | `linear-gradient(#07081bcc, #07081bf2)` (L343) | `linear-gradient(#07081b8c, #07081bb8 60%, #07081be0)` (L126) | Menggelapkan ulang gambar `skyline.avif` |
| `.go, .quiet` padding & font | 3 aturan di `style.css` (L247, 281, 698) | 2 aturan lebih spesifik (`.foot .go`, `.about .go`) (L170, 197) | Tombol primer `.go` berubah ukuran di 5 kondisi berbeda |
| `[data-texture=light] .play::before` & `:is(.notes,.listed) h1` | — | **Rusak sintaksis** di L183-185 | Lihat Temuan #1 |

### 4.2 Selektor Global, Kedalaman Selektor, dan `!important`

- **Selektor elemen global (tanpa class/atribut) di `style.css`:** `html`, `body`, `h1`, `h2`, `p`, `ol`, `ul`, `button`, `input`, `select`, `textarea`, `a`, `em`, `code`, `h1:focus` (total 45+ deklarasi di `style.css:12-24` dan `style.css:618, 678, 891`, serta `body` dan `h3` di `skin.css`). Risiko terbesar: `em { color: var(--accent); }` dan `code { color: var(--accent); }` membocori komponen putih (sehingga harus di-reset manual di `.todo code`, `.options.paths code`, `.finder li em`, `.notes h1 em`).
- **Selektor terlalu dalam (combinator $\ge 3$):** Terdapat 27 selektor dengan kedalaman 3–4 tingkat, misalnya:
  - `.ai-shop + .desk .quiet` (`style.css:728`, kedalaman 4, specificity `(0,3,0)`)
  - `.home nav li a[data-on] .count` (`style.css:772`, kedalaman 4, specificity `(0,3,2)`)
  - `.about .needed:has(li:nth-child(4)) button` (`skin.css:198`, specificity `(0,4,2)`!)
  - `.node:not([data-state=whole],[data-state=done],[data-state=again],[data-state=firm]) .hex :is(i,i::before,i::after)` (`skin.css:131`)
- **Penggunaan `!important` (7 total):**
  - 5 deklarasi di `skin.css:42` (`[data-motion=off] *, *::before, *::after`) untuk memaksa semua animasi/transisi mati.
  - 1 deklarasi di `skin.css:131` (`visibility: hidden !important`) untuk menimpa `.hex i` dari `style.css`.
  - 1 deklarasi di `apps/landing/src/components/City.astro:147` (`--ink: #0f0d3d !important` untuk tombol grid non-aktif).

### 4.3 Konflik Nama Kelas & `names.test.ts`

[`apps/learn/src/names.test.ts`](../../apps/learn/src/names.test.ts#L6) menjaga agar nama kelas di `{lessons,toys}/*.tsx` tidak bertabrakan dengan `*.tsx` di root, namun harus mengecualikan **11 nama kelas** dalam daftar `SHARED` (dan mengabaikan `Ujian.tsx`):
`["go", "quiet", "moves", "levels", "tabs", "files", "sheet", "sr", "front", "back", "row"]`.

Pemeriksaan langsung menunjukkan potensi bocor nyata pada nama kelas yang dibagi:
- **`.row`:** Dipakai sebagai nomor urut `01..04` di [`Menu.tsx:134`](../../apps/learn/src/Menu.tsx#L134) (`.home nav li .row`) **dan** sebagai baris elemen di [`teori-layar.tsx`](../../apps/learn/src/lessons/teori-layar.tsx) (`.row { gap: 6px; } .row span { width: 78px; ... }` di `style.css:546` — **tidak di-scope ke `.try` atau `.case`!**).
- **`.steps`:** Dipakai di [`Side.tsx:29`](../../apps/learn/src/Side.tsx#L29) (detail menu) dan [`Profile.tsx:27`](../../apps/learn/src/Profile.tsx#L27) (`.bars .steps`).
- **`.front` & `.back`:** Dipakai sebagai pita berjalan `.strip.front` / `.strip.back` di `Side.tsx` **dan** elemen SVG ikon `.icon .front` / `.icon .back` di [`toys/Icon.tsx`](../../apps/learn/src/toys/Icon.tsx).
- **Konflik lintas-app (bila CSS digabung tanpa isolasi):** `.scene`, `.desk`, dan `.home` memiliki arti yang sama sekali berbeda antara `apps/landing` (`RoomScene.astro`, `Learning.astro`) dan `apps/learn` (`Scene.tsx`, `ai.tsx`, `Menu.tsx`).

### 4.4 Media Query Tumpang Tindih

Di `apps/learn`, ada **13 variasi `@media`** (6 di antaranya berulang di beberapa tempat terpisah di `style.css` dan `skin.css` tanpa pengelompokan):
- `@media (max-width:699px)` tersebar di **6 blok terpisah** (`style.css:466, 499, 588, 690, 725, 735, 740, 746, 747, 903` — sebenarnya 10 tempat berbeda di `style.css` + 4 tempat di `skin.css`)!
- `@media (min-width:700px)` tersebar di **10+ tempat terpisah** (`style.css:284, 468, 505, 587, 603, 745, 746, 800, 877` + `skin.css:92, 104, 173, 198`).
- Breakpoint tinggi layar di `max-width:699px` tumpang tindih dan terpecah-pecah: `min-height:680px` (`style.css:269`), `max-height:679px` (`style.css:291`), `max-height:640px` (`style.css:955`, `skin.css:201`), `max-height:560px` (`style.css:716`, `skin.css:39`). Pada `320×568` (lebar `320`, tinggi `568`), **semua kondisi `max-height:679px`, `max-height:640px`, dan `max-width:479px`/`359px` aktif bersamaan**, menumpuk override dari 6 blok berbeda!
- Breakpoint tinggi layar di `min-width:700px` juga bertingkat: `max-height:640px` (`style.css:616, 743, 746, 748`), `max-height:560px` (`skin.css:197, 206`), `max-height:520px` (`style.css:887`), dan `min-height:600px` (`skin.css:202`).

---

## 5. Antipattern

1. **Aturan CSS rusak tanpa kurung buka (`skin.css:183-185`)** — Mengakibatkan perilaku visual rusak pada `data-texture="light"` dan hilangnya gaya kotak `h1` di `Notes` & `Admin` pada mode default `full`.
2. **Variabel CSS "yatim" yang diset di TSX namun tak pernah dibaca di CSS:**
   - `--full` di [`Profile.tsx:27`](../../apps/learn/src/Profile.tsx#L27) (`style={{ "--full": skill.state === "firm" ? 1 : 0 }}`) — tidak pernah dibaca selektor mana pun di `style.css`/`skin.css`.
   - `--lag` di [`SkillTree.tsx:227`](../../apps/learn/src/SkillTree.tsx#L227) (`style={{ ..., "--lag": ... }}`) — sisa animasi lama sebelum migrasi ke canvas `glitch.ts`.
3. **Kelas HTML tanpa aturan CSS (sisa/yatim):** `.plain` dipakai di [`Bareng.tsx:30`](../../apps/learn/src/lessons/Bareng.tsx#L30), [`struktur.tsx:27, 83`](../../apps/learn/src/lessons/struktur.tsx#L27), dan [`isi.tsx:131`](../../apps/learn/src/lessons/isi.tsx#L131) tetapi tidak memiliki definisi CSS di mana pun.
4. **Reset universal `animation-duration: .01ms !important` (`skin.css:42`):** Dipakai sebagai pengganti penggabungan `[data-motion=off]` dengan `@media (prefers-reduced-motion: reduce)`. Dampaknya, beberapa animasi tetap menembak fase akhir dalam 0.01ms dan membuat `style.css` & `skin.css` menduplikasi aturan reduced-motion secara terpisah.
5. **Duplikasi skema warna state di dua bahasa (CSS & Canvas TS):** Status node skill tree (`none`, `locked`, `open`, `now`, `raw`, `part`, `ready`, `chosen`) didefinisikan sekali di `style.css:371-387`, kedua kali di `skin.css:152-164` (`--face`, `--mark`), dan ketiga kali secara hardcoded di [`lib/glitch.ts:9-12, 43`](../../apps/learn/src/lib/glitch.ts#L9-L43). Jika salah satu diubah, warna hex & panel menjadi tidak sinkron.
6. **Duplikasi `dinding.svg` vs `Vectors.tsx` (`Wall`) vs `skin.css`:** Pola warna 5-shade `#0c0a3a..#2b24c4` muncul di SVG statis [`dinding.svg`](../../apps/learn/src/assets/dinding.svg#L1) dan diulangi di `.shade-0..4` di `skin.css:141`.
7. **Kunci animasi di layar yang dilarang bergerak vs layar poster:** Audit `@keyframes` memastikan di dalam materi (`.scene`), animasi yang berjalan hanya transisi satu-kali (`.instruction` `call .36s`, `.halt` `call .32s`, `.dock` `stamp .22s`, `.cat[data-phase=in]` `come .42s`, `.letter` trip) — tidak ada animasi *infinite* di dalam materi (`run-by`, `turn`, `pull`, dan `MountGlitch` hanya ada di menu, poster, dan skill tree), namun karena semuanya memakai nama `@keyframes` global, sangat mudah secara tidak sengaja memakai `.strip` (infinite) di dalam komponen materi di masa depan.
8. **Ukuran tetap (`px`) pada kontainer teks & kontrol responsif:** `.gear` (`height: 40px`), `.phone` (`height: clamp(212px, 34svh, 300px)` dan `226px`), `.lane` (`96px` / `84px`), `.lost` (`150×150px`), `.lost.words` (`220×110px`), dan `.blocks .banner` (`height: 84px`).

---

## 6. Rekomendasi Design Tokens

### 6.1 Kandidat Primitive Tokens (`@rpn/tokens` / `tokens.css` bersama)

1. **Warna Primitif:**
   - **Neutral / Dark Ink:** `--p-void: #04040f`, `--p-night-950: #07081b`, `--p-night-900: #0d0c2a`, `--p-night-850: #080327`, `--p-indigo-900: #17154a`, `--p-indigo-850: #1b1959`, `--p-indigo-800: #1d1a66`, `--p-indigo-750: #26238a`, `--p-indigo-700: #2f2c86`, `--p-indigo-600: #3129b8`, `--p-indigo-500: #3a30e8`, `--p-indigo-400: #5b63d8`, `--p-indigo-300: #8d86ff`, `--p-slate-500: #8792c1`, `--p-slate-300: #a9b0dc`, `--p-slate-200: #ccd6ff`, `--p-slate-100: #eef1ff`, `--p-white: #ffffff`
   - **Cyan / Accent:** `--p-cyan-400: #47ffff`, `--p-cyan-500: #00e0ff`, `--p-cyan-200: #b9ffff`, `--p-cyan-700: #19a9b8`, `--p-cyan-800: #14657c`, `--p-cyan-950: #07303c`
   - **Magenta / Signal:** `--p-pink-400: #ff56e0`, `--p-pink-500: #ff38c8`, `--p-pink-300: #ff8bea`, `--p-pink-200: #ff9bee`, `--p-pink-950: #35103a`
   - **Danger / Locked Red:** `--p-red-400: #ff8084`, `--p-red-500: #e5484d`, `--p-red-700: #a11f31`, `--p-red-950: #3d0d1c`, `--p-red-200: #ffc9cc`
   - **Warm Lamp (Landing):** `--p-amber-300: #ffc46b`
   - **Paper Demo UI (Browser Chrome):** `--p-paper-bg: #ffffff`, `--p-paper-ink: #17182b`, `--p-paper-chrome: #dfe3f6`, `--p-paper-muted: #4a4e78`, `--p-paper-tile: #e6e9fb`, `--p-paper-border: #aab0d8`
   - **Wall Shades (Dinding):** `--p-wall-0: #07062a` .. `--p-wall-5: #2b24c4` (atau diturunkan via `color-mix()` dari `--p-indigo-500` dan `--p-void`)
2. **Tipografi Primitif:**
   - `--font-display: Chakra, system-ui, sans-serif`
   - `--font-body: Plex, system-ui, sans-serif`
   - `--font-mono: Mono, ui-monospace, monospace`
   - Skala ukuran huruf terukur (maksimal 8–9 tangga, menggantikan 58 ukuran acak): `--text-xs: 0.8rem`, `--text-sm: 0.9rem`, `--text-base: 1rem`, `--text-md: 1.0625rem`, `--text-lg: 1.15rem`, `--text-xl: 1.35rem`, `--text-2xl: 1.6rem`, `--text-3xl: clamp(1.7rem, 5vw, 2.6rem)`, `--text-hero: clamp(2.4rem, 6vw, 5.4rem)`
   - Leading & Tracking: `--leading-tight: 1.05`, `--leading-snug: 1.25`, `--leading-normal: 1.5`, `--leading-loose: 1.6`; `--tracking-tight: -0.04em`, `--tracking-snug: -0.02em`, `--tracking-wide: 0.08em`
3. **Spacing, Border, Cut, Shadow, Z-Index, Motion:**
   - Spacing 4px-grid: `--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-5: 20px`, `--space-6: 24px`, `--space-8: 32px`
   - Border width: `--border-thin: 2px`, `--border-mid: 3px`, `--border-thick: 4px`
   - Cut corner clip-paths: `--cut-sm` (10px), `--cut-md` (14px, `--cut` saat ini), `--cut-lg` (26px)
   - Shadow offset: `--shadow-sm: 6px 6px 0`, `--shadow-md: 7px 7px 0`, `--shadow-lg: 8px 8px 0`
   - Z-index layer: `--z-back: -1`, `--z-base: 1`, `--z-sticky: 3`, `--z-dock: 4`, `--z-bar: 5`, `--z-nav: 10`, `--z-skip: 20`
   - Touch target floor: `--touch-min: 44px`

### 6.2 Kandidat Semantic Tokens

| Token Semantik | Nilai Target | Catatan Konsolidasi & Resolusi Konflik |
|---|---|---|
| `--bg` | `var(--p-night-950)` (`#07081b`) | Tetap sama di kedua app |
| `--bg-void` | `var(--p-void)` (`#04040f`) | **Baru.** Memisahkan hitam-indigo ekstrem menu/kode/card dari `--bg` |
| `--surface` | `var(--p-night-900)` (`#0d0c2a`) | Tetap sama di kedua app |
| `--panel` | `var(--p-indigo-900)` (`#17154a`) | Naik ke shared tokens (dipakai learn & landing `.talk` bisa diselaraskan) |
| `--line` vs `--line-muted` | **Wajib diputus D01:** `--line: #5b63d8` (atau `#8792c1` di landing + `--line-strong: #5b63d8` di learn) | **Jangan langsung menimpa `#8792c1` di landing** sebelum cek kontras border landing (`TopBar.astro`, `City.astro` `#clear`)! |
| `--text` / `--muted` / `--text-dim` | `#eef1ff` / `#ccd6ff` / `#a9b0dc` | `--text-dim` mewadahi 12× `#a9b0dc` di learn |
| `--accent` / `--on-accent` | `#47ffff` / `#080327` | Tetap sama |
| `--brand-indigo` | `#3a30e8` | Mewadahi 27× literal `#3a30e8` (`.instruction`, fill bar, shadow) |
| `--signal` | `#ff56e0` | Dipertahankan untuk spark/aksen/highlight; pisahkan alias semantik `--status-wrong` / `--status-again` |
| `--danger-border` / `--danger-bg` / `--danger-text` | `#e5484d` / `#3d0d1c` / `#ffc9cc` | Mewadahi state `locked` di `style.css` dan `glitch.ts` |
| `--state-open-border` / `--state-open-bg` | `#8d86ff` / `#3129b8` | Mewadahi state `open`/`now` di `style.css` dan `glitch.ts` |
| `--shadow-card` | `7px 7px 0 var(--brand-indigo)` (atau `var(--p-indigo-700)`) | Menyatukan 6/7/8/10px hard shadow |

### 6.3 Nilai yang Sebaiknya Tetap Lokal (Jangan Dipaksa Jadi Token Global)

1. **Seluruh CSS & warna halaman contoh milik pelajar:** `kasus-ketik.ts`, `kasus-ai.ts`, `kasus-ujian.ts`, `layar.tsx` (CSS template `#ffd3f6`, `#cfd5ff`, `#e6e9fb`, `#b4b8c9`, `#f1f1f6`, `width: 460px`), `ai.tsx:38`, dan `Preview.tsx` (`SHELL`). Nilai ini adalah *materi ajar* yang dibaca/diedit pelajar di iframe sandbox.
2. **Geometri khusus adegan/ilustrasi:** `--tear` & `--tear-under` (poligon 30 titik menu), `--six` (heksagon skill tree), poligon gembok (`.node[data-state=locked] .hex::before`), poligon centang (`goals` / `needed`), `.chevrons`, posisi absolut `RoomScene.astro` (`--source`, `--plate`, `--zoom`) dan `Rooms.astro` (`--side`, `--tx`, `--ty`, `--near`).
3. **Konstanta warna WebGL GLSL & Canvas spesifik adegan landing:** `vec3(...)` di `tube.ts`, `rooms-gl.ts`, `city-gl.ts`, `room-gl.ts`, serta gradien langit/lantai kamar di `room-gl.ts:234-273` dan `RoomScene.astro`.
4. **Merek eksternal:** 4 warna SVG logo Google (`Gate.tsx:53`) dan `#1f1f1f` pada tombol Google (`style.css:857`).

---

## 7. Rekomendasi CSS Modules (Menuju Tiket D02)

Arsitektur saat ini memaksa seluruh aplikasi berbagi namespace datar dan bergantung pada tes regex [`names.test.ts`](../../apps/learn/src/names.test.ts). Setelah migrasi ke CSS Modules (`*.module.css`, didukung langsung oleh Vite):

1. **Lapisan Global Minimal (3 file saja di `apps/learn/src/styles/`):**
   - `tokens.css` (shared dengan landing + token khusus learn; tanpa selektor komponen)
   - `reset.css` (hanya `box-sizing`, `body`, reset `margin`/`list-style`, `:focus-visible`, dan utilitas `.sr` global)
   - `settings.css` (hanya kontrak `[data-texture]`, `[data-motion]`, `[data-size]` — menghapus kebutuhan selektor `* !important` setelah komponen membaca token durasi/visibilitas)
2. **Pemetaan Komponen ke CSS Modules (berdasarkan kepemilikan di tiket F02):**
   - **Shell & Navigasi:** `Top.module.css` (`.bar`, `.top`, `.brand`, `.slashes`, `.gear`, `.settings`), `Menu.module.css` (`.home`, `nav`, `.steps`, `.chevrons`), `Side.module.css` (`.side`, `.art`, `.torn`, `.plane`, `.stand`, `.detail`, `.backdrop`, `.print`, `.ink`), `Vectors.module.css` (`.strip`, `.barcode`, `.wall`, `.shade-*`, `.lit-*`, `.sight`, `.gear-of`).
   - **Akun, Profil, Proyek & Admin:** `Form.module.css` (`.gate`, `.form`, `.field`, `.entry`, `.google`, `.offer`, `.tease`), `PhotoPicker.module.css` (`.picker`, `.crop`), `Profile.module.css` (`.trunks`, `.badges`, `.bars`, `.played`), `Proyek.module.css` (`.remark`, `.links`, `.rules`), `Admin.module.css` (`.queue`, `.story`), `Notes.module.css` (`.notes`, `.wrongs`, `.file`).
   - **Skill Tree & Panel:** `SkillTree.module.css` (`.map`, `.pane`, `.world`, `.node`, `.hex`, `.guide-cat`, `.pointer`, `.tools`, `.listed`), `Panel.module.css` (`.about`, `.board`, `.head`, `.meter`, `.rows`, `.needed`, `.parts`, `.foot`, `.mate`).
   - **Frame Materi & Mainan (`toys/`):** `Scene.module.css` (`.play`, `.scene`, `.ask`, `.todo`, `.instruction`, `.toy`, `.dock`, `.say`, `.moves`, `.bench`), `Buttons.module.css` (`.go`, `.quiet`, `.textlink`), `Page.module.css` (`.page`, `.paper`, `.photo`, `.lit`, `.raw`), `Code.module.css` (`.code`, `.lines`, `.line`, `.slot`, `.choice`, `.amount`), `Editor.module.css` (`.files`, `.tabs`, `.sheet`, `.editor`), `Stretch.module.css` (`.stretch`, `.screen`, `.inside`, `.for-width`), `Panggung.module.css` (`.stage-night`, `.phone-of`, `.laptop-of`, `.server-of`, `.letter`), `BriefTeori.module.css` (`.guide`, `.brief`, `.book`, `.try`, `.screen-page`, `.spread`).
   - **Gaya Khusus Materi (`lessons/*.module.css`):** `jarak`, `bengkel`/`kucing` (`.shop`, `.phone`, `.lane`, `.cat`, `.drag`, `.menu`, `.card`), `layar` (`.blocks`, `.trio`), `alamat`/`online` (`.finder`, `.disk`, `.route`, `.shelf`), `ai` (`.sunny`, `.versus`, `.checks`, `.diff`, `.verdict`, `.reasons`, `.sun`, `.claim`).
3. **Dampak terhadap `names.test.ts`:** Ketika komponen memakai `styles.row`, `styles.front`, `styles.steps`, konflik antar-komponen dan daftar `SHARED` otomatis tidak relevan; tes tersebut dapat diganti/disertai tes guardrail D09 yang menolak literal warna di luar `tokens.css` & daftar pengecualian materi.

---

## 8. Urutan Migrasi & Risiko Visual

### Urutan Migrasi yang Direkomendasikan

1. **Fase 1 — D01 (Satukan Token Sumber Tunggal):**
   - Ekstrak `tokens` bersama antara `apps/landing` dan `apps/learn` (pertahankan `--line: #8792c1` untuk landing atau tambah `--line-ui: #5b63d8` agar tampilan visual landing tidak bergeser 1 piksel pun!).
   - Konsolidasikan warna semantik (`--bg-void`, `--brand-indigo`, `--text-dim`, `--danger-*`, `--state-*`) sambil menyatukan `dinding.svg` + `glitch.ts` melalui konstanta/token terhubung (atau pembacaan `getComputedStyle` di `glitch.ts` saat init).
2. **Fase 2 — D08 & V01 (Galeri `#/gaya` & Menu Utama):**
   - Perbaiki bug sintaksis `skin.css:183` lebih awal pada branch integrasi (atau dokumentasikan diff-nya terhadap baseline `ea8368f`), perbaiki tinggi `.gear` dari `40px` ke `44px`.
   - Bangun komponen dasar (`Button`, `Field`, `Badge`, `Panel`) di galeri `#/gaya` sebelum memigrasikan `Menu`.
3. **Fase 3 — D02 & D03 (Isolasi CSS Modules & Kontrak Tema/Preferensi):**
   - Pindahkan gaya per komponen dari `style.css` + `skin.css` ke `*.module.css`, lebur duplikasi `style.css` vs `skin.css` sejak awal untuk modul yang paling sering bertabrakan (`Panel`, `SkillTree`, `Top`, `Form`).
   - Pisahkan atribut tema/preferensi (`[data-texture]`, `[data-motion]`, `[data-size]`) dari selektor universal `* !important`, dan ganti ukuran `px` di `.stage-night` menjadi `em`/`rem`.
4. **Fase 4 — D04–D07 (Tipografi, Kontrol, Ornamen, Pola Belajar):**
   - Pangkas 58 ukuran huruf ke skala 8–9 token; ganti `flex-wrap: nowrap` di `.dock .moves` agar aman di `320×568` + `data-size=big`.
   - Terapkan container queries pada `.toy`, `.dock`, `.about .needed`, `.queue>li`, dan `.bars li`.
5. **Fase 5 — V02–V08 (Layar Materi, Ujian, Profil, Hapus `skin.css`):**
   - Migrasikan layar satu per satu (mulai layar poster/form lalu 9 materi + mainan) hingga `style.css` global dan `skin.css` habis melebur seluruhnya.

### Risiko Perubahan Visual pada Landing & Learn

- **Risiko di Landing:** Mengubah `--line` dari `#8792c1` ke `#5b63d8` akan menggelapkan garis batas `TopBar` (`button`) dan tombol `#clear` di `City.astro` serta memengaruhi kontras label teks `#ccd6ff`. **Mitigasi:** Landing mempertahankan nilai `#8792c1` sebagai `--line` (atau memakai alias token terpisah) sehingga screenshot landing identik.
- **Risiko di Learn:**
  - Memperbaiki bug sintaksis `skin.css:183` akan mengubah tampilan aktual halaman `#/catatan`, `#/admin`, dan versi teks skill tree (`h1` memperoleh kotak putih + shadow pink di mode `full` dan `off`, dan mode `light` pada `.play` tak lagi memunculkan artefak kotak shadow pink). Karena `F02-A` hanya mengaudit dan tidak mengubah CSS, perbedaan ini wajib dicatat sebagai *bugfix visual yang disengaja* saat membandingkan screenshot baseline `ea8368f` di tiket berikutnya.
  - Melebur `.about` (`grid` vs `flex`), `.offer`/`.wrongs li`/`.queue>li` (`clip-path` vs `border + shadow`), dan `.needed` (checkbox vs pill) berarti menghapus desain dasar `style.css` yang selama ini sudah tertutup `skin.css`.

---

## 9. Sepuluh Temuan Paling Penting

### Temuan 1 — Bug Sintaksis `skin.css:183` Merusak `Tekstur: Ringan` & Judul Halaman Catatan/Admin
- **Lokasi:** `apps/learn/src/skin.css#L183-L185`
- **Contoh kode:**
```css
[data-texture=light] .play::before,[data-texture=light]
/* Lists of words: notes, the admin queue and the text version of the tree. */
:is(.notes,.listed) h1 { width:fit-content; padding:2px 14px 4px; background:var(--text); color:#04040f; box-shadow:7px 7px 0 var(--signal); }
```
- **Masalah nyata:** Selektor kedua `[data-texture=light]` tidak diikuti `{ display:none; }`, sehingga parser CSS menggabungkannya dengan `:is(.notes,.listed) h1` menjadi selektor turunan `[data-texture=light] :is(.notes,.listed) h1`.
- **Dampak:** Di mode `Tekstur: Ringan`, `.play::before` tidak disembunyikan, malah kehilangan masker tinta dan mendapat `padding` + `box-shadow` pink. Sebaliknya, pada mode default (`Penuh`) dan `Mati`, `h1` pada `#/catatan`, `#/admin`, dan versi teks skill tree kehilangan kotak putih brutalist-nya.
- Selesai di 63f3711. Tes Chromium memeriksa stiker dan tinta di ketiga mode tekstur.
- **Prioritas:** Critical | **Tingkat keyakinan:** Tinggi (terverifikasi langsung dari sumber CSS).

### Temuan 2 — Konflik Nilai Token `--line` Antara `landing` dan `learn`
- **Lokasi:** [`apps/landing/src/styles/tokens.css#L16`](../../apps/landing/src/styles/tokens.css#L16) vs `apps/learn/src/style.css#L6`
- **Contoh kode:**
```css
/* apps/landing/src/styles/tokens.css */
--line: #8792c1;
/* apps/learn/src/style.css */
--line: #5b63d8;
```
- **Masalah nyata:** Nama token yang sama menyimpan warna berbeda (`#8792c1` abu-biru lembut vs `#5b63d8` ungu-indigo cerah), sementara `#5b63d8` ditulis literal 4× di landing (`404.astro:27`, `Learning.astro:137, 172`, `Rooms.astro:91`).
- **Dampak:** Menyatukan `tokens.css` tanpa membedakan `--line-muted` (`#8792c1`) vs `--line` (`#5b63d8`) akan langsung mengubah tampilan border tombol/kontrol di salah satu app (melanggar syarat D01: *"Screenshot landing dan learn tetap sama"*).
- **Rekomendasi:** Di D01, definisikan dua token terpisah (mis. `--line-subtle: #8792c1` dan `--line: #5b63d8`) agar landing dan learn sama-sama aman.
- **Prioritas:** High | **Tingkat keyakinan:** Tinggi.

### Temuan 3 — Duplikasi Hardcoded Warna State Skill Tree di CSS & Canvas (`glitch.ts`)
- **Lokasi:** `apps/learn/src/style.css#L371-L387`, `apps/learn/src/skin.css#L152-L164`, [`apps/learn/src/lib/glitch.ts#L9-L12`](../../apps/learn/src/lib/glitch.ts#L9-L12)
- **Contoh kode:**
```ts
// apps/learn/src/lib/glitch.ts
const LOOKS: Record<string, [edge: string, fill: string]> = {
  none: ["#565a8f", "#000000"], locked: ["#e5484d", "#3d0d1c"], open: ["#8d86ff", "#3129b8"], ...
};
```
- **Masalah nyata:** Skema warna status skill (`locked`, `open`, `now`, `none`, `raw`, `part`, `ready`) di-hardcode terpisah di 3 file (CSS pohon, CSS panel `.about`, dan objek JS Canvas 2D).
- **Dampak:** Perubahan token tema atau tes penolak warna mentah di D01 akan mematahkan atau melewati Canvas 2D `glitch.ts`, sehingga warna node glitch berbeda dengan panel atau badge di `Profile.tsx`.
- **Rekomendasi:** Baca token CSS state dari `getComputedStyle(document.documentElement)` saat inisialisasi `mountGlitch` (atau ekspor konstanta dari sumber token bersama yang menghasilkan CSS & TS sekaligus).
- **Prioritas:** High | **Tingkat keyakinan:** Tinggi.

### Temuan 4 — Kontrak Preferensi Berbeda (`data-texture`) & Kill-Switch `!important` (`data-motion=off`)
- **Lokasi:** `apps/learn/src/skin.css#L42-L47` vs [`apps/landing/src/styles/tokens.css#L28-L30`](../../apps/landing/src/styles/tokens.css#L28-L30)
- **Contoh kode:**
```css
/* skin.css:42 */
[data-motion=off] *,[data-motion=off] *::before,[data-motion=off] *::after { animation-duration:.01ms !important; animation-delay:0s !important; animation-iteration-count:1 !important; transition-duration:.01ms !important; transition-delay:0s !important; }
```
- **Masalah nyata:** `style.css` memakai `@media (prefers-reduced-motion:reduce)`, sementara preferensi pengguna `[data-motion=off]` baru ditambahkan di `skin.css` lewat selektor universal `!important`. Kontrak tekstur juga berbeda (`full|light|off` di learn vs `on|off` di landing).
- **Dampak:** Menambah beban specificity dan membuat transisi terpicu singkat selama `0.01ms` alih-alih benar-benar nonaktif. Mempersulit pemisahan modul komponen di D02/D03.
- **Rekomendasi:** Di D03, pisahkan kontrak `[data-motion=off]` ke token durasi / mixin bersama dan gunakan kondisi gabungan `@media (prefers-reduced-motion: reduce)` / `[data-motion=off]` per komponen animasi.
- **Prioritas:** High | **Tingkat keyakinan:** Tinggi.

### Temuan 5 — Risiko Luapan Horizontal & Touch Target di Layar Kecil (`320×568`) Saat Huruf Besar (`118%`) Aktif
- **Lokasi:** `apps/learn/src/skin.css#L9, L19, L40, L171`, `apps/learn/src/style.css#L280-L281, L697-L698`
- **Contoh kode:**
```css
/* skin.css:9 & 40 */
.gear { width:44px; height:40px; ... }
[data-size=big] { font-size:118%; }
/* style.css:280-281 & 697-698 */
.moves { flex-wrap:nowrap; }
.go,.quiet { padding-inline:14px; font-size:1.02rem; white-space:nowrap; }
```
- Tombol .gear setinggi 40 px perlu mencapai 44 px di V01. Potensi overflow karena nowrap masih hipotesis. Delapan halaman lolos cek lebar 320 px dengan Huruf Besar. Uji Q01 sebelum mengubah perilaku tombol.

### Temuan 6 — 6 Ukuran Huruf `px` pada Diagram `.stage-night` Mengabaikan `[data-size=big]`
- **Lokasi:** `apps/learn/src/style.css#L923-L935`
- **Contoh kode:**
```css
.stage-night text { fill:var(--text); font:600 14px var(--body); text-anchor:middle; }
.stage-night .void { font-size:12px; fill:#ff9ceb; } .stage-night .small { font-size:13px; }
```
- **Masalah nyata:** Seluruh label teks di diagram server/laptop/HP memakai satuan `px` (`12px`, `13px`, `14px`, `20px`, `22px`), sehingga tidak terpengaruh oleh `[data-size=big] { font-size: 118% }` di `html` (demikian pula `13px` di `TopBar.astro:32`).
- **Dampak:** Melanggar kontrak Brief Desain (#8: *"Pengaturan Tekstur, Gerak, dan Ukuran huruf berlaku untuk semua yang kamu buat"*).
- **Rekomendasi:** Gunakan `rem` (atau scaling faktor di container SVG jika diperlukan agar proporsional tanpa terpotong `viewBox="0 0 360 230"`).
- **Prioritas:** Medium | **Tingkat keyakinan:** Tinggi.

### Temuan 7 — 97 Literal Warna & 58 Ukuran Huruf di `apps/learn` Tanpa Token
- **Lokasi:** Seluruh `style.css` & `skin.css`
- **Contoh kode:** `#04040f` (56×), `#3a30e8` (27×), `#a9b0dc` (12×), `#ff56e0` (10× literal di luar `var(--signal)`), `#47ffff` (9× literal di luar `var(--accent)`), dan 11 ukuran huruf di rentang `0.72rem`–`0.97rem`.
- **Masalah nyata:** Sebagian besar warna dan ukuran huruf ditulis sebagai nilai mentah *one-off*, bahkan saat token `--accent`, `--signal`, `--panel`, `--on-accent`, dan `--text` sudah ada di `:root`.
- **Dampak:** Menghambat pembuatan puluhan materi baru yang konsisten dan membuat perubahan tema/kontras rawan terlewat.
- **Rekomendasi:** Konsolidasikan ke token primitif + semantik di D01, lalu pasang lint/test penolak literal warna mentah (dengan allowlist halaman contoh pelajar).
- **Prioritas:** High | **Tingkat keyakinan:** Tinggi.

### Temuan 8 — Dua Layer Styling Bertumpuk & Dead CSS Tertahan di `style.css`
- **Lokasi:** `apps/learn/src/style.css#L395-L420, L436-L442, L903` vs `apps/learn/src/skin.css#L131, L161-L171`
- **Contoh kode:**
```css
/* style.css:439 vs skin.css:163 */
.needed li::before { content:""; ... border:2px solid var(--line); }
.about .needed li::before { content:none; }
```
- **Masalah nyata:** `style.css` membawa implementasi lama (`.needed` checkbox, `.offer`/`.wrongs li` `clip-path`, `.hex i` slice-tearing CSS) yang seluruhnya dibatalkan oleh `skin.css`. Sementara itu, dua CSS custom properties (`--full` di `Profile.tsx:27`, `--lag` di `SkillTree.tsx:227`) serta kelas `.plain` tidak dikonsumsi CSS mana pun.
- **Dampak:** Memperbesar ukuran CSS, membingungkan pengembang baru saat memindahkan selector di D02, dan menciptakan ilusi bahwa menghapus `.hex i` CSS aman padahal masih dipakai `Profile.tsx` (`.trunks`/`.badges`).
- **Rekomendasi:** Saat memigrasi ke CSS Modules (D02–V08), hapus aturan dasar yang sudah diganti `skin.css`, pisahkan komponen `Hex` untuk `Profile.tsx` dari canvas `SkillTree.tsx`, dan bersihkan `--full`, `--lag`, serta `.plain`.
- **Prioritas:** Medium | **Tingkat keyakinan:** Tinggi.

### Temuan 9 — Selektor Global & Nama Kelas Bersama Rentan Bocor (`names.test.ts`)
- **Lokasi:** `apps/learn/src/style.css#L23-L24, L546` & [`apps/learn/src/names.test.ts#L6`](../../apps/learn/src/names.test.ts#L6)
- **Contoh kode:**
```css
/* style.css:23-24 & 546 */
em { color:var(--accent); font-style:inherit; }
.row { gap:6px; } .row span { flex:none; display:block; width:78px; ... }
```
- **Masalah nyata:** Aturan elemen global (`em`, `code`, `h1`, `h2`) dan kelas generik yang dikecualikan di `SHARED` (`.row`, `.steps`, `.front`, `.back`, `.levels`) tidak seluruhnya di-scope. `.row span` di `style.css:546` bersifat global tanpa induk `.try`/`.case`.
- **Dampak:** Menambah elemen `<span>` di dalam `.row` menu utama (`Menu.tsx:134`) atau menulis `<em>` di kartu terang langsung terkena gaya tak terduga.
- **Rekomendasi:** Migrasikan ke CSS Modules (D02) sehingga isolasi nama kelas dijamin oleh compiler/Vite tanpa bergantung pada daftar pengecualian manual di `names.test.ts`.
- **Prioritas:** Medium | **Tingkat keyakinan:** Tinggi.

### Temuan 10 — Fragmentasi Media Query & Kontainer yang Cocok Memakai `@container`
- **Lokasi:** `apps/learn/src/style.css` (10 blok `max-width:699px` dan 9 blok `min-width:700px`) & `apps/learn/src/skin.css#L182-L185`
- **Contoh kode:** Baru 2 titik yang memakai `container-type: inline-size` di `apps/learn` (`.home nav li` di `style.css:763` dan `.about` di `skin.css:182`), sementara `.dock`, `.toy`, `.bar`, `.queue>li`, dan `.bars li` seluruhnya bergantung pada viewport `@media` dengan 4 ambang `max-height` berbeda (`520px`, `560px`, `640px`, `679px`).
- **Masalah nyata:** Mengubah tata letak split-screen (mis. saat galeri `#/gaya` menampilkan komponen dalam grid/kolom sempit) akan gagal memicu aturan responsif berbasis viewport.
- **Dampak:** Komponen sulit dipakai ulang di `#/gaya` (D08) dan layar pendek (`942×472`, `320×568`) menyembunyikan informasi seperti deskripsi `.settings p` (`skin.css:39`) atau paragraf `.about>p` (`skin.css:201`).
- **Rekomendasi:** Tambahkan `@container` pada `.dock` (mengatur stack tombol vs sebaris), `.about .needed` (1 kolom vs 2 kolom berdasar lebar panel aktual), `.bars li`, dan `.toy` saat migrasi komponen D04/D05.
- **Prioritas:** Medium | **Tingkat keyakinan:** Tinggi.

---

## 10. Perintah Reproduksi

Seluruh metrik dan daftar di laporan ini dapat direproduksi dari root worktree pada commit `ea8368f`:

1. **Verifikasi SHA & jumlah baris CSS:**
```bash
git rev-parse --short HEAD
wc -l apps/landing/src/styles/*.css apps/learn/src/style.css apps/learn/src/skin.css
```

2. **Hitung literal warna & ukuran huruf di `apps/learn` (menghasilkan tepat 97 warna unik & 58 ukuran huruf statis unik):**
```bash
python3 - <<'PY'
import re
from pathlib import Path

css = "\n".join(Path(p).read_text() for p in ["apps/learn/src/style.css", "apps/learn/src/skin.css"])
clean = re.sub(r'/\*.*?\*/', '', css, flags=re.S)

colors = [m.lower() for m in re.findall(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]+\)|hsla?\([^)]+\)', clean, re.I)]
print("learn hex/rgb/hsl -> occ:", len(colors), "unique:", len(set(colors)))

fs_prop = re.findall(r'font-size\s*:\s*([^;}{]+)', clean)
fs_short = re.findall(r'(?:^|[;{])\s*font\s*:\s*(?:italic\s+|bold\s+|\d+\s+)*((?:clamp\([^)]+\)|min\([^)]+\)|[\d.]+(?:px|rem|em|vw|vh|cqw|cqh|%)))(?:/[^\s;]+)?\s+[^;}{]+', clean)
all_fs = [x.strip() for x in fs_prop + fs_short]
static_fs = [x for x in all_fs if x not in ("0", "118%") and "var(" not in x]
print("learn font-size (static) -> occ:", len(static_fs), "unique:", len(set(static_fs)))
print("learn font-size (all)    -> occ:", len(all_fs), "unique:", len(set(all_fs)))
PY
```

3. **Cari nilai warna pada materi contoh pelajar vs UI non-CSS:**
```bash
rg -n "(#[0-9a-fA-F]{3,8}\b|rgb\(|rgba\()" apps/learn/src/ apps/landing/src/
```

4. **Cek variabel CSS TSX yang tidak dibaca di CSS (`--full`, `--lag`):**
```bash
rg -n -- "--(full|lag)\b" apps/
```

5. **Jalankan tes benturan nama kelas (`names.test.ts`):**
```bash
cd apps/learn && bun test src/names.test.ts
```

---

## 11. Keterbatasan Audit dan Hal yang Sengaja Tidak Diperiksa

- **Analisis statis murni:** Audit dilakukan dengan pembacaan kode sumber dan skrip parser CSS/regex tanpa menjalankan dev server, database, Playwright, atau Chromium DevTools. Oleh karena itu, angka *computed styles*, kontras aktual pasca-blend/filter, *layout shift*, dan profil FPS runtime berada di luar cakupan tiket F02-A (ditangani di F01/F03/F04/Q01–Q05).
- **`progress.test.ts` tidak dapat dijalankan penuh di worktree ini:** Worktree `rpn-F02-A` tidak memiliki `node_modules` lokal (hanya checkout utama yang memilikinya, dan aturan tiket melarang instalasi dependency), sehingga `bun test src/lib/progress.test.ts` gagal impor `react/jsx-runtime`, sedangkan `bun test src/names.test.ts` berjalan normal (`1 pass`).
- **Aset raster & shader WebGL:** Warna piksel di dalam file gambar (`*.avif`, `*.webp`, `*.png`) serta konstanta `vec3(...)` pada shader GLSL di `apps/landing/src/lib/{tube,rooms-gl,city-gl,room-gl}.ts` dicatat secara kontekstual tetapi tidak dimasukkan ke hitungan literal warna CSS.
- **Di luar batas UI:** `apps/api` (backend Rust), migrasi SQL, logika penyimpanan progres (`journal.ts`, `place.ts`, `sync.ts`, `tree.ts`), serta isi edukasi bank kasus sengaja tidak diaudit atau diubah.
