# NORSK

A Norwegian (Bokmål) course that works like a class. Short notes that explain the grammar and the reason behind it, then questions, and wrong answers that tell you what is wrong and which rule applies. Free, no accounts, no backend. Your progress is saved in the browser on your own device.

## What is in it

- **Lessons 0 to 8**, all open. Each has four stages: Learn together (notes in parts, each followed by questions), Practice, Challenge (with unmarked writing tasks) and a Test (90% or more earns a ★).
- **Play mode** per lesson: a boss fight against Tore the Troll (3 hearts) and word tiles.
- **Frøya’s Trial**: a hidden extra stage that opens on a lesson’s page once its test has a ★. 40 typed questions (about 70% from that lesson, 30% from earlier ones, harder ones more likely), no hints, no multiple choice, one try each. The highest score is kept. 90% or more gives the lesson button a shimmering gold outline. Misses go to Review. The numbers are `TRIAL_LEN` and `TRIAL_OWN` at the top of `app.js`.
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
| `froya.js`, `froya.css` | the secret extra (loaded last; it adds one row to Settings) |
| `style.css`, `fonts/` | the look (page background is `#101114`) |
| `sw.js`, `manifest.webmanifest`, icons | offline use and install |

Progress is stored in `localStorage` under `best{n}`, `boss{n}`, `done{n}-{stage}`, `part{n}-{p}`, `trial{n}` (best Trial score) and `mistakes`. Settings are stored as `opt-calm`, `opt-nokeys` and `opt-nohints` (present = turned off, absent = default). Reset progress deletes only the progress keys, never the `opt-` ones. The secret extra keeps `bossfroya`, `bossfroya-run`, `bosslock` and `bossslam` (they start with `boss`, so Reset progress erases them) and one setting, `opt-nosound`.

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
```

## Going back

Before this rebuild the site was a single `index.html` with lessons 0 to 3. That version is commit `da91078`. The version just before Frøya’s Trial is commit `1a3600e`.
