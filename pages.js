// NORSK pages: review hub, vocabulary (list, quiz, match game) and the grammar reference.
(function () {
  "use strict";
  const N = window.NORSK, E = window.ENGINE;
  if (!N || !E) return;
  const { LES, ALLQ, routes, mix, pick, esc, clean, pic, setMood, render, startSession, noteHtml, markable, getM, TITLES } = N;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const V = window.VOCAB || [];
  const REF = window.REFERENCE || [];

  // ---------------------------------------------------------------- review
  const mistakePool = () => {
    const m = new Set(getM()), seen = new Set(), out = [];
    ALLQ.forEach(({ q }) => { if (markable(q) && m.has(q.q) && !seen.has(q)) { seen.add(q); out.push(q); } });
    return out;
  };
  const mixedPool = () => {
    const seen = new Set();
    return mix(ALLQ.map(x => x.q).filter(q => markable(q) && !seen.has(q.q) && seen.add(q.q))).slice(0, 20);
  };
  function reviewHub() {
    const m = mistakePool().length;
    render(`<div class="page-h"><h1>Review</h1><p>Go back over what you missed, or mix everything together.</p></div>
      <ul class="hub">
        <li><a href="#review-mistakes"><b>Review my mistakes</b><span>${m ? `${m} saved. Answer them right to clear them.` : "Nothing saved yet. Wrong answers show up here."}</span><span class="go">›</span></a></li>
        <li><a href="#flyt"><b>Flyt</b><span>A fast game with no typing. Wrong answers are saved here.</span><span class="go">›</span></a></li>
        <li><a href="#review-mixed"><b>Mixed review</b><span>20 questions from every lesson, in random order.</span><span class="go">›</span></a></li>
        <li><a href="#vocab-quiz"><b>Vocabulary quiz</b><span>Type the Norwegian or the English for 15 words.</span><span class="go">›</span></a></li>
        <li><a href="#vocab-match"><b>Match game</b><span>Pair Norwegian words with their English meanings.</span><span class="go">›</span></a></li>
      </ul>`);
  }
  function reviewMistakes() {
    const pool = mistakePool();
    if (!pool.length) {
      return render(`<a class="back" href="#review">‹ Review</a><div class="page-h"><h1>No mistakes saved</h1><p>When you answer something wrong, it is saved here so you can try it again.</p></div>
        <div class="actions"><a class="btn" href="#">Go to the lessons</a><a class="btn ghost" href="#review-mixed">Mixed review</a></div>`);
    }
    startSession({ kind: "review", back: { href: "#review", text: "Review" }, queue: mix(pool).slice(0, 25), restart: reviewMistakes });
  }
  function reviewMixed() {
    startSession({ kind: "mixed", back: { href: "#review", text: "Review" }, queue: mixedPool(), restart: reviewMixed });
  }
  routes.push([/^review$/, reviewHub, "review"]);
  routes.push([/^review-mistakes$/, reviewMistakes, "review"]);
  routes.push([/^review-mixed$/, reviewMixed, "review"]);

  // ---------------------------------------------------------------- vocabulary data
  const MASS = new Set(["coffee", "tea", "water", "milk", "food", "music", "time", "bread", "work"]);
  const stripParen = s => s.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
  const ENMAP = new Map(), NOMAP = new Map();
  const addTo = (m, k, v) => { if (!m.has(k)) m.set(k, []); const a = m.get(k); if (!a.includes(v)) a.push(v); };
  V.forEach(v => { v.eAlts.forEach(e => addTo(ENMAP, clean(e), v)); v.alts.forEach(a => addTo(NOMAP, clean(a), v)); });
  const NOUN_LABELS = { 1: ["the"], 2: ["the", "the plural"], 3: ["the", "plural", "the plural"] };
  function formPairs(v) {
    const f = v.forms || [];
    if (!f.length) return [];
    if (v.t === "n") return f.map((x, i) => [(NOUN_LABELS[f.length] || [])[i] || "", x]);
    if (v.t === "v") return f[0] === "(modal)" ? [["modal verb", ""]] : [["present", f[0]]];
    if (v.t === "a") {
      if (v.no === "liten") return [["et-words", f[0]], ["plural", f[1]], ["the (singular)", f[2]]];
      return f.length === 2 ? [["et-words", f[0]], ["plural", f[1]]] : [["plural", f[0]]];
    }
    return f.map(x => ["", x]);
  }
  const formsText = v => formPairs(v).map(([l, x]) => x ? `${x}${l ? ` (${l})` : ""}` : l).join(", ");
  function whyFor(v, others) {
    let w = "";
    if (v.t === "n") w = `${v.word} is an ${v.art.join("/")}-word, so it is ${v.no.replace("/", " or ")}.${formsText(v) ? " Forms: " + formsText(v) + "." : ""}`;
    else if (v.t === "v") w = v.forms[0] === "(modal)" ? `${v.alts[0]} is a modal verb. The next verb stays in the base form.` : `Present tense: ${v.forms[0]}.`;
    else if (v.t === "a" && v.forms.length) w = `Forms: ${formsText(v)}.`;
    if (others && others.length) w = (w + ` The same English word can also be ${others.map(o => "“" + o.alts[0] + "”").join(" or ")}.`).trim();
    return w;
  }
  const hintFor = word => word.length <= 2 ? `A short word, ${word.length} letter${word.length > 1 ? "s" : ""}.` : `Starts with “${word.slice(0, 2)}…”`;
  const NO2EN_SKIP = new Set(["en", "ei", "å", "ett", "jo", "den", "det"]);

  function enPrompt(v) {
    const e = v.eAlts.find(x => /\(/.test(x)) || pick(v.eAlts);
    if (v.t === "n" && !MASS.has(e.toLowerCase())) return { key: e, shown: (/^[aeiou]/i.test(e) ? "an " : "a ") + e };
    return { key: e, shown: e };
  }
  function qEnNo(v) {
    const p = enPrompt(v), same = ENMAP.get(clean(p.key)) || [v];
    const others = same.filter(x => x !== v);
    const a = [...new Set([...v.alts, ...others.flatMap(o => o.alts)])];
    return { q: `Translate to Norwegian: ${p.shown}`, a, h: hintFor(v.t === "n" ? v.word : v.alts[0]), w: whyFor(v, others) };
  }
  function qNoEn(v) {
    const same = [...new Set(v.alts.flatMap(a => NOMAP.get(clean(a)) || [v]))];
    const others = same.filter(x => x !== v);
    const eng = [];
    same.forEach(s => s.eAlts.forEach(e => {
      eng.push(e); const b = stripParen(e); if (b !== e) eng.push(b);
      if (/^\(to\)/.test(e)) eng.push(e.replace("(to) ", "to "));
      if (s.t === "n") { eng.push("a " + e, "an " + e, "the " + e); }
    }));
    const eAnswer = [...new Set(eng)];
    const w = v.t === "n" ? `${v.no} means “${v.eAlts[0]}”. ${formsText(v) ? "Forms: " + formsText(v) + "." : ""}` : v.t === "v" && v.forms[0] && v.forms[0] !== "(modal)" ? `Present tense: ${v.forms[0]}.` : "";
    return { q: `Translate to English: ${v.no}`, a: eAnswer, h: "", w: w.trim() };
  }
  function vocabQuestions(lesson, count = 15) {
    const pool = V.filter(v => (lesson == null || v.l === lesson) && v.eAlts.length);
    return mix(pool).slice(0, count).map(v => (!NO2EN_SKIP.has(v.no) && Math.random() < 0.33) ? qNoEn(v) : qEnNo(v));
  }
  function vocabQuiz(m) {
    const lesson = m[1] != null ? Number(m[1]) : null;
    const queue = vocabQuestions(lesson);
    startSession({
      kind: "vocab", back: { href: "#vocab", text: "Vocabulary" }, queue, noMistakes: true,
      label: lesson == null ? "Vocabulary quiz" : `Vocabulary quiz, lesson ${lesson}`,
      restart: () => vocabQuiz(m)
    });
  }
  routes.push([/^vocab-quiz(?:-(\d))?$/, vocabQuiz, "vocab"]);

  // ---------------------------------------------------------------- vocabulary list
  const FILTER = { q: "", type: "all", lesson: "all" };
  const TYPE_CHIPS = [["all", "All"], ["n", "Nouns"], ["v", "Verbs"], ["a", "Adjectives"], ["small", "Small words"], ["x", "Phrases"]];
  const typeOk = (v, t) => t === "all" || (t === "small" ? "pcrdqm".includes(v.t) : v.t === t);
  function vocabRow(v) {
    const fp = formPairs(v);
    const fm = fp.length ? `<span class="fm">${fp.map(([l, x]) => x ? `<span>${l ? `<small>${esc(l)}</small>` : ""}<em>${esc(x)}</em></span>` : `<span><small>${esc(l)}</small></span>`).join("")}</span>` : "";
    return `<li><b>${esc(v.no)}</b><span class="en">${esc(v.en)}</span>${fm}</li>`;
  }
  function vocabList() {
    const q = clean(FILTER.q);
    const hit = v => typeOk(v, FILTER.type) && (FILTER.lesson === "all" || v.l === Number(FILTER.lesson)) &&
      (!q || [v.no, v.en, ...v.alts, ...v.forms].some(s => clean(s).includes(q)));
    const rows = V.filter(hit);
    if (!rows.length) return `<p class="muted" style="margin-top:28px">No words match. Clear the search or change the filter.</p>`;
    const byL = new Map();
    rows.forEach(v => { if (!byL.has(v.l)) byL.set(v.l, []); byL.get(v.l).push(v); });
    return [...byL.entries()].map(([l, list]) => `<h2 class="vgroup"><span>Lesson ${l}: ${esc(TITLES[l] || "")}</span><a href="#vocab-quiz-${l}" aria-label="Quiz the ${list.length} words from lesson ${l}">Quiz</a></h2><ul class="vlist">${list.map(vocabRow).join("")}</ul>`).join("");
  }
  function vocabPage() {
    render(`<div class="page-h"><h1>Vocabulary</h1><p>${V.length} words and phrases, grouped by the lesson that teaches them.</p></div>
      <div class="actions" style="margin-top:16px"><a class="btn" href="#vocab-quiz">Quiz me</a><a class="btn ghost" href="#vocab-match">Match game</a></div>
      <div class="tools">
        <label class="sr" for="vq">Search words</label>
        <input type="search" id="vq" placeholder="Search Norwegian or English" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(FILTER.q)}">
        <div class="chips" id="vchips">${TYPE_CHIPS.map(([k, t]) => `<button type="button" class="chip" data-t="${k}" aria-pressed="${FILTER.type === k}">${t}</button>`).join("")}</div>
        <label class="sr" for="vl">Lesson</label>
        <select id="vl"><option value="all">All lessons</option>${LES.map((_, n) => `<option value="${n}"${String(FILTER.lesson) === String(n) ? " selected" : ""}>Lesson ${n}: ${esc(TITLES[n])}</option>`).join("")}</select>
      </div>
      <div id="vres" aria-live="polite">${vocabList()}</div>`);
    const redraw = () => { $("#vres").innerHTML = vocabList(); };
    $("#vq").oninput = e => { FILTER.q = e.target.value; redraw(); };
    $("#vl").onchange = e => { FILTER.lesson = e.target.value; redraw(); };
    $$("#vchips .chip").forEach(b => b.onclick = () => {
      FILTER.type = b.dataset.t; $$("#vchips .chip").forEach(x => x.setAttribute("aria-pressed", String(x === b))); redraw();
    });
  }
  routes.push([/^vocab$/, vocabPage, "vocab"]);

  // ---------------------------------------------------------------- match game
  const MATCH_SKIP = new Set(["en", "ei", "å", "ett", "jo", "den", "det"]);
  function matchGame(m) {
    const lesson = m[1] != null ? Number(m[1]) : null;
    const pool = V.filter(v => (lesson == null || v.l === lesson) && v.eAlts.length && !MATCH_SKIP.has(v.no));
    if (pool.length < 3) return render(`<a class="back" href="#vocab">‹ Vocabulary</a><h1>Not enough words</h1><p class="muted">This lesson has too few words for a match game. Try all lessons.</p><div class="actions"><a class="btn" href="#vocab-match">Match all lessons</a></div>`);
    const pickSet = () => {
      const out = [], used = new Set();
      for (const v of mix(pool)) {
        const keys = v.eAlts.map(clean);
        if (keys.some(k => used.has(k))) continue;
        keys.forEach(k => used.add(k)); out.push(v);
        if (out.length === 6) break;
      }
      return out;
    };
    let misses = 0, sets = 0;
    function play() {
      const set = pickSet(), n = set.length;
      const L = set.map((v, i) => ({ id: i, t: v.no })), R = set.map((v, i) => ({ id: i, t: v.eAlts[0] }));
      const left = mix(L); let right = mix(R);
      for (let i = 0; i < 30 && n > 3 && left.filter((x, k) => x.id === right[k].id).length > 1; i++) right = mix(R);
      let sel = null, busy = false, matched = 0;
      render(`<div class="sess-top"><a class="back" href="#vocab">‹ Vocabulary</a><span class="lab">Match game${lesson != null ? `, lesson ${lesson}` : ""}</span></div>
        <div class="prog"><div id="cat" class="mbox" data-size="96">${pic("cat", "idle", 96)}</div><div class="bar"><div id="fill" style="width:0"></div></div><span class="cnt" id="cnt">0 / ${n}</span></div>
        <div id="mg"><p class="muted" style="margin:0">Tap a Norwegian word, then its English meaning.</p>
        <div class="match"><span class="mh">Norwegian</span><span class="mh">English</span>${left.map((l, i) => `<button type="button" class="m-l" data-id="${l.id}">${esc(l.t)}</button><button type="button" class="m-r" data-id="${right[i].id}">${esc(right[i].t)}</button>`).join("")}</div></div>`);
      const grid = $(".match");
      const progress = () => { const f = $("#fill"), c = $("#cnt"); if (f) f.style.width = matched / n * 100 + "%"; if (c) c.textContent = `${matched} / ${n}`; };
      grid.onclick = e => {
        const b = e.target.closest("button"); if (!b || busy || b.classList.contains("gone") || b.classList.contains("ok")) return;
        const side = b.classList.contains("m-l") ? "l" : "r";
        if (sel && sel.side === side) {
          sel.el.classList.remove("sel");
          if (sel.el === b) { sel = null; return; }
        } else if (sel) {
          const a = sel.el; sel = null; a.classList.remove("sel"); busy = true;
          if (a.dataset.id === b.dataset.id) {
            a.classList.add("ok"); b.classList.add("ok"); matched++; progress(); setMood("cat", "happy", true);
            setTimeout(() => { a.classList.add("gone"); b.classList.add("gone"); busy = false; if (matched === n) finish(); }, 420);
          } else {
            misses++; a.classList.add("bad", "shake"); b.classList.add("bad", "shake"); setMood("cat", "oops");
            setTimeout(() => { [a, b].forEach(x => x.classList.remove("bad", "shake")); setMood("cat", "idle"); busy = false; }, 460);
          }
          return;
        }
        sel = { el: b, side }; b.classList.add("sel");
      };
      function finish() {
        sets++;
        const box = $("#mg"); if (!box) return;
        box.innerHTML = `<h1>${misses ? "All matched." : "All matched, no slips."}</h1><p class="muted">${misses ? `${misses} wrong ${misses === 1 ? "match" : "matches"} so far.` : "Not one wrong match."} ${sets} ${sets === 1 ? "set" : "sets"} done.</p>
          <div class="actions"><button class="btn" id="nextset" type="button">Next set</button><a class="btn ghost" href="#vocab">Back to vocabulary</a></div>`;
        setMood("cat", "happy", true, 144);
        const nb = $("#nextset"); if (nb) nb.onclick = play;
      }
    }
    play();
  }
  routes.push([/^vocab-match(?:-(\d))?$/, matchGame, "vocab"]);

  // ---------------------------------------------------------------- grammar reference
  function grammarPage() {
    const lessons = LES.map((L, n) => `<details><summary>Lesson ${n}: ${esc(TITLES[n])}</summary>${L.learn.map(p => `<details><summary>${esc(p.t)}</summary><div class="inner note">${noteHtml(p.x)}</div></details>`).join("")}</details>`).join("");
    render(`<div class="page-h"><h1>Grammar</h1><p>Quick tables first. Every lesson note is below, open in any order.</p></div>
      <div class="refnav" id="refnav">${REF.map(r => `<button type="button" class="chip" data-id="${esc(r.id)}">${esc(r.title)}</button>`).join("")}</div>
      ${REF.map(r => `<section class="refsec" id="ref-${esc(r.id)}"><h2>${esc(r.title)}</h2><div class="note">${noteHtml(r.html)}</div></section>`).join("")}
      <h2 class="sec" style="margin-top:44px">Lesson notes</h2><div class="lnotes">${lessons}</div>`);
    $$("#refnav .chip").forEach(b => b.onclick = () => {
      const el = document.getElementById("ref-" + b.dataset.id); if (el) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    });
  }
  routes.push([/^grammar$/, grammarPage, "grammar"]);

  // ---------------------------------------------------------------- settings
  // Switches are stored only when they differ from the default (see opt() in app.js), and Reset progress never touches them.
  const SWITCHES = [
    { k: "nohints", on: () => !N.opt("nohints"), name: "Hints in practice", text: "Adds a Show hint button in Practice and Review. Turn it off for a harder run. Hints in the Learn stage always stay, because they are part of the teaching." },
    { k: "nokeys", on: () => !N.opt("nokeys"), name: "æ ø å buttons", text: "Adds three letter buttons under the answer box. Turn them off if your keyboard already types æ, ø and å." },
    { k: "calm", on: () => !N.opt("calm"), name: "Animations", text: "Sparkles, shaking, glowing and page fades. Turn them off if you want everything still." }
  ];
  function settingsPage() {
    const rows = SWITCHES.map(x => `<li><button type="button" class="sw" role="switch" aria-checked="${x.on()}" data-k="${x.k}"><b>${esc(x.name)}</b><small>${esc(x.text)}</small><span class="track" aria-hidden="true"></span></button></li>`).join("")
      + (N.froya ? N.froya.rowHtml() : "");                    // the last row is the secret one, see froya.js
    render(`<div class="page-h"><h1>Settings</h1><p>Saved on this device only.</p></div>
      <ul class="sets">${rows}</ul>
      <section class="set-h"><h2>Report a wrong answer</h2>
        <p>When the app marks your answer wrong, a small Report this question link appears under the explanation. It copies the question, your answer and what the app accepts. On a phone it opens the share sheet. Paste it in a message to send it. Nothing is sent from here.</p>
        <div class="actions"><button type="button" class="btn ghost small" id="lastrep">Copy the last report</button></div></section>
      <section class="danger" id="danger"><h2>Reset progress</h2>
        <p>Erases every score, checkmark, boss win, Trial result and saved mistake on this device. Your settings stay.</p>
        <div class="actions"><button type="button" class="btn red small" id="reset1">Reset progress</button></div></section>`);
    if (N.froya) N.froya.bindRow();
    $$(".sw:not(.sw-x)").forEach(b => b.onclick = () => {
      const x = SWITCHES.find(y => y.k === b.dataset.k), on = b.getAttribute("aria-checked") !== "true";
      N.setOpt(x.k, !on);                         // the switch shows the feature, the stored option is the opposite
      b.setAttribute("aria-checked", String(on));
    });
    const lr = $("#lastrep");
    if (!N.getReport()) { lr.disabled = true; lr.textContent = "No report yet. Answer one wrong first."; }
    lr.onclick = () => N.copyText(N.getReport()).then(() => { lr.textContent = "Copied. Paste it in a message."; }, () => { lr.textContent = "Could not copy"; });
    const box = $("#danger");
    $("#reset1").onclick = () => {
      box.innerHTML = `<h2>Erase everything?</h2><p>Every score, checkmark, boss win, Trial result and saved mistake on this device will be deleted. This cannot be undone.</p>
        <div class="actions"><button type="button" class="btn ghost small" id="reset-no">Cancel</button><button type="button" class="btn redsolid small" id="reset-yes">Yes, erase everything</button></div>`;
      $("#reset-no").focus();
      $("#reset-no").onclick = settingsPage;
      $("#reset-yes").onclick = () => {
        N.resetProgress();
        if (N.froya) N.froya.refreshRow();
        box.innerHTML = `<h2>Progress erased</h2><p>Everything is back to the start. Your settings were kept.</p><div class="actions"><a class="btn small" href="#">Go to the lessons</a></div>`;
      };
    };
  }
  routes.push([/^settings$/, settingsPage, "settings"]);

  // If the page finished loading before this file ran, route again so the new routes apply.
  if (document.readyState !== "loading") N.route();
})();
