// NORSK app: routing, home, lesson pages and the question sessions.
(function () {
  "use strict";
  const E = window.ENGINE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = E.esc, clean = E.clean;
  const page = $("#page");

  // ---------- data ----------
  const LES = [];
  for (let n = 0; n <= 8; n++) if (window["LESSON" + n]) LES[n] = window["LESSON" + n];
  Object.entries(window.EXTRAS || {}).forEach(([k, v]) => {
    const l = LES[k]; if (!l || l.__extras) return; l.__extras = true;
    ["practice", "challenge"].forEach(s => { if (v[s]) l[s] = l[s].concat(v[s]); });
  });
  const TITLES = ["First letters and words", "Sentences, pronouns and verbs", "Negation and joining words", "Nouns and articles", "Everyday vocabulary and plurals", "Questions and sentence order", "Adjectives and possessives", "Present tense and common verbs", "Combining sentences"];
  const BLURBS = [
    "Æ, ø and å, saying hello, and your first sentences.", "Who does what: jeg, du, han, er and har.", "Saying no with ikke, joining with og and men, can and want.",
    "En, ei and et, the endings that mean “the”, and den and det.", "Animals, things, people and places. Plurals, numbers and det er.", "Yes/no questions, question words, and why the verb comes second.",
    "Big, small and red. Agreement, “the big dog”, this and my.", "Reading, writing and doing. Always, often, never. Today and tomorrow.", "Because, when, if and that. Building long sentences."
  ];
  const STAGES = [
    ["learn", "Learn together", "Short notes, each followed by questions."],
    ["practice", "Practice", "Mixed questions. Hints are available, and mistakes come back."],
    ["challenge", "Challenge", "Longer sentences and writing tasks. No hints."],
    ["test", "Test", "No hints. Score 90% or more for a ★."]
  ];
  const STAGE_NAME = { learn: "Learn together", practice: "Practice", challenge: "Challenge", test: "Test", boss: "Boss fight", tiles: "Word tiles", trial: "Frøya’s Trial", review: "Review my mistakes", mixed: "Mixed review", vocab: "Vocabulary quiz" };
  const allOf = L => [...L.learn.flatMap(p => p.qs), ...L.practice, ...L.challenge];
  const markable = q => !q.write;
  // Where each question is first taught, for the "re-read" link.
  const HOME = new Map();
  LES.forEach((L, n) => L && L.learn.forEach((p, pi) => p.qs.forEach(q => { if (!HOME.has(q.q)) HOME.set(q.q, [n, pi]); })));
  const ALLQ = [];
  LES.forEach((L, n) => L && allOf(L).forEach(q => ALLQ.push({ q, n })));

  // ---------- storage ----------
  const store = {
    num(k) { try { return Number(localStorage.getItem(k)) || 0; } catch { return 0; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { } },
    del(k) { try { localStorage.removeItem(k); } catch { } },
    json(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } },
    keys() { try { return Object.keys(localStorage); } catch { return []; } }
  };
  const best = n => store.num("best" + n);
  const done = (n, s) => !!store.num("done" + n + "-" + s);
  const partDone = (n, p) => !!store.num("part" + n + "-" + p) || done(n, "learn");
  const getM = () => store.json("mistakes", []);
  const addM = q => { const m = getM(); if (!m.includes(q.q)) store.set("mistakes", JSON.stringify([...m, q.q])); };
  const delM = q => store.set("mistakes", JSON.stringify(getM().filter(x => x !== q.q)));
  // Settings. Each one is stored only when it differs from the default, as "opt-calm", "opt-nokeys", "opt-nohints".
  // The "opt-" keys are not touched by Reset progress.
  const opt = k => !!store.num("opt-" + k);
  const applyOpts = () => document.documentElement.classList.toggle("calm", opt("calm"));
  const setOpt = (k, on) => { if (on) store.set("opt-" + k, 1); else store.del("opt-" + k); applyOpts(); };
  applyOpts();
  const PROGRESS_KEYS = /^(best|boss|done|part|mistakes|tipseen|trial|flyt)/;
  const resetProgress = () => store.keys().filter(k => PROGRESS_KEYS.test(k)).forEach(store.del);
  const mix = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // ---------- Frøya's Trial: a long, strict quiz that opens when you earn the ★ on a lesson's test ----------
  const TRIAL_LEN = 40, TRIAL_OWN = 0.7;            // 40 questions, about 70% from the lesson itself
  const trialBest = n => store.num("trial" + n);    // highest score so far, 0 if never played
  const trialOpen = n => best(n) >= 90;
  const trialTier = s => s >= 100 ? "night" : s >= 90 ? "gold" : "ice";
  // The most slips that still round to 90% or more.
  const goldSlips = total => { let k = 0; while (Math.round((total - k - 1) / total * 100) >= 90) k++; return k; };
  // Typed questions only (no multiple choice, no writing tasks). Challenge items and long sentences are drawn more often.
  function trialPool(n, seen) {
    const L = LES[n], out = [];
    const add = (list, hard) => list.forEach(q => {
      if (q.write || q.o || seen.has(q.q)) return;
      seen.add(q.q);
      out.push({ q, w: hard ? 4 : q.a[0].split(" ").length >= 4 ? 2 : 0.4 });
    });
    add(L.challenge, true); add(L.practice, false); L.learn.forEach(p => add(p.qs, false));
    return out;
  }
  // Weighted pick without replacement: hard questions are likelier, and every attempt is different.
  const drawFrom = (pool, k) => pool.map(x => ({ x, key: Math.pow(Math.random(), 1 / x.w) })).sort((a, b) => b.key - a.key).slice(0, k).map(o => o.x);
  function trialQueue(n) {
    const seen = new Set(), own = trialPool(n, seen);
    const ownWant = n === 0 ? TRIAL_LEN : Math.round(TRIAL_LEN * TRIAL_OWN), oldWant = TRIAL_LEN - ownWant;
    const picks = drawFrom(own, ownWant), older = [];
    for (let i = 0; i < n; i++) if (LES[i]) older.push({ pool: trialPool(i, seen), w: i + 1 });
    if (older.length) {
      // Newer lessons get a bigger share. Largest-remainder rounding keeps the total exact.
      const sum = older.reduce((s, o) => s + o.w, 0);
      older.forEach(o => { const exact = oldWant * o.w / sum; o.k = Math.floor(exact); o.frac = exact - o.k; });
      const left = oldWant - older.reduce((s, o) => s + o.k, 0);
      [...older].sort((a, b) => b.frac - a.frac).slice(0, left).forEach(o => o.k++);
      older.forEach(o => picks.push(...drawFrom(o.pool, o.k)));
    }
    const short = TRIAL_LEN - picks.length;
    if (short > 0) picks.push(...drawFrom([...own, ...older.flatMap(o => o.pool)].filter(x => !picks.includes(x)), short));
    return mix(picks.map(x => x.q));
  }
  // Four-point glints that twinkle on the midnight and gold looks: [left %, top %, size px, delay s, duration s].
  const TW = [[3, 5, 12, 0, 3.1], [24, -4, 9, 1.1, 2.6], [46, 102, 11, .6, 3.4], [70, -3, 13, 1.7, 2.9], [91, 24, 9, .3, 2.7], [98, 74, 12, 1.4, 3.2], [-1, 66, 10, 2, 2.8], [62, 103, 8, .9, 2.5], [35, 101, 10, 1.9, 3]];
  const twinkles = n => TW.slice(0, n).map(([l, t, s, d, u]) => `<i class="tw" style="left:${l}%;top:${t}%;--s:${s}px;animation-delay:${d}s;animation-duration:${u}s"></i>`).join("");
  // The button on the lesson page. It only exists once the lesson's test has a ★.
  function trialCard(n) {
    if (!trialOpen(n)) return "";
    const tb = trialBest(n), tier = trialTier(tb);
    const line = !tb ? `You earned the ★, so here is the hard version. ${TRIAL_LEN} typed questions, no hints, one try each.`
      : tier === "night" ? "Perfect. Not one slip."
      : tier === "gold" ? "Gold."
      : "Gold starts at 90%. Try again.";
    return `<a class="tcard ${tb ? tier : "new"}" href="#lesson-${n}-trial">${tier === "night" ? twinkles(7) : ""}<span class="ico">${pic("cat", "idle", 48)}</span><span class="tbody"><b>Frøya’s Trial</b><span>${line}</span></span><span class="hs">${tb ? `<small>Highest score</small><strong>${tb}%</strong>` : `<small>Not tried yet</small>`}</span></a>`;
  }
  function medalHtml(o) {
    const twk = o.tier === "night" ? twinkles(9) : o.tier === "gold" ? twinkles(4) : "";
    return `<div class="medal ${o.tier}">${twk}<div class="mcat">${pic("cat", o.mood, o.tier === "ice" ? 96 : 144)}</div><div class="mtxt"><div class="mscore">${o.pct}%</div><h1>${o.head}</h1><p>${o.line}</p>${o.reward ? `<p class="reward">${o.reward}</p>` : ""}<div class="hsline">Highest score <b>${o.hs}%</b>${o.isBest && o.prev ? `<span class="newbest">New best</span>` : ""}</div></div></div>`;
  }

  // ---------- mascots ----------
  const PIXELATED = { cat: true, troll: true };
  const TROLL_FACES = false;                    // true = Tore's face changes during the fight (smug / shocked)
  const CAT = 96, CATBIG = 144, TROLL = 144;    // multiples of 48 keep the 48x48 pixel art sharp
  const MOUTH = { idle: '<path d="M38 72H62" stroke="#401" stroke-width="4" stroke-linecap="round"/>', happy: '<path d="M34 68Q50 88 66 68Z" fill="#401"/>', shock: '<ellipse cx="50" cy="74" rx="7" ry="9" fill="#401"/>' };
  const trollSvg = (m = "idle", size = 76) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}"><polygon points="20,52 0,28 28,38" fill="#5b8c5a"/><polygon points="80,52 100,28 72,38" fill="#5b8c5a"/><circle cx="50" cy="54" r="34" fill="#6fa86b"/><circle cx="38" cy="45" r="8" fill="#fff"/><circle cx="62" cy="45" r="8" fill="#fff"/><circle cx="38" cy="47" r="3.5" fill="#111"/><circle cx="62" cy="47" r="3.5" fill="#111"/><ellipse cx="50" cy="58" rx="8" ry="6" fill="#86bd82"/>${MOUTH[m] || MOUTH.idle}</svg>`;
  const imgTag = (k, m, s) => `<img class="${PIXELATED[k] ? "px" : ""}" src="${k}-${m}.png" data-k="${k}" data-m="${m}" style="height:${s}px;width:auto" alt="" onerror="NORSK_swap(this,${s})">`;
  // Tore is black line art with a see-through background, so he sits on a pale sheet of paper.
  const pic = (k, m, s) => k === "troll" ? `<span class="paper">${imgTag(k, m, s)}</span>` : imgTag(k, m, s);
  window.NORSK_swap = (el, s) => { const d = document.createElement("span"); d.innerHTML = el.dataset.k === "troll" ? trollSvg({ smug: "happy", shock: "shock" }[el.dataset.m] || "idle", s) : `<span style="font-size:${s * .7}px">🐱</span>`; el.replaceWith(d); };
  const sparkles = () => ["-28", "-8", "12", "30"].map((x, i) => `<span class="sp" style="--x:${x}px;left:${20 + i * 18}px;top:10px;animation-delay:${i * .08}s">✨</span>`).join("");
  function setMood(id, mood, spark, size) {
    const box = document.getElementById(id); if (!box) return;
    const img = box.querySelector("img[data-k]"), k = id === "cat" ? "cat" : "troll";
    box.querySelectorAll(".sp").forEach(e => e.remove());
    if (img) { img.src = `${k}-${mood}.png`; img.dataset.m = mood; if (size) img.style.height = size + "px"; }
    else box.innerHTML = pic(k, mood, size || Number(box.dataset.size) || CAT);
    if (spark && !opt("calm")) box.insertAdjacentHTML("beforeend", sparkles());
  }
  function retrigger(id, cls) { const b = document.getElementById(id); if (!b) return; b.classList.remove("hit", "taunt"); void b.offsetWidth; b.classList.add(cls); }

  // ---------- rendering helpers ----------
  const noteHtml = x => x.replace(/<table class="tbl">/g, '<div class="tblw"><table class="tbl">').replace(/<\/table>/g, "</table></div>");
  function render(html, anim = true) {
    page.innerHTML = html;
    if (anim) { page.classList.remove("in"); void page.offsetWidth; page.classList.add("in"); }
  }
  function setNav(name) { $$("[data-nav]").forEach(a => { if (a.dataset.nav === name) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }); }
  const LABELS = { "Type": "Type in Norwegian" };
  function splitPrompt(text) {
    const m = text.match(/^([^:]{3,48}): (.+)$/s);
    if (!m) return ["", text, false];
    const label = LABELS[m[1]] || m[1];
    return [label, m[2], /^(Translate to English|Fix|Make|Join|Put|Fill)/.test(m[1])];
  }
  const partOf = (q) => { const h = HOME.get(q.q); return h ? h : null; };
  function rereadHtml(topic, q) {
    const t = topic || partOf(q);
    if (!t) return "";
    const L = LES[t[0]], p = L && L.learn[t[1]];
    if (!p) return "";
    return `<details><summary>Re-read: ${esc(p.t)} (Lesson ${t[0]})</summary><div class="inner note">${noteHtml(p.x)}</div></details>`;
  }

  // ---------- routes ----------
  const routes = [];
  const route = () => {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    window.scrollTo(0, 0);
    endSession();
    for (const [re, fn, nav] of routes) { const m = h.match(re); if (m) { setNav(nav); return fn(m); } }
    setNav("lessons"); home();
  };

  // ---------- home ----------
  function nextStep() {
    for (let n = 0; n < LES.length; n++) {
      if (!LES[n]) continue;
      for (const [s] of STAGES) if (!done(n, s)) {
        if (s === "learn") { const p = LES[n].learn.findIndex((_, i) => !partDone(n, i)); return { n, s, text: `Lesson ${n}, Learn together, part ${p + 1}` }; }
        return { n, s, text: `Lesson ${n}, ${STAGE_NAME[s]}` };
      }
    }
    return null;
  }
  const started = () => LES.some((_, n) => store.keys().some(k => k.startsWith("part" + n + "-") || k.startsWith("done" + n + "-")) || best(n));
  function home() {
    const ns = nextStep(), any = started();
    const cont = ns ? `<a class="cont" href="#lesson-${ns.n}-${ns.s}"><div><small>${any ? "Next up" : "Start here"}</small><strong>${esc(ns.text)}</strong></div><span class="btn small">${any ? "Continue" : "Start"}</span></a>`
      : `<a class="cont" href="#review"><div><small>All done</small><strong>You finished every lesson. Keep it fresh with a review.</strong></div><span class="btn small">Review</span></a>`;
    const rows = LES.map((L, n) => {
      const pips = STAGES.map(([s]) => `<i class="${done(n, s) ? "on" : ""}"></i>`).join("");
      const tb = trialBest(n);
      const marks = `${best(n) >= 90 ? "★" : ""}${tb >= 90 ? ` <span class="tm ${tb >= 100 ? "night" : "gold"}" title="Frøya’s Trial">✦</span>` : ""}${store.num("boss" + n) ? " ⚔️" : ""}`;
      return `<li><a href="#lesson-${n}"><span class="num">${n}</span><span><span class="t">${esc(TITLES[n])}</span><span class="d">${esc(BLURBS[n])}</span></span><span class="meta"><span>${marks}</span><span class="pips" aria-label="Stages finished">${pips}</span></span></a></li>`;
    }).join("");
    const ios = /iphone|ipad/i.test(navigator.userAgent) && !navigator.standalone && !store.num("tipseen");
    render(`<div class="hero"><h1>Learn Norwegian.</h1><p>Nine lessons, all open. Take your time, and read the notes.</p></div>${cont}
      <a class="fl-home" href="#flyt"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 5q4.5-4 9 0t9 0 9 0 9 0"/><path d="M2 12q4.5-4 9 0t9 0 9 0 9 0"/><path d="M2 19q4.5-4 9 0t9 0 9 0 9 0"/></svg><span><b>Flyt</b><span class="d">No typing. Pick the right answer, keep a streak, and let the river carry you.</span></span><span class="go">›</span></a>
      <ol class="toc" style="padding:0">${rows}</ol>
      ${ios ? `<div class="tip"><b>Add NORSK to your Home Screen.</b> In Safari, tap the Share button, then Add to Home Screen. It opens like an app.<br><button class="btn ghost small" id="tipx">Got it</button></div>` : ""}
      <div class="foot">Your progress is saved on this device only.</div>`);
    const tx = $("#tipx"); if (tx) tx.onclick = () => { store.set("tipseen", 1); home(); };
  }
  routes.push([/^(lessons)?$/, home, "lessons"]);

  // ---------- lesson page ----------
  function lessonPage(n) {
    const L = LES[n];
    if (!L) return render(`<a class="back" href="#">‹ All lessons</a><h1>Lesson ${n}</h1><p class="muted">Not written yet.</p>`);
    const partsDone = L.learn.filter((_, i) => partDone(n, i)).length;
    const stageRows = STAGES.map(([s, name, desc], i) => {
      const ok = done(n, s), extra = s === "test" && best(n) ? ` (best ${best(n)}%)` : s === "learn" ? ` (${partsDone} of ${L.learn.length} parts)` : "";
      return `<li><a class="row" href="#lesson-${n}-${s}"><span class="n">${i + 1}</span><span class="tt">${name}<span class="muted" style="font-weight:400">${extra}</span></span><span class="ck">${ok ? "✓" : ""}</span><span class="dd">${desc}</span></a>` +
        (s === "learn" ? `<ul class="parts">${L.learn.map((p, pi) => `<li><a href="#lesson-${n}-learn-${pi}"><span>${pi + 1}. ${esc(p.t)}</span><span class="ck">${partDone(n, pi) ? "✓" : ""}</span></a></li>`).join("")}</ul>` : "") + `</li>`;
    }).join("");
    render(`<a class="back" href="#">‹ All lessons</a>
      <div class="lhead"><div class="big">${n}</div><h1>${esc(TITLES[n])}</h1><p>${esc(BLURBS[n])}${best(n) ? ` Best test score: ${best(n)}%.` : " Score 90% or more on the test for a ★."}</p></div>
      <h2 class="sec">Class mode</h2><ul class="stages">${stageRows}</ul>
      <h2 class="sec">Play mode</h2>
      <div class="playgrid">
        <a class="pcard" href="#lesson-${n}-boss"><span class="ico">${pic("troll", "idle", 48)}</span><span><b>Boss fight${store.num("boss" + n) ? " ⚔️" : ""}</b><span>Tore the Troll wants to stop you learning. Frøya is on your side. You have 3 hearts.</span></span></a>
        <a class="pcard" href="#lesson-${n}-tiles"><span class="ico"><span class="mini-tiles"><i>jeg</i><i>er</i></span></span><span><b>Word tiles${done(n, "tiles") ? " ✓" : ""}</b><span>Tap words to build the sentence. No typing.</span></span></a>
        <a class="pcard wide" href="#flyt-${n}"><span class="ico"><svg class="flyt-ico" viewBox="0 0 40 24" aria-hidden="true"><path d="M2 5q4.5-4 9 0t9 0 9 0 9 0"/><path d="M2 12q4.5-4 9 0t9 0 9 0 9 0"/><path d="M2 19q4.5-4 9 0t9 0 9 0 9 0"/></svg></span><span><b>Flyt</b><span>Two answers, one is right. Swipe or tap, keep a streak. No typing.</span></span></a>
      </div>${trialCard(n)}`);
  }
  routes.push([/^lesson-(\d)$/, m => lessonPage(Number(m[1])), "lessons"]);

  // ---------- sessions ----------
  let S = null;
  function endSession() { if (S && S.onKey) document.removeEventListener("keydown", S.onKey); S = null; }
  const qa = () => document.getElementById("qa");

  function buildQueue(kind, n) {
    const L = LES[n], own = allOf(L).filter(markable);
    const old = LES.slice(0, n).filter(Boolean).flatMap(l => [...l.practice, ...l.challenge]).filter(markable);
    const tail = list => list.filter(q => q.write);
    if (kind === "practice" || kind === "challenge") return [...mix(L[kind].filter(markable)), ...tail(L[kind])];
    if (kind === "test" || kind === "boss") return mix([...mix(own).slice(0, n === 0 ? 18 : 14), ...mix(old).slice(0, 4)]);
    if (kind === "tiles") return mix(own.filter(tileOk)).slice(0, 10);
    return [];
  }
  const NAMES = window.NAMES || [];
  const tw = w => { w = w.replace(/[.,!?]/g, ""); return NAMES.find(x => x.toLowerCase() === w.toLowerCase()) || w.toLowerCase(); };
  const tileOk = q => !q.write && !q.o && !/^(Type|Translate to English|Fix|Which|Fill|Present tense)/.test(q.q) && q.a[0].split(" ").length >= 2 && q.a[0].split(" ").length <= 12;

  function stageRoute(n, kind, part, quick) {
    const L = LES[n];
    if (!L) return lessonPage(n);
    const back = { href: "#lesson-" + n, text: "Lesson " + n };
    if (kind === "trial") {
      // Locked until the lesson's test has a ★: send anyone who types the address back to the lesson page.
      if (!trialOpen(n)) { history.replaceState(null, "", "#lesson-" + n); return lessonPage(n); }
      return startSession({ kind, n, back, queue: trialQueue(n), intro: !quick });
    }
    if (kind === "learn") {
      let start = part != null ? Number(part) : L.learn.findIndex((_, i) => !partDone(n, i));
      if (start < 0 || start >= L.learn.length) start = 0;
      const parts = L.learn.map((p, i) => ({ p: i, part: p, qs: p.qs })).slice(start);
      return startSession({ kind, n, back, parts, partIdx: -1, pq: null, total: parts.reduce((s, x) => s + x.qs.length, 0), queue: [] });
    }
    startSession({ kind, n, back, queue: buildQueue(kind, n) });
  }
  routes.push([/^lesson-(\d)-(learn|practice|challenge|test|boss|tiles|trial)(?:-(\d+))?$/, m => stageRoute(Number(m[1]), m[2], m[3]), "lessons"]);

  // cfg: { kind, n?, back, queue, label?, noMistakes? }
  function startSession(cfg) {
    endSession();
    S = Object.assign({ score: 0, wrong: new Set(), cleared: 0, answered: false, hearts: 3, cur: null, revealed: false }, cfg);
    if (S.kind !== "learn") { S.total = S.queue.length; S.marked = S.queue.filter(markable).length; } else S.marked = S.total;
    if (!S.total) { render(`<a class="back" href="${S.back.href}">‹ ${esc(S.back.text)}</a><h1>Nothing here yet</h1><p class="muted">There are no questions for this yet.</p>`); return; }
    S.onKey = onKey; document.addEventListener("keydown", onKey);
    drawFrame();
    if (S.intro) return trialIntro();
    next();
  }
  function onKey(e) {
    if (!S) return;
    const tag = e.target.tagName;
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && tag !== "BUTTON" && tag !== "A" && tag !== "SUMMARY" && tag !== "TEXTAREA") {
      const go = document.getElementById("go"); if (go && !go.disabled) { e.preventDefault(); go.click(); }
    } else if (/^[1-4]$/.test(e.key) && tag !== "INPUT" && tag !== "TEXTAREA") {
      const b = $$(".opt")[Number(e.key) - 1]; if (b && !b.disabled) b.click();
    }
  }
  function drawFrame() {
    const boss = S.kind === "boss";
    const label = S.label || STAGE_NAME[S.kind];
    const prog = boss
      ? `<div class="arena"><div id="cat" class="mbox" data-size="${CAT}">${pic("cat", "idle", CAT)}</div><div id="troll" class="mbox" data-size="${TROLL}">${pic("troll", "idle", TROLL)}</div></div>
         <div class="prog"><span>Frøya vs Tore</span><div class="bar hp"><div id="fill" style="width:100%"></div></div><span class="hearts" id="hearts">${"❤️".repeat(S.hearts)}</span></div>`
      : `<div class="prog"><div id="cat" class="mbox" data-size="${CAT}">${pic("cat", "idle", CAT)}</div><div class="bar"><div id="fill" style="width:0"></div></div><span class="cnt" id="cnt">0 / ${S.total}</span></div>`;
    render(`<div class="sess-top"><a class="back" href="${S.back.href}">‹ ${esc(S.back.text)}</a><span class="lab">${esc(label)}</span></div>${prog}${S.kind === "trial" ? '<div class="perf" id="perf"></div>' : ""}<div id="qa"></div>`);
    if (S.kind === "trial") updatePerf();
  }
  function updateProgress() {
    const fill = $("#fill"), cnt = $("#cnt");
    if (S.kind === "boss") { fill.style.width = Math.max(0, (1 - S.cleared / S.total)) * 100 + "%"; $("#hearts").textContent = "❤️".repeat(Math.max(S.hearts, 0)) + "🖤".repeat(Math.max(3 - S.hearts, 0)); }
    else { fill.style.width = S.cleared / S.total * 100 + "%"; cnt.textContent = `${S.cleared} / ${S.total}`; if (S.kind === "trial") updatePerf(); }
  }
  // Trial only: counts slips and says whether gold is still in reach. Blank until the first slip, and it never
  // mentions anything above gold (that one is a secret to discover).
  function updatePerf() {
    const el = $("#perf"); if (!el) return;
    const slips = S.wrong.size, ok = slips <= goldSlips(S.total);
    el.className = "perf " + (slips === 0 ? "" : ok ? "gold" : "out");
    el.textContent = slips === 0 ? "" : ok ? `${slips} ${slips === 1 ? "slip" : "slips"}. Gold is still in reach.` : `${slips} slips. Gold is out of reach, but keep going.`;
  }
  // Trial only: Frøya introduces herself and the rules before the first question.
  function trialIntro() {
    const prog = $(".prog"), pf = $("#perf");
    prog.classList.add("off"); if (pf) pf.classList.add("off");
    qa().innerHTML = `<div class="intro trial-intro">
      <div class="talk"><div class="who">${pic("cat", "idle", 96)}</div><div class="say"><b>Frøya</b><p>I’m Frøya. You earned the ★, so let’s see what you really know, shall we?</p></div></div>
      <ul class="rules">
        <li><b>${S.total} questions.</b> ${S.n > 0 ? "Most are from this lesson, and some come from earlier ones." : "All of them are from this lesson."}</li>
        <li><b>You type every answer.</b> No hints, no multiple choice.</li>
        <li><b>One try each.</b> A wrong answer is explained, then we move on.</li>
        <li><b>90% or more is gold.</b> Your best score is kept.</li>
      </ul>
      <div class="actions"><button class="btn" id="go">Begin</button></div></div>`;
    $("#go").onclick = () => { prog.classList.remove("off"); if (pf) pf.classList.remove("off"); next(); };
    window.scrollTo(0, 0);
  }
  const curQueue = () => S.kind === "learn" ? S.pq : S.queue;

  function next() {
    if (S.answered || S.cur) setMood("cat", "idle");
    S.answered = false; S.cur = null; S.revealed = false;
    if (S.kind === "boss" && S.hearts <= 0) return bossLose();
    if (S.kind === "learn") return nextLearn();
    if (!S.queue.length) return finish();
    S.cur = S.queue[0];
    show();
  }
  function show() {
    const q = S.cur;
    if (q.write) renderWrite();
    else if (q.o) renderMC();
    else if (S.kind === "tiles") renderTiles();
    else renderTyped();
    const input = $("#in"); if (input) input.focus({ preventScroll: true });
  }
  function nextLearn() {
    if (S.pq && S.pq.length) { S.cur = S.pq[0]; return show(); }
    if (S.pq && !S.pq.length) store.set("part" + S.n + "-" + S.parts[S.partIdx].p, 1);
    S.partIdx++; S.pq = null;
    if (S.partIdx >= S.parts.length) return finish();
    const pt = S.parts[S.partIdx], L = LES[S.n];
    qa().innerHTML = `<div class="intro"><div class="stepno">Part ${pt.p + 1} of ${L.learn.length}</div><h1>${esc(pt.part.t)}</h1><div class="note">${noteHtml(pt.part.x)}</div><div class="actions"><button class="btn" id="go">Start exercises</button></div></div>`;
    $("#go").onclick = () => { S.pq = [...pt.qs]; next(); };
    window.scrollTo(0, 0);
  }

  // The question header: optional note (learn), label and body
  function qHead(q) {
    const [label, body, no] = splitPrompt(q.q);
    let note = "";
    if (S.kind === "learn") { const pt = S.parts[S.partIdx]; note = `<details><summary>Show the lesson note</summary><div class="inner note">${noteHtml(pt.part.x)}</div></details><div style="height:14px"></div>`; }
    return `${note}${label ? `<div class="q-label">${esc(label)}</div>` : ""}<div class="q-body${no ? " no" : ""}">${esc(body)}</div>`;
  }
  // The hint button (not the hints inside Learn, which are part of the teaching) can be switched off in Settings.
  const canHint = () => !opt("nohints") && ["practice", "review", "mixed", "vocab"].includes(S.kind);
  const keysHtml = () => opt("nokeys") ? "" : ["æ", "ø", "å"].map(c => `<button class="key" type="button" data-c="${c}">${c}</button>`).join("");

  function renderTyped() {
    const q = S.cur;
    const hint = q.h && S.kind === "learn" ? `<div class="hinttxt">Hint: ${esc(q.h)}</div>` : "";
    const keyRow = keysHtml() + (canHint() && q.h ? `<button class="hintbtn" type="button" id="hintbtn">Show hint</button>` : "");
    qa().innerHTML = `${qHead(q)}${hint}
      <label class="sr" for="in">Your answer</label>
      <input id="in" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" lang="nb">
      ${keyRow ? `<div class="keys">${keyRow}</div>` : ""}
      <div class="actions"><button class="btn" id="go">Check</button></div><div id="out" aria-live="polite"></div>`;
    const input = $("#in");
    $$(".key").forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => { if (S.answered) return; input.setRangeText(b.dataset.c, input.selectionStart, input.selectionEnd, "end"); input.focus(); }; });
    const hb = $("#hintbtn"); if (hb) hb.onclick = () => { hb.replaceWith(Object.assign(document.createElement("div"), { className: "hinttxt", textContent: "Hint: " + q.h })); };
    $("#go").onclick = () => {
      if (S.answered) return next();
      if (!clean(input.value)) { input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake"); input.focus(); return; }
      S.answered = true; input.readOnly = true;
      const val = input.value, ok = E.isCorrect(q, val);
      grade(q, ok);
      feedback(q, ok, val);
    };
  }

  function grade(q, ok) {
    const L = curQueue(); L.shift();
    if (ok) {
      S.score++; S.cleared++;
      if (S.kind === "review" || S.kind === "mixed") delM(q);
    } else {
      if (!S.noMistakes) addM(q);
      S.wrong.add(q);
      if (S.kind === "test" || S.kind === "trial") S.cleared++;
      else if (S.kind === "boss") { S.hearts--; L.push(q); }
      else L.push(q);
    }
    setMood("cat", ok ? "happy" : "oops", ok);
    if (S.kind === "boss") { retrigger("troll", ok ? "hit" : "taunt"); if (TROLL_FACES) setMood("troll", ok ? "shock" : "smug", false, TROLL); }
    updateProgress();
  }
  const PRAISE = ["Correct!", "Correct!", "Yes!", "Right.", "Well done."];
  function feedback(q, ok, val) {
    const boss = S.kind === "boss";
    let html;
    if (ok) {
      const showWhy = q.w && !["test", "boss", "trial"].includes(S.kind);
      html = `<div class="fb ok"><h3>${boss ? "Direct hit!" : pick(PRAISE)}</h3>${showWhy ? `<p class="why">${esc(q.w)}</p>` : ""}</div>`;
    } else {
      const ex = q.o ? { lines: [], ops: [], b: [] } : E.explain(q, val, q.q);
      const ans = q.o ? `<div class="diff"><div><em>Answer</em><p>${esc(q.a[0])}</p></div></div>` : E.diffHtml(q, val, ex);
      const lines = ex.lines.map(l => `<p class="why">${l}</p>`).join("");
      const why = q.w ? `<p class="why">${esc(q.w)}</p>` : "";
      let gloss = "";
      if (!q.o) {
        const toks = /^Translate to English/.test(q.q) ? E.toks(q.q.replace(/^Translate to English: /, "")) : ex.b;
        if (toks.length) gloss = `<details><summary>Word by word</summary><div class="inner">${E.glossHtml(toks)}</div></details>`;
      }
      html = `<div class="fb no"><h3>${boss ? "Tore laughs." : ex.close ? "Almost." : "Not quite."}</h3>${ans}${lines}${why}${gloss}${rereadHtml(ex.topic, q)}<div class="rep"><button class="reportbtn" type="button" id="report">Report this question</button></div></div>`;
    }
    $("#out").innerHTML = html;
    const go = $("#go"); if (go) go.textContent = "Next";
    const rb = $("#report"); if (rb) rb.onclick = () => sendReport(q, ok, val, rb);
    reveal();
  }

  // ---------- report a question: no server, so the text is copied (or shared on a phone) and the person sends it ----------
  let lastReport = "";
  const getReport = () => lastReport;
  function reportText(q, ok, val) {
    const where = S && S.n != null ? `Lesson ${S.n}, ${STAGE_NAME[S.kind] || S.kind}` : (S && (S.label || STAGE_NAME[S.kind])) || "";
    return ["NORSK question report", where, `Question: ${q.q}`, `My answer: ${String(val).trim()}`,
      `Marked: ${ok ? "right" : "wrong"}. The app accepts: ${q.a.join(" / ")}`, "What I think is wrong: "].filter(Boolean).join("\n");
  }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    return new Promise((res, rej) => {
      try { const ta = document.createElement("textarea"); ta.value = t; ta.style.cssText = "position:fixed;top:0;opacity:0"; document.body.appendChild(ta); ta.select(); const ok = document.execCommand("copy"); ta.remove(); ok ? res() : rej(new Error("copy")); } catch (e) { rej(e); }
    });
  }
  function sendReport(q, ok, val, btn) {
    const text = lastReport = reportText(q, ok, val);
    const done = msg => { btn.textContent = msg; const go = $("#go"); if (go) go.focus({ preventScroll: true }); };
    const manual = () => {
      if (!btn.parentNode.querySelector("textarea")) btn.insertAdjacentHTML("afterend", `<textarea class="rtext" readonly rows="6" aria-label="Report text"></textarea>`);
      const ta = btn.parentNode.querySelector("textarea"); ta.value = text; ta.focus(); ta.select();
      btn.textContent = "Copy this text and send it";
    };
    const phone = matchMedia("(pointer: coarse)").matches && navigator.share;
    if (phone) navigator.share({ title: "NORSK question report", text }).then(() => done("Shared. Thank you."), e => { if (e && e.name === "AbortError") return; copyText(text).then(() => done("Copied. Paste it in a message."), manual); });
    else copyText(text).then(() => done("Copied. Paste it in a message."), manual);
  }
  // After an answer, make sure the top of the feedback is on screen without hiding the Next button above it.
  function reveal() {
    const out = $("#out"); if (!out) return;
    const r = out.getBoundingClientRect(), vh = window.innerHeight;
    if (r.top > vh * 0.6) window.scrollBy({ top: r.top - vh * 0.42, behavior: opt("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  function renderMC() {
    const q = S.cur, opts = mix(q.o);
    qa().innerHTML = `${qHead(q)}<div class="opts">${opts.map((o, i) => `<button class="opt" type="button" data-i="${i}"><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join("")}</div>
      <div class="actions" id="act"></div><div id="out" aria-live="polite"></div>`;
    $$(".opt").forEach(b => b.onclick = () => {
      if (S.answered) return; S.answered = true;
      const ok = clean(opts[b.dataset.i]) === clean(q.a[0]);
      $$(".opt").forEach(x => { x.disabled = true; if (clean(opts[x.dataset.i]) === clean(q.a[0])) x.classList.add("right"); });
      if (!ok) b.classList.add("wrong");
      grade(q, ok);
      $("#act").innerHTML = `<button class="btn" id="go" type="button">Next</button>`;
      feedback(q, ok, opts[b.dataset.i]);
      const go = $("#go"); go.onclick = next; go.focus({ preventScroll: true });
    });
  }

  function renderWrite() {
    const q = S.cur;
    qa().innerHTML = `<div class="q-label">Writing task. This one is not marked.</div><div class="q-body">${esc(q.q)}</div>
      <label class="sr" for="wr">Your writing</label>
      <textarea id="wr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="nb" placeholder="Write in Norwegian here."></textarea>
      ${keysHtml() ? `<div class="keys">${keysHtml()}</div>` : ""}
      <div id="out" aria-live="polite"></div>
      <div class="actions"><button class="btn" id="go">Show model answer</button><button class="btn ghost" id="skip">Skip</button></div>`;
    const ta = $("#wr");
    $$(".key").forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => { ta.setRangeText(b.dataset.c, ta.selectionStart, ta.selectionEnd, "end"); ta.focus(); }; });
    const finishWrite = () => { S.queue.shift(); S.cleared++; setMood("cat", "happy", true); updateProgress(); };
    $("#go").onclick = () => {
      if (S.revealed) return next();
      S.revealed = true;
      $("#out").innerHTML = `<div class="model">${(Array.isArray(q.m) ? q.m : [q.m]).map(l => `<p>${esc(l)}</p>`).join("")}<small>Compare, don’t copy. Your sentences can be different and still right. Check word order, ikke and the endings.${q.h ? " " + esc(q.h) : ""}</small></div>`;
      finishWrite(); $("#go").textContent = "Next"; $("#skip").remove();
    };
    $("#skip").onclick = () => { S.queue.shift(); S.cleared++; updateProgress(); next(); };
  }

  function renderTiles() {
    const q = S.cur, words = q.a[0].split(" ").map(tw);
    const pool = [...new Set(ALLQ.map(x => x.q).filter(tileOk).flatMap(x => x.a[0].split(" ").map(tw)))].filter(w => !words.includes(w));
    const tiles = mix([...words, ...mix(pool).slice(0, 3)].map((w, i) => ({ w, i })));
    let built = [], answered = false, ok = false;
    const draw = () => {
      qa().innerHTML = `${qHead(q)}
        <div class="built" aria-label="Your sentence">${built.map(t => `<button class="tile" type="button" data-b="${t.i}">${esc(t.w)}</button>`).join("")}</div>
        <div class="tiles">${tiles.filter(t => !built.includes(t)).map(t => `<button class="tile" type="button" data-t="${t.i}">${esc(t.w)}</button>`).join("")}</div>
        <div class="actions"><button class="btn" id="go">${answered ? "Next" : "Check"}</button></div><div id="out" aria-live="polite"></div>`;
      if (answered) {
        S.answered = true;
        const val = built.map(t => t.w).join(" ");
        const ex = ok ? null : E.explain(q, val, q.q);
        $("#out").innerHTML = ok ? `<div class="fb ok"><h3>${pick(PRAISE)}</h3></div>`
          : `<div class="fb no"><h3>${ex.close ? "Almost." : "Not quite."}</h3>${E.diffHtml(q, val, ex)}${ex.lines.map(l => `<p class="why">${l}</p>`).join("")}${rereadHtml(ex.topic, q)}</div>`;
        $("#go").onclick = next; reveal(); return;
      }
      $$("[data-t]").forEach(b => b.onclick = () => { built.push(tiles.find(t => t.i == b.dataset.t)); draw(); });
      $$("[data-b]").forEach(b => b.onclick = () => { built = built.filter(t => t.i != b.dataset.b); draw(); });
      $("#go").onclick = () => {
        if (!built.length) return;
        answered = true; ok = E.isCorrect(q, built.map(t => t.w).join(" "));
        grade(q, ok); draw();
      };
    };
    draw();
  }

  // ---------- finishing ----------
  function endActions(n, kind, backText) {
    const stages = ["learn", "practice", "challenge", "test"], i = stages.indexOf(kind);
    const nextS = i >= 0 && i < 3 ? stages[i + 1] : null;
    return `<div class="actions">${nextS ? `<a class="btn" href="#lesson-${n}-${nextS}">Continue to ${STAGE_NAME[nextS]}</a>` : `<a class="btn" href="#lesson-${n}">${backText || "Back to lesson " + n}</a>`}<button class="btn ghost" id="again">Do it again</button>${nextS ? `<a class="btn ghost" href="#lesson-${n}">Lesson ${n}</a>` : ""}</div>`;
  }
  const missedList = list => list.length ? `<h2 class="sec">To review</h2><ul class="missed">${list.map(q => `<li><small>${esc(q.q)}</small><b>${esc(q.a[0] || (q.o && q.o[0]) || "")}</b></li>`).join("")}</ul>` : "";
  function finish() {
    const k = S.kind;
    document.dispatchEvent(new CustomEvent("norsk:finish", { detail: { kind: k } }));        // froya.js listens: finishing anything ends her cool-down
    S.cur = null;
    setMood("cat", "happy", false, S.kind === "boss" ? CATBIG : undefined);
    if (S.n != null && !["review", "mixed", "vocab", "trial"].includes(k)) {
      if (k === "learn") { if (LES[S.n].learn.every((_, i) => partDone(S.n, i))) store.set("done" + S.n + "-learn", 1); }
      else store.set("done" + S.n + "-" + k, 1);
    }
    let out = "";
    const wrong = [...S.wrong], first = Math.max(0, S.marked - wrong.length);
    if (k === "boss") {
      store.set("boss" + S.n, 1);
      setMood("cat", "proud", false, CATBIG); setMood("troll", "shock", false, TROLL);
      out = `<h1>Tore is defeated! ⚔️</h1><p class="muted">You got through all ${S.total} questions and lost ${3 - S.hearts} of 3 hearts. Frøya is very proud of you.</p>${missedList(wrong)}<div class="actions"><a class="btn" href="#lesson-${S.n}">Back to lesson ${S.n}</a><button class="btn ghost" id="again">Fight again</button></div>`;
    } else if (k === "test") {
      const pct = Math.round(S.score / S.total * 100);
      store.set("best" + S.n, Math.max(pct, best(S.n)));
      const door = pct >= 90 && !trialBest(S.n);
      out = `<div class="fin"><div class="score">${pct}%</div><div><h1>${pct >= 90 ? "★ Excellent." : pct >= 70 ? "Good work." : "Keep going."}</h1><p class="muted" style="margin:4px 0 0">${S.score} of ${S.total} right. ${pct >= 90 ? "You earned the star. Frøya is proud." : "Get 90% or more for a ★."}</p></div></div>${door ? `<div class="door">${pic("cat", "happy", 48)}<p><b>Frøya wants a word.</b> Something new opened on this lesson’s page.</p></div>` : ""}${missedList(wrong)}${endActions(S.n, k, door ? "See what opened" : "")}`;
    } else if (k === "trial") {
      const slips = S.total - S.score, perfect = slips === 0;
      const pct = perfect ? 100 : Math.min(99, Math.round(S.score / S.total * 100));
      const prev = trialBest(S.n), isBest = pct > prev, tier = trialTier(pct), hs = Math.max(pct, prev);
      if (isBest) store.set("trial" + S.n, pct);
      const head = perfect ? "Perfect." : pct >= 90 ? "Gold." : pct >= 70 ? "Close." : "Not yet.";
      const line = perfect ? "Not one slip, no hints, no second tries. Frøya has nothing left to correct."
        : pct >= 90 ? `${slips} ${slips === 1 ? "slip" : "slips"}.`
        : pct >= 70 ? "Gold starts at 90%. Read what you missed below, then try again."
        : "This one is hard on purpose. Read what you missed below. It is in your Review list too.";
      const reward = isBest && tier !== "ice" && trialTier(prev) !== tier ? `Your outline on the lesson page is now ${tier === "night" ? "midnight" : "gold"}.` : "";
      S.restart = () => stageRoute(S.n, "trial", null, true);
      $(".prog").classList.add("off"); const pf = $("#perf"); if (pf) pf.classList.add("off");
      const cta = pct >= 90 ? `<a class="btn" href="#lesson-${S.n}">Back to lesson ${S.n}</a><button class="btn ghost" id="again">Go again</button>`
        : `<button class="btn" id="again">Try again</button><a class="btn ghost" href="#lesson-${S.n}">Back to lesson ${S.n}</a>`;
      out = `${medalHtml({ tier, pct, head, line, reward, hs, isBest, prev, mood: pct >= 90 ? "proud" : pct >= 70 ? "happy" : "idle" })}${missedList(wrong)}<div class="actions">${cta}</div>`;
    } else if (k === "tiles") {
      out = `<h1>Done.</h1><p class="muted">${first} of ${S.total} sentences built right the first time.</p><div class="actions"><a class="btn" href="#lesson-${S.n}">Back to lesson ${S.n}</a><button class="btn ghost" id="again">Play again</button></div>`;
    } else if (k === "learn") {
      const all = LES[S.n].learn.every((_, i) => partDone(S.n, i));
      out = `<h1>${all ? "Lesson notes finished." : "Parts finished."}</h1><p class="muted">${all ? "Every part of this lesson is done. Practice is next." : "The other parts are still open. Open the lesson to see which."}</p>${endActions(S.n, k)}`;
    } else if (S.n != null) {
      out = `<h1>Done.</h1><p class="muted">${first} of ${S.marked} right the first time.${wrong.length ? " The ones you missed will come back in Review." : ""}</p>${endActions(S.n, k)}`;
    } else {
      out = `<h1>Done.</h1><p class="muted">${first} of ${S.marked} right the first time.</p>${missedList(wrong)}<div class="actions"><a class="btn" href="${S.back.href}">${esc(S.back.text)}</a><button class="btn ghost" id="again">Do it again</button></div>`;
    }
    qa().innerHTML = out;
    const again = $("#again"); if (again) again.onclick = () => (S.restart ? S.restart() : (S.n != null ? stageRoute(S.n, k) : route()));
    window.scrollTo(0, 0);
  }
  function bossLose() {
    setMood("cat", "disappointed", false, CATBIG); setMood("troll", "smug", false, TROLL);
    $("#hearts").textContent = "🖤🖤🖤";
    qa().innerHTML = `<h1>Tore wins this round.</h1><p class="muted">You got ${S.score} of ${S.total} questions right. Frøya believes you can win the rematch.</p>${missedList([...S.wrong])}<div class="actions"><button class="btn" id="again">Rematch</button><a class="btn ghost" href="#lesson-${S.n}">Back to lesson ${S.n}</a></div>`;
    $("#again").onclick = () => stageRoute(S.n, "boss");
  }

  // ---------- keyboard on phones: hide the tab bar while typing ----------
  // The bar hides while a text box has focus. The state is always read from what is really focused, and read again
  // whenever the page content changes, because Safari sends no "focus left" event when the focused box is removed
  // from the page. Waiting for that event used to leave the bar stuck hidden after leaving a lesson mid-question.
  const isField = el => !!el && /^(INPUT|TEXTAREA)$/.test(el.tagName);
  const syncTyping = () => document.body.classList.toggle("typing", isField(document.activeElement));
  document.addEventListener("focusin", syncTyping);
  document.addEventListener("focusout", () => setTimeout(syncTyping, 50));
  new MutationObserver(syncTyping).observe(page, { childList: true, subtree: true });
  window.addEventListener("pageshow", syncTyping);

  // ---------- public API for pages.js ----------
  window.NORSK = { LES, TITLES, BLURBS, ALLQ, HOME, routes, store, best, trialBest, trialOpen, done, partDone, getM, addM, delM, mix, pick, esc, clean, pic, setMood, render, setNav, startSession, noteHtml, allOf, markable, home, lessonPage, started, rereadHtml, STAGE_NAME, route, opt, setOpt, resetProgress, getReport, copyText };
  if (window.__NORSK_TEST) window.__app = { get S() { return S; }, stageRoute, route, trialQueue };

  window.addEventListener("hashchange", route);
  window.addEventListener("DOMContentLoaded", route);
  if (document.readyState !== "loading") setTimeout(route, 0);

  // Works offline and installs on a phone. Skipped when the page is opened as a plain file.
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !/[?&]nosw\b/.test(location.search)) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { }));
  }
})();
