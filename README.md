# NORSK

A Norwegian (Bokmål) course that works like a class. Short notes that explain the grammar and the reason behind it, then questions, and wrong answers that tell you what is wrong and which rule applies. Free, no accounts, no backend. Your progress is saved in the browser on your own device.

## What is in it

- **Lessons 0 to 8**, all open. Each has four stages: Learn together (notes in parts, each followed by questions), Practice, Challenge (with unmarked writing tasks) and a Test (90% or more earns a ★).
- **Play mode** per lesson: a boss fight against Tore the Troll (3 hearts), word tiles and Flyt.
- **Frøya’s Trial**: a hidden extra stage that opens on a lesson’s page once its test has a ★. 40 typed questions (about 70% from that lesson, 30% from earlier ones, harder ones more likely), no hints, no multiple choice, one try each. The highest score is kept. 90% or more gives the lesson button a shimmering gold outline. Misses go to Review. The numbers are `TRIAL_LEN` and `TRIAL_OWN` at the top of `app.js`.
- **Flyt** (Norwegian for “flow”): a fast game with no typing. Each card is a two-way choice, swipe the card or tap a side (or use ← → on a keyboard). The cards are made from the course’s own sentences and words, so it covers Lessons 0 to 8, and the wrong answer is always a realistic slip (a pronoun swapped, `ikke` in the wrong place, the wrong article). Three paces: Calm (no clock, a wrong answer waits and explains itself), Flow (a clock that tightens as your streak grows, 3 hearts) and Rapids (a fast clock, 2 hearts). Four focuses: Mix, Word order, Ikke (only cards about “not” and “never”) and Meaning. Streaks raise a multiplier, gold cards pay five times as much, and the scene changes every 25 right answers. A wrong answer is saved to Review and comes back a few cards later. The cards never run out: when every card has been dealt the deck is shuffled and dealt again, with new wrong options and sides. The ✕ in the corner ends a run and shows the results; on the results the ✕ (or Esc, or the Main menu button) goes back to the front page. Open it from the Flyt tab, the front page, a lesson’s Play mode or Review.
- **Review**: your saved mistakes, a mixed review of all lessons, a vocabulary quiz and a match game.
- **Vocabulary**: every word, grouped by lesson, searchable, with noun forms.
- **Grammar**: quick tables plus every lesson note in one place.
- **Wrong answers** are explained: what you wrote against the answer, what is different, the rule, a word-by-word gloss and a link back to the lesson note.
- **Settings** (the gear in the header): turn the hint button in Practice off, hide the æ ø å buttons, turn animations off, copy the last question report, and Reset progress (red, at the bottom, two clicks).
- **Report this question**: under a wrong answer, one tap copies the question, the answer given and what the app accepts (or opens the share sheet on a phone) so it can be pasted into a message. There is no server, nothing is sent automatically.
- Works offline and can be added to the iPhone Home Screen.
- A secret extra that is not mentioned anywhere in the app. How it works is in the comment at the top of `froya.js`.

## How it is built

Plain files, no build step. Open `index.html` (or serve the folder) and it runs. The scripts load in this order:

| File | Job |
| --- | --- |
| `lib.js` | helpers for writing lessons (`NK.L`, `mc`, `wr`, `drill`, `words`, `tbl`, `rule`, `mistake`) |
| `vocab.js` | the word list. One line per word, grouped by `@lesson` |
| `engine.js` | answer checking and the "why was this wrong" explanations |
| `reference.js` | the quick grammar tables |
| `lesson0.js` to `lesson8.js` | the lessons |
| `extras.js` | extra multiple-choice and writing items for lessons 0 to 3 |
| `app.js` | home, lesson pages, question sessions, boss fight, tiles, Frøya’s Trial |
| `pages.js` | review, vocabulary, match game, grammar, settings |
| `flytcards.js` | Flyt’s card maker: turns the course’s questions and words into two-way cards, with the “realistic slip” rules and the shuffle |
| `flyt.js`, `flyt.css` | Flyt’s screens, rules, scenery and sounds (all drawn and synthesized in code, nothing is downloaded) |
| `froya.js`, `froya.css` | the secret extra (loaded last; it adds one row to Settings) |
| `style.css`, `fonts/` | the look (page background is `#101114`) |
| `sw.js`, `manifest.webmanifest`, icons | offline use and install |

Progress is stored in `localStorage` under `best{n}`, `boss{n}`, `done{n}-{stage}`, `part{n}-{p}`, `trial{n}` (best Trial score) and `mistakes`. Settings are stored as `opt-calm`, `opt-nokeys` and `opt-nohints` (present = turned off, absent = default). Flyt keeps `flytsel` (chosen lessons), `flytvibe`, `flytfocus` and `flytbest-calm|flow|rapids` (best scores); Reset progress deletes those too. Reset progress deletes only the progress keys, never the `opt-` ones. The secret extra keeps `bossfroya`, `bossfroya-run`, `bosslock` and `bossslam` (they start with `boss`, so Reset progress erases them) and one setting, `opt-nosound`.

## Frøya’s own pictures for Flyt

In Flyt, Frøya sits on a log in the river. Without any extra files the game draws a log itself and her head peeks over it. Two optional files, put next to `index.html`, replace that. Either one can be used without the other; they are looked for when the Flyt start screen opens, and the game falls back to the plain look if a file is missing or a silly size.

| File | What it is |
| --- | --- |
| `cat-body.png` | her body **without the head**, transparent, pixel art. Any size from 48 × 48 to 160 × 160, best 64 × 80. The game puts her head (all five faces) on top at the top middle, `(width − 48) / 2` pixels in from the left, and the bottom row of the picture is where she sits. |
| `log.png` | the log, transparent, centred under her. Width 8 to 240, height 4 to 80, best about 96 × 24. Her feet sink the top 4 pixels into it (`SEAT` in `flyt.js`). |

They are drawn at 2 screen pixels per drawn pixel when the card still has room above them, otherwise 1 (whole numbers keep pixel art sharp), and the river grows to fit. The numbers live in `artScale` and `fitArt` in `flyt.js`.

Until the files are uploaded, the browser's developer console shows two “404 file not found” lines (one per picture) when Flyt opens. That is the game asking whether they exist; nothing is wrong and nobody sees it. They are not listed in `sw.js` on purpose (they are cached the first time they are fetched), so the service worker's install never depends on them.

## Adding or changing a lesson

A lesson is `window.LESSONn = { learn: [...], practice: [...], challenge: [...] }`. Each Learn part is `{ t: "title", x: "<html note>", qs: [...] }`. A question is `{ q, a: [accepted answers], h: hint, w: why }`. Add `o: [...]` for multiple choice (the first of `a` is the right one) or `write: true` and `m: [model answer]` for an unmarked writing task.

Keep new Norwegian inside the words in `vocab.js`, then run the checks.

Only one answer should be right. A "Fix the sentence" question that needs a missing word, or has two possible fixes, must say what is meant, for example `Fix the sentence (you mean “We are in Norway”): Vi i Norge.` Otherwise a correct answer such as “vi bor i Norge” gets marked wrong with no way to know why.

## Checks

```
node tools/validate.js     # structure, duplicate prompts, vocabulary coverage, word order
node tools/fuzz.js         # throws wrong answers at the explainer
npm i jsdom && node tools/sim.js   # plays every stage of every lesson in a fake browser
ONLY=froya node tools/sim.js       # just the tests for the secret extra (about 10 seconds, they live in tools/froya-tests.js)
ONLY=flyt node tools/sim.js        # just the tests for Flyt (about 15 seconds, they live in tools/flyt-tests.js)
node tools/flyt-cards.js           # builds every Flyt card and checks it (the wrong option is never an answer the course accepts, each word-order slip changes exactly one thing, decks are shuffled fairly)
```

## Going back

Before this rebuild the site was a single `index.html` with lessons 0 to 3. That version is commit `da91078`. The version just before Frøya’s Trial is commit `1a3600e`.
