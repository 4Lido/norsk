// NORSK answer engine: checks answers and explains mistakes.
// Needs vocab.js (VOCAB, NAMES). Pure functions, no DOM, so it can be tested in Node.
(function () {
  "use strict";
  const V = window.VOCAB || [], NAMES = window.NAMES || [];
  let PROMPT = [];

  // ---------- normalising and checking ----------
  const clean = s => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?;:"“”()…«»]/g, " ").replace(/\s+/g, " ").trim();
  const toks = s => { const c = clean(s); return c ? c.split(" ") : []; };
  const isCorrect = (q, input) => { const c = clean(input); return !!c && q.a.some(a => clean(a) === c); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const lev = (a, b) => {
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  };

  // Word-level alignment between what the person typed (u) and an accepted answer (b).
  function align(u, b) {
    const m = u.length, n = b.length;
    const sub = (x, y) => x === y ? 0 : (Math.max(x.length, y.length) >= 4 && lev(x, y) <= 2 ? 0.6 : 1);
    const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) d[i][0] = i;
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + sub(u[i - 1], b[j - 1]));
    const ops = [];
    let i = m, j = n;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && Math.abs(d[i][j] - (d[i - 1][j - 1] + sub(u[i - 1], b[j - 1]))) < 1e-9) {
        ops.push({ t: u[i - 1] === b[j - 1] ? "eq" : "sub", u: i - 1, b: j - 1 }); i--; j--;
      } else if (i > 0 && Math.abs(d[i][j] - (d[i - 1][j] + 1)) < 1e-9) { ops.push({ t: "del", u: i - 1, b: -1 }); i--; }
      else { ops.push({ t: "ins", u: -1, b: j - 1 }); j--; }
    }
    return { cost: d[m][n], ops: ops.reverse() };
  }

  // ---------- vocabulary index ----------
  const TOK = new Map();
  const add = (tok, e, kind) => {
    tok = tok.trim().toLowerCase(); if (!tok) return;
    if (!TOK.has(tok)) TOK.set(tok, []);
    const list = TOK.get(tok);
    if (!list.some(h => h.e === e && h.kind === kind)) list.push({ e, kind });
  };
  const PHRASES = [];
  V.forEach(e => {
    if (e.t === "n") {
      add(e.word, e, "n:ind");
      e.forms.forEach((f, i) => f.split("/").forEach(p => add(p, e, ["n:def", "n:pl", "n:defpl"][i] || "n:def")));
    } else if (e.t === "v") {
      e.alts.forEach(a => add(a.replace(/^å /, ""), e, "v:inf"));
      e.forms.forEach(f => add(/^\(/.test(f) ? e.no : f, e, /^\(/.test(f) ? "v:modal" : "v:pres"));
    } else if (e.t === "a") {
      add(e.no, e, "a:base");
      e.forms.forEach((f, i) => add(f, e, i === 0 && e.forms.length > 1 ? "a:t" : "a:e"));
    } else {
      e.alts.forEach(a => { add(a, e, e.t); if (a.includes(" ")) PHRASES.push({ tokens: toks(a), e }); });
    }
  });
  PHRASES.sort((x, y) => y.tokens.length - x.tokens.length);

  const IRREG_PL = { man: "men", woman: "women", child: "children", fish: "fish", moose: "moose", bread: "bread", water: "water", milk: "milk", coffee: "coffee", tea: "tea", food: "food", music: "music", time: "time", "loaf of bread": "loaves of bread" };
  const plural = w => IRREG_PL[w] || (/[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : /(s|x|ch|sh)$/.test(w) ? w + "es" : w + "s");
  const MASS = ["milk", "water", "coffee", "tea", "food", "music", "bread", "time"];
  const an = w => MASS.includes(w) ? w : /^[aeiou]/i.test(w) ? "an " + w : "a " + w;
  const OVERRIDE = { er: "is, are", har: "has, have", gjør: "do, does", vet: "know(s)", sier: "say(s)", vil: "want(s) to", må: "must", skal: "is going to", kan: "can", ikke: "not", jo: "yes (to a negative)", å: "to", det: "it, there" };
  const first = en => en.split(" / ")[0];

  function glossOf(tok) {
    if (OVERRIDE[tok] && !/^(n|a)/.test((TOK.get(tok) || [{ kind: "x" }])[0].kind)) return OVERRIDE[tok];
    const hits = TOK.get(tok);
    if (!hits) return NAMES.some(n => n.toLowerCase() === tok) ? "(name)" : /^\d+$/.test(tok) ? tok : "";
    const out = [];
    for (const { e, kind } of hits) {
      const en = first(e.en);
      let g;
      if (kind === "n:ind") g = an(en);
      else if (kind === "n:def") g = "the " + en;
      else if (kind === "n:pl") g = plural(en);
      else if (kind === "n:defpl") g = "the " + plural(en);
      else if (kind === "v:inf") g = en;
      else if (kind === "v:pres" || kind === "v:modal") g = OVERRIDE[tok] || en.replace(/^to /, "");
      else g = OVERRIDE[tok] || en;
      if (!out.includes(g)) out.push(g);
    }
    return out.slice(0, 3).join(" / ");
  }

  // Word by word gloss of a Norwegian sentence, as chips: Norwegian above, English below.
  function glossHtml(tokens) {
    const chips = [];
    for (let i = 0; i < tokens.length;) {
      const ph = PHRASES.find(p => p.tokens.every((t, k) => tokens[i + k] === t));
      if (ph) { chips.push([tokens.slice(i, i + ph.tokens.length).join(" "), first(ph.e.en)]); i += ph.tokens.length; continue; }
      chips.push([tokens[i], glossOf(tokens[i])]); i++;
    }
    return `<div class="gloss">${chips.map(([n, e]) => `<span><b>${esc(n)}</b><i>${esc(e || "…")}</i></span>`).join("")}</div>`;
  }

  // ---------- word groups used by the explanations ----------
  const CAT = {
    pron: ["jeg", "du", "han", "hun", "den", "det", "vi", "dere", "de"],
    qw: ["hva", "hvem", "hvor", "når", "hvorfor", "hvordan"],
    mod: ["kan", "vil", "må", "skal"],
    sub: ["at", "fordi", "hvis", "når", "som"],
    conj: ["og", "men", "eller", "så"],
    prep: ["i", "på", "til", "fra", "med"],
    adv: ["alltid", "ofte", "aldri", "også", "bare", "litt", "ikke"],
    num: ["ett", "to", "tre", "fire", "fem", "seks", "sju", "syv", "åtte", "ni", "ti"],
    poss: ["min", "mi", "mitt", "mine", "din", "di", "ditt", "dine", "vår", "vårt", "våre", "hans", "hennes", "deres"],
    be: ["er", "har"],
    loc: ["hjem", "hjemme"]
  };
  const PARTOF = {
    pron: () => [1, 0], qw: () => [5, 1], num: () => [4, 6], poss: () => [6, 5], be: y => y === "er" ? [1, 1] : [1, 2], loc: () => [7, 2],
    mod: y => y === "kan" ? [2, 2] : y === "vil" ? [2, 3] : [7, 3],
    sub: y => y === "at" ? [8, 1] : y === "som" ? [8, 3] : [8, 2],
    conj: y => /^(og|men)$/.test(y) ? [2, 1] : [8, 0],
    prep: y => /^(i|på)$/.test(y) ? [4, 3] : [7, 2],
    adv: y => y === "ikke" ? [2, 0] : [7, 4]
  };
  const SMALL = ["ikke", "aldri", "alltid", "ofte", "også", "bare"];
  const isVerbTok = t => (TOK.get(t) || []).some(h => h.kind === "v:pres" || h.kind === "v:modal") || CAT.mod.includes(t) || CAT.be.includes(t);
  const hits = (t, pred) => (TOK.get(t) || []).filter(pred || (() => true));
  const genderOf = t => { const h = hits(t, x => x.kind.startsWith("n:"))[0]; return h ? h.e.art : null; };
  const nounEntry = t => { const h = hits(t, x => x.kind.startsWith("n:"))[0]; return h ? h.e : null; };
  const KIND_NAME = {
    "n:ind": "basic form (“a …”)", "n:def": "“the” form", "n:pl": "plural", "n:defpl": "plural with “the”",
    "a:base": "basic form (en-words and ei-words)", "a:t": "-t form (et-words)", "a:e": "-e form (plural, or after den/det/de)",
    "v:inf": "plain verb (infinitive)", "v:pres": "present tense"
  };
  const q2 = t => `“${t}”`;
  const art = g => g.length > 1 ? g.join(" or ") : g[0];
  const wordOf = n => n.art.length > 1 ? "an ei- or en-word" : "an " + n.art[0] + "-word";

  // ---------- explaining one substituted word (x is what was typed, y is what was needed) ----------
  function explainSub(x, y, u, b, ui, bi) {
    const out = { html: "", topic: null };
    // en / ei / et
    if (["en", "ei", "et"].includes(x) && ["en", "ei", "et"].includes(y)) {
      const nextWords = b.slice(bi + 1);
      const noun = nextWords.map(nounEntry).find(Boolean);
      out.topic = [3, 0];
      out.html = noun
        ? `${q2(noun.word)} is ${wordOf(noun)}, so it is ${q2(y + " " + noun.word)}, not ${q2(x + " " + noun.word)}.`
        : `The article has to match the gender of the noun: ${q2(y)} is needed here, not ${q2(x)}.`;
      return out;
    }
    // den / det
    if (["den", "det"].includes(x) && ["den", "det"].includes(y)) {
      const context = b.concat(PROMPT);
      const noun = context.map(nounEntry).find(Boolean);
      out.topic = [3, 4];
      out.html = noun
        ? `${q2(noun.word)} is ${wordOf(noun)}. For ${noun.art[0] === "et" ? "et-words you say " + q2("det") : "en-words and ei-words you say " + q2("den")}, so the sentence needs ${q2(y)}.`
        : `${q2("den")} stands for en-words and ei-words, and ${q2("det")} stands for et-words. This sentence needs ${q2(y)}.`;
      return out;
    }
    // same noun, different form
    for (const hx of TOK.get(x) || []) for (const hy of TOK.get(y) || []) {
      if (hx.e === hy.e && hx.kind !== hy.kind && hx.kind.startsWith("n:")) {
        out.topic = hy.kind === "n:def" || hx.kind === "n:def" ? [3, 2] : hy.kind === "n:defpl" || hx.kind === "n:defpl" ? [4, 5] : [4, 4];
        out.html = `You wrote the ${KIND_NAME[hx.kind]}, ${q2(x)}. This sentence needs the ${KIND_NAME[hy.kind]}, ${q2(y)}.`;
        return out;
      }
      if (hx.e === hy.e && hx.kind !== hy.kind && hx.kind.startsWith("v:")) {
        const afterModal = ui > 0 && (CAT.mod.includes(u[ui - 1]) || u[ui - 1] === "å");
        out.topic = hy.kind === "v:inf" ? [7, 3] : [7, 0];
        out.html = hy.kind === "v:inf"
          ? `After a modal verb (kan, vil, må, skal) or after ${q2("å")} the verb stays in its plain form, with no -r: ${q2(y)}.`
          : `Here you need the present tense: ${q2(y)} (the plain verb plus -r).`;
        if (afterModal && hy.kind === "v:pres") out.html = `Use the present tense here: ${q2(y)}.`;
        return out;
      }
      if (hx.e === hy.e && hx.kind !== hy.kind && hx.kind.startsWith("a:")) {
        const prev = b[bi - 1];
        const nounTok = b.slice(0, bi).reverse().map(nounEntry).find(Boolean) || b.slice(bi + 1).map(nounEntry).find(Boolean);
        const nounHit = nounTok && (hits(b.slice(0, bi).reverse().find(nounEntry) || b.slice(bi + 1).find(nounEntry) || "", h => h.kind.startsWith("n:"))[0] || {}).kind;
        const plural = nounHit === "n:pl" || nounHit === "n:defpl";
        out.topic = ["den", "det", "de"].includes(prev) ? [6, 3] : [6, 1];
        if (["den", "det", "de"].includes(prev) && hy.kind === "a:e") out.html = `After den, det or de the adjective always takes -e: ${q2(y)}.`;
        else if (hy.kind === "a:t" && nounTok) out.html = `${q2(nounTok.word)} is ${wordOf(nounTok)}, so the adjective takes the -t form: ${q2(y)}.`;
        else if (hy.kind === "a:e" && plural) out.html = `The noun is plural, so the adjective takes -e: ${q2(y)}.`;
        else if (hy.kind === "a:base" && nounTok) out.html = `${q2(nounTok.word)} is ${wordOf(nounTok)}, so the adjective keeps its basic form: ${q2(y)}.`;
        else out.html = `${q2(y)} is the ${KIND_NAME[hy.kind]}, and you wrote the ${KIND_NAME[hx.kind]}, ${q2(x)}.`;
        return out;
      }
    }
    // possessives
    if (CAT.poss.includes(x) && CAT.poss.includes(y)) {
      const noun = b.slice(0, bi).reverse().map(nounEntry).find(Boolean);
      out.topic = [6, 5];
      out.html = noun
        ? `The possessive follows the noun: ${q2(noun.word)} is ${wordOf(noun)}, so it takes ${q2(y)}. (min, mi, mitt, mine / din, di, ditt, dine / vår, vårt, våre)`
        : `${q2(x)} and ${q2(y)} are different forms or different owners. ${q2(y)} means ${glossOf(y) || "…"}.`;
      return out;
    }
    // same family of small words
    for (const k of Object.keys(CAT)) {
      if (CAT[k].includes(x) && CAT[k].includes(y) && k !== "poss") {
        out.topic = PARTOF[k](y);
        const gx = glossOf(x), gy = glossOf(y);
        out.html = k === "adv" && y === "aldri" && x === "ikke"
          ? `${q2("aldri")} means “never”, and ${q2("ikke")} only means “not”.`
          : `${q2(x)} means ${gx ? "“" + gx + "”" : "something else"}, but this sentence needs ${q2(y)}${gy ? ", which means “" + gy + "”" : ""}.`;
        return out;
      }
    }
    // spelling
    const long = Math.max(x.length, y.length);
    if (lev(x, y) === 1 || (long >= 6 && lev(x, y) <= 2)) {
      out.html = `Spelling: ${q2(x)} should be ${q2(y)}.`;
      return out;
    }
    const gx = glossOf(x);
    const ph = PHRASES.find(p => { const k = p.tokens.indexOf(y); return k >= 0 && p.tokens.every((t, j) => b[bi - k + j] === t); });
    const yShow = ph ? ph.tokens.join(" ") : y, gy = ph ? first(ph.e.en) : glossOf(y);
    out.html = gx
      ? `${q2(x)} means “${gx}”. The word needed here is ${q2(yShow)}${gy ? ", “" + gy + "”" : ""}.`
      : `${q2(x)} is not the word needed here. It should be ${q2(yShow)}${gy ? ", “" + gy + "”" : ""}.`;
    return out;
  }

  function explainMissing(y, u, b, bi) {
    const out = { html: "", topic: null };
    if (y === "ikke") { out.topic = [2, 0]; out.html = `The sentence is negative, so ${q2("ikke")} (not) is missing.`; return out; }
    if (["en", "ei", "et"].includes(y)) {
      const noun = b.slice(bi + 1).map(nounEntry).find(Boolean);
      out.topic = [3, 0];
      out.html = noun ? `Here the noun needs its article: ${q2(y + " " + noun.word)}.` : `An article (${q2(y)}) is missing before the noun.`;
      return out;
    }
    if (y === "å") { out.topic = [7, 3]; out.html = `You need ${q2("å")} here. Verbs like liker, elsker and lærer are followed by å and the plain verb.`; return out; }
    if (y === "er" || y === "har") { out.topic = y === "er" ? [1, 1] : [1, 2]; out.html = `The verb ${q2(y)} (${OVERRIDE[y]}) is missing. A Norwegian sentence always needs its verb.`; return out; }
    if (["den", "det", "de"].includes(y) && /e$/.test(b[bi + 1] || "")) { out.topic = [6, 3]; out.html = `For “the big dog” you need ${q2(y)} first, then the adjective with -e, then the noun with its “the” ending.`; return out; }
    if (CAT.mod.includes(y)) { out.topic = PARTOF.mod(y); out.html = `The modal verb ${q2(y)} (${glossOf(y)}) is missing.`; return out; }
    const g = glossOf(y);
    out.html = `You left out ${q2(y)}${g ? " (" + g + ")" : ""}.`;
    for (const k of Object.keys(CAT)) if (CAT[k].includes(y) && k !== "poss") { out.topic = PARTOF[k](y); break; }
    return out;
  }

  function explainExtra(x, u, b, ui) {
    const out = { html: "", topic: null };
    if (x === "ikke") {
      out.topic = [2, 0];
      out.html = b.includes("aldri") ? `${q2("aldri")} already means “never”, so you do not add ${q2("ikke")}.` : `The sentence is not negative here, so ${q2("ikke")} is not needed.`;
      return out;
    }
    if (["en", "ei", "et"].includes(x)) { out.topic = [4, 2]; out.html = `No article is needed here. Jobs (hun er lærer), drinks and food in general (jeg drikker kaffe) and plurals (to katter) do not take en, ei or et.`; return out; }
    if (x === "å") {
      out.topic = [7, 3];
      out.html = CAT.mod.includes(u[ui - 1]) ? `No ${q2("å")} here. After kan, vil, må and skal the plain verb follows directly.` : `${q2("å")} is not needed here.`;
      return out;
    }
    if (CAT.pron.includes(x) && u[ui - 1] === "som") { out.topic = [8, 3]; out.html = `${q2("som")} is already the subject of the clause, so do not add ${q2(x)} after it.`; return out; }
    out.html = `${q2(x)} is not needed here.`;
    return out;
  }

  // ---------- same words, wrong order ----------
  function explainOrder(u, b) {
    const out = { html: "", topic: null };
    const f = b[0];
    if (CAT.qw.includes(f) && u[0] !== f) { out.topic = [5, 2]; out.html = `A question word comes first: ${q2(b.slice(0, 3).join(" "))}… Then the verb, then the subject.`; return out; }
    if (isVerbTok(f) && !isVerbTok(u[0])) { out.topic = [5, 0]; out.html = `A yes/no question starts with the verb. Flip the verb and the subject: ${q2(b.slice(0, 2).join(" "))}…`; return out; }
    const moved = SMALL.find(w => u.includes(w) && b.includes(w) && u.indexOf(w) !== b.indexOf(w));
    if (moved) {
      const bi = b.indexOf(moved);
      const inSub = b.slice(0, bi).some(t => ["at", "fordi", "hvis", "som"].includes(t)) || (b.slice(0, bi).includes("når") && b[0] !== "når") || (b[0] === "når" && b.slice(1, bi).some(isVerbTok) === false);
      if (inSub) { out.topic = [8, 1]; out.html = `In a sub-clause (after at, fordi, når, hvis, som) ${q2(moved)} goes before the verb: ${q2(b.slice(Math.max(0, bi - 2), bi + 2).join(" "))}.`; }
      else { out.topic = moved === "ikke" ? [2, 0] : [7, 4]; out.html = `${q2(moved)} goes right after the verb in a normal sentence (and after the subject in a question): ${q2(b.slice(Math.max(0, bi - 2), bi + 1).join(" "))}.`; }
      return out;
    }
    // the verb must be second: look for "verb subject" in the answer that appears as "subject verb" in the typed text
    for (let i = 1; i < b.length - 1; i++) {
      if (isVerbTok(b[i]) && (CAT.pron.includes(b[i + 1]) || NAMES.some(n => n.toLowerCase() === b[i + 1]))) {
        const j = u.findIndex((t, k) => t === b[i + 1] && u[k + 1] === b[i]);
        if (j >= 0) {
          const front = b.slice(0, i).join(" ");
          out.topic = ["når", "hvis", "fordi"].includes(b[0]) ? [8, 2] : [5, 4];
          out.html = `After ${q2(front)} the verb comes next, and then the subject: ${q2(b.slice(i, i + 2).join(" "))}. The verb is always the second item in a statement.`;
          return out;
        }
      }
    }
    const poss = b.find(t => CAT.poss.includes(t));
    if (poss && u.indexOf(poss) !== b.indexOf(poss)) { out.topic = [6, 5]; out.html = `The possessive goes after the noun: ${q2(b.slice(Math.max(0, b.indexOf(poss) - 1), b.indexOf(poss) + 1).join(" "))}.`; return out; }
    out.topic = [5, 4];
    const k = b.findIndex((t, i) => u[i] !== t);
    out.html = `All the right words, but in a different order. Where you wrote ${q2(u[k])} the answer has ${q2(b[k])}. In a Norwegian statement the verb is the second item.`;
    return out;
  }

  // ---------- English answers (Translate to English) ----------
  const EN_PRON = { i: "jeg", you: "du / dere", he: "han", she: "hun", it: "den / det", we: "vi", they: "de" };
  function explainEnglish(res, u, b, ops) {
    const L = res.lines, push = (h, t) => { L.push(h); if (t && !res.topic) res.topic = t; };
    const pr = ops.filter(o => o.t === "sub" && EN_PRON[u[o.u]] && EN_PRON[b[o.b]]);
    if (pr.length) {
      const o = pr[0];
      push(`${q2(u[o.u])} is ${EN_PRON[u[o.u]]} in Norwegian. This sentence has ${q2(b[o.b])}, which is ${EN_PRON[b[o.b]]}.`, [1, 0]);
    }
    // "vil ha" is the set phrase for wanting a thing, so "will have" is a trap
    const vilHa = PROMPT.some((t, i) => t === "vil" && (PROMPT[i + 1] === "ha" || (PROMPT[i + 1] === "ikke" && PROMPT[i + 2] === "ha")));
    if (vilHa && !b.includes("will") && u.some(t => /^(will|ill)$|'ll$/.test(t))) push(`${q2("vil ha")} means “want” (you want a thing), not “will have”.`, [2, 3]);
    const negB = b.some(t => /^(not|never|no|cannot|can't|don't|doesn't|isn't|aren't|won't)$/.test(t));
    const negU = u.some(t => /^(not|never|no|cannot|can't|don't|doesn't|isn't|aren't|won't)$/.test(t));
    if (negB && !negU) push(`The Norwegian sentence is negative (${q2("ikke")} or ${q2("aldri")}), so your English needs “not” or “never”.`, [2, 0]);
    if (!negB && negU) push(`The Norwegian sentence is not negative, but your answer says “not” or “never”.`, [2, 0]);
    const art = ops.find(o => (o.t === "sub" || o.t === "ins" || o.t === "del") && [u[o.u], b[o.b]].some(t => t === "the") && [u[o.u], b[o.b]].some(t => t === "a" || t === "an" || t === undefined));
    if (art && L.length < 2) push(`Watch “the” and “a”. Norwegian shows “the” with an ending on the noun (hunden = the dog), while “a dog” has no ending (en hund).`, [3, 2]);
    for (const o of ops) {
      if (L.length >= 2) break;
      if (o.t === "sub") {
        const x = u[o.u], y = b[o.b];
        if (lev(x, y) <= 2 && Math.max(x.length, y.length) >= 4) push(`Spelling: ${q2(x)} should be ${q2(y)}.`);
        else if (x + "s" === y || x === y + "s" || x + "es" === y) push(`Check singular and plural: the answer has ${q2(y)}.`, [4, 4]);
      }
    }
    for (const o of ops) {
      if (L.length >= 2) break;
      const FN = ["the", "a", "an", "do", "does", "is", "are", "am", "will", "to", "of", "that", "it", "there"];
      if (o.t === "ins" && !FN.includes(b[o.b])) push(`You left out ${q2(b[o.b])}.`);
      else if (o.t === "del" && !FN.includes(u[o.u]) && !(u[o.u] === "have" && PROMPT.includes("ha"))) push(`${q2(u[o.u])} is not in the Norwegian sentence.`);
    }
    res.gloss = "prompt";
  }

  // ---------- main entry ----------
  function explain(q, input, prompt) {
    PROMPT = toks(prompt || q.q);
    const res = { lines: [], topic: null, bestIdx: 0, ops: [], u: [], b: [], close: false, gloss: null };
    if (q.o || q.write) return res;
    const u = toks(input);
    if (!u.length || !q.a.length) return res;
    const cands = q.a.map(toks);
    let best = 0, bc = Infinity;
    cands.forEach((c, i) => { const d = align(u, c).cost; if (d < bc) { bc = d; best = i; } });
    const b = cands[best], { ops, cost } = align(u, b);
    Object.assign(res, { bestIdx: best, ops, u, b, close: cost <= 1.01 });
    if (/^Translate to English/.test(q.q)) { explainEnglish(res, u, b, ops); return res; }

    const push = o => { if (o && o.html) { res.lines.push(o.html); if (o.topic && !res.topic) res.topic = o.topic; } };
    const us = u.join(" "), bs = b.join(" ");
    const f1 = s => s.replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a"), f2 = s => s.replace(/[æå]/g, "a").replace(/ø/g, "o");
    if (us !== bs && (f1(us) === f1(bs) || f2(us) === f2(bs))) {
      const list = ops.filter(o => o.t === "sub").map(o => `${q2(u[o.u])} should be ${q2(b[o.b])}`).join(", ");
      res.lines.push(`Check the letters: ${list}. Æ, ø and å are separate letters in Norwegian, so they change the word.`);
      return res;
    }
    const bag = a => [...a].sort().join(" ");
    if (u.length === b.length && bag(u) === bag(b)) { push(explainOrder(u, b)); return res; }
    let count = 0;
    for (const o of ops) {
      if (count >= 2) break;
      if (o.t === "sub") { push(explainSub(u[o.u], b[o.b], u, b, o.u, o.b)); count++; }
      else if (o.t === "ins") { push(explainMissing(b[o.b], u, b, o.b)); count++; }
      else if (o.t === "del") { push(explainExtra(u[o.u], u, b, o.u)); count++; }
    }
    // a moved word shows up as one missing and one extra word
    if (res.lines.length && u.length !== b.length && bag(u).length && ops.some(o => o.t === "del") && ops.some(o => o.t === "ins")) {
      const moved = SMALL.find(w => u.includes(w) && b.includes(w) && u.indexOf(w) !== b.indexOf(w));
      if (moved) { res.lines.length = 0; push(explainOrder(u, b)); }
    }
    if (!res.lines.length) res.lines.push(`Compare each word with the answer. Check spelling and word order.`);
    return res;
  }

  // Renders the two lines "You wrote / Answer" with the differing words marked.
  function diffHtml(q, input, res) {
    if (!res.b.length) return "";
    const mark = (orig, tokens, cls) => {
      const words = String(orig).trim().split(/\s+/); let k = 0;
      return words.map(w => {
        const t = toks(w);
        if (t.length !== 1) return `<span>${esc(w)}</span>`;
        const c = cls[k++] || "";
        return `<span${c ? ` class="${c}"` : ""}>${esc(w)}</span>`;
      }).join(" ");
    };
    const uc = [], bc = [];
    res.ops.forEach(o => {
      if (o.t === "eq") { uc[o.u] = ""; bc[o.b] = ""; }
      else if (o.t === "sub") { uc[o.u] = "x"; bc[o.b] = "y"; }
      else if (o.t === "del") uc[o.u] = "x";
      else bc[o.b] = "y";
    });
    return `<div class="diff"><div><em>You wrote</em><p>${mark(input, res.u, uc)}</p></div><div><em>Answer</em><p>${mark(q.a[res.bestIdx], res.b, bc)}</p></div></div>`;
  }

  window.ENGINE = { clean, toks, isCorrect, esc, lev, align, explain, diffHtml, glossHtml, glossOf, TOK, CAT, plural };
})();
