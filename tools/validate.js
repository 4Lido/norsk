// Run with:  node tools/validate.js
// Checks lesson data: structure, duplicate prompts, multiple choice, vocabulary coverage and a few grammar patterns.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
global.window = {};
const load = f => { const p = path.join(root, f); if (fs.existsSync(p)) require(p); return fs.existsSync(p); };
["lib.js", "vocab.js"].forEach(load);
const lessons = [];
for (let n = 0; n <= 12; n++) if (load(`lesson${n}.js`)) lessons[n] = window["LESSON" + n];
if (load("extras.js") && window.EXTRAS) for (const [k, v] of Object.entries(window.EXTRAS)) {
  const l = lessons[k]; if (!l) continue;
  for (const s of ["practice", "challenge"]) if (v[s]) l[s] = l[s].concat(v[s]);
}

const problems = [], notes = [];
const bad = (n, m) => problems.push(`L${n}: ${m}`);
const clean = s => s.toLowerCase().replace(/[.,!?:;“”"()—–-]/g, " ").replace(/\s+/g, " ").trim();
const toks = s => clean(s).split(" ").filter(Boolean);

// ---- vocabulary knowledge: token -> first lesson where it is taught
const known = new Map();
const learn = (t, l) => { t = t.toLowerCase(); if (!known.has(t) || known.get(t) > l) known.set(t, l); };
const FL = window.FORM_LESSON;
for (const e of window.VOCAB) {
  e.alts.forEach(a => toks(a).forEach(t => learn(t, e.l)));
  if (e.word) learn(e.word, e.l);
  e.forms.forEach((f, i) => {
    const fl = e.t === "n" ? Math.max(e.l, FL.n[Math.min(i, 2)]) : e.t === "a" ? Math.max(e.l, FL.a[0]) : e.l;
    f.split(/\/| or /).forEach(p => toks(p).forEach(t => { if (!/^\(/.test(t)) learn(t, fl); }));
  });
}
window.NAMES.forEach(n => learn(n, 0));
["å"].forEach(t => learn(t, 7));
const presentForms = new Set(window.VOCAB.filter(e => e.t === "v").flatMap(e => e.forms).filter(f => !/^\(/.test(f)));
["er", "har"].forEach(f => presentForms.add(f));

// ---- Norwegian words with two equally good English meanings: [pattern for the Norwegian word, the English words]
const TWINS = [{ no: /^snill(e|t)?$/, en: ["kind", "nice"] }];

// ---- per lesson checks
const prompts = new Map();
let total = 0;
lessons.forEach((L, n) => {
  if (!L) return;
  if (!Array.isArray(L.learn) || !Array.isArray(L.practice) || !Array.isArray(L.challenge)) return bad(n, "needs learn, practice and challenge arrays");
  L.learn.forEach((p, i) => { if (!p.t || !p.x || !Array.isArray(p.qs) || !p.qs.length) bad(n, `learn part ${i} incomplete`); });
  const qs = [...L.learn.flatMap(p => p.qs), ...L.practice, ...L.challenge];
  total += qs.length;
  const unknown = new Map();
  const check = (t, q) => {
    if (/^\d+$/.test(t) || t.length < 1) return;
    const l = known.get(t);
    if (l === undefined || l > n) { if (!unknown.has(t)) unknown.set(t, []); unknown.get(t).push(q.q.slice(0, 50)); }
  };
  for (const q of qs) {
    if (typeof q.q !== "string" || !q.q) { bad(n, "question without text"); continue; }
    if (q.write) { if (!q.m || !q.m.length) bad(n, "writing task without model: " + q.q); continue; }
    if (!Array.isArray(q.a) || !q.a.length || q.a.some(a => typeof a !== "string" || !a.trim())) { bad(n, "bad answers: " + q.q); continue; }
    if (q.o) {
      if (!q.o.includes(q.a[0])) bad(n, "mc correct answer not in options: " + q.q);
      if (new Set(q.o.map(clean)).size !== q.o.length) bad(n, "mc options not unique: " + q.q);
      if (q.o.length < 3) bad(n, "mc needs 3+ options: " + q.q);
    }
    const key = q.q, sig = JSON.stringify([...q.a].map(clean).sort());
    if (prompts.has(key) && prompts.get(key).sig !== sig) notes.push(`L${n}: same prompt with different accepted answers (also L${prompts.get(key).n}): ${key}`);
    prompts.set(key, { sig, n });
    // vocabulary coverage: Norwegian answers and Norwegian text in "Translate to English" prompts
    if (/^Translate to English: /.test(q.q)) toks(q.q.replace("Translate to English: ", "")).forEach(t => check(t, q));
    else if (!q.o) q.a.forEach(a => toks(a).forEach(t => check(t, q)));
    else q.o.forEach(a => /[æøå]|^[a-zA-Z]+$/.test(a) && !/[A-Z][a-z]+ [a-z]+ [a-z]+ [a-z]+/.test(a) && 0);
    // English words that are equally right for one Norwegian word: a "Translate to English" question that
    // accepts one of them must accept the others ("Han er snill" is "He is kind" and also "He is nice")
    if (/^Translate to English: /.test(q.q)) {
      const nor = toks(q.q.replace("Translate to English: ", ""));
      for (const tw of TWINS) if (nor.some(w => tw.no.test(w)))
        for (const x of tw.en) for (const y of tw.en)
          if (x !== y && q.a.some(a => new RegExp("\\b" + x + "\\b").test(a)) && !q.a.some(a => new RegExp("\\b" + y + "\\b").test(a)))
            bad(n, `accepts "${x}" but not "${y}": ${q.q}`);
      // "vil ha" is the set phrase for wanting a thing: no question may accept "will have" for it
      // (the wrong-answer popup tells people exactly that)
      if (nor.some((w, i) => w === "vil" && (nor[i + 1] === "ha" || (nor[i + 1] === "ikke" && nor[i + 2] === "ha"))) && q.a.some(a => /\bwill\b|'ll\b/i.test(a)))
        bad(n, `"vil ha" means "want", but this question accepts "will": ${q.q}`);
    }
    // grammar patterns in Norwegian answers
    if (!/^Translate to English: /.test(q.q) && !q.o) {
      const fix = q.q.match(/^Fix the sentence: (.*)$/);
      if (fix && q.a.some(a => clean(a) === clean(fix[1]))) bad(n, `"Fix the sentence" accepts the broken sentence: ${q.q}`);
      for (const a of q.a) {
        const t = toks(a);
        t.forEach((w, i) => { if (/^(kan|vil|må|skal)$/.test(w) && presentForms.has(t[i + 1]) && !/^(er|har)$/.test(t[i + 1]) === true && t[i + 1] !== "har") bad(n, `verb after modal should be base form: "${a}"`); });
        const isVerb = w => presentForms.has(w) || /^(kan|vil|må|skal)$/.test(w);
        const ms = a.toLowerCase().match(/\b(at|fordi|hvis|når) (jeg|du|han|hun|vi|dere|de|den|det) (\w+) (ikke|aldri|alltid|ofte|også|bare)\b/);
        if (ms && isVerb(ms[3])) bad(n, `adverb/ikke after the verb in a sub-clause: "${a}"`);
        const mo = a.toLowerCase().match(/\bsom (\w+) (ikke|aldri|alltid|ofte|også|bare)\b/);
        if (mo && isVerb(mo[1])) bad(n, `adverb/ikke after the verb in a som-clause: "${a}"`);
        const m = a.match(/\b(jeg|du|han|hun|vi|dere|de|den|det) ikke (\w+)/);
        if (m && (presentForms.has(m[2]) || /^(kan|vil|må|skal)$/.test(m[2])) && !/\b(at|fordi|hvis|som|når)\b/.test(a.slice(0, m.index))) bad(n, `"ikke" before the verb in a main clause: "${a}"`);
      }
    }
  }
  if (unknown.size) {
    const list = [...unknown.entries()].map(([t, qs]) => `${t} (${qs[0]})`);
    bad(n, `words not yet taught: ${list.join("; ")}`);
  }
  // part by part: a "Translate to English" or "Fix the sentence" prompt shows Norwegian cold, so it must not
  // contain a word that is new in this lesson and only taught by a LATER part (the Lesson 2 "han vil ikke sove" slip)
  if (n >= 1) {
    const noteToks = L.learn.map(p => new Set(toks(p.x.replace(/<[^>]+>/g, " "))));
    const textOf = q => [q.q, q.h || "", ...(Array.isArray(q.a) ? q.a : [])].filter(s => typeof s === "string");
    L.learn.forEach((p, i) => {
      const later = new Set(), seen = new Set();
      for (let j = i + 1; j < L.learn.length; j++) noteToks[j].forEach(t => later.add(t));
      for (let j = 0; j <= i; j++) noteToks[j].forEach(t => seen.add(t));
      for (let j = 0; j < i; j++) L.learn[j].qs.forEach(q => textOf(q).forEach(s => toks(s).forEach(t => seen.add(t))));
      p.qs.forEach(q => {
        const m = typeof q.q === "string" && q.q.match(/^(?:Translate to English|Fix the sentence): (.*)$/);
        if (m) {
          const early = [...new Set(toks(m[1]))].filter(t => known.get(t) === n && !seen.has(t) && later.has(t));
          if (early.length) bad(n, `part ${i + 1} (${p.t}) shows "${early.join(", ")}" before the part that teaches it: ${q.q}`);
        }
        textOf(q).forEach(s => toks(s).forEach(t => seen.add(t)));
      });
    });
  }
  // notes: bold Norwegian words should be known too (informational)
  if (n >= 4) {
    const nu = new Set();
    for (const p of L.learn) for (const m of p.x.matchAll(/<b>(.*?)<\/b>/g)) toks(m[1].replace(/<[^>]+>/g, "")).forEach(t => {
      if (/^-|-$|^\d/.test(t)) return; const l = known.get(t); if (l === undefined || l > n) nu.add(t);
    });
    if (nu.size) notes.push(`L${n} notes use words not in vocab: ${[...nu].join(" ")}`);
  }
  const cnt = a => a.filter(q => !q.write).length;
  console.log(`L${n}: learn ${L.learn.length} parts / ${L.learn.reduce((s, p) => s + p.qs.length, 0)} q, practice ${cnt(L.practice)}, challenge ${cnt(L.challenge)}, writing ${[...L.practice, ...L.challenge].filter(q => q.write).length}`);
});
// ---- Frøya's Trial: 40 typed questions, 28 from the lesson (all 40 for lesson 0) and 12 from earlier lessons
{
  const typed = L => [...L.challenge, ...L.practice, ...L.learn.flatMap(p => p.qs)].filter(q => !q.write && !q.o);
  const uniq = a => new Set(a.map(q => q.q)).size;
  lessons.forEach((L, n) => {
    if (!L) return;
    const own = uniq(typed(L)), hard = uniq(L.challenge.filter(q => !q.write && !q.o));
    const earlier = uniq(lessons.slice(0, n).filter(Boolean).flatMap(typed));
    if (own < (n === 0 ? 40 : 28)) bad(n, `trial needs ${n === 0 ? 40 : 28} typed questions from the lesson, has ${own}`);
    if (n > 0 && earlier < 12) bad(n, `trial needs 12 typed questions from earlier lessons, has ${earlier}`);
    if (hard < 10) notes.push(`L${n}: only ${hard} typed Challenge questions for the trial to lean on`);
  });
}
console.log(`${total} questions, ${window.VOCAB.length} vocabulary entries`);
notes.forEach(m => console.log("note: " + m));
if (problems.length) { console.log("\nPROBLEMS (" + problems.length + "):"); problems.forEach(p => console.log(" - " + p)); process.exitCode = 1; }
else console.log("No problems found.");
