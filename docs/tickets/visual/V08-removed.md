# V08: yang dihapus dari gaya lama

Tahap 1, dari `34c7c81`. Tiap daftar menyebut cara memastikan tidak ada yang memakainya.

## Kelasnya tidak ada lagi di komponen mana pun

- `.stage-night` (style.css). Tidak dipakai di `src/**/*.tsx`: stage-night
- `.stage-night[data-dark]` (style.css). Tidak dipakai di `src/**/*.tsx`: stage-night
- `.stage-night svg` (style.css). Tidak dipakai di `src/**/*.tsx`: stage-night
- `.stage-night text` (style.css). Tidak dipakai di `src/**/*.tsx`: stage-night
- `.sky` (style.css). Tidak dipakai di `src/**/*.tsx`: sky
- `[data-dark] .sky` (style.css). Tidak dipakai di `src/**/*.tsx`: sky
- `.wire` (style.css). Tidak dipakai di `src/**/*.tsx`: wire
- `.case-of` (style.css). Tidak dipakai di `src/**/*.tsx`: case-of
- `.glass` (style.css). Tidak dipakai di `src/**/*.tsx`: glass
- `.glass[data-on]` (style.css). Tidak dipakai di `src/**/*.tsx`: glass
- `.paper-of rect,.letter[data-trip=coming] rect,.kept rect` (style.css). Tidak dipakai di `src/**/*.tsx`: paper-of
- `.stage-night .paper-of text` (style.css). Tidak dipakai di `src/**/*.tsx`: paper-of, stage-night
- `:is(.paper-of,.letter,.kept) path,.heart` (style.css). Tidak dipakai di `src/**/*.tsx`: paper-of, heart
- `.stage-night .void` (style.css). Tidak dipakai di `src/**/*.tsx`: stage-night
- `.stage-night .small` (style.css). Tidak dipakai di `src/**/*.tsx`: stage-night
- `[data-size=big] .stage-night :is(text,.small)` (style.css). Tidak dipakai di `src/**/*.tsx`: stage-night
- `[data-size=big] .stage-night :is(.paper-of text,.void)` (style.css). Tidak dipakai di `src/**/*.tsx`: paper-of, stage-night
- `[data-size=big] .stage-night .zzz text` (style.css). Tidak dipakai di `src/**/*.tsx`: zzz, stage-night
- `.laptop-of:not([data-open]) .lid` (style.css). Tidak dipakai di `src/**/*.tsx`: laptop-of
- `.stage-night .zzz text` (style.css). Tidak dipakai di `src/**/*.tsx`: zzz, stage-night
- `.server-of .case-of` (style.css). Tidak dipakai di `src/**/*.tsx`: case-of, server-of
- `.lamp` (style.css). Tidak dipakai di `src/**/*.tsx`: lamp
- `.slit` (style.css). Tidak dipakai di `src/**/*.tsx`: slit
- `.server-of[data-lit] .case-of` (style.css). Tidak dipakai di `src/**/*.tsx`: case-of, server-of
- `@media (prefers-reduced-motion:reduce) .stage-night,.sky,.lid` (style.css). Tidak dipakai di `src/**/*.tsx`: sky, stage-night
- `.stage-night .letter text` (style.css). Tidak dipakai di `src/**/*.tsx`: stage-night
- `.desk.alone` (style.css). Tidak dipakai di `src/**/*.tsx`: alone
- `.desk.alone button` (style.css). Tidak dipakai di `src/**/*.tsx`: alone
- `@media (min-width:700px) .stage-night+.desk` (style.css). Tidak dipakai di `src/**/*.tsx`: stage-night
- `@media (max-width:699px) and (max-height:640px) .play:has(.stage-night,.desk.alone)` (style.css). Tidak dipakai di `src/**/*.tsx`: alone, stage-night
- `.ask-top` (skin.css). Tidak dipakai di `src/**/*.tsx`: ask-top
- `.ask-top h1` (skin.css). Tidak dipakai di `src/**/*.tsx`: ask-top

## Namanya umum, jadi pemakaiannya dicari satu per satu di sumber

- `.about dl` (style.css): `display:grid; grid-template-columns:auto 1fr; gap:2px 16px; margin:0; font-size:1rem`
- `.about dt` (style.css): `color:#a9b0dc`
- `.about dd` (style.css): `margin:0; font-weight:600`
- `.home nav li .row` (style.css): `width:1.6rem; font:600 .95rem var(--mono); letter-spacing:0; color:var(--accent)`
- `.home .word` (style.css): `white-space:nowrap`
- `.home nav li .count` (style.css): `margin-left:auto; font-size:1.35rem; font-style:normal; letter-spacing:0`
- `.home nav li a[data-on] .row` (style.css): `display:none`
- `.home nav li a[data-on] .count` (style.css): `margin-left:0; font-size:.45em`
- `.gate .form>:is(.go,.quiet,.textlink)` (style.css): `justify-self:start`
- `.dots rect` (style.css): `fill:var(--accent)`
- `.lid` (style.css): `transform-origin:289px 174px; transition:transform .45s steps(6)`
- `.letter rect` (style.css): `fill:var(--accent)`
- `.letter` (style.css): `--near:translate(96px,150px); --there:translate(222px,150px); transform:var(--there)`
- `.letter[data-to=server]` (style.css): `--near:translate(92px,130px); --there:translate(150px,84px)`
- `.letter[data-trip=coming]` (style.css): `transform:var(--near)`
- `@media (prefers-reduced-motion:no-preference) .letter[data-trip=going]` (style.css): `animation:there .9s linear`
- `@media (prefers-reduced-motion:no-preference) .letter[data-trip=coming]` (style.css): `animation:back .9s linear`
- `@media (prefers-reduced-motion:no-preference) .letter[data-trip=waiting]` (style.css): `animation:wait .43s steps(2) 3`
- `.desk>.go` (style.css): `justify-self:start`
- `.switch` (style.css): `display:grid; gap:6px`
- `.switch .levels` (style.css): `display:grid; grid-template-columns:1fr 1fr; margin:0`
- `.switch .levels button` (style.css): `min-height:48px`
- `.listed h1` (skin.css): `width:fit-content; padding:2px 14px 4px; background:var(--text); color:var(--ink-strong); box-shadow:var(--shadow-hard) var(--signal)`

## Animasi yang tidak dipanggil lagi

- `@keyframes there` (style.css)
- `@keyframes back` (style.css)
- `@keyframes wait` (style.css)

## Deklarasi yang selalu kalah

Pemilihnya tetap ada, tapi nilai ini tidak pernah menang di 9.372 tampilan.

- `.brand` (style.css): `margin-right:auto`
- `.scene` (style.css): `padding:20px clamp(14px,4vw,32px) 0; gap:18px; grid-template-rows:auto 1fr auto`
- `.todo` (style.css): `margin-top:10px`
- `.instruction` (style.css): `width:fit-content; padding:var(--inset-label); font-size:1.15rem; clip-path:polygon(0 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%)`
- `.todo[data-done] .instruction` (style.css): `padding-left:38px`
- `.todo[data-done] .instruction::before` (style.css): `left:12px; top:11px`
- `.toy` (style.css): `gap:14px; align-content:start`
- `.page` (style.css): `border:3px solid var(--text)`
- `.page>header` (style.css): `padding:7px 10px; background:#dfe3f6; color:#3b3f63`
- `.page>header span` (style.css): `margin-left:8px`
- `.paper` (style.css): `min-height:210px; padding:18px; overflow:hidden`
- `.paper :is(input,textarea)` (style.css): `width:100%; margin-left:-6px`
- `.lit` (style.css): `background-color:#b9ffff; box-shadow:0 0 0 4px #b9ffff`
- `.code` (style.css): `background:var(--ink-strong); border:var(--border-frame)`
- `.code>header` (style.css): `padding:var(--inset-label)`
- `.lines` (style.css): `padding:10px 0`
- `.line` (style.css): `display:flex; min-height:30px; padding:2px .75rem; border:0; border-left:5px solid transparent`
- `.line.hot` (style.css): `border-left-color:var(--accent)`
- `.code :is(input,select,textarea)` (style.css): `flex:1 1 8rem; background:var(--surface)`
- `.slot` (style.css): `margin-left:auto`
- `.choice` (style.css): `gap:4px`
- `.amount` (style.css): `gap:4px`
- `.amount button` (style.css): `border:var(--border-thin); background:var(--surface)`
- `.amount button:hover:not(:disabled)` (style.css): `background:var(--accent)`
- `.code .amount input` (style.css): `flex:none; width:3.6rem`
- `[data-lit]` (style.css): `outline:4px solid var(--accent-deep); outline-offset:2px`
- `[data-healed] .page` (style.css): `border-color:var(--accent)`
- `.toy .code :is(.line,button,input)` (style.css): `scroll-margin:90px 0 130px`
- `.levels` (style.css): `gap:6px; margin-bottom:10px`
- `.levels button` (style.css): `padding:4px 18px; border:var(--border-thin)`
- `.levels button:hover` (style.css): `border-color:var(--accent)`
- `.levels [aria-pressed=true]` (style.css): `background:var(--accent); border-color:var(--accent); color:var(--on-accent)`
- `.stack` (style.css): `display:grid; gap:12px`
- `.options.paths button` (style.css): `min-height:48px`
- `.options` (style.css): `gap:10px`
- `.options button` (style.css): `min-height:64px; padding:10px 18px; clip-path:var(--cut)`
- `.dock` (style.css): `margin:0 calc(-1*clamp(14px,4vw,32px)); padding:12px clamp(14px,4vw,32px) calc(12px + env(safe-area-inset-bottom)); gap:10px; background:var(--bg); border-top:3px solid var(--line)`
- `.dock.solved` (style.css): `border-color:var(--accent)`
- `.say[data-tone]` (style.css): `padding:8px 14px 9px; border:var(--stroke-thin) solid var(--signal); background:#35103a`
- `.say[data-tone=right]` (style.css): `border-color:var(--accent); background:#07303c`
- `.hint` (style.css): `padding-left:14px; border-left:4px solid var(--signal)`
- `.goals` (style.css): `display:grid; gap:2px`
- `.wrongs` (style.css): `gap:12px`
- `.wrongs li` (style.css): `padding:14px 22px 16px 18px; background:var(--panel); clip-path:var(--cut)`
- `.wrongs p:first-child::before` (style.css): `content:"Kukira"`
- `.wrongs p:last-child::before` (style.css): `content:"Ternyata"`
- `@media (max-width:699px) and (min-height:680px) .toy>.page` (style.css): `position:sticky`
- `@media (max-width:699px) and (min-height:680px) .paper` (style.css): `min-height:0; max-height:38svh; overflow:auto; padding:14px 16px`
- `@media (max-width:699px) and (min-height:680px) .toy .code :is(.line,button,input)` (style.css): `scroll-margin:calc(30svh + 172px) 0 150px`
- `@media (max-width:699px) and (min-height:680px) .code>header` (style.css): `display:none`
- `@media (max-width:699px) and (min-height:680px) .lines` (style.css): `padding:4px 0`
- `@media (max-width:699px) and (min-height:680px) .dock` (style.css): `gap:6px; padding-top:8px`
- `@media (max-width:699px) and (min-height:680px) .moves` (style.css): `flex-wrap:nowrap`
- `@media (min-width:700px) .toy` (style.css): `grid-template-columns:1fr 1fr; gap:22px`
- `@media (min-width:700px) .paper` (style.css): `min-height:320px; padding:28px`
- `@media (min-width:700px) .moves` (style.css): `flex-wrap:nowrap`
- `@media (max-width:699px) and (max-height:679px) .paper` (style.css): `min-height:0`
- `@media (max-width:479px) .map .brand` (style.css): `display:none`
- `.pane::before` (style.css): `background:linear-gradient(#07081bcc,#07081bf2),url(../../landing/src/assets/plates/skyline.avif) center 70%/cover`
- `:is([data-state=open],[data-state=now],[data-state=none]) .hex::before,:is([data-state=locked],[data-state=open],[data-state=now],[data-state=none]) .hex::after` (style.css): `visibility:hidden`
- `.trunk .hex i` (style.css): `transition-delay:1.65s`
- `.guide-cat[data-side] img` (style.css): `left:34px`
- `.guide-cat[data-side] span` (style.css): `left:60px`
- `.needed` (style.css): `display:grid`
- `.needed:has(li:nth-child(4))` (style.css): `grid-template-columns:1fr 1fr; gap:0 12px`
- `.needed li` (style.css): `display:flex`
- `.needed li::before` (style.css): `content:""`
- `.needed button` (style.css): `min-height:44px; padding:0; background:none`
- `.about` (style.css): `position:relative; background:var(--ink-strong)`
- `.listed h2 small` (style.css): `color:var(--accent)`
- `.listed li` (style.css): `justify-content:space-between`
- `@media (max-width:699px) .about h2` (style.css): `font-size:1.4rem`
- `@media (min-width:700px) .map[data-open] main` (style.css): `grid-template-columns:minmax(0,1fr) minmax(270px,31%)`
- `@media (min-width:700px) .about` (style.css): `border-left:5px solid var(--signal); gap:8px`
- `.stage` (style.css): `background:var(--panel)`
- `.case` (style.css): `align-content:start`
- `.ask-me` (style.css): `gap:14px; align-content:center`
- `.ask-me div` (style.css): `gap:10px`
- `.ask-me input` (style.css): `width:7rem; min-height:54px; border:var(--border-frame); background:var(--ink-strong)`
- `.ask-me input:focus-visible` (style.css): `border-color:var(--accent)`
- `.ask-me code` (style.css): `font-size:1.1rem`
- `@media (min-width:700px) .scene` (style.css): `height:100%; min-height:0; grid-template-rows:auto minmax(0,1fr) auto`
- `@media (min-width:700px) .toy` (style.css): `align-content:stretch`
- `@media (min-width:700px) .toy>*` (style.css): `align-self:start`
- `@media (min-width:700px) and (max-height:640px) .scene` (style.css): `gap:10px; padding-top:10px`
- `@media (min-width:700px) and (max-height:640px) .ask` (style.css): `display:flex`
- `@media (min-width:700px) and (max-height:640px) .todo` (style.css): `margin-top:0`
- `@media (min-width:700px) and (max-height:640px) .instruction` (style.css): `display:flex; padding-block:5px; font-size:1.08rem`
- `@media (min-width:700px) and (max-height:640px) .paper` (style.css): `min-height:0; padding:14px 18px`
- `@media (min-width:700px) and (max-height:640px) .stack .options button` (style.css): `min-height:46px`
- `.files` (style.css): `border:var(--border-frame)`
- `.toy .sheet :is(.line,button,input)` (style.css): `scroll-margin:8px 0`
- `@media (min-width:700px) .goals.two` (style.css): `gap:2px 26px`
- `@media (max-width:699px) .desk .options` (style.css): `gap:6px`
- `@media (max-width:699px) .desk .options button` (style.css): `min-height:44px`
- `@media (min-width:700px) and (max-height:640px) .say[data-tone]` (style.css): `padding:4px 12px 5px; line-height:1.4`
- `.home main` (style.css): `grid-template:minmax(300px,1fr) auto/minmax(0,1fr)`
- `.home nav` (style.css): `grid-row:2; padding:0 0 calc(20px + env(safe-area-inset-bottom))`
- `.home h1` (style.css): `margin:0 0 8px 16px; padding:3px 12px; background:var(--text); color:var(--ink-strong); font:700 1.0625rem/1.4 var(--display); letter-spacing:0; text-transform:none`
- `.home nav li a` (style.css): `display:flex; align-items:center; gap:14px; min-height:54px; margin-bottom:5px; padding:0 16px; color:var(--text); font:italic 700 1.75rem/1 var(--display); letter-spacing:-.03em; background:linear-gradient(90deg,var(--accent-deep) calc(var(--fill)*100%),#1b1959 0)`
- `.home nav li a[data-on]` (style.css): `isolation:isolate; min-height:96px; margin:10px 14px 18px 0; padding:0 18px 0 16px; gap:12px; color:var(--on-accent); background:none; font-size:min(calc(104cqw/var(--letters)),5.6rem); letter-spacing:-.06em`
- `.home nav li a[data-on]::before,.home nav li a[data-on]::after` (style.css): `content:""`
- `.home nav li a:not([data-on]):active` (style.css): `color:var(--accent)`
- `.chevrons` (style.css): `width:clamp(40px,12vw,58px)`
- `.stand img` (style.css): `bottom:-26px; height:min(100% + 14px,80vw)`
- `@media (min-width:700px) .home main` (style.css): `grid-template:minmax(0,1fr)/minmax(0,50%) minmax(0,1fr)`
- `@media (min-width:700px) .home nav` (style.css): `grid-area:1/1; align-self:center; padding:12px 0`
- `@media (min-width:700px) .home h1` (style.css): `margin-left:clamp(20px,3vw,56px)`
- `@media (min-width:700px) .home nav li a` (style.css): `min-height:clamp(50px,11vh,84px); margin-right:18%; padding:0 18px 0 clamp(20px,3vw,56px); font-size:clamp(1.75rem,min(3.4vw,7vh),3rem)`
- `@media (min-width:700px) .home nav li a[data-on]` (style.css): `min-height:clamp(112px,25vh,210px); margin:10px -40px 20px 0; padding:0 40px 0 clamp(18px,2.8vw,54px); font-size:min(calc(118cqw/var(--letters)),24vh,11rem)`
- `@media (min-width:700px) .plane b` (style.css): `font-size:clamp(9rem,min(22vw,50vh),26rem)`
- `@media (min-width:700px) .stand img` (style.css): `bottom:-34px; height:min(100% + 6px,46vw,620px)`
- `@media (min-width:700px) .detail h2` (style.css): `font-size:clamp(1.55rem,2.4vw,2.3rem)`
- `.me` (style.css): `min-width:0`
- `.go[aria-disabled=true]` (style.css): `cursor:progress`
- `.gate .form` (style.css): `gap:12px`
- `.gate h1` (style.css): `width:auto; padding:0; background:none; color:var(--text)`
- `.gate .side` (style.css): `overflow:hidden`
- `.field .entry` (style.css): `background:var(--surface)`
- `@media (min-width:700px) .gate .side` (style.css): `overflow:visible`
- `@media (max-width:699px) .needed` (style.css): `grid-template-columns:1fr 1fr; gap:0 12px`
- `.remark` (style.css): `padding:12px 18px 14px; clip-path:var(--cut)`
- `.say[data-tone]:empty` (style.css): `background:none`
- `.slashes` (skin.css): `background:repeating-linear-gradient(115deg,#2f2c86 0 7px,transparent 7px 15px)`
- `.backdrop .ink` (skin.css): `opacity:.75`
- `.print` (skin.css): `bottom:-26px; height:min(100% + 14px,80vw)`
- `.strip.front` (skin.css): `bottom:-30px`
- `.home.gate h1` (skin.css): `box-shadow:var(--shadow-hard) var(--hue)`
- `.scene h1` (skin.css): `width:fit-content; padding:1px 12px 3px; background:var(--text); color:var(--ink-strong)`
- `.toy>:is(.page,.code,.stage-night,.files)` (skin.css): `box-shadow:var(--shadow-hard) #2f2c86`
- `.dock` (skin.css): `border-top-width:4px`
- `.dock:has(.say[data-tone=right]:not(:empty))::before` (skin.css): `content:"MANTAP"`
- `.dock:has(.say[data-tone=wrong]:not(:empty))::before` (skin.css): `content:"BELUM"`
- `.foot` (skin.css): `position:relative`
- `.wrongs li` (skin.css): `clip-path:none; border:4px solid var(--line); background:var(--ink-strong); box-shadow:var(--shadow-hard-sm) #2f2c86`

## Tahap 2: isinya pindah, dua berkas lama hilang

Tiap pasangan pemilih dan properti di `style.css` dan `skin.css` dicari lagi di berkas barunya: 1.903 pasangan, dan 1.792 ada di tempat baru dengan nama yang sama. Sisanya 111, semuanya ada di daftar ini.

**Digabung ke satu aturan, nilainya tetap**

- `.bar` `border-bottom-width` menjadi `border-bottom:4px solid`
- `.entry` dan `.field .entry`, `.field input` dan `.field textarea`, termasuk keadaan fokusnya, ditulis sekali
- `.go:disabled` dan `.go[aria-disabled=true]` menjadi satu pemilih
- `.needed button` masuk ke `.about .needed button`
- `[data-texture=off] .play::before` dan `[data-texture=light] .play::before` menjadi satu
- `.gate .form` `padding-top` masuk ke `padding`
- `:is(.home,.map,.play)` dan `:is(.page,.code,.files,.screen-page)` dipecah ke pemiliknya
- `.scene` adalah elemen yang sama dengan `.board`, jadi masuk ke sana
- `.instruction` pada gerak dikurangi menjadi `.board .todo .instruction`
- `[data-kind]` milik editor menjadi `.editor [data-kind]`

**Pindah ke `Menu.module.css` dengan nama kelas menu sendiri**

- `.home nav`, `.home nav li`, `.home nav li a`, `.chevrons` dan animasi `pull`

**Berlaku pada kotak yang tidak pernah digambar**

- `.home nav li a[data-on]::before` dan `::after`, dengan `slam` dan `--slab`: menu memberi keduanya `content:none`
- `.dock:has(.say[data-tone])::before` dan animasi `stamp`: papan memberi `content:none`, stempelnya ada di `.say`
- `.about .needed li::before` dan `.needed li::before`: `content:none`
- `.page>header i`: papan memberi `display:none`

**Selalu kalah**

- `.home nav li a:focus-visible` dan `a[data-on]:focus-visible`: kalah dari `.menu nav.links li a.action:focus-visible`
- `padding-block` di `.desk .options button`, `.stack .options button`, `.options.paths button` dan `.dock`, serta `padding-inline` di `.options.three button` sebelum 700 px: kalah dari `padding` di papan. Tahap 1 melewatkannya karena membandingkan `padding-block` dan `padding` sebagai properti yang berbeda.
- `.google` `border`, `.instruction` `border-left`, `font-weight` di `.paper :is(h2,.big)`, `.needed button:hover` `color`

**Tidak berarti**

- `align-items` dan `gap` di `.needed li`, yang memakai `display:block`
- `border-color` di `.say[data-tone]:empty`, yang tidak punya garis
- `[data-texture=off] :is(.pane::after, …)`: elemen semu tidak sah di dalam `:is()`. Garis layarnya memang cuma ada di tekstur Penuh, dan `.strip` sudah disembunyikan di `art.css`.

**Punya pemilik baru sesudah masuk lapisan**

- `.gate .form>section` dan `margin-top` di `.gate .form>:is(section,h2)`: satu-satunya pemakainya tawaran "Simpan progres ini?", jadi `gap:12px` dan `margin-top:14px` pindah ke `.offer` di `Posters.module.css`.
