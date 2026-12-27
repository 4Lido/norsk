// Run with:  node tools/fuzz.js
// Feeds deliberately wrong answers to the explain engine and checks that it never throws and always says something.
const path = require("path");
global.window = {};
const R = f => require(path.join(__dirname, "..", f));
["lib.js", "vocab.js", "engine.js"].forEach(R);
for (let n = 0; n <= 8; n++) R(`lesson${n}.js`);
const E = window.ENGINE;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];
const pool = [...new Set([...window.ENGINE.TOK.keys()])].filter(t => t.length > 1);
let total = 0, generic = 0, empty = 0, errors = 0;
const samples = new Map();
for (let n = 0; n <= 8; n++) {
  const L = window["LESSON" + n];
  const qs = [...L.learn.flatMap(p => p.qs), ...L.practice, ...L.challenge].filter(q => !q.write && !q.o);
  for (const q of qs) {
    const t = E.toks(q.a[0]); if (t.length < 2) continue;
    const variants = [];
    const drop = Math.floor(rnd() * t.length); variants.push(t.filter((_, i) => i !== drop).join(" "));
    const i = Math.floor(rnd() * (t.length - 1)); const sw = [...t]; [sw[i], sw[i + 1]] = [sw[i + 1], sw[i]]; variants.push(sw.join(" "));
    const rep = [...t]; rep[Math.floor(rnd() * t.length)] = pick(pool); variants.push(rep.join(" "));
    const dup = [...t]; dup.splice(Math.floor(rnd() * t.length), 0, pick(["ikke", "en", "å", "den", "og", pick(pool)])); variants.push(dup.join(" "));
    variants.push(t.map(w => w.replace(/[æøå]/g, m => ({ æ: "ae", ø: "o", å: "a" }[m]))).join(" "));
    for (const v of variants) {
      if (E.isCorrect(q, v)) continue;
      total++;
      try {
        const r = E.explain(q, v);
        const html = E.diffHtml(q, v, r);
        if (typeof html !== "string") throw new Error("diff not a string");
        if (r.gloss || /^Translate to English/.test(q.q)) E.glossHtml(E.toks(q.q.replace(/^Translate to English: /, "")));
        if (!r.lines.length && !/^Translate to English/.test(q.q)) empty++;
        if (r.lines.some(l => /^Compare each word/.test(l))) generic++;
        const key = r.lines[0] ? r.lines[0].replace(/“[^”]*”/g, "“…”").slice(0, 70) : "(none)";
        samples.set(key, (samples.get(key) || 0) + 1);
      } catch (e) { errors++; console.log("ERROR", n, q.q, "|", v, e.message); }
    }
  }
}
// Known cases: a few wrong answers have one specific explanation that has to keep showing up (or keep staying away).
const allQs = [];
for (let n = 0; n <= 8; n++) { const L = window["LESSON" + n]; allQs.push(...[...L.learn.flatMap(p => p.qs), ...L.practice, ...L.challenge]); }
const WILLHAVE = /^“vil ha” means “want”.*not “will have”\.$/;
const CASES = [
  // [question starts with, typed, "line" = some line must match the regex / "none" = no line may match it / "accepted", regex, topic]
  ["Translate to English: Jeg vil ha en katt", "i will have a cat", "line", WILLHAVE, [2, 3]],
  ["Translate to English: Jeg vil ha en katt", "i'll have a cat", "line", WILLHAVE, [2, 3]],
  ["Translate to English: Jeg vil ha en katt", "ill have a cat", "line", WILLHAVE, [2, 3]],
  ["Translate to English: Barnet vil ha et eple", "the child will have an apple", "line", WILLHAVE, [2, 3]],
  ["Translate to English: Ola vil ha pizza", "ola will have pizza", "line", WILLHAVE, [2, 3]],
  ["Translate to English: Jeg vil ha en katt", "i want a cat", "accepted"],
  ["Translate to English: Jeg vil ha en katt", "i want to have a cat", "accepted"],
  ["Translate to English: Jeg vil ha en katt", "i want have a cat", "none", /not in the Norwegian sentence/],
  ["Translate to English: Jeg vil sove.", "i will sleep", "accepted"],
  ["Translate to English: Du vil ikke spise fisk", "you will not eat fish", "accepted"],
  ["Translate to English: Jeg vil sove.", "i will eat", "none", /vil ha/],
];
for (const [start, typed, kind, re, topic] of CASES) {
  const q = allQs.find(x => x.q.startsWith(start));
  if (!q) { errors++; console.log("CASE: no question starts with", start); continue; }
  const ex = E.explain(q, typed);
  const lines = ex.lines.map(l => l.replace(/<[^>]+>/g, ""));
  let why = "";
  if (kind === "accepted" && !E.isCorrect(q, typed)) why = "should be accepted";
  if (kind !== "accepted" && E.isCorrect(q, typed)) why = "should not be accepted";
  if (kind === "line" && !lines.some(l => re.test(l))) why = "expected line missing, got: " + JSON.stringify(lines);
  if (kind === "line" && !why && JSON.stringify(ex.topic) !== JSON.stringify(topic)) why = "wrong re-read topic: " + JSON.stringify(ex.topic);
  if (kind === "none" && lines.some(l => re.test(l))) why = "unwanted line: " + JSON.stringify(lines);
  if (why) { errors++; console.log("CASE FAILED:", start, "|", typed, "|", why); }
}
console.log(`${total} wrong answers tried, ${errors} errors, ${empty} with no explanation, ${generic} generic, ${CASES.length} known cases checked`);
[...samples.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).forEach(([k, v]) => console.log(String(v).padStart(5), k));
if (errors || empty) process.exitCode = 1;
