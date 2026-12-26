# Random Para Nolep design system

Dial: ENERGY 3 / RHYTHM 3 / MOTION 3 on the landing page. Reading pages use ENERGY 1 / RHYTHM 2 / MOTION 1.

The style is **cybercore Y2K on a brutalist frame**: a dark room lit by one screen. It belongs to people who are more comfortable in their room, so it is never cold or mocking.

## Rules that decide everything else

1. **Text beats texture.** Text over art sits on a solid block. If a visitor remembers the effect but not the sentence, the design failed.
2. **Say what the picture means.** A metaphor (a lit window is someone learning) is written out the first time it appears.
3. **Light has a source.** A screen, a lamp, a window, or the pointer. No glow without one.
4. **Everything works with texture off.** The plain version tells the same story with images.
5. **Motion explains or responds.** Nothing loops by itself.

## Colour

The shared ones are in `packages/design/tokens/base.css`, the landing page's own in `tokens/landing.css` next to it, and the learn app's own in `packages/design/themes/original.css`. Components use the token when one exists.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#07081b` | Night, page background, text blocks over art |
| `--surface` | `#0d0c2a` | Raised controls |
| `--text` | `#eef1ff` | Main text |
| `--muted` | `#ccd6ff` | Secondary text |
| `--line` | `#8792c1` | Quiet borders. In the learn app it is `--line-strong`, because there the lines are the frame |
| `--accent` | `#47ffff` | The one action, the current choice, "on" |
| `--signal` | `#ff56e0` | Sparks, wrong answers on the exercise board, small marks. Never a second action colour |
| `--tone-guess` | `#b79bff` | In a comic: a guess that still has to be tried |
| `--tone-wrong` | `#ff4f7b` | In a comic: a wrong answer. Redder than `--signal`, which fills the storage boxes there |
| `--tone-right` | `#5dff8f` | In a comic: a right answer |
| `--tone-hint` | `#ffe93d` | In a comic: a hint, and the piece of the drawing to look at |
| `--on-accent` | `#080327` | Text on cyan |

Art runs from indigo through violet to blown-out white. Warm yellow (`#ffc46b`) appears only as lamplight from someone's room.

Right and wrong are never colour alone: each also has a mark and a sentence.

## Type

| Role | Face | Notes |
|---|---|---|
| Display | Chakra Petch 700 italic | Uppercase, tight, cyan and magenta split shadow (`--split`) |
| Reading | IBM Plex Sans | Sentence case, about 40 to 60 characters per line |
| Numbers and labels | IBM Plex Mono 600 | Clock, progress, short labels |

The split shadow is for display sizes only.

## Shape

- Cut corners on opposite sides, from 14 px on controls to 26 px on panels. No rounded cards.
- Slanted slash marks (`//////`) open a label or close a page.
- The pixel cell is the shared unit: a pixel on the monitor, a pane in a window, a room in the city.
- One primary button per screen: `a.primary` on the landing page, the `primary` variant of `ActionButton` and `NavLink` in the learn app.

## Texture

A tube screen: vertical grille, faint scanlines, slight colour misregistration, bloom from bright areas. It belongs on art and large display type, not on small text. The visitor can turn it off, and data saver turns it off by default.

## Motion

- Scroll drives scenes through CSS timelines. Scrolling is never hijacked.
- A pointer is a lamp. A click sends a wave of slanted cells.
- Canvas frames stop when nothing moves, and drawing runs in a worker where the browser allows it.
- `prefers-reduced-motion`, short screens and very tall screens get a plain stacked page.

## Voice

Casual Indonesian, like a friend in the next room. Short sentences. It teases gently, never shames, and says when something is not ready yet. It uses no guilt to bring people back.

## Floor for every page

- Lighthouse 100 in accessibility, best practices and SEO, and at least 99 in performance on mobile.
- No horizontal overflow from 320 to 1920 px. Touch targets at least 44 px.
- Main text is in the HTML and readable without scripts.

## The learn app

The app keeps the same style, tokens, type, cell and voice.

- **Frame:** solid blocks against each other, thick lines, and one word or number so large it is cut by the edge. A menu row is filled as far as that part has come, so the fill is data.
- **Lit side, dark side:** one flat colour per choice on the lit side, with a huge mark, a printed strip and the cat. The dark side carries grain, halftone and stray cells. Grain never lies on a lit colour, because it turns it to mud.
- **Things that run without stopping** are an exception to "nothing loops by itself", chosen by Bryan. They live on the menu, the full-screen posters (sign in, finish, exam door and result, project), and the skill tree, where whatever can be learned but is not mastered keeps tearing in thin slices. "Gerak: Mati" or a reduced-motion device stops all of it. Inside a lesson nothing moves on its own, except the queue of cats, which has a pause button.
- **The tree's glitch** is one canvas (`lib/glitch.ts`), with many small tears and never one over a letter. Add effects there, not as moving elements. How it is drawn is in the Canvas 2D guide below.
- **Posters** (sign in, a lock, the finish) put what there is to do on one `Board`: the title is its tab, and the one action is a cyan bar along the bottom that stays in the window. On a low window the picture gives way first.
- **Pages to work through** (`Page.tsx`: notes, the admin queue) have no lit side. Each subject is a `Block`: a white tab with its name, thick lines between its parts, and the answers along the bottom. The account is one such frame beside the cat, and the photo and settings dialogs use the same tab and bar. A decided or removed thing hands its focus to what replaced it.
- **The state of a skill** has a sign with a shape of its own (`Sign.tsx`): play, padlock, tick, double tick, turning arrow, and a tick in a box for what an exam covered. The map, its legend, the panel and the list all draw the same one, so nothing depends on colour or motion. A skill that is not made yet has no sign, is black and stays still.
- **Lessons** are one board of solid blocks split by a thick line: the page on the left, and on the right the task, the code, the reply and what to press, in that order. Pressing a line of code frames the piece of the page it makes and names its tag. The reply lights up its own block with a stamp (MANTAP or BELUM). A switch between screens or levels sits beside the title, and what a lesson draws itself (a road, a phone, a screen to pull) fills the left pane. The exam is played on the same board, without hints and without saying what was right until the end.
- **Machine print** (`ui/art`): sights, barcodes and worn ink. Every word on them is real data.
- **Where people read or type,** only the faintest print stays under the words, and stray cells are gone.
- **Choices** (`apps/learn/src/Top.tsx`): texture full, light or off; motion on or off; text normal or big. Data saver starts with texture off. New texture goes in `apps/learn/src/styles/shared/art.css` and must follow all three.

### Putting a screen together

Start from what someone does on the screen, not from how it should look. Every frame below is in the gallery at `#/gaya` in dev, with its states. The gallery fills the board through `Frame`, because `Scene` writes in the journal.

| Someone comes to | Use | Look at |
|---|---|---|
| Try something and hear what happened | `Scene` (`lessons/Scene.tsx`), which fills the exercise board in `learning/Frame.tsx` | `MissingCat` in `lessons/isi.tsx`, and `NameTheParts` in `lessons/struktur.tsx` for hints |
| Do one thing and move on | `Screen` with one `Board` (`Form.tsx`) | `Locked` in `Posters.tsx` |
| Work through a list | `Page` with a `Block` per subject (`Page.tsx`) | `Notes.tsx` |
| Read a card and press an example | A `Card` with a `Try` (`learning/Theory.tsx`) | `lessons/teori-isi.tsx` |

Two things are called a board. `Board` in `ui/controls` holds a poster's one action. The exercise board is `Frame` with `learning/Board.module.css`. Each has its own styles.

**An exercise says four things, each once.** `ask` is the situation, in one short sentence. `todo` is the one thing to do now, and it starts with what to do. `say` is what just happened, and why. The button says where it leads. Hints go one by one from vague to exact, and the last one may give it away.

- **Answers:** `.choice` for a tag inside a line of code, `.options` in a `.stack` for whole answers. Both are buttons with `aria-pressed`, in a group with a name.
- **Code and page:** the chosen `Line` is `hot`, and `Made` around the piece it makes is `on`. The board keeps both in sight.
- **A wrong answer:** `miss` when the reply is enough. `card` when a theory card helps: it counts as wrong by itself, and puts "Lihat teorinya" where the way on was.
- **The journal:** `Scene` writes `solved` and `hint`. The scene itself writes each `guess`, with what was thought and what is true when it is wrong. "Catatanku" is made of those.
- **Technical words:** `[tag]` in `ask`, `todo` and hints, and `<Istilah word="tag" />` in anything that is not a plain string, such as `say`.

| Do | Not | Because |
|---|---|---|
| `todo="Cek letak fotonya di folder, lalu pilih alamat yang benar."` | "Perhatikan soal berikut dengan saksama." | A box this loud has to say what to press |
| `say`: "Fotonya ada di dalam folder foto, bukan di sebelah halamannya." | "Salah, coba lagi." | A wrong answer is run, and the reply tells what came of it |
| `miss` or `hit` on `Scene` | A colour or a stamp of your own | The board already says it with a word, a shape and a colour |
| `solved` from what was answered | A second flag beside it | The journal, the tick and the way on all follow `solved` |
| `ActionButton`, `NavLink`, `Submit` from `ui/controls/Action.tsx` | `<button className="go">` | They bring the waiting state |
| Words and ground set in one rule | One of the two on hover | The other may be taken by a stronger rule, and the sign disappears: `738465d` |

**A comic answers in six ways,** and each can be told without reading: a colour, a shape, a word and how the cat takes it. Give `feedback` to `Frame` and `Actor`. `trials` and `Explore` do it from the assessment. The word sits on the top left edge of the instruction box, so it takes no width from the sentence.

**One bold line, and it is what to do.** The box tells what happened and why in plain type, and under a gap the one thing to do or to answer. Explore draws it from `ask`, `more` and `task`. The number of the challenge hangs in the edge of the box, because it is not part of the sentence. The box grows with its text and the picture gives way, so a text has a limit and never scrolls or folds.

**The learner can look back.** `Explore` keeps the screens that were left. “Tadi” on the right end of the same edge opens them with the answer that was given, to read only. A comic with its own `Frame` gives it a `back`. Every lesson, comic or not, also opens its finished steps from the marks in the bar (`Steps.tsx`). `App` takes the copy when a step is left, so a new scene needs nothing for it. A new kind of lesson that does not run in `App` has to bring both.

**A computer lesson is downloaded when it is opened.** `Fetched` waits for its one file, with a way out, and offers a second try when the file does not come. The file holds every scene and the review cases, so an open lesson goes on without internet.

**Going back by accident asks first.** `Leaving` stands in lessons, reviews and exams. It asks only after the first press and before the end, back closes an open window before anything else, and the safe answer is the main button. Say what is really lost and what is kept. The “Keluar” link does not ask: it says what it does. All six are in the gallery under Umpan balik.

| `feedback` | Word, shape | Use it when |
|---|---|---|
| none | Cyan, no word | The learner is free to try, or a new question starts |
| `guess` | Dugaan, `?` | A guess is asked for or made, until the evidence is in |
| `seen` | Hasil coba, an eye, in black and white | The machine did something. A game that does not fit is a result, not a mistake |
| `wrong` | Belum, `×` | An answer was judged. The panels shake once |
| `right` | Mantap, a tick | An answer was judged. The frame beats once |
| `hint` | Petunjuk, a lamp | Help was asked for. Point at the piece with `look` |

- **Colour is a verdict.** What was only observed stays without one, and what can be pressed stays cyan in all six.
- **`seen` is no wrong guess in the journal either.** One wrong guess keeps a day of review from counting, so it may only come from an answer the page called wrong.
- **The drawing shows what changed.** `spaces` takes `freed` (dashed, with a plus), `waiting` (dashed letters, and what does not fit hangs outside the row) and `look` or `lookSaved` (yellow, with a pointer). Do not mark what the question is about to ask.
- **A verdict waits for its evidence.** Set `feedback: "guess"` on the step after the guess, and `right` or `wrong` on the one that shows the result.

**A new component** is worth it when a second screen needs the same thing. Put it beside its first user until then. A shared one goes in `ui/controls`, `ui/art` or `learning`, with its styles in a module next to it and an example in `dev/Gallery.tsx`. `dev/catalog.test.ts` reads a fixed list of files. Add a new file to that list, and it fails until `dev/catalog.ts` names what the file exports.

**A new web lesson** is a line in `lessons/index.ts` and an answer key in `tests/lessons/kunci/<id>.cjs`: for every part a wrong answer and a right one. The play-through, the board test and the cascade check all read that one key, and `bun test` names the lesson and the part when something is missing. Then add its guide to `lessons/briefing.ts`, its place to `lib/tree.ts`, its files to `ALSO` in `istilah.test.ts`, the count to `made` in `dev/MenuExample.tsx`, and when it opens to `stages` in `tests/lessons/run.cjs`. The tests fail without them. A comic has its own frame and its own test, `tests/<id>.cjs`.

Where a style goes, which one wins, when a colour becomes a token, and what has gone wrong before: [the styles guide](apps/learn/src/styles/README.md). Which test holds what: [the test guide](apps/learn/tests/README.md).

The app's own direction, with what is decided and what is still open, lives in [`docs/learn-plan.md`](docs/learn-plan.md).

For Canvas 2D scenes, glitch scheduling, camera movement and mobile profiling, follow [the Canvas 2D guide](docs/canvas-2d.md).
