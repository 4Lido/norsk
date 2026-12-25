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
console.log(`${total} wrong answers tried, ${errors} errors, ${empty} with no explanation, ${generic} generic`);
[...samples.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).forEach(([k, v]) => console.log(String(v).padStart(5), k));
if (errors || empty) process.exitCode = 1;
