// Checks the Flyt cards (flytcards.js) against the whole course, without a browser:
//   node tools/flyt-cards.js            counts per lesson and family, then every rule below on thousands of cards
//   DUMP=/some/dir node tools/flyt-cards.js    also writes sample cards per lesson to read through by eye
// A card must be a fair question: two different answers, exactly one of them right.
const fs = require("fs"), path = require("path");
global.window = {};
const R = f => require(path.join(__dirname, "..", f));
["lib.js", "vocab.js", "engine.js"].forEach(R);
for (let n = 0; n <= 8; n++) R(`lesson${n}.js`);
R("extras.js"); R("flytcards.js");
const E = window.ENGINE, FC = window.FLYTCARDS;

// the same question list the app builds (lessons plus their extras)
const LES = [];
for (let n = 0; n <= 8; n++) LES[n] = window["LESSON" + n];
Object.entries(window.EXTRAS || {}).forEach(([k, v]) => { const l = LES[k]; if (!l) return; ["practice", "challenge"].forEach(s => { if (v[s]) l[s] = l[s].concat(v[s]); }); });
const items = [];
LES.forEach((L, n) => [...L.learn.flatMap(p => p.qs), ...L.practice, ...L.challenge].forEach(q => items.push({ q, n })));

let seed = 12345; FC.setRandom(() => (seed = (seed * 16807) % 2147483647) / 2147483647);
const core = FC.build(items);
const problems = [];
const bad = (where, msg) => problems.push(`${where}: ${msg}`);
const clean = E.clean, plain = h => String(h).replace(/<[^>]+>/g, "");

// ---- structural checks written separately from the generator: a word-order card's wrong sentence must be the right
// one with exactly the change its rule describes. (Whether that change is really wrong is checked by reading the dumped cards.)
const diffIdx = (a, b) => { const x = a.split(" "), y = b.split(" "); if (x.length !== y.length) return null; return x.map((w, i) => (w !== y[i] ? i : -1)).filter(i => i >= 0); };
const ruleHolds = (rule, good, bad) => {
  const d = diffIdx(good, bad), w = bad.toLowerCase().split(" ");
  if (!d) return false;
  if (rule === "adv") return d.length === 2 && d[1] === d[0] + 1 && /^(ikke|aldri|alltid|ofte)$/.test(w[d[0]]);
  if (rule === "sub") return d.length === 2 && d[1] === d[0] + 1 && /^(ikke|aldri|alltid|ofte)$/.test(w[d[1]]);
  if (rule === "v2") return d.length === 2 && d[1] === d[0] + 1 && d[0] >= 1 && /^(dag|morgen|nå|her|der|hjemme)$/.test(w[d[0] - 1].replace(/[.,!?]/g, ""));
  if (rule === "modal") return d.length === 1 && d[0] >= 1 && /^(kan|vil|må|skal)$/.test(w[d[0] - 1]) && /r[.,!?]?$/.test(w[d[0]]);
  if (rule === "art") return d.length === 1 && /^(en|ei|et)$/.test(w[d[0]]) && /^(en|ei|et)$/.test(good.toLowerCase().split(" ")[d[0]]) && w[d[0]] !== good.toLowerCase().split(" ")[d[0]];
  return false;
};

let cards = 0, byFam = {}, perLesson = [];
for (let n = 0; n <= 8; n++) {
  const sel = [n], c = FC.count(core, sel);
  perLesson.push(Object.assign({ lesson: n }, c));
}
console.table(perLesson);
console.log("all lessons together:", JSON.stringify(FC.count(core, [0, 1, 2, 3, 4, 5, 6, 7, 8])));
["order", "ikke", "meaning"].forEach(f => console.log(`${f} focus:`, JSON.stringify(FC.count(core, [0, 1, 2, 3, 4, 5, 6, 7, 8], f))));

const DUMP = process.env.DUMP; if (DUMP) fs.mkdirSync(DUMP, { recursive: true });
for (let n = -1; n <= 8; n++) {
  const sel = n < 0 ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [n];
  const seeds = FC.seedsFor(core, sel);
  const dumpLines = [], dumped = {};
  // every seed made several times (the wrong answer is random), so every possible card is looked at
  seeds.forEach(s => {
    for (let k = 0; k < 4; k++) {
      let c; try { c = FC.make(core, s); } catch (e) { bad(`L${n} ${s.key}`, "threw " + e.message); continue; }
      if (!c) continue;
      cards++; byFam[c.fam] = (byFam[c.fam] || 0) + 1;
      const where = `L${n} ${c.fam} "${c.prompt}"`;
      for (const f of ["prompt", "good", "bad", "flash", "why"]) if (/undefined|NaN|\[object|null/.test(String(c[f]))) bad(where, `${f} has bad text: ${c[f]}`);
      if (!c.good || !c.bad) { bad(where, "empty option"); continue; }
      if (clean(c.good) === clean(c.bad)) bad(where, `both options are "${c.good}"`);
      if (c.good.length > 62 || c.bad.length > 62) bad(where, "an option is too long: " + c.good + " | " + c.bad);
      if (c.fam !== "mc" && c.fam !== "fix" && c.prompt.length > 62) bad(where, "prompt too long");
      if (c.fam !== "mc" && (/[.!?]$/.test(c.good) || /[.!?]$/.test(c.bad))) bad(where, "option ends with punctuation: " + c.good + " | " + c.bad);
      if (!c.src && c.fam !== "word") bad(where, "no source question");
      if (!/^[(A-ZÆØÅ0-9“"]/.test(c.good) || !/^[(A-ZÆØÅ0-9“"]/.test(c.bad)) { if (c.fam !== "mc") bad(where, "option does not start with a capital: " + c.good + " | " + c.bad); }
      // the wrong answer must not be accepted by the question the card came from
      if (c.src && !c.src.o && (c.fam === "mean" || c.fam === "say") && E.isCorrect(c.src, c.bad)) bad(where, `the wrong answer "${c.bad}" is accepted by its own question`);
      if (c.fam === "mean") {
        const p = s.p;
        if (p.enAlts.has(clean(c.bad)) || p.enCanon.has(FC.canon(c.bad))) bad(where, `"${c.bad}" is also an accepted translation`);
        if (!p.enAlts.has(clean(c.good)) && !p.enAlts.has(clean(p.en))) bad(where, `the right answer "${c.good}" is not an accepted translation`);
      }
      if (c.fam === "say") {
        const p = s.p;
        if (p.noAlts.has(clean(c.bad))) bad(where, `"${c.bad}" is an accepted Norwegian answer for this sentence`);
      }
      if (c.fam === "order") {
        if (!ruleHolds(c.rule, c.good, c.bad)) bad(where, `rule ${c.rule}: "${c.bad}" is not "${c.good}" with that one change`);
        if (core.good.has(clean(c.bad))) bad(where, `"${c.bad}" is an answer the course accepts`);
        if (core.byNo.size && c.bad === c.good) bad(where, "same");
      }
      if (c.fam === "fix") { if (c.src.a.some(a => clean(a) === clean(c.bad))) bad(where, "the broken sentence is an accepted answer"); }
      if (c.fam === "mc") { if (clean(c.bad) === clean(c.src.a[0])) bad(where, "mc distractor is the answer"); }
      if (c.fam === "word") {
        const v = s.v;
        if (v.eAlts.some(e => clean(c.bad).split(" ").indexOf(clean(e)) >= 0 && c.lang === "no")) bad(where, "word distractor shares the meaning");
      }
      if (k === 0 && (dumped[c.fam] = (dumped[c.fam] || 0) + 1) <= (n < 0 ? 45 : 30)) dumpLines.push(`${c.fam.padEnd(5)} L${c.lesson} | ${c.prompt}  ::  ✓ ${c.good}  ✗ ${c.bad}  ::  ${plain(c.why).slice(0, 120)}`);
    }
  });
  if (DUMP && dumpLines.length) fs.writeFileSync(path.join(DUMP, `cards-${n < 0 ? "all" : n}.txt`), dumpLines.join("\n") + "\n");
}
console.log(`${cards} cards checked: ` + Object.entries(byFam).map(([k, v]) => `${k} ${v}`).join(", "));

// ---- decks: the shuffle, spacing and sides
for (const sel of [[0], [2], [5], [0, 1, 2, 3, 4, 5, 6, 7, 8]]) {
  const d = FC.deck(core, sel, "mix", {}), seen = [], sides = { L: 0, R: 0 }; let run = 1, maxRun = 1, last = null, back = 0;
  const n = Math.min(200, d.size * 2);
  for (let i = 0; i < n; i++) {
    const c = d.next(); if (!c) { bad(`deck ${sel}`, "ran dry at " + i); break; }
    if (seen.slice(-6).indexOf(c.base) >= 0 && d.size > 14) back++;
    seen.push(c.base); sides[c.goodSide]++;
    run = c.goodSide === last ? run + 1 : 1; maxRun = Math.max(maxRun, run); last = c.goodSide;
  }
  if (maxRun > 3) bad(`deck ${sel}`, "the right answer was on the same side " + maxRun + " times in a row");
  if (Math.abs(sides.L - sides.R) > n * 0.2) bad(`deck ${sel}`, `sides unbalanced ${JSON.stringify(sides)}`);
  if (back) bad(`deck ${sel}`, `the same sentence came again within 6 cards ${back} times`);
  console.log(`deck ${JSON.stringify(sel)}: ${d.size} seeds, ${n} cards drawn, sides ${JSON.stringify(sides)}, longest same-side run ${maxRun}`);
}
{
  // gold cards are a treat: about one card in ten
  const d = FC.deck(core, [0, 1, 2, 3, 4, 5, 6, 7, 8], "mix", {}); let gold = 0; const n = 2000;
  for (let i = 0; i < n; i++) if (d.next().gold) gold++;
  if (gold < n * 0.06 || gold > n * 0.14) bad("deck gold", `${gold} of ${n} cards were gold, expected about 10%`);
}
{
  // a missed card comes back soon
  const d = FC.deck(core, [2], "mix", {}), c = d.next(); d.again(c);
  let found = -1; for (let i = 0; i < 12; i++) { const x = d.next(); if (x.seed === c.seed) { found = i; break; } }
  if (found < 0 || found > 8) bad("deck again", "a missed card did not return within 8 cards (" + found + ")");
}
// ---- the dealer: a run never runs dry, however small the set of cards is, and it keeps moving
{
  const MIN = 12;                                              // the least the app lets anyone start with (CFG.minCards in flyt.js)
  const gapOf = seeds => Math.min(8, Math.floor(new Set(seeds.map(x => x.base)).size / 2));
  // `fake` makes a card of any seed at no cost, so every set of lessons and every focus can be dealt for several rounds
  const check = (where, seeds, makeCard, n, missEvery) => {
    const d = FC.dealer(seeds, makeCard, {}), gap = gapOf(seeds), at = [], pending = new Map(), seen = new Set();
    for (let i = 0; i < n; i++) {
      const c = d.next();
      if (!c) return bad(where, `ran dry after ${i} of ${n} cards`);
      if (pending.has(c.seed)) {                                 // a missed card is meant to come back soon, sooner than its sentence otherwise could
        const back = i - pending.get(c.seed); pending.delete(c.seed);
        if (back < 2 || back > 16) { bad(where, `a missed card came back after ${back - 1} other cards (a few is right)`); return; }
      } else for (let k = 1; k <= gap && i - k >= 0; k++) if (at[i - k] === c.base) { bad(where, `the same sentence came again after only ${k - 1} other cards (it needs ${gap})`); return; }
      at.push(c.base); seen.add(c.seed);
      if (missEvery && i % missEvery === 0 && i < n - 20) { d.again(c); pending.set(c.seed, i); }
    }
    if (!missEvery && seeds.length * 2 <= n && seen.size < seeds.length) bad(where, `only ${seen.size} of ${seeds.length} cards came up in ${n} draws`);
    if (pending.size) bad(where, "a missed card never came back");
  };
  let decks = 0, small = [];
  for (let mask = 1; mask < 512; mask++) {
    const sel = []; for (let n = 0; n <= 8; n++) if (mask & (1 << n)) sel.push(n);
    ["mix", "order", "ikke", "meaning"].forEach(focus => {
      const seeds = FC.seedsFor(core, sel, focus); if (seeds.length < MIN) return;
      decks++;
      const where = `dealer L${sel.join("")} ${focus}`, fake = x => ({ seed: x, base: x.base });
      check(where, seeds, fake, seeds.length * 3, 0);
      check(where + " with misses", seeds, fake, Math.max(60, seeds.length * 2), 4);
      if (new Set(seeds.map(x => x.base)).size <= 16) small.push({ sel, focus, seeds });
    });
  }
  if (decks < 1900) bad("dealer", "only " + decks + " sets of lessons could be started, expected about 2000");
  // the same, with the real cards, for the sets that have the fewest sentences (these are the ones that used to run dry)
  if (small.length < 60) bad("dealer", "expected a good number of very small sets, found " + small.length);
  small.forEach(x => check(`dealer (real cards) L${x.sel.join("")} ${x.focus}`, x.seeds, s => FC.make(core, s), Math.max(48, x.seeds.length * 3), 5));
  // when only a few seeds can be made into cards at all, the dealer still deals them, however lately their sentence came
  {
    const all = FC.seedsFor(core, [2, 3], "mix"), only = all[0], d = FC.dealer(all, x => (x === only ? { seed: x, base: x.base } : null), {});
    for (let i = 0; i < 20; i++) if (!d.next()) { bad("dealer one card", "ran dry after " + i + " cards although one seed could still be made"); break; }
    const none = FC.dealer(all, () => null, {});
    if (none.next() !== null) bad("dealer one card", "dealt a card when none could be made");
  }
  // sentences that cannot be made into a card at all are passed over, and the spacing of the others still holds
  {
    const all = FC.seedsFor(core, [0, 1, 2, 3, 4, 5, 6, 7, 8], "mix"), bases = Array.from(new Set(all.map(x => x.base)));
    const dead = new Set(bases.filter((b, i) => i % 2 === 0)), alive = all.filter(x => !dead.has(x.base));
    check("dealer (half the sentences give no card)", all, x => (dead.has(x.base) ? null : { seed: x, base: x.base }), alive.length * 2, 0);
  }
  // a missed card comes back after a few cards even when the round is about to end (the next round is started first)
  [[0, 1, 2, 3, 4, 5, 6, 7, 8], [2, 3], [5], [1, 2, 3, 4]].forEach(sel => {
    const seeds = FC.seedsFor(core, sel, "mix");
    for (let trial = 0; trial < 12; trial++) {
      const d = FC.dealer(seeds, s => ({ seed: s, base: s.base }), {});
      let c, n = 0; do { c = d.next(); n++; } while (d.peek() > 1 && n < seeds.length * 4);
      if (d.peek() > 1) { bad("dealer again (round end)", "the round never came near its end"); return; }
      d.again(c);
      let back = -1; for (let i = 0; i < 24; i++) if (d.next().seed === c.seed) { back = i; break; }
      if (back < 2 || back > 12) { bad("dealer again (round end)", `L${sel.join("")}: a card missed near the end of a round came back after ${back} other cards (a few is right)`); return; }
    }
  });
  // a card missed on the very last card of a round does not come straight back
  const seeds = FC.seedsFor(core, [4], "ikke"), d = FC.dealer(seeds, s => ({ seed: s, base: s.base }), {});
  let c; for (let i = 0; i < seeds.length; i++) c = d.next();
  d.again(c); const nx = d.next();
  if (!nx || nx.seed === c.seed) bad("dealer again", "a card missed at the end of a round came straight back");
  console.log(`dealer: ${decks} sets of lessons and focus dealt for three rounds, ${small.length} of them with the real cards`);
}
// each focus must only give its own kind of card
{
  const all = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const d = FC.deck(core, all, "order", {});
  for (let i = 0; i < 120; i++) { const c = d.next(); if (!c || !(c.fam === "fix" || (c.fam === "order" && (c.rule === "adv" || c.rule === "sub" || c.rule === "v2")))) { bad("focus order", "got " + (c && c.fam + "/" + c.rule)); break; } }
  // Ikke: every single card in it is about not or never (alltid and ofte have their own place in Word order)
  const NEGTXT = /\b(ikke|aldri)\b|\bnot\b|\bnever\b|n't/i;
  let nIkke = 0;
  FC.seedsFor(core, all, "ikke").forEach(sd => {
    const c = FC.make(core, sd); if (!c) return; nIkke++;
    if (!NEGTXT.test([c.prompt, c.good, c.bad].join(" "))) bad("focus ikke", "no ikke or aldri in " + c.fam + " " + c.prompt + " / " + c.good + " / " + c.bad);
    if (c.fam === "order" && !/^(ikke|aldri)$/.test(sd.mut.adv)) bad("focus ikke", "an order card about " + sd.mut.adv);
  });
  if (nIkke < 150) bad("focus ikke", "only " + nIkke + " cards, the focus is too thin");
  const k = FC.deck(core, all, "ikke", {});
  for (let i = 0; i < 160; i++) { const c = k.next(); if (!c) { bad("focus ikke", "ran dry"); break; } }
  const m = FC.deck(core, all, "meaning", {});
  for (let i = 0; i < 120; i++) { const c = m.next(); if (!c || ["mean", "say", "word"].indexOf(c.fam) < 0) { bad("focus meaning", "got " + (c && c.fam)); break; } }
  // a focus that has nothing for a lesson gives an empty deck rather than a crash
  const e = FC.deck(core, [0], "order", {}); if (e.size !== 0 || e.next() !== null) bad("focus empty", "lesson 0 has no word-order cards, but the deck was not empty");
}
if (problems.length) { console.log(`\n${problems.length} PROBLEMS`); problems.slice(0, 40).forEach(p => console.log(" - " + p)); process.exit(1); }
console.log("\nNo problems found.");
