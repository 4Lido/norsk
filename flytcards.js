// NORSK Flyt, part 1: the cards. Pure functions, no DOM, so they can be tested in Node (tools/flyt-cards.js).
//
// A card is one quick two-way choice: a prompt, and two answers of which exactly one is right. Nothing is written
// twice: every card is made from the course itself.
//   mean   What does this Norwegian sentence mean?         wrong: an English sentence that means something else
//   say    Which Norwegian sentence says this?             wrong: a close Norwegian sentence that means something else
//   order  Which sentence has the right word order?        wrong: the sentence with a word moved, see MUTATIONS
//   fix    Which is right?                                 the course's "Fix the sentence" questions: the broken one is the wrong answer
//   mc     the course's multiple-choice questions          one of the course's own wrong answers
//   word   a vocabulary word and what it means
// A wrong answer is only ever (1) written by the course, (2) a sentence the course says means something else,
// or (3) a change that is wrong in every context (the four rules in MUTATIONS). A choice that could also be right
// (two English translations that mean the same, two sentences that share a translation) is never offered.
(function () {
  "use strict";
  const E = window.ENGINE;
  if (!E) return;
  const { clean, toks, lev } = E;
  const VOCAB = window.VOCAB || [], NAMES = window.NAMES || [];
  let R = Math.random;                                         // the tests swap in a seeded generator
  const pick = a => a[Math.floor(R() * a.length)];
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; };
  const LET = "A-Za-zÆØÅæøå";
  const H = x => E.esc(String(x));                           // text from the course goes into explanations as HTML, so it is escaped

  // ---------- how a sentence looks on a card ----------
  const NAMELC = new Map(NAMES.map(n => [n.toLowerCase(), n]));
  const PROPER = new Map();                                    // english proper nouns, learned from the course's own sentences
  const stripEnd = s => String(s).trim().replace(/[.!?…]+$/, "").trim();
  const wordsOf = s => stripEnd(s).split(/\s+/).filter(Boolean);
  const WORD = new RegExp("^([^" + LET + "]*)([" + LET + "][" + LET + "'’]*)(.*)$");
  // No final full stop, a capital letter to start, names with capitals, "I" in English.
  function show(s, lang) {
    if (lang === "no") s = String(s).replace(/[,;:]/g, "");  // the course never tests commas, so a comma must not give the answer away
    const out = wordsOf(s).map(w => {
      const m = w.match(WORD); if (!m) return w;
      let core = m[2]; const lc = core.toLowerCase();
      if (NAMELC.has(lc)) core = NAMELC.get(lc);
      else if (lang === "en" && /^i('(m|ll|ve|d))?$/.test(lc)) core = "I" + core.slice(1);
      else if (lang === "en" && PROPER.has(lc)) core = PROPER.get(lc);
      return m[1] + core + m[3];
    });
    if (out.length) out[0] = out[0].replace(new RegExp("[" + LET + "]"), c => c.toUpperCase());
    return out.join(" ");
  }
  function learnProper(sentence) {
    let start = true;
    wordsOf(sentence + " ").forEach(w => {
      const m = w.match(WORD);
      if (m && !start && /^[A-Z][a-z]+$/.test(m[2]) && !NAMELC.has(m[2].toLowerCase())) PROPER.set(m[2].toLowerCase(), m[2]);
      start = /[.!?]$/.test(w);
    });
  }

  // ---------- English words the course treats as the same (kind / nice), learned from its own answer lists ----------
  const SYN = new Map();
  const root = w => { while (SYN.has(w) && SYN.get(w) !== w) w = SYN.get(w); return w; };
  function learnSynonyms(answers) {
    const t = answers.map(a => clean(a).split(" "));
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
      if (t[i].length !== t[j].length) continue;
      const d = []; t[i].forEach((w, k) => { if (w !== t[j][k]) d.push(k); });
      if (d.length !== 1) continue;
      const x = t[i][d[0]], y = t[j][d[0]];
      if (x.length < 3 || y.length < 3 || /'/.test(x + y) || lev(x, y) <= 1) continue;
      const rx = root(x), ry = root(y); if (rx !== ry) SYN.set(rx, ry); if (!SYN.has(ry)) SYN.set(ry, ry);
    }
  }
  const canon = s => clean(s).split(" ").map(root).join(" ");

  // ---------- Norwegian word lists, all taken from the vocabulary ----------
  const PRON = new Set(["jeg", "du", "han", "hun", "vi", "dere", "de", "den", "det"]);
  const MODAL = ["kan", "vil", "må", "skal"];
  const ADV = ["ikke", "aldri", "alltid", "ofte"];
  const SUBORD = new Set(["at", "fordi", "hvis", "når", "som", "mens", "om", "før", "etter", "da", "hva", "hvor", "hvem", "hvorfor", "hvilken", "hvilket", "hvilke", "hvordan"]);
  const POSS = new Set(["min", "mi", "mitt", "mine", "din", "di", "ditt", "dine", "hans", "hennes", "vår", "vårt", "våre", "deres", "sin", "si", "sitt", "sine"]);
  const FRONT = [["i", "dag"], ["i", "morgen"], ["hver", "dag"], ["nå"], ["her"], ["der"], ["hjemme"]];
  const FIN = new Set(MODAL), BASE = new Map(), NOUN = new Map(), NOUNFORMS = new Set();
  VOCAB.forEach(v => {
    if (v.t === "v" && v.forms && v.forms[0] && v.forms[0] !== "(modal)") { FIN.add(v.forms[0]); BASE.set(v.no, v.forms[0]); }
    if (v.t === "n" && v.word) {
      NOUN.set(v.word, v.art || []); NOUNFORMS.add(v.word);
      (v.forms || []).forEach(f => f.split("/").forEach(x => NOUNFORMS.add(x)));
    }
  });
  const plain = w => /^[a-zæøå]+$/i.test(w);

  // ---------- MUTATIONS: a sentence with one change that is wrong in every context ----------
  // Each returns [{ raw: [words], rule, why }]. They only touch plain statements (never questions), and only the
  // positions the course teaches, so a change can never turn one correct sentence into another correct one.
  const low1 = w => NAMELC.has(clean(w)) || /^I$/.test(w) ? w : w.charAt(0).toLowerCase() + w.slice(1);
  const swapAt = (raw, i, j) => { const r = raw.slice(); const t = r[i]; r[i] = r[j]; r[j] = t; return r; };
  // 1. ikke, aldri, alltid or ofte put in front of the verb of a main clause.
  function mutAdv(raw, cl) {
    const out = [];
    if (/\?$/.test(raw[raw.length - 1])) return out;
    for (let i = 2; i < raw.length; i++) {
      if (!ADV.includes(cl[i]) || !FIN.has(cl[i - 1]) || !plain(raw[i]) || !plain(raw[i - 1])) continue;
      let start = 0;
      for (let j = i - 2; j >= 0; j--) if (cl[j] === "og" || cl[j] === "men" || /[,;]$/.test(raw[j])) { start = j + 1; break; }
      const span = cl.slice(start, i - 1), last = span[span.length - 1];
      if (span.length < 1 || span.length > 3) continue;
      if (!(PRON.has(last) || NAMELC.has(last) || POSS.has(last) || NOUNFORMS.has(last))) continue;
      if (span.some(w => SUBORD.has(w) || ADV.includes(w) || (FIN.has(w) && w !== last))) continue;
      out.push({ raw: swapAt(raw, i - 1, i), rule: "adv", adv: cl[i], why: `<b>${cl[i]}</b> goes right after the verb: <b>${cl[i - 1]} ${cl[i]}</b>.` });
      break;
    }
    return out;
  }
  // 2. A verb after kan, vil, må or skal in its present form instead of the base form.
  function mutModal(raw, cl) {
    const out = [];
    for (let i = 0; i < raw.length - 1; i++) {
      if (!MODAL.includes(cl[i])) continue;
      const m = raw[i + 1].match(/^([a-zæøå]+)([.!?,;]*)$/i);
      if (!m || !BASE.has(m[1].toLowerCase())) continue;
      const pres = BASE.get(m[1].toLowerCase()); if (pres === m[1].toLowerCase()) continue;
      const r = raw.slice(); r[i + 1] = pres + m[2];
      out.push({ raw: r, rule: "modal", why: `After <b>${cl[i]}</b> the verb stays in its base form: <b>${cl[i]} ${m[1].toLowerCase()}</b>.` });
      break;
    }
    return out;
  }
  // 3. The verb stays second: after "i dag", "nå", "her" ... the verb comes before the subject.
  function mutV2(raw, cl) {
    const out = [];
    for (const f of FRONT) {
      if (f.some((w, k) => cl[k] !== w)) continue;
      const k = f.length;
      if (FIN.has(cl[k]) && (PRON.has(cl[k + 1]) || NAMELC.has(cl[k + 1])) && plain(raw[k]) && plain(raw[k + 1]))
        out.push({ raw: swapAt(raw, k, k + 1), rule: "v2", why: `The verb comes second, so after <b>${f.join(" ")}</b> it goes before the subject: <b>${raw.slice(0, k + 2).map(low1).join(" ")}</b>.` });
    }
    return out;
  }
  // 4. en or et with the wrong kind of noun.
  function mutArt(raw, cl) {
    const out = [];
    for (let i = 0; i < raw.length - 1; i++) {
      if (!["en", "ei", "et"].includes(cl[i]) || !NOUN.has(cl[i + 1]) || !plain(raw[i]) || !plain(raw[i + 1])) continue;
      const art = NOUN.get(cl[i + 1]);
      if (!art.includes(cl[i]) || (art.includes("et") && art.length > 1)) continue;
      const wrong = art.includes("et") ? "en" : "et", r = raw.slice(); r[i] = wrong;
      const kind = art.includes("et") ? "an et-word" : art.includes("ei") ? "an ei-word (it can also take en, never et)" : "an en-word";
      out.push({ raw: r, rule: "art", why: `<b>${cl[i + 1]}</b> is ${kind}: <b>${art[0]} ${cl[i + 1]}</b>.` });
      break;
    }
    return out;
  }
  // 5. In a sub-clause (after at, fordi, hvis, når, som ...) ikke and its friends go BEFORE the verb.
  function mutSub(raw, cl) {
    const out = [];
    for (let i = 2; i < raw.length - 1; i++) {
      if (!ADV.includes(cl[i]) || !FIN.has(cl[i + 1]) || !plain(raw[i]) || !plain(raw[i + 1])) continue;
      let c = -1;
      for (let j = i - 1; j >= Math.max(0, i - 4); j--) if (["at", "fordi", "hvis", "når", "som", "mens"].includes(cl[j])) { c = j; break; }
      if (c < 0) continue;
      const span = cl.slice(c + 1, i);
      if (cl[c] !== "som" && !(span.length >= 1 && (PRON.has(span[span.length - 1]) || NAMELC.has(span[span.length - 1]) || NOUNFORMS.has(span[span.length - 1])))) continue;
      if (span.some(w => FIN.has(w) || ADV.includes(w))) continue;
      out.push({ raw: swapAt(raw, i, i + 1), rule: "sub", adv: cl[i], why: `In a sub-clause <b>${cl[i]}</b> goes before the verb: <b>${cl[i]} ${cl[i + 1]}</b>.` });
      break;
    }
    return out;
  }
  const mutateNo = sentence => {
    const raw = wordsOf(sentence), cl = raw.map(clean);
    return [].concat(mutAdv(raw, cl), mutSub(raw, cl), mutModal(raw, cl), mutV2(raw, cl), mutArt(raw, cl));
  };

  // ---------- English changes that are always wrong: another pronoun, the opposite negation ----------
  const SUBJ_AT = /(^|, | and | but )(He|She|We|They|You|he|she|we|they|you)\b/;
  const NOPRON = { he: "han", she: "hun", we: "vi", they: "de", you: "du or dere" };
  const third = v => v === "have" ? "has" : /(s|x|z|ch|sh|o)$/.test(v) ? v + "es" : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + "ies" : v + "s";
  function mutEN(en) {
    const out = [], m = en.match(SUBJ_AT);
    if (m) {
      const w = m[2], lc = w.toLowerCase(), cap = w[0] === w[0].toUpperCase();
      const to = lc === "he" ? "she" : lc === "she" ? "he" : pick(["we", "they", "you"].filter(x => x !== lc));
      out.push({ text: en.replace(SUBJ_AT, (all, pre) => pre + (cap ? to[0].toUpperCase() + to.slice(1) : to)), why: `<b>${NOPRON[lc]}</b> is “${lc}”, <b>${NOPRON[to]}</b> is “${to}”.` });
    }
    let n = null, why = "";
    if (/\b(is|are|am) not\b/.test(en)) { n = en.replace(/\b(is|are|am) not\b/, "$1"); why = "<b>ikke</b> makes it negative, so it needs “not”."; }
    else if (/\bcannot\b/.test(en)) { n = en.replace(/\bcannot\b/, "can"); why = "<b>ikke</b> makes it negative, so it needs “cannot”."; }
    else if (/\bwill not\b/.test(en)) { n = en.replace(/\bwill not\b/, "will"); why = "<b>ikke</b> makes it negative, so it needs “not”."; }
    else if (/\bdoes not (\w+)/.test(en)) { n = en.replace(/\bdoes not (\w+)/, (a, v) => third(v)); why = "<b>ikke</b> makes it negative, so it needs “does not”."; }
    else if (/\bdo not (\w+)/.test(en)) { n = en.replace(/\bdo not (\w+)/, (a, v) => v); why = "<b>ikke</b> makes it negative, so it needs “do not”."; }
    else if (!/\b(not|never|no)\b|n't/.test(en)) {
      if (/\b(is|are|am)\b/.test(en)) n = en.replace(/\b(is|are|am)\b/, "$1 not");
      else if (/\bcan\b/.test(en)) n = en.replace(/\bcan\b/, "cannot");
      why = "There is no <b>ikke</b> in the Norwegian, so it is not negative.";
    }
    if (n && n !== en) out.push({ text: n, why });
    return out;
  }

  // ---------- the course's sentences, as pairs ----------
  const NOFUNC = new Set(["jeg", "du", "han", "hun", "vi", "dere", "de", "er", "har", "og", "men", "ikke", "hva", "hvor", "hvem", "hvorfor", "kan", "vil", "en", "et", "ei", "den", "det", "på", "til", "fra", "med", "som", "at", "fordi", "hvis", "ja", "nei"]);
  const englishish = s => { const t = toks(s); return t.length && !/[æøå]/i.test(s) && !t.some(w => NOFUNC.has(w)) && !/\b(answer|type|write|word|words|sentence|start|join|make|put|add|fill)\b/i.test(s); };
  const okLen = (s, max) => s.length >= 1 && s.length <= max && !/[…_()]|undefined|NaN/.test(s);

  function build(items) {
    const seen = new Set(), pairs = new Map(), fixes = [], mcs = [];
    (items || []).forEach(({ q, n }) => {
      if (!q || q.write || !q.a || !q.a.length || seen.has(q.q)) return;
      seen.add(q.q);
      if (q.o) { if (q.a[0] && q.o.length >= 2) mcs.push({ q, n }); return; }
      let m, no = null, en = null, dir = null;
      if ((m = q.q.match(/^Translate to English: ([\s\S]+)$/))) { no = m[1]; dir = "tE"; learnSynonyms(q.a); }
      else if ((m = q.q.match(/^Translate to Norwegian: ([\s\S]+)$/))) { en = m[1]; dir = "tN"; }
      else if ((m = q.q.match(/^Fix the sentence: ([\s\S]+)$/))) { fixes.push({ q, n, bad: m[1] }); return; }
      else if (q.q.indexOf(":") < 0 && englishish(q.q)) { en = q.q; dir = "tN"; }
      else return;
      const primary = dir === "tE" ? no : q.a[0], key = clean(primary);
      let p = pairs.get(key);
      if (!p) { p = { key, n, noNat: null, noLow: null, enNat: null, enLow: null, noAlts: new Set(), enAlts: new Set(), qE: null, qN: null }; pairs.set(key, p); }
      p.n = Math.min(p.n, n);
      if (dir === "tE") { p.noNat = no; p.qE = q; q.a.forEach(a => p.enAlts.add(clean(a))); if (!p.enLow) p.enLow = q.a[0]; p.noAlts.add(clean(no)); }
      else { p.enNat = en; p.qN = q; q.a.forEach(a => p.noAlts.add(clean(a))); if (!p.noLow) p.noLow = q.a[0]; p.enAlts.add(clean(en)); if (!/["“”]/.test(en)) learnProper(en); }
    });
    // every pair gets its shown texts; the ones that would not fit a card, or are only half known, are dropped
    const list = [];
    pairs.forEach(p => {
      if (!(p.noNat || p.noLow) || !(p.enNat || p.enLow)) return;
      p.no = show(p.noNat || p.noLow, "no"); p.en = show(p.enNat || p.enLow, "en");
      p.noTok = toks(p.noNat || p.noLow);
      p.enCanon = new Set([...p.enAlts].map(canon));
      if (!okLen(p.no, 58) || !okLen(p.en, 58) || p.noTok.length > 10 || /[.!?] [A-ZÆØÅ]/.test(p.enNat || p.enLow || "")) return;
      p.muts = mutateNo(p.noNat || p.noLow).filter(mu => mu.rule !== "art" || p.n >= 3).map(mu => ({ raw: mu.raw, rule: mu.rule, adv: mu.adv, why: mu.why }));
      list.push(p);
    });
    const good = new Set();                                  // everything the course accepts as Norwegian, to keep a "wrong" sentence from being a right one
    (items || []).forEach(({ q }) => { if (q && q.a && !q.o && !/^Translate to English/.test(q.q)) q.a.forEach(a => good.add(clean(a))); });
    list.forEach(p => { p.muts = p.muts.filter(mu => !good.has(clean(mu.raw.join(" ")))); });
    const byNo = new Map(list.map(p => [clean(p.noNat || p.noLow), p]));
    const words = VOCAB.filter(v => v.no && v.en && v.eAlts && v.eAlts.length && !/^(en|ei|et|å)$/.test(v.no));
    return { pairs: list, fixes, mcs, words, byNo, good, items };
  }

  // ---------- making one card from a seed ----------
  const FAM = { mean: "What does it mean?", say: "Say it in Norwegian", order: "Which is right?", fix: "Which is right?", mc: "", word: "What does it mean?" };
  // What kind of thing a card is, so a wrong answer looks like a real near-miss ("en gutt" beside "en mann", never "ha det").
  const QWORD = new Set(["hva", "hvor", "hvem", "hvorfor", "hvordan", "når", "hvilken", "hvilket", "hvilke"]);
  const shapeOf = tk => {
    if (tk.length >= 3) return "sentence";
    if (/^(en|ei|et)$/.test(tk[0]) && tk.length === 2) return "art";
    if (tk.length === 1) return NOUNFORMS.has(tk[0]) ? "noun" : PRON.has(tk[0]) ? "pron" : "word";
    return FIN.has(tk[0]) || QWORD.has(tk[0]) ? "question" : "short";
  };
  const nearest = (core, p, k) => {
    const sc = [], sh = shapeOf(p.noTok);
    core.pairs.forEach(o => {
      if (o === p || o.n > p.n) return;
      const d = lev(p.noTok, o.noTok); if (d <= 0) return;
      sc.push([d + (shapeOf(o.noTok) === sh ? 0 : 2.5) + Math.abs(o.noTok.length - p.noTok.length) * 0.4 + R() * 0.9, o]);
    });
    return sc.sort((a, b) => a[0] - b[0]).slice(0, k).map(x => x[1]);
  };
  const sameMeaning = (p, o) => [...p.enCanon].some(x => o.enCanon.has(x));
  const plainLines = (q, text) => { try { const ex = E.explain(q, text, q.q); return ex.lines.slice(0, 2).join(" "); } catch (e) { return ""; } };

  // Two vocabulary entries that could both be the answer: the same English, or one inside the other ("to be" in "to be called").
  // The same word with different notes in brackets ("it (et-words)" and "it (en-words and ei-words)") is a fair contrast.
  const bare = x => clean(String(x).replace(/\s*\([^)]*\)/g, ""));
  const inside = (x, y) => (" " + y + " ").indexOf(" " + x + " ") >= 0 || (" " + x + " ").indexOf(" " + y + " ") >= 0;
  const sharesMeaning = (a, b) => a.eAlts.some(x => b.eAlts.some(y => {
    if (clean(x) === clean(y)) return true;
    const bx = bare(x), by = bare(y);
    if (bx === by && /\(/.test(x) && /\(/.test(y)) return false;
    return inside(bx, by);
  }));

  function make(core, seed) {
    const base = { fam: seed.fam, kicker: FAM[seed.fam], sub: "", lesson: seed.n, key: seed.key, base: seed.base, src: null, seed };
    if (seed.fam === "mean" || seed.fam === "say" || seed.fam === "order") {
      const p = seed.p;
      if (seed.fam === "mean") {
        const close = k => nearest(core, p, k).filter(o => !sameMeaning(p, o)).map(o => ({ text: o.en, why: H(`“${o.en}” would be ${o.no}.`) }));
        const fair = c => { const t = clean(c.text); return t && !p.enAlts.has(t) && !p.enCanon.has(canon(c.text)) && !(p.qE && E.isCorrect(p.qE, c.text)); };
        const mut = mutEN(p.en).filter(fair);
        const cands = (mut.length && R() < 0.55 ? mut : []).concat(shuffle(close(2).filter(fair)), shuffle(close(6).filter(fair)), mut);
        const bad = cands[0];
        if (!bad) return null;
        return Object.assign(base, { prompt: p.no, lang: "no", good: p.en, bad: bad.text, flash: `${p.no} = ${p.en}`, why: bad.why, src: p.qE || p.qN });
      }
      if (seed.fam === "say") {
        const fair = o => !sameMeaning(p, o) && !p.noAlts.has(clean(o.noNat || o.noLow)) && !(p.qN && E.isCorrect(p.qN, o.noNat || o.noLow));
        const o = shuffle(nearest(core, p, 2).filter(fair))[0] || shuffle(nearest(core, p, 6).filter(fair))[0];
        if (!o) return null;
        return Object.assign(base, { prompt: p.en, lang: "en", good: p.no, bad: o.no, flash: `${p.en} = ${p.no}`, why: H(`${o.no} means “${o.en}”.`), src: p.qN || p.qE });
      }
      const mu = seed.mut, bad = show(mu.raw.join(" "), "no");
      if (clean(bad) === clean(p.no)) return null;
      return Object.assign(base, { prompt: p.en, lang: "en", good: p.no, bad, flash: p.no, why: mu.why, rule: mu.rule, src: p.qN || p.qE });
    }
    if (seed.fam === "fix") {
      const q = seed.q, bad = show(seed.bad, "no"), good = show(q.a[0], "no");
      if (clean(bad) === clean(good) || q.a.some(a => clean(a) === clean(seed.bad))) return null;
      const known = core.byNo.get(clean(q.a[0]));
      const lines = plainLines(q, seed.bad);
      return Object.assign(base, { kicker: known ? FAM.fix : "Fix the sentence", prompt: known ? known.en : "Which one is right?", lang: "en", good, bad, flash: good, why: q.w || lines || H(good), src: q });
    }
    if (seed.fam === "mc") {
      const q = seed.q, good = q.a[0], bads = q.o.filter(o => clean(o) !== clean(good));
      if (!bads.length) return null;
      return Object.assign(base, { prompt: q.q, lang: "en", good, bad: pick(bads), flash: good, why: q.w || H(good), src: q });
    }
    // word
    const v = seed.v, flip = R() < 0.5;
    const others = core.words.filter(o => o !== v && o.t === v.t && o.l <= v.l && !sharesMeaning(v, o) && clean(o.no) !== clean(v.no));
    const pool = others.length ? others : core.words.filter(o => o !== v && o.t !== v.t && !sharesMeaning(v, o) && clean(o.no) !== clean(v.no));
    if (!pool.length) return null;
    const o = pick(pool), no = show(v.no, "no"), ono = show(o.no, "no"), en = show(v.en, "en"), oen = show(o.en, "en");
    if (clean(en) === clean(oen)) return null;
    return Object.assign(base, flip
      ? { kicker: FAM.word, prompt: no, lang: "no", good: en, bad: oen, flash: `${no} = ${en}`, why: H(`“${oen}” is ${ono}.`) }
      : { kicker: "Say it in Norwegian", prompt: en, lang: "en", good: no, bad: ono, flash: `${en} = ${no}`, why: H(`${ono} means “${oen}”.`) });
  }

  // ---------- which cards a set of lessons can make ----------
  const WEIGHT = { mean: 1, say: 1, order: 1.5, fix: 1.6, mc: 1.2, word: 0.9 };
  const RULEW = { adv: 1.25, sub: 1.2, v2: 1.1, modal: 0.8, art: 0.6 };      // the position rules matter most, so they come up most
  const NEG = new Set(["ikke", "aldri"]);
  const hasNeg = txt => toks(txt).some(w => NEG.has(w));
  const isReorder = (a, b) => clean(a) !== clean(b) && toks(a).slice().sort().join(" ") === toks(b).slice().sort().join(" ");
  // Mix: everything. Word order: where ikke, aldri, alltid, ofte and the verb go. Ikke: only cards about not / never (not alltid or ofte). Meaning: what sentences and words mean.
  const FOCUS = {
    mix: () => true,
    order: s => (s.fam === "order" && (s.mut.rule === "adv" || s.mut.rule === "sub" || s.mut.rule === "v2")) || (s.fam === "fix" && isReorder(s.q.a[0], s.bad)),
    ikke: s => s.fam === "order" ? (s.mut.rule === "adv" || s.mut.rule === "sub") && NEG.has(s.mut.adv) : s.fam === "mean" || s.fam === "say" ? hasNeg(s.p.noNat || s.p.noLow) : s.fam === "fix" ? hasNeg(s.q.a[0]) : s.fam === "mc" ? hasNeg(s.q.q + " " + s.q.a[0]) : false,
    meaning: s => s.fam === "mean" || s.fam === "say" || s.fam === "word"
  };
  function seedsFor(core, sel, focus) {
    const has = n => sel.indexOf(n) >= 0, test = FOCUS[focus || "mix"] || FOCUS.mix, all = [];
    core.pairs.forEach(p => {
      if (!has(p.n)) return;
      all.push({ fam: "mean", key: "mean:" + p.key, base: p.key, p, n: p.n, w: WEIGHT.mean });
      all.push({ fam: "say", key: "say:" + p.key, base: p.key, p, n: p.n, w: WEIGHT.say });
      p.muts.forEach((mu, i) => all.push({ fam: "order", key: "order:" + p.key + ":" + i, base: p.key, p, mut: mu, n: p.n, w: WEIGHT.order * (RULEW[mu.rule] || 1) }));
    });
    core.fixes.forEach(f => { if (has(f.n)) all.push({ fam: "fix", key: "fix:" + f.q.q, base: clean(f.q.a[0]), q: f.q, bad: f.bad, n: f.n, w: WEIGHT.fix }); });
    core.mcs.forEach(f => { if (has(f.n)) all.push({ fam: "mc", key: "mc:" + f.q.q, base: "mc:" + f.q.q, q: f.q, n: f.n, w: WEIGHT.mc }); });
    const top = Math.max.apply(null, sel);
    core.words.forEach(v => { if (has(v.l)) all.push({ fam: "word", key: "word:" + v.no, base: "word:" + v.no, v, n: v.l, maxLesson: top, w: WEIGHT.word }); });
    return all.filter(test);
  }
  const count = (core, sel, focus) => { const c = { total: 0 }; seedsFor(core, sel, focus).forEach(s => { c.total++; c[s.fam] = (c[s.fam] || 0) + 1; }); return c; };

  // ---------- a deck: a never-ending, shuffled supply of cards ----------
  // The cards are dealt in shuffled rounds, and when a round is used up the next one starts, so a run never runs dry.
  // Nothing repeats until everything has been seen. The same sentence is kept apart from itself by up to 8 cards (never more than
  // half of the sentences there are, so a very small set still keeps moving). A missed card comes back a few cards later.
  // The right answer is on the left or the right at random, never more than three times in a row.
  // dealer() is only the dealing: it is given the seeds and the function that turns a seed into a card.
  function dealer(seeds, makeCard, o) {
    o = o || {};
    const mistakes = o.mistakes || new Set(), recent = [], sides = [];
    const gap = Math.min(8, Math.floor(new Set(seeds.map(s => s.base)).size / 2));
    let bag = [], lastSeed = null;
    const srcKeys = s => s.q ? [s.q.q] : s.p ? [s.p.qN, s.p.qE].filter(Boolean).map(q => q.q) : [];
    const weighted = () => seeds.map(s => ({ s, k: Math.pow(R(), 1 / (s.w * (srcKeys(s).some(k => mistakes.has(k)) ? 3 : 1))) })).sort((a, b) => b.k - a.k).map(x => x.s);
    // a card that was just missed may come back sooner than its sentence otherwise could, but never as the very next card
    const ready = s => (s.retry ? s !== lastSeed : recent.indexOf(s.base) < 0);
    // a new shuffle of whatever is not already waiting in the bag (and not the one card being put back by hand)
    const fresh = skip => { const have = new Set(bag); return weighted().filter(s => s !== skip && !have.has(s)); };
    const side = () => {
      const last = sides.slice(-3);
      const side = last.length === 3 && last.every(x => x === last[0]) ? (last[0] === "L" ? "R" : "L") : (R() < 0.5 ? "L" : "R");
      sides.push(side); return side;
    };
    const take = s => {
      s.retry = false;
      const c = makeCard(s); if (!c) return null;
      recent.push(s.base); if (recent.length > gap) recent.shift();
      lastSeed = s;
      c.goodSide = side();
      c.gold = R() < 0.1;
      return c;
    };
    return {
      size: seeds.length,
      next() {
        if (!seeds.length) return null;
        for (let tries = 0; tries < seeds.length * 3 + 30; tries++) {
          if (!bag.length) bag = weighted();
          let i = -1;
          for (let k = 0; k < bag.length; k++) if (ready(bag[k])) { i = k; break; }
          if (i < 0) { bag = bag.concat(fresh()); continue; }          // all that is left was seen a moment ago: the next round starts behind it
          const c = take(bag.splice(i, 1)[0]);
          if (c) return c;
        }
        const rest = weighted();                                        // last resort: any seed that can make a card, however lately its sentence came
        for (let k = 0; k < rest.length; k++) { const c = take(rest[k]); if (c) return c; }
        return null;
      },
      // a missed card returns in a few cards (at the end of a round the next round is started first, so it cannot come straight back)
      again(card) {
        const s = card.seed; s.retry = true;
        if (bag.length < 8) bag = bag.concat(fresh(s));
        bag.splice(Math.min(bag.length, 4 + Math.floor(R() * 4)), 0, s);
      },
      peek() { return bag.length; }
    };
  }
  const deck = (core, sel, focus, o) => dealer(seedsFor(core, sel, focus), s => make(core, s), o);

  window.FLYTCARDS = { build, make, deck, dealer, seedsFor, count, show, mutateNo, mutEN, canon, FOCUS, FAM, hasNeg, setRandom: f => { R = f; }, _SYN: SYN, _PROPER: PROPER, _lists: { FIN, BASE, NOUN, NOUNFORMS } };
})();
