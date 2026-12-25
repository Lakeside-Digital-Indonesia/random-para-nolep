# Audit Arsitektur Komponen & Peluang Reuse (`F02-B`)

> Lampiran historis untuk [ringkasan F02](code-audit.md). Baris dan cuplikan mengacu ke `ea8368f`. Gunakan ringkasan untuk prioritas terbaru.

**Basis audit:** Branch `desain/F02-B`, commit `ea8368f` (`apps/learn/src`, total 63 file TypeScript/TSX non-API, 5.252 baris kode + 1.168 baris CSS di `style.css` dan `skin.css`).
**Batas audit:** Analisis statis kode sumber tanpa menjalankan profiling runtime atau mengubah kode aplikasi, domain logic, data progres, maupun `apps/api`.

---

## 1. Executive Summary

Secara fungsional, `apps/learn` memiliki fondasi domain yang bersih (`lib/journal.ts`, `lib/place.ts`, `lib/progress.ts`, `lib/sync.ts`) dengan logika berbasis event-sourcing yang teruji. Namun pada lapisan UI React, pertumbuhan cepat berbasis *global CSS class* (`style.css` 958 baris + `skin.css` 210 baris) meninggalkan tiga masalah struktural utama yang menghambat pembuatan puluhan materi baru, `#/gaya` (`D08`), redesign bertahap (`V01`–`V07`), theme switching, mode baca, dan motion comic (`R02`):

1. **Arah dependency terbalik (`lib/` mengimpor `lessons/`):** `lib/progress.ts` dan `lib/tree.ts` mengimpor langsung `lessons/index.ts`, `lessons/kasus-ujian.ts`, dan `lessons/proyek.ts`. Karena `lessons/index.ts` mengimpor komponen React seluruh 9 materi sekaligus, layar ringan seperti `Menu.tsx`, `Gate.tsx`, dan `Admin.tsx` ikut membundel seluruh materi dan *toys* tanpa *code splitting*.
2. **Primitif UI tersebar sebagai konvensi kelas CSS global, bukan komponen React:** Tombol (`.go`, `.quiet`, `.textlink` dipakai 63 kali di 17 file), segmented controls (`.levels`, `.choices`, `.choice`, `.tabs`), dialog (`<dialog>` dengan perilaku berbeda di 4 tempat), dan header halaman (`.bar` ditulis ulang manual di 4 tempat selain `Top.tsx`) bergantung pada nama kelas global yang dijaga rapuh oleh `names.test.ts`.
3. **Dua *circular dependency* dan dua komponen monolitik:** Terdapat siklus `Scene.tsx <-> Teori.tsx` dan `SkillTree.tsx <-> Panel.tsx`, serta komponen raksasa ber-tanggung jawab ganda (`SkillTree.tsx` 330 baris; `lessons/bengkel.tsx` 281 baris; `Panel.tsx` 169 baris). Selain itu, `Menu.tsx` mencampur penentuan state progres, manajemen fokus/keyboard global, dan tata letak visual dalam satu file, sehingga menghalangi pemakaian ulang dengan data contoh terisolasi di `#/gaya`.

**Kesimpulan strategis:** Tidak diperlukan *rewrite* total sebelum `V01`. Dengan memisahkan metadata materi dari komponen scene, mengekstrak 5–6 komponen primitif dan ornamen inti, serta mengubah layar (`Menu`, `Screen`, `Scene`) agar menerima data/adapter secara eksplisit tanpa mengunci ke store global, `D08` dan `V01` dapat berjalan cepat tanpa menyentuh `localStorage`, kontrak progres, maupun `apps/api`.

---

## 2. Inventaris Komponen (`apps/learn/src`)

### 2.1 Shell, Layar, dan Komponen Bersama (`src/*.tsx`)

| File (Baris) | Ekspor Utama | Tanggung Jawab | Props Utama | Pemakai (Jumlah File) |
|---|---|---|---|---|
| `App.tsx` (171) | `App`, `Locked`*, `Play`*, `Done`*, `Notes`* | Router hash (`#/...`), gating materi terkunci, runner scene materi, dialog `Brief` & `TheoryBook`, halaman tamat & catatan | — (`App` root) | `main.tsx` (1) |
| `Top.tsx` (46) | `Brand`, `Top`, `SettingsButton` | Top bar berlogo, strip miring, dan modal pengaturan tampilan (`Tekstur`, `Gerak`, `Ukuran huruf`) | `Brand({ home? })`, `Top({ home?, children? })` | 6 (`Admin`, `App`, `Form`, `Menu`, `SkillTree`, `Ujian`) |
| `Side.tsx` (38) | `Pose`, `Side`, `Backdrop`, `Steps` | Sisi terang poster (kucing + pita + kata raksasa + detail), sisi gelap (`Halftone`, `Cells`, `Strip`), bar langkah diskrit | `Side({ name, mark, pose, tape?, children })`, `Backdrop({ word })`, `Steps({ at, of })` | 3 (`Form`, `Gate`, `Menu`) |
| `Vectors.tsx` (64) | `Machine`, `Barcode`, `Wall`, `Strip` | Ornamen SVG & marquee: bidikan/gir (`Machine`), barcode dinamis (`Barcode`), dinding sel (`Wall`), pita berjalan (`Strip`) | `Barcode({ label })`, `Wall({ lights? })`, `Strip({ text, className, letters? })` | 4 (`Menu`, `Panel`, `Side`, `SkillTree`) |
| `Form.tsx` (82) | `Bar`, `Screen`, `Field`, `Area`, `Submit`, `Alert`, `useForm` | Layout poster dua kolom (`Screen`), input/textarea berlabel + validasi, hook submit tunggal anti-double-submit | `Screen({ name, tone, mark, pose, title, bar?, detail, tape?, kind?, children })`, `Field`/`Area({ label, hint?, error?, ...input })` | 5 (`Admin`, `App`, `Gate`, `Proyek`, `Ujian`) |
| `Menu.tsx` (149) | `Menu` | Menu utama adaptif berdasarkan progres (`Mulai`/`Lanjut`/`Ujian`/`Proyek`, `Tes ulang`, `Skill`, `Catatanku`), navigasi panah & double-tap sentuh | — | `App.tsx` (1) |
| `SkillTree.tsx` (330) | `SkillTree`, `Hex`, `noteOf` | Peta interaktif pan/zoom/pinch, integrasi canvas glitch (`mountGlitch`), garis arus cahaya, pointer offscreen, navigasi keyboard, mode teks (`List`) | `Hex({ mark, broken? })` | 3 (`App`, `Panel`, `Profile`) |
| `Panel.tsx` (169) | `About` | Panel detail node Skill Tree (`AboutTrunk`, `AboutSub`, `AboutSkill`), syarat, daftar isi bagian, aksi lanjut/ujian/proyek | `About({ spot, skills, trunks, all, next?, onPick })` | `SkillTree.tsx` (1) |
| `Gate.tsx` (179) | `isGate`, `Gate` | Orkestrasi rute akun/auth (`Login`, `Signup`, `Forgot`, `Reset`, `Meet`, `Mine`) & delegasi ke `ProjectPage` / `AdminPage` | `Gate({ route })` | `App.tsx` (1) |
| `Profile.tsx` (40) | `Profile` | Ringkasan pencapaian akun: badge trunk (`Hex`), achievement badge, progress bar sub-induk, riwayat materi dimainkan | — (baca hook store langsung) | `Gate.tsx` (1) |
| `Proyek.tsx` (83) | `ProjectPage`, `Links` | Halaman pengiriman proyek trunk (5 state: `early`, `ready`, `waiting`, `returned`, `accepted`), form URL + cerita, pembatalan | `ProjectPage({ trunk })`, `Links({ project })` | 2 (`Admin`, `Gate`) |
| `Admin.tsx` (63) | `AdminPage` | Antrean review proyek admin (`waiting` & `decided`), form catatan penolakan/penerimaan | — | `Gate.tsx` (1) |
| `PhotoPicker.tsx` (101) | `PhotoPicker` | Pemilihan foto avatar + modal `<dialog>` canvas crop/pan/zoom dan upload JPEG | — | `Gate.tsx` (1) |

*\*Komponen internal tidak diekspor di `App.tsx`.*

### 2.2 Framework Materi & Ujian (`src/lessons/`)

| File (Baris) | Ekspor Utama | Tanggung Jawab | Props Utama | Pemakai |
|---|---|---|---|---|
| `lessons/index.ts` (54) | `Lesson`, `lessons` | Registry statis 9 materi (metadata + referensi array `scenes` & `theory`) | — | 5 (`App`, `Panel`, `Ujian`, `progress`, `tree`) |
| `lessons/Scene.tsx` (98) | `Scene`, `SceneProps` | Kerangka setiap adegan belajar: judul, kotak instruksi (`ask`/`todo`), area toy, dock respons (`say`, `hints`, tombol `Teori`, aksi) | `Scene({ lesson, id, title, controls?, ask, todo, step?, more?, solved, say?, miss?, hit?, hints?, hintLabel?, onHint?, action?, next?, card?, frame?, onNext, children })` | 17 (seluruh materi, template, `Ujian`) |
| `lessons/Teori.tsx` (59) | `Card`, `Try`, `Theory`, `ReadTheory`, `TheoryBook` | Konteks kartu teori, widget toggle contoh interaktif (`Try`), scene baca teori, dan isi dialog buku teori | `Try({ label, options, children })`, `TheoryBook({ cards, start, onDone })` | 10 (`App`, `Scene`, `index`, `teori-*`) |
| `lessons/Brief.tsx` (21) | `Brief` | Isi modal pengantar sebelum materi dimulai (`why`, `can`, `how`, `note`, `example`) | `Brief({ name, brief, onDone })` | `App.tsx` (1) |
| `lessons/Bareng.tsx` (46) | `Guided`, `Step`, `Mark` | Template scene "Kerjain bareng" khusus menandai tag HTML baris demi baris (`isi`, `struktur`) | `Guided({ steps, marks, address, done, cards, lesson, onNext })` | 2 (`isi`, `struktur`) |
| `lessons/Langkah.tsx` (29) | `Walk`, `Turn` | Template scene "Kerjain bareng" berbasis keputusan bertahap dengan preview dinamis | `Walk({ turns, view, done, lesson, onNext })` | 8 (`alamat`, `jarak`, `layar`, `online`, `teori-*`) |
| `lessons/Ketik.tsx` (52) | `TypeIt` | Template scene latihan mengetik HTML/CSS dengan `Preview` sandbox + checklist `goals` | `TypeIt({ address, file, start, goals, done, hints, width?, wide?, ... })` | 4 (`struktur`, `alamat`, `layar`, `online`) |
| `lessons/Ingat.tsx` (41) | `Recall`, `Question` | Template scene recall aktif tanpa contekan (antrean ulang jika salah) | `Recall({ asked, lesson, onNext })` | 13 (`isi`, `struktur`, `alamat`, `jarak`, `layar`, `ai`, `online`, `teori-*`) |
| `lessons/Ujian.tsx` (111) | `Exam` | Runner ujian sub-induk (6 kasus acak, tampilan `Door`, `Question` berbasis `Preview` + `Editor`, dan `Result`) | `Exam({ part })` | `App.tsx` (1) |
| `lessons/penjawab.tsx` (120) | `NoAnswer`, `KeepItUp`, `CallItServer`, `OtherTimes` | 4 adegan materi "Siapa yang menjawab?" (`DASAR-01`) | `SceneProps` | `lessons/index.ts` |
| `lessons/isi.tsx` (157) | 6 scene (`FindTitle`, `MakeItYours`, `CloseIt`, `MissingCat`, ...) | 7 adegan materi `WEB-01` | `SceneProps` | `lessons/index.ts` |
| `lessons/struktur.tsx` (174) | 6 scene (`EnterTrap`, `NameTheParts`, `DotsOrNumbers`, ...) | 7 adegan materi `WEB-02` | `SceneProps` | `lessons/index.ts` |
| `lessons/alamat.tsx` (184) | 6 scene (`WhichAddress`, `BeTheBrowser`, `SayThePhoto`, ...) | 7 adegan materi `WEB-03` | `SceneProps` | `lessons/index.ts` |
| `lessons/jarak.tsx` (86) | `MENU`, `InsideOrOutside`, `PullApart`, ... | Adegan materi `WEB-04` (bagian `CatQueue` dipisah ke `kucing.tsx`) | `SceneProps` | `lessons/index.ts`, `kucing.tsx` |
| `lessons/kucing.tsx` (172) | `CatQueue` | Simulasi antrean kucing menekan tombol HP (`WEB-04` scene 5) | `SceneProps` | `lessons/index.ts` |
| `lessons/layar.tsx` (184) | 6 scene (`FindTheWide`, `HowWide`, `LetThemWrap`, ...) | 7 adegan materi `WEB-05` | `SceneProps` | `lessons/index.ts` |
| `lessons/ai.tsx` (204) | 5 scene (`InTheSun`, `CheckTheClaims`, `AskAgain`, `OnYourOwn`, ...) | 6 adegan materi `WEB-06` (memiliki sub-komponen internal `Shop`, `Review`, `Verdict`, `Says`) | `SceneProps` | `lessons/index.ts` |
| `lessons/online.tsx` (156) | 6 scene (`WhichLink`, `RequestTogether`, `TraceIt`, `TraceAlone`, ...) | 7 adegan materi `WEB-07` (memiliki komponen internal `Route`, `Desk`) | `SceneProps` | `lessons/index.ts` |
| `lessons/bengkel.tsx` (281) | `Workshop` | Materi `WEB-08` ("Hari ujian"): 2 mode (`PickRound`, `TypeRound`), timer, inspeksi elemen, multi-tab | `SceneProps` | `lessons/index.ts` |
| `lessons/teori-*.tsx` (7 file) | `*Cards`, `*Turns`, `*Questions`, `*View` | Konten kartu teori + contoh `Try`, langkah `Walk`, dan soal `Recall` per materi | — | `lessons/index.ts` & materi terkait |
| `lessons/briefing.ts`, `proyek.ts`, `kasus*.ts` | Data soal, briefing, syarat proyek, validator DOM | Data kasus dan fungsi evaluasi (`judge`, `draw`, `request`, `propose`) | — | Beragam |

### 2.3 Mainan & Alat Simulasi (`src/toys/`)

| File (Baris) | Ekspor Utama | Tanggung Jawab | Props / API Utama | Pemakai |
|---|---|---|---|---|
| `toys/Page.tsx` (12) | `Page` | Frame mock browser putih ber-address bar | `Page({ address, children, className?, scrolls? })` | 10 (`Bareng`, `Ketik`, `Ujian`, `ai`, `alamat`, `bengkel`, `isi`, `jarak`, `kucing`, `struktur`) |
| `toys/Code.tsx` (58) | `Code`, `Line`, `Tag`, `Amount` | Tampilan blok kode terstruktur + kontrol stepper angka (`useHold`) | `Code({ title, still?, children })`, `Amount({ label, value, min?, max?, step?, onChange })` | 14 (hampir semua materi & `teori-*`) |
| `toys/Editor.tsx` (99) | `Editor`, `TidyButton` | Editor teks kode dengan overlay syntax highlight HTML/CSS, Tab indent, Esc->Tab exit | `Editor({ title, value, readOnly?, onChange })`, `TidyButton({ title })` | 3 (`Ketik`, `Ujian`, `bengkel`) |
| `toys/Preview.tsx` (44) | `Preview`, `arrived` | Sandbox `<iframe srcDoc>` dengan CSP ketat untuk merender HTML/CSS pelajar | `Preview({ source, frame?, width?, onSettled? })` | 4 (`Ketik`, `Ujian`, `ai`, `bengkel`) |
| `toys/Fit.tsx` (19) | `Fit` | Wrapper CSS `transform: scale()` berbasis `ResizeObserver` untuk memuat preview ke kontainer | `Fit({ tall, wide?, children })` | 4 (`Ketik`, `Ujian`, `ai`, `bengkel`) |
| `toys/Drag.tsx` (57) | `Drag` | Handle seret pointer + slider keyboard aksesibel (`role="slider"`) | `Drag({ label, value, min, max, axis, className, at?, step?, ratio?, onChange })` | 2 (`jarak`, `Stretch`) |
| `toys/Stretch.tsx` (28) | `Stretch`, `WIDEST`, `device` | Kontainer halaman yang lebarnya dapat ditarik (`320`–`640px`) | `Stretch({ width, onWidth, children })` | `layar.tsx` (1) |
| `toys/Panggung.tsx` (75) | `Stage`, `useTrip`, `Night`, `Outcome` | Visualisasi SVG HP Dini, Laptop Raka, dan Server + state mesin perjalanan request | `Stage({ night, trip, shown, server?, dark?, lit? })` | `penjawab.tsx` (1) |
| `toys/Cells.tsx` (20) | `Cells` | Partikel sel piksel dekoratif statis/tersebar di pinggir frame atau latar | `Cells({ spread?, count? })` | 2 (`Side`, `bengkel`) |
| `toys/Icon.tsx` (8) | `Icon` | 5 ikon SVG kecil (folder, open, photo, page, laptop) | `Icon({ kind })` | 3 (`alamat`, `online`, `teori-alamat`) |
| `toys/Path.tsx` (9) | `Path` | Breadcrumb path file interaktif yang menandai folder yang sudah dilalui | `Path({ parts, walked })` | 2 (`alamat`, `teori-alamat`) |
| `toys/at.ts` (8) | `at` | Helper sementara mengubah lebar iframe untuk mengecek layout di `NARROWEST`/`WIDEST` | `at(doc, width, read)` | 2 (`layar`, `kasus-ujian`) |
| `toys/tidy.ts` (43) | `tidy`, `unfinished` | Formatter indentasi & detektor tag/CSS belum lengkap | — | 4 (`Ketik`, `Ujian`, `bengkel`, `Editor`) |

---

## 3. Dependency Map Aktual

Graf impor aktual di `apps/learn/src` memperlihatkan dua jalur kritis: **(a)** lapisan domain `lib/` bergantung ke lapisan UI `lessons/`, dan **(b)** terdapat dua siklus impor antar-file UI.

```mermaid
flowchart TD
    Main["main.tsx"] --> App["App.tsx"]
    Main --> Account["lib/account.ts"]
    Main --> Sync["lib/sync.ts"]

    App --> Menu["Menu.tsx"]
    App --> Gate["Gate.tsx"]
    App --> Tree["SkillTree.tsx"]
    App --> Exam["lessons/Ujian.tsx"]
    App --> LessonsIdx["lessons/index.ts"]
    App --> Brief["lessons/Brief.tsx"]
    App --> Progress["lib/progress.ts"]

    Gate --> Form["Form.tsx"]
    Gate --> Profile["Profile.tsx"]
    Gate --> Proyek["Proyek.tsx"]
    Gate --> Admin["Admin.tsx"]
    Gate --> Photo["PhotoPicker.tsx"]

    Profile --> Tree
    Proyek --> Form
    Admin --> Form
    Admin --> Proyek

    Form --> Side["Side.tsx"]
    Form --> Top["Top.tsx"]
    Menu --> Side
    Menu --> Top
    Menu --> Vectors["Vectors.tsx"]
    Side --> Vectors
    Side --> Cells["toys/Cells.tsx"]

    Tree <-->|"SIKLUS 1"| Panel["Panel.tsx"]
    Tree --> Glitch["lib/glitch.ts"]
    Tree --> Vectors
    Tree --> Top

    Scene["lessons/Scene.tsx"] <-->|"SIKLUS 2"| Teori["lessons/Teori.tsx"]
    LessonsIdx --> AllLessons["9 file materi + 7 file teori-*.tsx"]
    AllLessons --> Scene
    AllLessons --> Toys["toys/*"]

    Progress -->|"ARAH TERBALIK"| LessonsIdx
    Progress -->|"ARAH TERBALIK"| ExamsData["lessons/kasus-ujian.ts"]
    Progress -->|"ARAH TERBALIK"| TasksData["lessons/proyek.ts"]
    LibTree["lib/tree.ts"] --> Progress
    LibTree -->|"ARAH TERBALIK"| LessonsIdx
    LibTree -->|"ARAH TERBALIK"| ExamsData
```

**Temuan kunci dari graf aktual:**
1. **`lib/progress.ts` & `lib/tree.ts` menarik seluruh bundle React materi:** `progress.ts` mengimpor `lessons` dari `../lessons` (`lessons/index.ts`), yang secara statis mengimpor seluruh 9 materi TSX, 7 modul `teori-*.tsx`, dan semua komponen `toys/` (`Preview`, `Editor`, `Stage`, dll.). Akibatnya, membuka rute ringan seperti `#/`, `#/masuk`, atau `#/catatan` tetap mengevaluasi seluruh kode materi.
2. **Siklus `lessons/Scene.tsx <-> lessons/Teori.tsx`:** `Scene.tsx:4` mengimpor `Theory` context dari `Teori.tsx`, sementara `Teori.tsx:2` mengimpor `Scene` dan `SceneProps` dari `Scene.tsx`.
3. **Siklus `SkillTree.tsx <-> Panel.tsx`:** `SkillTree.tsx:9` mengimpor `About` dari `Panel.tsx`, sementara `Panel.tsx:15` mengimpor `noteOf` dari `SkillTree.tsx`.
4. **Ketergantungan `Profile.tsx -> SkillTree.tsx`:** `Profile.tsx:6` mengimpor `Hex` dan `noteOf` dari `SkillTree.tsx`. Impor ini menarik `SkillTree` beserta `lib/glitch.ts`, `Panel.tsx`, dan `Vectors.tsx` ke dalam `Gate.tsx` -> `Profile.tsx`.

---

## 4. Daftar Duplikasi

Audit ini membedakan **duplikasi sungguhan** (kode/markup yang identik tujuannya dan layak disatukan) dari **kemiripan superfisial** (terlihat mirip secara visual tetapi memiliki semantik atau perilaku berbeda).

### 4.1 Duplikasi Sungguhan (Wajib Disatukan)

| Kategori | Lokasi & Bukti Nyata | Dampak | Rekomendasi |
|---|---|---|---|
| **Button & Link (`.go`, `.quiet`, `.textlink`)** | `.go` dipakai **35 kali** di 13 file (`App.tsx:50,124`, `Form.tsx:69`, `Gate.tsx:33,129,130`, `Panel.tsx:72...`, `PhotoPicker.tsx:97`, `Proyek.tsx:25,37,44`, `Top.tsx:41`, `Brief.tsx:19`, `Scene.tsx:93`, `Ujian.tsx:63...`, dll.) pada campuran `<button>` dan `<a>`. `.quiet` dipakai **22 kali** di 11 file, termasuk pada `<label className="quiet"><input type="file">` (`App.tsx:165`, `PhotoPicker.tsx:30`). `.textlink` dipakai **6 kali** di 4 file pada `<a>` dan `<button>`. | Tidak ada konsistensi atribut aksesibilitas (`aria-disabled` vs `disabled`, fokus pada `<a>` vs `<button>`). Perubahan gaya tombol utama harus dicek di puluhan tempat. | Ekstrak primitif `<Button variant="primary \| secondary \| link">` dan `<ActionLink>` (atau komponen polimorfik terpisah `Button` vs `LinkButton`) + `<FileButton>` khusus `<input type="file">`. |
| **Segmented Toggle / Group (`role="group"` + `aria-pressed`)** | Pola grup tombol `aria-pressed` diulang dengan 5 nama kelas berbeda: `.levels` (`Ujian.tsx:85`, `bengkel.tsx:40`, `layar.tsx:162`, `penjawab.tsx:56`), `.choices` (`Teori.tsx:14`), `.choice` (`Bareng.tsx:34`, `isi.tsx:131`, `struktur.tsx:93,128`, `layar.tsx:128,129`, `bengkel.tsx:177`), `.tabs` (`Ketik.tsx:46`, `Ujian.tsx:90`, `bengkel.tsx:120`, `Teori.tsx:54`), dan `fieldset > div` (`Top.tsx:37`). | Perilaku fokus, spacing, dan kontrak `aria-pressed` ditulis berulang di 11+ tempat; `style.css` dan `skin.css` mendefinisikan ulang aturan serupa. | Buat komponen `<SegmentedControl>` / `<ToggleGroup>` dengan varian ukuran (`compact` untuk inline kode, `bar` untuk header/panel, `tab` untuk file editor). |
| **Header / Top Bar (`.bar`)** | `Top.tsx:12-14` mendefinisikan `<Top>`, namun **4 layar lain tidak memakainya** dan menulis `<header className="bar">...<SettingsButton /></header>` secara manual: `App.tsx:81-88` (`Play`), `App.tsx:157` (`Notes`), `Admin.tsx:20`, `lessons/Ujian.tsx:41-46`. | Perubahan perilaku `SettingsButton` atau layout `.bar` di `skin.css` (`:is([data-texture=full],[data-texture=light]) .bar`) harus disinkronkan di 5 lokasi. | Jadikan `TopBar` fleksibel (slot kiri: `Brand` atau link `Kembali`, slot tengah: `serial`/stage/progress, slot kanan: `SettingsButton` opsional). |
| **Layout `.notes` (`Notes` & `AdminPage`)** | `App.tsx:156-169` dan `Admin.tsx:19-29` memakai struktur yang identik: `<div className="notes ..."><header className="bar">...</header><main><h1>...</h1><p className="lead">...</p>...</main></div>`. | Gaya latar `tinta.webp` dan typografi halaman baca terikat ke kelas global `.notes`. | Satukan menjadi shell layout `<ReadingPage>` / `<ListScreen>`. |
| **Dialog (`<dialog>`)** | Dipakai di **4 tempat** dengan implementasi manual `showModal()` & backdrop click berbeda-beda: `App.tsx:101` (`TheoryBook`), `App.tsx:102` (`Brief`), `Top.tsx:31` (`SettingsButton`), `PhotoPicker.tsx:89` (`Crop`). Catatan: hanya `Top.tsx:31` yang punya handler klik di luar backdrop (`if (event.target === box.current)`), `App.tsx` yang memfokuskan `h1` di `useEffect`. | Inkonsistensi penutupan klik luar, manajemen fokus awal, dan styling border/backdrop. | Ekstrak primitif `<ModalDialog>` yang menangani `showModal()`, `onClose`, klik backdrop, dan fokus awal secara seragam. |
| **Form Field (`.field` + `.entry` + `.bad`/`.tip`)** | `Form.tsx:24-34` (`Field`) dan `Form.tsx:73-82` (`Area`) menduplikasi wrapper DOM yang sama. Lebih jauh, `Admin.tsx:57` tidak memakai `<Area>` melainkan menulis ulang `<div className="field"><label>...<div className="entry"><textarea .../></div></div>` secara manual, dan `Admin.tsx:23` / `PhotoPicker.tsx:96` menulis `<p className="bad" role="alert">` alih-alih `<Alert>`. | Pengubahan kelas `.field` atau perilaku `aria-describedby` terancam terlewat di `Admin.tsx` dan `PhotoPicker.tsx`. | Satukan wrapper `FieldFrame` untuk `Field` dan `Area`; pakai `Area` + `Alert` di `Admin.tsx` dan `PhotoPicker.tsx`. |
| **Workbench Preview + Editor (`.page` + `.files`)** | Pola `<Page><Fit><Preview /></Fit></Page>` + `<section className="files"><div className="tabs">...<TidyButton /></div><div className="sheet"><Editor /></div></section>` diduplikasi di **3 tempat**: `Ketik.tsx:45-49`, `Ujian.tsx:88-93`, dan `bengkel.tsx:118-124,274-279`. | Perubahan pada tab editor, `TidyButton`, atau rasio `Fit` harus diedit di 3 modul berbeda. | Ekstrak `<CodeWorkbench>` (`learning/`) yang menyatukan `Page`/`Fit`/`Preview` + `FileTabs`/`Editor`/`TidyButton`. |
| **Daftar Kesalahan (`<ul className="wrongs">`)** | Dipakai dengan struktur `<li><p>...</p><p>...</p></li>` di `App.tsx:160` (`Notes`) dan `Ujian.tsx:108` (`Result`), dengan label CSS pseudo-element `Kukira`/`Ternyata` vs `Keluhan`/`Sebabnya`. | Bergantung pada urutan `<p>` anak pertama/terakhir dan class selector global `.exam .wrongs`. | Ekstrak `<MistakeList items={...} labels={[...]} />`. |
| **Indikator Progress Segmen (`Steps` vs raw `.steps`)** | `Side.tsx:28-30` mengekspor `<Steps at={...} of={...} />`, tetapi `Profile.tsx:27` menulis ulang `<span className="steps" aria-hidden="true">` secara manual, dan `App.tsx:86` + `Ujian.tsx:44` menulis `<ol>` segmen miring serupa. | Duplikasi markup visual segmen miring. | Ganti `.steps` di `Profile.tsx` dengan `<Steps>` (tambahkan prop opsional per-item atau `ProgressSegments`), dan satukan `<ol>` progress bar milik `Play` & `Exam` menjadi `<LessonProgressBar>`. |
| **Map Pose Kucing & Formatter Tanggal** | Map `cats = { fokus, keren, sapa, tanya }` didefinisikan terpisah di `Side.tsx:9` dan `Panel.tsx:21` (ditambah `sapa` lagi di `SkillTree.tsx:2`). `new Intl.DateTimeFormat("id-ID", ...)` dibuat ulang di **5 file** (`Admin.tsx:10`, `App.tsx:29`, `Menu.tsx:12`, `Proyek.tsx:9`, `SkillTree.tsx:14`). | Penggantian aset kucing atau format tanggal memerlukan edit di banyak file. | Pusat aset kucing di `ui/art/CatMascot.tsx` (atau registry aset) dan helper `formatDate` di `lib/format.ts`. |

### 4.2 Kemiripan Superfisial (JANGAN Digabung Buta)

Beberapa bagian terlihat mirip sekilas di layar, tetapi punya peran dan perilaku berbeda sehingga **sebaiknya tidak dipaksa menjadi satu komponen**:
1. **`Menu.tsx` vs `Screen` (`Form.tsx`):** Keduanya memakai layout dua kolom `Backdrop` + kolom kiri + `Side`. Namun di `Menu`, kolom kiri adalah navigasi utama dengan efek blok miring aktif (`data-on`, `--fill`, double-tap sentuh, shortcut panah), sedangkan di `Screen` (`Gate`, `Proyek`, `Done`, `Locked`, `Ujian`), kolom kiri adalah area baca/formulir yang tenang (`.gate .backdrop :is(.strip,.cells) { display:none }`). *Rekomendasi:* Pakai shell split layout `PosterLayout` yang sama, tetapi jangan campur logika navigasi `Menu` dengan form/poster statis `Screen`.
2. **`Code` + `Line` (`toys/Code.tsx`) vs `Editor` (`toys/Editor.tsx`):** Keduanya berwarna gelap dan menampilkan HTML/CSS. `Code` adalah **kode terstruktur interaktif** (mengandung `<button>`, `<select>`, `<Amount>` per baris untuk latihan tanpa ngetik), sedangkan `Editor` adalah `<textarea>` nyata + `<pre>` syntax highlighting untuk menulis kode bebas. Keduanya memang harus terpisah.
3. **`Drag` (`toys/Drag.tsx`) di `jarak.tsx` vs di `Stretch.tsx`:** Keduanya memakai primitif `Drag`, tetapi di `jarak.tsx` mengubah properti CSS (`padding`/`gap`), sedangkan di `Stretch.tsx` mengubah lebar viewport kontainer. Primitif `Drag` sudah tepat di-share; pembungkusnya tetap lokal.
4. **Loading, Empty, Error states:** Saat ini ditangani ad-hoc (`<p role="status">Sebentar...</p>` di `Gate.tsx:29`, `<p className="empty">` di `App.tsx:160`, `<Alert>` di `Form.tsx:70`, `Admin.tsx:23`). Pesan dan aksinya sangat spesifik konteks; cukup sediakan primitif visual kecil (`StatusBanner` / `EmptyState` / `InlineAlert`) tanpa memaksakan satu komponen "StateView" kaku.
5. **Hint (`Scene.tsx:79` vs `Field`/`Area` `hint`) dan Feedback (`Scene.tsx:77` vs `Verdict` vs `say[data-tone]`):** `Field` `hint` adalah helper teks statis input formulir, sedangkan `hints` di `Scene` adalah *progressive disclosure* bertahap (`Colek dikit` / `Tanya pelanggan`) yang mencatat event `journal.add({ kind: "hint" })`. Keduanya berbeda konsep secara fundamental.

---

## 5. React Antipattern & Temuan Kualitas Kode

| Kategori | Lokasi & Bukti Nyata | Dampak | Rekomendasi |
|---|---|---|---|
| **Komponen terlalu gemuk (*God Component*)** | 1. `SkillTree.tsx` (330 baris): menggabung data tree, pan/zoom/pinch kamera, keyboard steering, `mountGlitch` canvas, `ResizeObserver`, SVG lines/currents, pointer offscreen, dan mode teks `List`.<br>2. `lessons/bengkel.tsx` (281 baris): menggabung timer, 3-cat inspection animation, tab files, `PickRound` + `TypeRound`.<br>3. `Panel.tsx` (169 baris): menggabung logic tree traversal (`toDo`, `isShut`, `isDone`, `chipOf`) dan 3 sub-tampilan. | Sulit diuji terisolasi, mustahil dirender di `#/gaya` per bagian tanpa seluruh tree/journal, dan memicu `SkillTree <-> Panel` circular dependency. | Pecah `SkillTree.tsx` menjadi `useTreeCamera` (pan/zoom/wheel/pinch/fly), `TreeCanvas` (nodes + SVG + glitch), `TreeControls` (`+`/`-`/`Semua`/pointer), dan `TreeTextView`. |
| **Ketergantungan UI langsung ke Domain & Storage** | `Menu.tsx:31-34` langsung memanggil `useJournal()`, `progressOf()`, `useAccount()`, `wrongGuesses()`, `resumeAt()`. `Profile.tsx:10` memanggil `useJournal()`, `treeOf()`, `place.all()`. `Panel.tsx:35,77` langsung memanggil `journal.isKept()`, `useProjects()`, `place.clear()`. `Scene.tsx:61,88` langsung memanggil `journal.add()`. | Menghambat `#/gaya` (`D08`) dan `V01` karena komponen layar tidak bisa menerima fixture data dalam memori tanpa menyentuh `localStorage`/store global. Juga menyulitkan unit test UI. | Pisahkan komponen presentasional (*pure view*) yang menerima props data & callback dari *container* rute yang menghubungkannya ke `journal`/`account`/`projects`. |
| **Circular Dependency** | 1. `lessons/Scene.tsx:4` <-> `lessons/Teori.tsx:2`<br>2. `SkillTree.tsx:9` <-> `Panel.tsx:15` | Berisiko *initialization order issues* saat bundling/refactor dan menggagalkan batas modul yang bersih saat migrasi ke CSS Modules (`D02`). | Pindahkan `TheoryContext` ke `learning/TheoryContext.ts` (atau `SceneContext`), dan pindahkan `noteOf` + `Hex` keluar dari `SkillTree.tsx` (ke `lib/tree.ts` / `ui/art/Hex.tsx`). |
| **`useEffect` tanpa dependency array & sinkronisasi DOM manual** | `Scene.tsx:49-54`: `useEffect(() => { ... node.animate(...) })` tanpa dependency array, membaca `node.textContent` di setiap render untuk memicu Web Animations API. | Berjalan di setiap re-render `Scene` (termasuk setiap ketikan di `Editor` atau tarikan slider `Drag`). Kandidat bug jika re-render tidak mengubah teks atau jika animasi dipicu ulang tidak terduga. | Berikan dependency array eksplisit `[say, miss, hit, solved]` atau key pada elemen `.say` dan pindahkan animasi ke CSS (`@keyframes`) yang menghormati `data-motion`. |
| **`useEffect` dengan dependency tidak lengkap / trik `JSON.stringify`** | `SkillTree.tsx:109,127,156,158`: `news = JSON.stringify(torn.map(...))` dibuat tiap render untuk menjadi dependency `useEffect(() => tears.current?.set(torn), [news])`. `useEffect(..., [list])` di baris 127 tidak mencantumkan dependensi eksternal (`settle`, `show`, `torn`, `closed`, `healed`) dengan komentar sengaja. `bengkel.tsx:105`: `useEffect(() => { if (solved) onTab(CAUSES); }, [solved])` tanpa `onTab`. | Rapuh terhadap *stale closure* jika ada refactor di masa depan dan sulit diverifikasi oleh linter `exhaustive-deps`. | Gunakan helper pembanding stabil atau `useMemo` untuk `torn`, dan bungkus handler stabil via `useEffectEvent` / ref yang eksplisit. |
| **State Reset Tidak Disengaja vs Gagal Reset State** | 1. **Gagal reset:** `Scene.tsx:42` menyimpan `const [shown, setShown] = useState(0)` (jumlah hint terbuka). Pada scene multi-tahap yang tidak memberi `key` pada `<Scene>` seperti `Desk` (`online.tsx:109` / `TraceIt`), `shown` tetap `1` ketika pindah dari keluhan ke-1 ke keluhan ke-2/3.<br>2. **Unintentional remount:** `App.tsx:60,90` mengubah `key={`${at}${ready}`}` pada `<Current>` saat dialog `Brief` ditutup. `Current` dirender di belakang modal dengan `ready=false`, lalu dihancurkan dan di-mount ulang saat `ready=true`. | Hint di `TraceIt` langsung terbuka tanpa diklik pada keluhan berikutnya. Di sisi lain, mounting awal `Current` di balik `Brief` tetap menjalankan `Preview` iframe dan `useEffect` secara sia-sia sebelum dibuang. | Reset `shown` di `Scene` saat `step` berubah (mis. `useEffect` atau `key`), dan di `App.tsx` tunda mounting `<Current>` sampai `!asking` (atau render placeholder) alih-alih mount-lalu-remount. |
| **Kebocoran Listener Keyboard Global Saat Modal Terbuka** | `Menu.tsx:99-109` memasang `addEventListener("keydown", press)` pada `window` untuk `ArrowUp`/`ArrowDown` tanpa memeriksa apakah `<dialog>` (`SettingsButton`) sedang terbuka (`open`) atau target berasal dari input/modal. | Saat pengguna menekan tombol panah di modal Pengaturan (`Top.tsx:31`) di halaman Menu, listener `Menu` tetap menangkap event, memanggil `preventDefault()`, dan memindahkan fokus di balik modal. | Cek `if (document.querySelector("dialog[open]")) return;` atau pasang `onKeyDown` langsung pada `<nav>` / `<ol>` di `Menu.tsx`. |
| **Operasi Berat di Path Pan/Zoom (*Kandidat Profiling*)** | `SkillTree.tsx:64`: `show()` memanggil `const all = treeOf([]).flatMap(...)` di setiap frame pan, wheel, pinch, dan `fly` `requestAnimationFrame` hanya untuk membaca koordinat batas `x, y`. | *Kandidat profiling* (bukan klaim bottleneck sebelum diukur): `treeOf([])` mengalokasi array `PLAN`, menjalankan `progressOf([])`, `Math.cos/sin`, dan array `spots` di setiap frame gerak kamera. | Hitung batas bounding box `PLAN` sekali secara statis di level modul (`BOUNDS`). |
| **Akses DOM Imperatif & Manipulasi Gaya Lintas Komponen** | `toys/Editor.tsx:56`: `TidyButton` mencari `<textarea>` via `document.getElementById(idOf(title))` dan memanggil `document.execCommand(...)`. `Form.tsx:46`: mencari `[aria-invalid=true]` via `querySelector`. `SkillTree.tsx:188`: mencari `[data-key=...]` via `querySelector`. | Rentan bentrok ID jika dua `Editor` dengan judul sama muncul bersamaan (mis. di galeri `#/gaya`!). | Berikan `targetRef` atau callback ke `TidyButton` alih-alih `document.getElementById` global. |
| **Kandidat *Code Splitting*** | Saat ini `vite.config.ts` dan `App.tsx` tidak memakai `React.lazy`. `lessons/index.ts`, `SkillTree.tsx`, `Admin.tsx`, `PhotoPicker.tsx`, `Gate.tsx` dimuat sinkron sekaligus pada initial load menu utama. | Bundle awal menu memuat kode seluruh 9 materi, `Preview`/`Editor`, `mountGlitch`, dan cropper foto. | Setelah memisahkan metadata materi dari komponen scene, jadikan tiap materi (`lessons/*.tsx`), `SkillTree`, `Exam`, `Gate`, dan `AdminPage` kandidat `React.lazy`. |
| **Boolean / Variant Prop & Duplikasi State** | `Scene.tsx` menampung 23 props termasuk kombinasi `solved`, `more`, `miss`, `hit`, `action`, `next`, `card`, `frame`. `Menu.tsx:114` dan `Gate.tsx:136` menurunkan kondisi tampilan dari banyak flag bersamaan. | Mengisi props `Scene` menjadi rawan kesalahan kombinasi (mis. `action={<span />}` di `penjawab.tsx:38` atau `action={<></>}` di `online.tsx:116` semata-mata untuk menyembunyikan tombol `Lanjut` bawaan `Scene`!). | Ganti trik `action={<span />}` / `action={<></>}` dengan prop eksplisit (mis. `hideNext` atau slot footer eksplisit di `Scene`). |

---

## 6. Kandidat Komponen Reusable

Berikut adalah komponen yang layak diekstrak ke sistem bersama (diselaraskan dengan rencana folder di tiket `D05`, `D06`, `D07`):

| Layer Target | Nama Usulan | Sumber Saat Ini | Alasan Reuse & Konsumen |
|---|---|---|---|
| `ui/controls/` (`D05`) | `Button`, `LinkButton`, `FileButton` | `.go`, `.quiet`, `.textlink` di 17 file | Menyatukan 63 penggunaan tombol/tautan aksi, status `busy`/`aria-disabled`, dan fokus yang seragam. |
| `ui/controls/` (`D05`) | `SegmentedGroup` | `.levels`, `.choices`, `.choice`, `.tabs`, `SettingsButton` | Menyatukan grup tombol `aria-pressed` (11+ tempat) dengan ukuran `sm`/`md`. |
| `ui/controls/` (`D05`) | `Field`, `TextAreaField`, `Alert`, `useForm` | `Form.tsx`, `Admin.tsx:57`, `PhotoPicker.tsx:96` | Berbagi wrapper label/hint/error + live alert di semua form akun, proyek, admin, dan crop. |
| `ui/controls/` (`D05`) | `ModalDialog` | `<dialog>` di `App.tsx`, `Top.tsx`, `PhotoPicker.tsx` | Menyeragamkan `showModal()`, backdrop click, Escape, dan fokus awal (dipakai 4 modal + dialog masa depan). |
| `ui/layout/` | `TopBar` | `Top.tsx`, `App.tsx`, `Admin.tsx`, `Ujian.tsx` | Menyatukan header `.bar` + `Brand` + slot progress/stage + `SettingsButton` di 6+ layar. |
| `ui/layout/` | `PosterLayout` | `Menu.tsx`, `Form.tsx` (`Screen`) | Memisahkan kerangka visual dua kolom (`Backdrop` + panel kiri + `Side`) dari logika form/navigasi. |
| `ui/art/` (`D06`) | `Wall`, `Strip`, `Barcode`, `Machine`, `Halftone`, `Cells`, `CatPose`, `Hex` | `Vectors.tsx`, `Side.tsx`, `toys/Cells.tsx`, `SkillTree.tsx` | Mengisolasi seluruh ornamen visual khas RPN (termasuk aturan `aria-hidden="true"`, tiga mode tekstur, dan `motion="off"`). |
| `ui/feedback/` | `Steps` (ProgressSegments), `MistakeList` | `Side.tsx:28`, `Profile.tsx:27`, `App.tsx:86,160`, `Ujian.tsx:44,108` | Dipakai berulang di Menu, Gate/Akun, Profile, Runner Materi/Ujian, dan Catatan. |
| `learning/` (`D07`) | `SceneFrame`, `InstructionBox`, `ReplyDock`, `OptionList` | `lessons/Scene.tsx`, 10 pemakai `.options` | Memisahkan UI kotak tugas (yang wajib tetap berkotak saat selesai), hint bertahap, stempel `MANTAP`/`BELUM`, dan daftar opsi dari aturan `journal`. |
| `learning/` (`D07`) | `CodeWorkbench` | `Ketik.tsx`, `Ujian.tsx`, `bengkel.tsx` | Menyatukan pola split browser `Page`+`Fit`+`Preview` dengan panel `files`+`tabs`+`Editor`+`TidyButton`. |
| `learning/` (`D07`) | `Guided`, `Walk`, `Recall`, `ReadTheory`, `TheoryBook` | `lessons/Bareng.tsx`, `Langkah.tsx`, `Ingat.tsx`, `Teori.tsx` | Template adegan belajar inti yang dipakai oleh 7+ materi dan materi masa depan. |

---

## 7. Komponen yang Sebaiknya Tetap Lokal

Tidak semua yang ada di `apps/learn/src` boleh dijadikan komponen global. Komponen berikut sebaiknya **tetap lokal** di domain/materinya masing-masing:

| Komponen / Modul | Lokasi | Alasan Tetap Lokal |
|---|---|---|
| **Scene spesifik materi** (`FindTitle`, `MakeItYours`, `CloseIt`, `MissingCat`, `EnterTrap`, `DotsOrNumbers`, `WhichAddress`, `BeTheBrowser`, `InsideOrOutside`, `PullApart`, `CatQueue`, `FindTheWide`, `HowWide`, `LetThemWrap`, `InTheSun`, `CheckTheClaims`, `AskAgain`, `NoAnswer`, `KeepItUp`, `CallItServer`, `OtherTimes`, `WhichLink`, `TraceIt`/`Desk`, `Workshop`) | `apps/learn/src/lessons/*.tsx` | Konten pedagogis, state puzzle, dan aturan evaluasi sangat unik per konsep. Menggeneralisasinya terlalu dini hanya menciptakan konfigurasi JSON yang rapuh. |
| **`Stage` & `useTrip` (`toys/Panggung.tsx`)** | `toys/Panggung.tsx` (hanya dipakai `penjawab.tsx`) | Simulasi spesifik analogi HP Dini – Laptop Raka – Server. Untuk keperluan *motion comic* (`R02`), siapkan modul khusus di `dev/` atau experiment tanpa memaksa `Stage` menjadi engine komik umum sebelum `R03`. |
| **`Stretch` (`toys/Stretch.tsx`)** | `toys/Stretch.tsx` (hanya dipakai `layar.tsx`) | Simulasi pengubah lebar viewport interaktif khusus materi responsif (`WEB-05`). Tidak dibutuhkan di layar lain. |
| **`Path` (`toys/Path.tsx`) & `Icon` (`toys/Icon.tsx`)** | `toys/Path.tsx`, `toys/Icon.tsx` | Spesifik untuk materi file system & HTTP (`alamat.tsx`, `online.tsx`). Boleh tinggal di kelompok *toys* domain web. |
| **`Route` (`lessons/online.tsx:16`) & `Shop`/`Review` (`lessons/ai.tsx:68,94`)** | Lokal di dalam file materi masing-masing | Mekanik visualisasi perjalanan paket HTTP (`online.tsx`) dan diff/cek AI Bu Sri (`ai.tsx`) bersifat khusus satu materi. |
| **`PhotoPicker` & `Crop` (`PhotoPicker.tsx`)** | `PhotoPicker.tsx` | Hanya dipakai alur akun (`Meet` dan `Mine` di `Gate.tsx`), walaupun `<dialog>`-nya layak memakai `ModalDialog` bersama. |
| **`Profile` (`Profile.tsx`), `AdminPage` (`Admin.tsx`), `ProjectPage` (`Proyek.tsx`)** | `src/*.tsx` | Layar domain spesifik. Cukup memanggil primitif UI bersama (`Screen`/`PosterLayout`, `Field`, `Button`, `MistakeList`, `Hex`), tidak perlu dijadikan komponen reusable lintas layar. |

---

## 8. Matriks Komponen untuk Development Playground (`#/gaya` — Tiket `D08`)

Agar tiket `D08` dan verifikasi matriks (Tekstur `full`/`light`/`off`, Gerak `on`/`off`, Ukuran huruf `normal`/`big`, `prefers-reduced-motion`) dapat diuji tanpa menyentuh `localStorage`, akun, atau jurnal asli, `#/gaya` harus merender komponen dengan **fixture data dalam memori** dan panel kontrol preferensi langsung.

| Komponen / Kelompok | State yang Wajib Ditampilkan di `#/gaya` | Catatan Verifikasi Khusus |
|---|---|---|
| **Control: `Button` & `LinkButton`** | Default, Hover, Focus-visible, Pressed/Active, Disabled (`disabled`), Busy (`aria-disabled="true"`), varian Primary (`.go`), Secondary (`.quiet`), TextLink (`.textlink`), dengan label pendek & panjang | Target sentuh minimal 44×44 px; kontras focus ring di atas surface gelap & cyan. |
| **Control: `Field`, `TextAreaField`, `Alert`** | Default, Focus, dengan Hint, Error validasi (`aria-invalid="true"` + pesan `.bad`), Disabled/ReadOnly, Password toggle (`Lihat`/`Tutup`), Alert kosong vs Alert error | Pesan error terhubung `aria-describedby` dan terbaca jelas saat huruf besar. |
| **Control: `SegmentedGroup` (`.levels`/`.tabs`/`.choices`)** | Unselected, Selected (`aria-pressed="true"`), Hover, Focus, Disabled, 2 opsi vs 3+ opsi teks panjang | Tidak overflow horizontal di lebar 320 px. |
| **Control: `ModalDialog` & `SettingsButton`** | Tertutup (trigger button), Terbuka (fokus di heading, tombol preset), Tinggi pendek (`<= 560px`) | Backdrop dim, tidak menggeser layout di bawahnya. |
| **Visual Ornaments (`Wall`, `Strip`, `Barcode`, `Machine`, `Side`, `Backdrop`)** | Tone `lanjut` / `ulang` / `peta` / `catatan`, Tekstur Penuh vs Ringan vs Mati, Gerak Nyala vs Mati, Reduced motion, Huruf Besar | Teks tetap terbaca saat Tekstur Mati; tidak ada *scroll* atau overflow dari pita miring; salinan pita `aria-hidden`. |
| **Progress & Status (`Steps`, `LessonProgressBar`, `Hex`, `Meter`)** | Empty (`0/N`), Partial (`k/N`), Completed (`N/N`), Status Skill (`none`, `locked`, `open`, `now`, `done`, `again`, `firm`), Sub-induk (`learning`, `ready`, `whole`) | Penanda non-warna (gembok, chip teks, segmen penuh) tetap jelas saat Gerak Mati. |
| **Menu Utama (`Menu` dengan fixture states)** | State 1: Pengguna baru (`Mulai`), State 2: Sedang jalan (`Lanjut` dengan `--fill` & `Steps`), State 3: Ada `Tes ulang` (`again`), State 4: Siap `Ujian` / `Proyek`, State 5: Semua selesai (`Skill` penuh + `Catatanku`), Hover/Selected per baris, Teks panjang | Ini prasyarat langsung untuk **V01** (`V01-menu.md`): menguji semua kondisi menu tanpa memodifikasi progres nyata. |
| **Learning UI (`SceneFrame`, `InstructionBox`, `ReplyDock`, `OptionList`, `CodeWorkbench`)** | Unanswered (instruksi kotak biru aktif), Wrong (`miss` + stempel `BELUM` + `Lihat teorinya`), Hint terbuka bertahap, Right/Solved (`solved` + stempel `MANTAP` + **instruksi tetap berkotak**!), `more=true` (tantangan lanjutan), `Loading`/`Busy` saat cek kode (`Ujian`/`Workshop`), `Empty` state | Memastikan aturan kontrak: kotak instruksi **tetap berkotak** saat `solved` dan tidak ada animasi berulang di dalam materi. |
| **Poster / Screen States (`Screen` / `PosterLayout`)** | `Locked`, `Done` (dengan & tanpa tawaran akun), `Exam Door` & `Exam Result` (Lulus vs Gagal), `Project` (`early`, `ready`, `waiting`, `returned`, `accepted`), `Login`/`Signup` | Menguji label panjang & gambar kucing proporsional di viewport 320 px dan 942×472. |
| **List & Notes States (`Admin` queue, `Notes`)** | Loading (`Memuat kiriman...`), Empty (`Belum ada`), Error (`Server nggak menjawab` + `Coba lagi`), Populated (`MistakeList`) | Memverifikasi kontras teks dan kelengkapan tombol pemulihan saat error. |

---

## 9. Arsitektur yang Direkomendasikan & Kompatibilitas Masa Depan

### 9.1 Pembagian Layer & Arah Dependency yang Sehat

Prinsip utama: **dependency hanya mengalir ke bawah dan ke dalam (`Screens -> Learning/Visual -> UI Primitives` dan `Screens -> Domain`), tidak pernah dari `lib/` ke `lessons/*.tsx` atau antar-komponen pada level yang sama secara siklis.**

```mermaid
flowchart TD
    App["App & Router (App.tsx + React.lazy)"] --> Screens
    Screens["Screens (Menu, SkillTree, Gate, Profile, Proyek, Admin, Play, Exam, Notes)"] --> Learning
    Screens --> Visual
    Screens --> UI
    Screens --> Domain

    Learning["Learning Components (SceneFrame, InstructionBox, ReplyDock, CodeWorkbench, Guided, Walk, Recall, TheoryBook)"] --> UI
    Learning --> Visual
    Learning --> DomainContracts["Domain Types & Pure Helpers (lib/types.ts, lib/journal.ts)"]

    Lessons["Lessons & Toys (lessons/*.tsx, toys/*)"] --> Learning
    Lessons --> UI
    Lessons --> LessonMeta["Lesson Metadata Registry (lib/curriculum.ts)"]

    Visual["Visual Ornaments (ui/art/*: Wall, Strip, Barcode, CatPose, Hex)"] --> Tokens["Design Tokens (packages/design/tokens + CSS Modules)"]
    UI["UI Primitives (ui/controls/*, ui/layout/*: Button, Field, SegmentedGroup, ModalDialog, TopBar, PosterLayout)"] --> Tokens

    Domain["Domain Logic (lib/journal, place, progress, tree, account, projects, sync)"] --> LessonMeta
    Domain --> API["lib/api/*"]
```

**Aturan batas layer:**
1. **`lib/` (Domain Logic):** Hanya mengimpor `lib/curriculum.ts` (berisi metadata murni `{ id, code, name, about, mark, needs, stages, tease, can, exam, task }` tanpa impor React component). Loader scene materi (`() => import("../lessons/isi")`) dipetakan di `lessons/registry.ts` yang hanya diimpor oleh `App.tsx` / `Play`.
2. **`ui/controls/` & `ui/layout/` (UI Primitives):** Bebas dari impor `lib/journal`, `lib/account`, `lib/progress`, `lessons/`. Hanya menerima props dan membaca CSS tokens (`D01`/`D03`).
3. **`ui/art/` (Visual Components):** Bebas dari aturan belajar. Hanya menerima props visual (`pose`, `tone`, `label`, `broken`) dan menghormati atribut root `[data-texture]`, `[data-motion]`.
4. **`learning/` (Learning Components):** Mengelola UI pedagogis (`SceneFrame`, `InstructionBox`, `ReplyDock`, `TheoryBook`, `CodeWorkbench`). Pencatatan ke `journal` dapat diinjeksi lewat callback/provider (`LearningSessionContext`) agar di `#/gaya` dapat diganti *no-op logger*.
5. **`lessons/` & `toys/`:** Berisi konten materi dan simulasi spesifik. Tidak mengimpor layar (`App`, `Menu`, `Gate`) dan tidak memanggil `style.css` kelas milik shell.

### 9.2 Evaluasi Kompatibilitas Masa Depan

| Kebutuhan Masa Depan | Hambatan Arsitektur Saat Ini | Rekomendasi Bertahap (Tanpa Ubah Data Progres / Aturan Belajar) |
|---|---|---|
| **Theme switching (`D03`, `R01`)** | `style.css` dan `skin.css` memiliki puluhan hex literal hardcoded (`#04040f`, `#3a30e8`, `#17154a`, `#1b1959`) dan `lib/settings.ts` mencampur preferensi perangkat (`motion`, `size`, `texture`) tanpa slot `theme`. Selain itu `lib/glitch.ts:8` dan `PhotoPicker.tsx:58` hardcode warna canvas (`#07081b`, `#3129b8`, `#e5484d`). | 1. Tambah `theme` di `Settings` / `data-theme` terpisah dari `data-texture`/`data-motion`/`data-size` (`D03`).<br>2. Ganti hex hardcoded di CSS dengan semantic CSS variables (`--surface-card`, `--bg-elevated`, `--brand-primary`).<br>3. Untuk canvas (`glitch.ts`), baca palette dari `getComputedStyle(root)` saat inisialisasi/ganti tema sehingga canvas ikut tema tanpa menyentuh loop rendering. |
| **Mode baca (`R01`)** | Gaya baca di `Brief`, `TheoryBook`, `Notes`, dan `Scene` bercampur dengan aturan visual gelap `.play::before` (`tinta.webp`) dan ukuran tetap di `style.css`. Konten teori (`Card` di `Teori.tsx`) masih menempel dengan komponen `Try`. | Pisahkan `ProseBlock` / `ReadingSurface` di `ui/layout/` dengan token `--read-bg`, `--read-fg`, `--read-measure` (`40ch–60ch` sesuai `DESIGN.md`). Karena `Card` di `teori-*.tsx` sudah berupa data terstruktur (`{ name, text, code, rule, Demo }`), konten tersebut bisa dirender dalam mode baca statis tanpa mengubah struktur data `Card`. |
| **Motion comic (`R02`, `R03`)** | Saat ini `penjawab.tsx` membuat alur adegan linear lewat `step` manual + `useTrip` timeout + CSS keyframe di `style.css:891`. `Scene.tsx` mengunci 2 kolom `.toy` dan `.dock` bawah. | Untuk `R02` (khusus dev, satu adegan **Siapa yang menjawab?**), buat komponen lokal di `dev/comic/` atau `lessons/comic-penjawab/` yang meminjam `Stage` atau asset komik tanpa mengubah `Scene.tsx` maupun `Panggung.tsx` lama. Jangan bangun engine komik umum sebelum `R02` dievaluasi oleh Bryan di `R03`. |
| **Asset management (`P05`)** | Aset tersebar di 4 pola berbeda: `apps/learn/src/assets/*` (Vite bundled), `../../landing/src/assets/*` (cross-app relative import di `isi.tsx`, `kucing.tsx`, `bengkel.tsx`, `Top.tsx`, `style.css`, `skin.css`), `apps/learn/public/*.png` (string path `/kucing.png`, `/foto/moci.png`), dan inline SVG di `Vectors.tsx` / `Side.tsx`. | 1. Pertahankan `/foto/moci.png` di `public/` khusus karena diakses oleh `Preview` sandbox iframe.<br>2. Satukan aset bersama RPN (`emblem`, `mascot`, `kucing-*`, `grain`, `skyline`) ke dalam satu folder/alias `@rpn/assets` atau `src/assets/manifest.ts` agar ukuran & preloading aset bisa diaudit dan di-lazy-load di `P05` tanpa path `../../../landing/...` yang rapuh. |
| **Puluhan materi baru** | Menambah 1 materi saat ini mengharuskan edit di `lessons/index.ts` (eager import), `lessons/briefing.ts`, `lib/tree.ts` (`PLAN`), serta berisiko bentrok nama kelas global CSS (`names.test.ts`). | 1. Isolasi gaya per komponen/materi dengan CSS Modules (`D02`) sehingga `names.test.ts` menjadi jaring pengaman transisi bukan penghambat.<br>2. Pisahkan `curriculum.ts` (metadata) dari `lessons/registry.ts` (lazy loader `() => import(...)`) agar materi ke-10..50 tidak membengkak di bundle awal.<br>3. Sediakan `SceneFrame` + `CodeWorkbench` + `OptionList` di `learning/` sehingga pembuat materi cukup fokus pada skenario dan `goals`. |

---

## 10. Urutan Migrasi Independen

Urutan langkah berikut memastikan **setiap tiket dapat digabung ke branch integrasi secara independen** tanpa memutus pemakai lama atau menyentuh data progres:

1. **Fondasi Token & Playground (`D01` -> `D08`):**
   - `D01` menyatukan token dasar dan alias nama lama agar landing & learn tidak berubah secara visual.
   - `D08` memasang rute `#/gaya` khusus `import.meta.env.DEV` menggunakan data fixture in-memory. Untuk `Menu` dan komponen lama yang masih membaca hook store langsung, `D08` cukup membungkus atau membuat *presentational wrapper* tipis untuk preview contoh tanpa memodifikasi `journal.ts`.
2. **Pilot Menu Utama (`V01`) & Eksperimen Komik (`R02`):**
   - `V01` membangun ulang `Menu.tsx` + `Menu.module.css` memakai primitif/komponen minimum (lihat Bab 11) dan mendaftarkan 5 state fixture menu di `#/gaya`.
   - `R02` berjalan terisolasi di dev gallery tanpa mengubah `Scene.tsx` atau materi lama.
3. **Isolasi CSS & Kontrak Tema (`D02` -> `D03` -> `D04`):**
   - `D02` menetapkan `@layer` cascade di `main.tsx` (`tokens`, `base`, `legacy`, `components`) dan membuktikan CSS Modules bisa hidup berdampingan dengan `style.css` + `skin.css` tanpa melemahkan `names.test.ts`.
   - `D03` & `D04` memisahkan `data-theme` dari `data-texture`/`data-motion`/`data-size` dan membakukan skala tipografi adaptif.
4. **Ekstraksi Primitif & Ornamen (`D05` -> `D06` -> `D07`):**
   - `D05` membangun `ui/controls/` (`Button`, `Field`, `TextAreaField`, `Alert`, `SegmentedGroup`, `ModalDialog`) dan memigrasikan `Form.tsx` & `Top.tsx` sambil mempertahankan ekspor lama (`Submit`, `Field`, `Area`, `Alert`).
   - `D06` memisahkan `ui/art/` (`Wall`, `Strip`, `Barcode`, `Machine`, `Halftone`, `Cells`, `CatPose`, `Hex`) dari `Vectors.tsx` dan `Side.tsx`, menyembunyikan salinan strip dari pembaca layar (`aria-hidden`), lalu memverifikasi ulang `V01`.
   - `D07` memecah siklus `Scene <-> Teori` dan mengekstrak `learning/` (`SceneFrame`, `InstructionBox`, `ReplyDock`, `CodeWorkbench`) dengan tetap menjaga kontrak `SceneProps` untuk ke-9 materi lama.
5. **Pemisahan Domain-UI & Code Splitting (Pendukung `V02`–`V07` & `P05`):**
   - Memisahkan metadata kurikulum (`curriculum.ts`) dari lazy-loaded scene (`lessons/registry.ts`) dan memecah siklus `SkillTree <-> Panel` sebelum/saat `V02` dan `V03`.
6. **Migrasi Layar Bertahap & Peleburan `skin.css` (`V02`–`V08`):**
   - `V02` (`SkillTree` + `Panel`), `V03` (2 materi pilot), `V04` (`Screen` / poster akun & tamat), `V05` (`Exam` & `ProjectPage`), `V06` (`Profile`, `AdminPage`, `Notes`, `Settings`), `V07` (7 materi tersisa + `toys`), dan akhirnya `V08` menghapus `style.css` lama dan melebur `skin.css` setelah nol pemakai tersisa.

---

## 11. Minimum Viable Components untuk `V01` (Menu Utama)

Berdasarkan cakupan tiket `V01-menu.md` (batas edit: `Menu.tsx`, `Menu.module.css`, dan contoh menu di galeri dev `D08`), **V01 tidak perlu menunggu `D02`–`D07` selesai**. Agar satu layar menu utuh dengan data progres riil serta seluruh aksinya berjalan baik di browser setelah `D01` dan `D08`, komponen minimum yang dibutuhkan hanyalah:

1. **Menu Presentasional + Adapter Data (`MenuView` + `Menu`)** *(di dalam `Menu.tsx`)*:
   - Memisahkan perhitungan `items` dan akses hook (`useJournal`, `useAccount`, `progressOf`) dari komponen tampilan `MenuView({ items, userSlot, ... })` agar `#/gaya` (`D08`) dan `V01` bisa merender kondisi *pengguna baru*, *setengah jalan*, *siap ujian/proyek*, *tes ulang*, dan *tamat* dari fixture in-memory tanpa menyentuh `localStorage`.
2. **Top Bar yang sudah ada (`Top` + `SettingsButton` dari `Top.tsx`)**:
   - Sudah mendukung slot anak untuk status akun (`user` avatar, `Masuk`, `Muat progres`) dan pengaturan tampilan (`Tekstur`, `Gerak`, `Ukuran huruf`).
3. **Ornamen Visual yang sudah ada (`Backdrop`, `Side`, `Steps` dari `Side.tsx` + `Barcode` dari `Vectors.tsx`)**:
   - Menggunakan dinding sel (`Wall` di `Side`/`Vectors` atau pola dinding biru di `Menu.module.css`), `Backdrop`, `Side`, `Steps`, dan `Barcode` yang sudah mengonsumsi data asli (`item.tape.label`, `item.mark`, `passed.size/made.length`).
4. **Menu Row & Active Slab (`Menu.tsx` + `Menu.module.css`)**:
   - Item daftar (`<ol>`) berbasis `<a href>` dengan `--fill` progress bar riil, badge hitungan (`count` + `.sr` text untuk screen reader), penanganan double-tap sentuh (`pointerType === "touch"`), dan navigasi keyboard panah atas/bawah yang di-scope ke kontainer menu (memperbaiki bug kebocoran ke modal `SettingsButton`).
5. **Token D01 (`apps/landing/src/styles/tokens.css` / `packages/design/tokens/`)**:
   - Variabel warna, tipografi (`Chakra Petch`, `IBM Plex`), dan `--grain` hasil `D01`.

Komponen lain seperti `Form.tsx`, `Scene.tsx`, `CodeWorkbench`, `ModalDialog`, atau pemecahan `SkillTree.tsx` **tidak dibutuhkan** untuk menampilkan dan menilai `V01`.

---

## 12. Risiko & Batas Audit

1. **Batas analisis statis (tanpa eksekusi browser/profiler):** Seluruh temuan performa (seperti pemanggilan `treeOf([])` di setiap frame kamera `SkillTree.tsx:64`, animasi WAAPI di `Scene.tsx:49`, atau ukuran bundle) ditandai sebagai **kandidat optimasi/profiling**. Nilai FPS, CPU main-thread, dan memori baru dapat diklaim setelah pengukuran `F03`/`Q05`.
2. **Tidak menguji runtime server & akun:** `apps/api` dan alur auth/sync tidak dijalankan selama audit; interaksi dengan server (`Gate.tsx`, `Proyek.tsx`, `Admin.tsx`) dinilai dari kode klien (`lib/account.ts`, `lib/projects.ts`, `lib/sync.ts`) dan kontrak tipe di `lib/api/*`.
3. **Batasan aturan produk & izin:** Rekomendasi pemisahan domain dari UI (`lib/progress.ts` tidak lagi mengimpor `lessons/*.tsx`) harus menjaga **100% ekuivalensi** struktur ID materi, `localStorage` keys (`rpn.learn.journal.v1`, `rpn.learn.place.v1`, `rpn.learn.sync.v1`, `rpn.learn.settings.v1`, `rpn.learn.offer.v1`), rute hash (termasuk `#/peta`), dan seluruh aturan di `docs/skill-tree.md`.
4. **Risiko CSS global selama transisi:** Sebelum `D02` dan `V08` selesai, seluruh komponen yang masih memakai kelas global lama (`.go`, `.quiet`, `.bar`, `.moves`, `.levels`, `.tabs`) tetap bergantung pada urutan impor `style.css` dan `skin.css` di `main.tsx`. Penjaga `names.test.ts` harus dipertahankan sampai migrasi CSS Modules selesai menyeluruh.
