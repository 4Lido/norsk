// NORSK Flyt ("flow"): a game with no typing, made only from the course's own sentences.
// Every card is a quick two-way choice. The cards come from flytcards.js; the screens, the river and the rules live here and in flyt.css.
//
//   Calm    no clock, no lives. A wrong answer stops, says why, and waits for you.
//   Flow    a gentle clock and 3 lives. The clock tightens as your streak grows.
//   Rapids  a fast clock and 2 lives.
//
// Streaks raise the multiplier, the river speeds up and the northern lights get brighter. A wrong answer saves the sentence to
// Review (so you can type it later), and the card comes back a few cards on. Nothing here is sent anywhere.
// Tests: ONLY=flyt node tools/sim.js (tools/flyt-tests.js). Sounds are synthesized here, nothing is downloaded.
(function () {
  "use strict";
  const N = window.NORSK, FC = window.FLYTCARDS;
  if (!N || !FC) return;
  const { store, esc, opt, setOpt, render, pic } = N;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];

  // ---------- numbers you may want to tune ----------
  const CFG = {
    hit: { calm: 460, flow: 190, rapids: 150 },  // ms between a right answer and the next card
    miss: 1500,                                  // ms the right answer stays up after a miss in Flow and Rapids (a tap skips it)
    skip: 320,                                   // ms before a tap may skip that
    scene: 25,                                   // right answers per scene
    minCards: 12,                                // a set smaller than this cannot be played
    fast: false,                                 // tests only: no waiting between cards
    timeScale: 1                                 // tests only: shrink the card clocks
  };
  const VIBES = {
    calm: { name: "Calm", line: "No clock, no lives. A wrong answer stops and explains itself.", lives: 0, t0: 0, t1: 0, waves: 1 },
    flow: { name: "Flow", line: "A gentle clock and 3 lives. It tightens as your streak grows.", lives: 3, t0: 9, t1: 4.5, waves: 2 },
    rapids: { name: "Rapids", line: "A fast clock and 2 lives. Long streaks pay a lot.", lives: 2, t0: 6, t1: 2.6, waves: 3 }
  };
  const FOCI = {
    mix: { name: "Mix", line: "Meanings, word order and grammar, all shuffled together." },
    order: { name: "Word order", line: "Where ikke, aldri and the verb go. Pick the sentence that is built right." },
    ikke: { name: "Ikke", line: "Every card about “not” and “never”: where it goes and what it does to a sentence." },
    meaning: { name: "Meaning", line: "What sentences and words mean, in both directions." }
  };
  const SCENES = [
    { no: "Skumring", en: "dusk", a: "#0b1020", b: "#1c2a49", aur: 0.55, hue: 168 },
    { no: "Nordlys", en: "northern lights", a: "#060b18", b: "#0f2c3d", aur: 1, hue: 158 },
    { no: "Daggry", en: "dawn", a: "#0f1830", b: "#4a3d5e", aur: 0.6, hue: 292 },
    { no: "Fjord", en: "fjord", a: "#08111e", b: "#133648", aur: 0.8, hue: 190 }
  ];
  // What is kept on the device. Every key starts with "flyt", so Reset progress wipes them too.
  const K = { sel: "flytsel", vibe: "flytvibe", focus: "flytfocus", best: v => "flytbest-" + v };

  const now = () => (window.performance && performance.now ? performance.now() : Date.now());
  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const calm = () => opt("calm") || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const buzz = p => { try { if (!calm() && navigator.vibrate) navigator.vibrate(p); } catch (e) { } };
  let CORE = null;
  const core = () => CORE || (CORE = FC.build(N.ALLQ));

  // ---------- sound: a few tiny synthesized effects, always quiet; the speaker button mutes them ----------
  let AC = null, MASTER = null, NOISE = null;
  function audio() {
    if (AC) return AC;
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      AC = new C(); const g = AC.createGain(), comp = AC.createDynamicsCompressor();
      g.gain.value = 0.7; g.connect(comp); comp.connect(AC.destination); MASTER = g;
    } catch (e) { AC = null; }
    return AC;
  }
  const soundOn = () => { if (!AC || opt("nosound")) return false; if (AC.state === "suspended" && AC.resume) AC.resume().catch(() => { }); return true; };
  function tone(o) {
    if (!soundOn()) return;
    const t0 = AC.currentTime + (o.at || 0), t = o.t || 0.2, osc = AC.createOscillator(), g = AC.createGain();
    osc.type = o.type || "sine"; osc.frequency.setValueAtTime(o.f, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.f2), t0 + t);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(o.g || 0.06, t0 + (o.a || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + t);
    osc.connect(g); g.connect(MASTER); osc.start(t0); osc.stop(t0 + t + 0.05);
  }
  function noise(o) {
    if (!soundOn()) return;
    if (!NOISE) { NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t0 = AC.currentTime, t = o.t || 0.08, src = AC.createBufferSource(), g = AC.createGain(), hp = AC.createBiquadFilter(), lp = AC.createBiquadFilter();
    src.buffer = NOISE; hp.type = "highpass"; hp.frequency.value = o.hp || 400; lp.type = "lowpass"; lp.frequency.value = o.lp || 6000;
    g.gain.setValueAtTime(o.g || 0.05, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + t);
    src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(MASTER); src.start(t0, Math.random() * 0.5); src.stop(t0 + t + 0.05);
  }
  // A right answer is one note of a pentatonic scale. The scale climbs with the streak, so a streak plays a little tune.
  const PENTA = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  const sfx = {
    hit(streak) { const i = (streak - 1) % 20, f = PENTA[i < 10 ? i : 19 - i]; tone({ f, t: 0.4, g: 0.07, type: "triangle", a: 0.004 }); tone({ f: f * 2, t: 0.22, g: 0.02, a: 0.004 }); },
    gold() { [1318.5, 1568, 2093].forEach((f, i) => tone({ f, t: 0.5, g: 0.035, at: i * 0.06 })); },
    miss() { tone({ f: 190, f2: 105, t: 0.22, g: 0.09, type: "triangle" }); noise({ t: 0.07, g: 0.04, hp: 300, lp: 1400 }); },
    scene() { [392, 523.25, 659.25].forEach((f, i) => tone({ f, t: 1.3, g: 0.03, at: i * 0.12, a: 0.05 })); },
    life() { tone({ f: 660, f2: 990, t: 0.25, g: 0.05 }); },
    over(best) { (best ? [523.25, 659.25, 783.99, 1046.5] : [392, 329.63]).forEach((f, i) => tone({ f, t: best ? 1.2 : 0.8, g: 0.045, at: i * 0.13, a: 0.02 })); }
  };

  // ---------- what is saved ----------
  const lessonsHere = () => N.LES.map((L, n) => (L ? n : -1)).filter(n => n >= 0);
  const lessonStarted = n => store.keys().some(k => k.indexOf("part" + n + "-") === 0 || k.indexOf("done" + n + "-") === 0) || N.best(n) > 0;
  function savedSel() {
    const have = lessonsHere(), s = store.json(K.sel, null);
    let sel = Array.isArray(s) ? s.filter(n => have.indexOf(n) >= 0) : [];
    if (!sel.length) sel = have.filter(lessonStarted);
    return sel.length ? sel : [0];
  }
  const savedVibe = () => { const v = store.json(K.vibe, null); return VIBES[v] ? v : "flow"; };
  const savedFocus = () => { const v = store.json(K.focus, null); return FOCI[v] ? v : "mix"; };
  const bestOf = v => store.num(K.best(v));

  // ---------- Frøya's own pictures (optional) ----------
  // cat-body.png is her body without the head: the head is put at the top, in the middle. log.png is the log she sits on, in the middle under her.
  // Both are looked for when the start screen opens, and used when they are there and a sensible size. Without them the game makes a log
  // itself and her head peeks over it. Her feet sink SEAT drawn pixels into the top of the log.
  const ART = { body: null, log: null, probed: false }, SEAT = 4;
  const ART_FILES = { body: ["cat-body.png", 48, 160, 48, 160], log: ["log.png", 8, 240, 4, 80] };       // file, then smallest and largest width and height
  function probeArt() {
    if (ART.probed || typeof Image !== "function") return;
    ART.probed = true;
    Object.keys(ART_FILES).forEach(k => {
      const f = ART_FILES[k], im = new Image();
      im.onload = () => {
        const w = im.naturalWidth, h = im.naturalHeight;
        if (w >= f[1] && w <= f[2] && h >= f[3] && h <= f[4]) ART[k] = { w, h };
        else if (window.console) console.warn(f[0] + " is " + w + " by " + h + " pixels, which Flyt cannot use (width " + f[1] + " to " + f[2] + ", height " + f[3] + " to " + f[4] + ")");
      };
      im.src = f[0];
    });
  }
  // How big to draw her: 2 screen pixels per drawn pixel when the card still has room above her, otherwise 1 (whole numbers keep pixel art sharp).
  // The river gets as tall as she needs. m: the room for the card, the river's usual height, the card's smallest height, and the body and log heights.
  function artScale(m) {
    const total = u => (m.bodyH + m.logH - SEAT) * u + 14;                 // her, her log, and a little room for the bobbing
    for (const u of [2, 1]) {
      const riv = Math.max(m.riv0, total(u));
      if (u === 1 || m.room - (riv - m.riv0) >= m.card + 24) return { u, riv };
    }
  }
  function fitArt(r) {
    const A = r.art, froya = r.el && $("#fl-froya", r.el);
    if (!A || !A.body || !froya || r.state === "over") return;
    r.el.style.removeProperty("--riv");
    const num = (v, d) => { const n = parseFloat(v); return n === n ? n : d; };
    const cs = getComputedStyle(r.el), st = getComputedStyle(r.stage);
    const f = artScale({
      bodyH: A.body.h, logH: A.log ? A.log.h : 12, riv0: num(cs.getPropertyValue("--riv"), 112),
      room: r.stage.clientHeight - num(st.paddingTop, 0) - num(st.paddingBottom, 0), card: num(getComputedStyle(r.card_el).minHeight, 150)
    });
    froya.style.setProperty("--u", String(f.u));
    if (f.riv > num(cs.getPropertyValue("--riv"), 112)) r.el.style.setProperty("--riv", f.riv + "px");
  }

  // ---------- the start screen ----------
  const waves = n => `<svg class="fs-w" viewBox="0 0 40 24" aria-hidden="true">${[0, 1, 2].slice(0, n).map(i => `<path d="M2 ${7 + i * 6.5}q4.5-5 9 0t9 0 9 0 9 0"/>`).join("")}</svg>`;
  function setup(pre) {
    stop(); probeArt();
    const have = lessonsHere();
    const S = { sel: (pre || savedSel()).filter(n => have.indexOf(n) >= 0), vibe: savedVibe(), focus: savedFocus() };
    if (!S.sel.length) S.sel = [0];
    const chips = have.map(n => `<button class="chip" data-les="${n}" aria-pressed="false" title="${esc(N.TITLES[n])}">${n}</button>`).join("") + `<button class="chip" data-les="all" aria-pressed="false">All</button>`;
    const vibes = Object.keys(VIBES).map(k => `<button class="fs-vibe" role="radio" aria-checked="false" data-vibe="${k}">${waves(VIBES[k].waves)}<b>${VIBES[k].name}</b><small data-best="${k}"></small></button>`).join("");
    const foci = Object.keys(FOCI).map(k => `<button class="chip" data-foc="${k}" aria-pressed="false">${FOCI[k].name}</button>`).join("");
    render(`<div class="fs">
      <div class="fs-head"><h1>Flyt</h1><p class="fs-gloss"><i>flyt</i> is Norwegian for “flow”.</p></div>
      <p class="fs-lede">Two answers, one is right. Swipe the card or tap a side. Keep a streak and the river speeds up. There is no typing, and every card comes from the course. Gold cards pay five times as much.</p>
      <h2 class="fs-h">Pace</h2>
      <div class="fs-vibes" role="radiogroup" aria-label="Pace">${vibes}</div>
      <p class="fs-vibenote" id="fs-vibenote"></p>
      <h2 class="fs-h">Lessons</h2>
      <div class="chips" id="fs-les" role="group" aria-label="Lessons">${chips}</div>
      <h2 class="fs-h">Focus</h2>
      <div class="chips" id="fs-foc" role="group" aria-label="Focus">${foci}</div>
      <p class="fs-focnote" id="fs-focnote"></p>
      <div class="fs-go"><button class="btn" id="fs-play">Play</button><span class="fs-count" id="fs-count" aria-live="polite"></span></div>
      <p class="fs-low" id="fs-low" hidden></p>
      <div class="fs-foot"><button class="chip" id="fs-snd" aria-pressed="true">Sound on</button><span>Wrong answers are saved to Review, and they come back in the game a few cards later.</span></div>
    </div>`);
    const draw = () => {
      $$("[data-vibe]", $(".fs-vibes")).forEach(b => b.setAttribute("aria-checked", String(b.dataset.vibe === S.vibe)));
      $$("[data-les]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.les === "all" ? S.sel.length === have.length : S.sel.indexOf(Number(b.dataset.les)) >= 0)));
      $$("[data-foc]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.foc === S.focus)));
      $$("[data-best]").forEach(s => { const b = bestOf(s.dataset.best); s.textContent = b ? "Best " + fmt(b) : ""; });
      $("#fs-focnote").textContent = FOCI[S.focus].line; $("#fs-vibenote").textContent = VIBES[S.vibe].line;
      const total = FC.count(core(), S.sel, S.focus).total, ok = total >= CFG.minCards;
      $("#fs-count").textContent = total ? `${fmt(total)} cards` : "No cards";
      $("#fs-play").disabled = !ok;
      const low = $("#fs-low"); low.hidden = ok;
      if (!ok) low.textContent = S.focus === "mix" || S.focus === "meaning" ? "Add a lesson to get more cards." : "There are too few of these cards in the lessons you picked. Add a later lesson (word order starts in Lesson 2).";
      const snd = $("#fs-snd"), on = !opt("nosound"); snd.setAttribute("aria-pressed", String(on)); snd.textContent = on ? "Sound on" : "Sound off";
    };
    $(".fs").addEventListener("click", e => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.dataset.vibe) S.vibe = t.dataset.vibe;
      else if (t.dataset.les === "all") S.sel = have.slice();
      else if (t.dataset.les != null) {
        const n = Number(t.dataset.les), i = S.sel.indexOf(n);
        if (i >= 0) { if (S.sel.length > 1) S.sel.splice(i, 1); } else S.sel.push(n);
        S.sel.sort((a, b) => a - b);
      } else if (t.dataset.foc) S.focus = t.dataset.foc;
      else if (t.id === "fs-snd") setOpt("nosound", !opt("nosound"));
      else if (t.id === "fs-play") {
        store.set(K.sel, JSON.stringify(S.sel)); store.set(K.vibe, JSON.stringify(S.vibe)); store.set(K.focus, JSON.stringify(S.focus));
        return start({ sel: S.sel.slice(), vibe: S.vibe, focus: S.focus });
      }
      draw();
    });
    draw();
  }

  // ---------- the scene: sky, northern lights, mountains, pines and a river, drawn from a few tiles ----------
  const svgUrl = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}")`;
  const lcg = seed => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  let TILES = null;
  function tiles() {
    if (TILES) return TILES;
    const r = lcg(7);
    let st = ""; for (let i = 0; i < 52; i++) st += `<circle cx="${(r() * 420).toFixed(1)}" cy="${(r() * 250).toFixed(1)}" r="${(0.5 + r() * 1).toFixed(2)}" fill="#dfe8ff" opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`;
    const ridge = (w, h, pts, fill, stroke) => {              // the outline is its own line, so no seam is drawn where two tiles meet
      const line = pts.map((y, i) => `${i ? "L" : "M"}${Math.round(i * w / (pts.length - 1))} ${y}`).join("");
      return `<path d="${line}V${h}H0Z" fill="${fill}"/><path d="${line}" fill="none" stroke="${stroke}" stroke-width="1.4"/>`;
    };
    let pines = ""; [18, 54, 96, 132, 170, 206, 244, 288, 326].forEach((x, i) => {
      const h = 54 + ((i * 37) % 28), w = 13 + (i % 3) * 3, top = 120 - h;
      pines += `<path d="M${x - w} 120L${x - w * 0.55} ${top + h * 0.5}L${x - w * 0.8} ${top + h * 0.5}L${x} ${top}L${x + w * 0.8} ${top + h * 0.5}L${x + w * 0.55} ${top + h * 0.5}L${x + w} 120Z" fill="#070d17"/>`;
    });
    const streaks = (seed, n, w, h, a) => { const q = lcg(seed); let o = ""; for (let i = 0; i < n; i++) { const lw = 22 + q() * 70; o += `<rect x="${(q() * (w - lw)).toFixed(1)}" y="${(q() * h).toFixed(1)}" width="${lw.toFixed(1)}" height="2" rx="1" fill="#a9c0de" opacity="${(a * (0.4 + q() * 0.6)).toFixed(3)}"/>`; } return o; };
    TILES = {
      stars: { w: 420, h: 250, img: svgUrl(420, 250, st) },
      far: { w: 640, h: 150, img: svgUrl(640, 150, ridge(640, 150, [92, 58, 84, 36, 80, 62, 98, 44, 86, 56, 92], "#0e1c2f", "#1d3350")) },
      near: { w: 360, h: 120, img: svgUrl(360, 120, pines) },
      wa: { w: 360, h: 170, img: svgUrl(360, 170, streaks(11, 15, 360, 170, 0.34)) },
      wb: { w: 520, h: 210, img: svgUrl(520, 210, streaks(23, 17, 520, 210, 0.22)) }
    };
    return TILES;
  }
  // [layer, px per second at river speed 1]. The nearer a layer, the faster it moves.
  const LAYERS = [["stars", 2.5], ["far", 9], ["near", 26], ["wb", 70], ["wa", 130]];

  // ---------- one game ----------
  let run = null;
  const heartSvg = on => `<svg class="h${on ? "" : " lost"}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.6C5 15.9 2.5 12.4 2.5 8.9c0-2.5 1.9-4.4 4.3-4.4 1.9 0 3.8 1 5.2 3.1 1.4-2.1 3.3-3.1 5.2-3.1 2.4 0 4.3 1.9 4.3 4.4 0 3.5-2.5 7-9.5 11.7z"/></svg>`;
  const crossSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
  const speakerSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="s-body" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="s-on" d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"/><path class="s-off" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>`;
  const sizeCls = (len, a, b) => (len <= a ? "s1" : len <= b ? "s2" : "s3");
  const later = (fn, ms) => {
    const r = run; if (!r) return 0;
    const id = setTimeout(() => { r.timers = r.timers.filter(x => x !== id); if (run === r && !r.dead) fn(); }, CFG.fast ? 0 : ms);
    r.timers.push(id); return id;
  };
  const cancel = id => { clearTimeout(id); if (run) run.timers = run.timers.filter(x => x !== id); };

  function start(cfg) {
    stop(); probeArt();
    const deck = FC.deck(core(), cfg.sel, cfg.focus, { mistakes: new Set(N.getM()) });
    if (!deck.size || deck.size < CFG.minCards) return setup(cfg.sel);
    audio();                                                      // made inside the tap that started the game, so the browser allows sound
    const V = VIBES[cfg.vibe];
    run = {
      cfg, V, vibe: cfg.vibe, deck, lives: V.lives, maxLives: V.lives, score: 0, streak: 0, longest: 0, level: 0, cards: 0, right: 0, wrong: 0,
      inScene: 0, scene: 0, missed: [], missedKeys: new Set(), state: "idle", locked: true, paused: false, dead: false, timers: [],
      speed: 0.6, glow: 0.12, off: {}, lastT: now(), card: null, cardAt: 0, limit: 0, missAt: 0, missTimer: 0, mood: "idle", moodT: 0, log: [], isBest: false, reason: ""
    };
    mount();
    nextCard();
  }

  const shell = () => ["header.top", "main", "nav.tabbar"].map(s => $(s)).filter(Boolean);
  function mount() {
    const r = run, T = tiles();
    const A = r.art = { body: ART.body, log: ART.log };
    const vars = [A.body ? `--bw:${A.body.w};--bh:${A.body.h};--hx:${Math.floor((A.body.w - 48) / 2)}` : "", A.log ? `--lw:${A.log.w};--lh:${A.log.h}` : ""].filter(Boolean).join(";");
    const el = document.createElement("div");
    el.id = "flyt"; el.className = "fl"; el.dataset.vibe = r.vibe; el.tabIndex = -1; el.setAttribute("role", "application"); el.setAttribute("aria-label", "Flyt");
    el.innerHTML = `<div class="fl-sky"></div>
      ${LAYERS.map(([k]) => `<div class="fl-lay ${k}" data-k="${k}" style="--tw:${T[k].w}px;--th:${T[k].h}px"></div>`).join("")}
      <div class="fl-aurora" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="fl-shade"></div>
      <div class="fl-ui">
        <div class="fl-hud">
          <button class="fl-btn" id="fl-x" aria-label="End this run" title="End this run (Esc)">${crossSvg}</button>
          <div class="fl-hearts" id="fl-hearts" aria-label="Lives"></div>
          <div class="fl-sc" id="fl-sc"><b id="fl-score">0</b><small id="fl-combo"></small></div>
          <button class="fl-btn" id="fl-snd" aria-label="Sound" title="Sound (M)">${speakerSvg}</button>
        </div>
        <div class="fl-bar" id="fl-bar"><i></i></div>
        <div class="fl-stage" id="fl-stage">
          <div class="fl-card" id="fl-card"><span class="g" aria-hidden="true">×5</span><div class="k"></div><div class="p"></div></div>
          <div class="fl-note" id="fl-note" role="status" aria-live="polite"></div>
        </div>
        <div class="fl-river"><div class="fl-froya${A.body ? " has-body" : ""}" id="fl-froya"${vars ? ` style="${vars}"` : ""}><span class="fl-seat">${A.body ? `<img class="fl-body px" src="cat-body.png" alt="">` : ""}<span class="fl-cat" id="fl-cat">${pic("cat", "idle", 96)}</span></span>${A.log ? `<img class="fl-logimg px" src="log.png" alt="">` : `<span class="fl-log"></span>`}</div></div>
        <div class="fl-pads">
          <button class="fl-pad L" data-side="L" aria-keyshortcuts="ArrowLeft A 1"><span class="fl-kbd" aria-hidden="true">←</span><span class="t"></span></button>
          <button class="fl-pad R" data-side="R" aria-keyshortcuts="ArrowRight D 2"><span class="fl-kbd" aria-hidden="true">→</span><span class="t"></span></button>
        </div>
      </div>
      <div class="fl-banner" id="fl-banner" aria-hidden="true"></div>
      <div class="fl-pause" id="fl-pause" hidden><div><b>Paused</b><button class="btn" id="fl-resume">Back in</button></div></div>`;
    try { window.scrollTo(0, 0); } catch (e) { }
    document.body.appendChild(el);
    document.body.classList.add("flyt"); document.documentElement.classList.add("fl-lock");
    shell().forEach(s => { s.inert = true; });
    r.el = el; r.card_el = $("#fl-card", el); r.note = $("#fl-note", el); r.bar = $("#fl-bar", el); r.scoreEl = $("#fl-score", el); r.comboEl = $("#fl-combo", el); r.scEl = $("#fl-sc", el);
    r.pads = { L: $(".fl-pad.L", el), R: $(".fl-pad.R", el) }; r.catEl = $("#fl-cat", el); r.stage = $("#fl-stage", el);
    r.lay = {}; $$(".fl-lay", el).forEach(e => { const k = e.dataset.k; r.lay[k] = e; r.off[k] = Math.random() * T[k].w; e.style.backgroundImage = T[k].img; });
    paintHearts(); paintSound(); applyScene(0, true); paintScore(false);
    r.onFit = () => fitArt(r); fitArt(r);
    if (A.body) window.addEventListener("resize", r.onFit);
    // input
    r.onKey = onKey; r.onHash = () => stop(); r.onVis = onVis;
    document.addEventListener("keydown", r.onKey, true); window.addEventListener("hashchange", r.onHash); document.addEventListener("visibilitychange", r.onVis);
    el.addEventListener("click", onClick); bindDrag(r);
    r.raf = window.requestAnimationFrame ? requestAnimationFrame(frame) : 0;
    try { el.focus({ preventScroll: true }); } catch (e) { }
  }

  function stop() {
    const r = run; run = null;
    if (!r) { document.body.classList.remove("flyt"); document.documentElement.classList.remove("fl-lock"); return; }
    r.dead = true;
    r.timers.forEach(clearTimeout); r.timers = [];
    if (r.raf && window.cancelAnimationFrame) cancelAnimationFrame(r.raf);
    document.removeEventListener("keydown", r.onKey, true); window.removeEventListener("hashchange", r.onHash); document.removeEventListener("visibilitychange", r.onVis);
    if (r.onSize) window.removeEventListener("resize", r.onSize);
    if (r.onFit) window.removeEventListener("resize", r.onFit);
    if (r.el && r.el.parentNode) r.el.parentNode.removeChild(r.el);
    document.body.classList.remove("flyt"); document.documentElement.classList.remove("fl-lock");
    shell().forEach(s => { s.inert = false; });
  }

  // ---------- the moving parts ----------
  function applyScene(i, first) {
    const r = run, s = SCENES[i % SCENES.length], st = r.el.style;
    st.setProperty("--sky-a", s.a); st.setProperty("--sky-b", s.b); st.setProperty("--aur", s.aur); st.setProperty("--hue", s.hue);
    const b = $("#fl-banner", r.el); b.innerHTML = `<b>${s.no}</b><small>${s.en}</small>`;
    b.classList.remove("show"); void b.offsetWidth; b.classList.add("show");
    if (!first) sfx.scene();
  }
  function frame() {
    const r = run; if (!r || r.dead) return;
    r.raf = requestAnimationFrame(frame);
    const t = now(), dt = Math.min(0.06, Math.max(0, (t - r.lastT) / 1000)); r.lastT = t;
    if (r.paused) return;
    if (r.state === "play" && r.limit && !r.locked) {
      const left = 1 - (t - r.cardAt) / r.limit;
      r.bar.firstElementChild.style.transform = `scaleX(${Math.max(0, left).toFixed(4)})`;
      r.bar.classList.toggle("low", left < 0.25);
      if (left <= 0) timeout();
    }
    const still = calm();
    const target = r.state === "flash" || r.state === "wait" || r.state === "over" ? 0.25 : 0.7 + r.level * 0.3 + Math.min(r.streak, 20) * 0.02;
    r.speed += (target - r.speed) * Math.min(1, dt * 1.6);
    const gt = Math.min(1, 0.12 + r.streak / 18 + r.level * 0.03);
    r.glow += (gt - r.glow) * Math.min(1, dt * 1.2);
    r.el.style.setProperty("--glow", r.glow.toFixed(3));
    if (still) return;
    const T = tiles();
    LAYERS.forEach(([k, v]) => { r.off[k] = (r.off[k] + v * r.speed * dt) % T[k].w; r.lay[k].style.transform = `translate3d(${(-r.off[k]).toFixed(1)}px,0,0)`; });
  }
  const limitFor = c => {
    const V = run.V; if (!V.t0) return 0;
    const f = Math.min(1, run.level / 8), words = (c.prompt + " " + c.good + " " + c.bad).split(/\s+/).length;
    return (V.t0 + (V.t1 - V.t0) * f + Math.min(3, Math.max(0, words - 8) * 0.25)) * 1000 * CFG.timeScale;
  };
  function paintHearts() {
    const r = run, box = $("#fl-hearts", r.el);
    box.innerHTML = Array.from({ length: r.maxLives }, (_, i) => heartSvg(i < r.lives)).join("");
    box.setAttribute("aria-label", r.maxLives ? `${r.lives} of ${r.maxLives} lives left` : "No lives in Calm");
  }
  function paintSound() { const b = $("#fl-snd", run.el), off = opt("nosound"); b.classList.toggle("muted", off); b.setAttribute("aria-pressed", String(!off)); b.setAttribute("aria-label", off ? "Sound is off" : "Sound is on"); }
  const mult = r => Math.min(8, 1 + Math.floor(r.streak / 4));
  function paintScore(pop) {
    const r = run; r.scoreEl.textContent = fmt(r.score);
    const m = mult(r), parts = [];
    if (m > 1) parts.push("×" + m);
    if (r.streak >= 3) parts.push(r.streak + " in a row");
    r.comboEl.textContent = parts.join(" · ");
    r.el.dataset.mult = String(m);
    if (pop) { r.scEl.classList.remove("pop"); void r.scEl.offsetWidth; r.scEl.classList.add("pop"); }
  }
  function mood(m, ms) {
    const r = run, img = $("img", r.catEl); if (!img) return;
    const set = x => { img.src = `cat-${x}.png`; img.dataset.m = x; r.mood = x; };
    set(m); clearTimeout(r.moodT);
    if (ms) r.moodT = setTimeout(() => { if (run === r && !r.dead) set(r.streak >= 8 ? "proud" : "idle"); }, CFG.fast ? 0 : ms);
  }
  function pop(text, cls) {
    const r = run, p = document.createElement("span"); p.className = "fl-pop " + (cls || ""); p.textContent = text;
    r.stage.appendChild(p); setTimeout(() => { if (p.parentNode) p.parentNode.removeChild(p); }, 900);
  }
  function burst() {
    if (calm()) return;
    const r = run, b = document.createElement("div"); b.className = "fl-burst"; b.innerHTML = Array.from({ length: 10 }, (_, i) => `<i style="--a:${i * 36}deg;--d:${56 + (i % 3) * 18}px"></i>`).join("");
    r.stage.appendChild(b); setTimeout(() => { if (b.parentNode) b.parentNode.removeChild(b); }, 800);
  }

  // ---------- cards ----------
  function nextCard() {
    const r = run; if (!r || r.dead) return;
    const c = r.deck.next(); if (!c) return end("empty");
    r.card = c; r.cardAt = now(); r.limit = limitFor(c); r.state = "play"; r.locked = false; r.missAt = 0;
    if (document.hidden && !r.paused) { r.paused = true; r.pausedAt = now(); }
    paintCard(c);
  }
  function paintCard(c) {
    const r = run, el = r.card_el, lang = c.lang === "no" ? "nb" : "en", optLang = c.fam === "mc" ? "" : (c.lang === "no" ? "en" : "nb");
    el.className = "fl-card in " + sizeCls(c.prompt.length, 16, 34) + (c.gold ? " gold" : "");
    el.style.transform = ""; void el.offsetWidth;
    $(".k", el).textContent = c.kicker || "";
    const p = $(".p", el); p.textContent = c.prompt; p.setAttribute("lang", lang);
    ["L", "R"].forEach(s => {
      const text = s === c.goodSide ? c.good : c.bad, pad = r.pads[s], t = $(".t", pad);
      pad.className = "fl-pad " + s + " " + sizeCls(text.length, 14, 30);
      t.textContent = text; if (optLang) t.setAttribute("lang", optLang); else t.removeAttribute("lang");
      pad.setAttribute("aria-label", text);
    });
    r.note.innerHTML = ""; r.note.className = "fl-note";
    r.bar.classList.remove("low"); r.bar.firstElementChild.style.transform = "scaleX(1)"; r.bar.hidden = !r.limit;
    r.el.classList.remove("lean-L", "lean-R", "fl-missed");
  }
  function choose(side) {
    const r = run; if (!r || r.dead) return;
    if (r.paused) return;
    if (r.state === "wait" || r.state === "flash") return proceed();
    if (r.state !== "play" || r.locked) return;
    r.locked = true;
    const c = r.card;
    const entry = { key: c.key, fam: c.fam, side, ok: side === c.goodSide, gold: !!c.gold, pts: 0 };
    r.log.push(entry);
    if (entry.ok) hit(side, entry); else miss(side, "wrong");
  }
  function hit(side, entry) {
    const r = run, c = r.card, t = now();
    r.right++; r.cards++; r.streak++; r.inScene++; r.longest = Math.max(r.longest, r.streak);
    if (r.streak % 5 === 0) r.level = Math.min(8, r.level + 1);
    const frac = r.limit ? Math.max(0, 1 - (t - r.cardAt) / r.limit) : 0, m = mult(r), pts = (10 + Math.round(8 * frac)) * m * (c.gold ? 5 : 1);
    r.score += pts; entry.pts = pts; entry.mult = m;
    if (r.maxLives && r.streak % 12 === 0 && r.lives < r.maxLives) { r.lives++; paintHearts(); sfx.life(); pop("♥ +1", "life"); }
    paintScore(true); pop("+" + pts, c.gold ? "gold" : "");
    sfx.hit(r.streak); if (c.gold) { sfx.gold(); burst(); }
    buzz(8);
    mood(r.streak >= 8 ? "proud" : "happy", 520);
    r.pads[side].classList.add("good");
    r.card_el.classList.remove("in", "drag"); r.card_el.classList.add(side === "L" ? "out-L" : "out-R"); r.card_el.style.transform = "";
    r.state = "gap";
    if (r.inScene >= CFG.scene) { r.inScene = 0; r.scene = (r.scene + 1) % SCENES.length; applyScene(r.scene, false); }
    later(nextCard, CFG.hit[r.vibe]);
  }
  function timeout() { const r = run; if (!r || r.state !== "play" || r.locked) return; r.locked = true; r.log.push({ key: r.card.key, fam: r.card.fam, side: null, ok: false }); miss(null, "time"); }
  function miss(side, kind) {
    const r = run, c = r.card;
    r.cards++; r.wrong++; r.streak = 0; r.level = Math.max(0, r.level - 2); r.missAt = now();
    if (!r.missedKeys.has(c.key)) { r.missedKeys.add(c.key); r.missed.push(c); }
    if (c.src) N.addM(c.src);
    r.deck.again(c);
    if (r.maxLives) { r.lives = Math.max(0, r.lives - 1); paintHearts(); }
    paintScore(false);
    r.pads[c.goodSide].classList.add("good");
    if (side) r.pads[side].classList.add("bad");
    r.card_el.style.transform = ""; r.card_el.classList.remove("in", "wobble", "drag"); void r.card_el.offsetWidth; r.card_el.classList.add("wobble");
    r.el.classList.add("fl-missed");
    sfx.miss(); buzz([30, 40, 30]);
    mood("oops", 900);
    if (r.vibe === "calm") {
      r.state = "wait";
      r.note.className = "fl-note why";
      r.note.innerHTML = `<b>${esc(c.flash)}</b><span>${c.why}</span><em>Tap to go on</em>`;
      return;
    }
    r.state = "flash";
    r.note.className = "fl-note flash";
    r.note.innerHTML = `${kind === "time" ? "<small>Too slow</small>" : ""}<b>${esc(c.flash)}</b>`;
    r.missTimer = later(advance, CFG.miss);
  }
  function advance() { const r = run; if (!r || r.dead) return; if (r.maxLives && r.lives <= 0) return end("lives"); nextCard(); }
  function proceed() {
    const r = run; if (!r || r.dead) return;
    if (r.state === "wait") return advance();
    if (r.state === "flash" && (CFG.fast || now() - r.missAt >= CFG.skip)) { cancel(r.missTimer); advance(); }
  }

  // ---------- input ----------
  function onClick(e) {
    const r = run; if (!r) return;
    const b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("fl-pad")) return choose(b.dataset.side);
    if (b.id === "fl-x") return leave();
    if (b.id === "fl-snd") { setOpt("nosound", !opt("nosound")); paintSound(); return; }
    if (b.id === "fl-resume") return resume();
    if (b.id === "fl-again") return start(r.cfg);
    if (b.id === "fl-setup") { const sel = r.cfg.sel; return setup(sel); }
    if (b.id === "fl-home" || b.id === "fl-menu") return toMenu();
    if (b.id === "fl-review") { stop(); location.hash = "#review-mistakes"; return; }
  }
  function onKey(e) {
    const r = run; if (!r || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key, over = r.state === "over";
    if (k === "Escape") { e.preventDefault(); return leave(); }
    if (k === "m" || k === "M") { setOpt("nosound", !opt("nosound")); paintSound(); return; }
    if (over) return;
    if (r.paused) { if (k === " " || k === "Enter") { e.preventDefault(); resume(); } return; }
    const side = k === "ArrowLeft" || k === "a" || k === "A" || k === "1" ? "L" : k === "ArrowRight" || k === "d" || k === "D" || k === "2" ? "R" : null;
    if (side) { e.preventDefault(); return choose(side); }
    if (k === " " || k === "Enter") { e.preventDefault(); proceed(); }
  }
  function bindDrag(r) {
    const stage = r.stage; let id = null, sx = 0, dx = 0;
    const lean = d => { r.el.classList.toggle("lean-L", d < -18); r.el.classList.toggle("lean-R", d > 18); };
    const put = (d, settle) => { r.card_el.style.transform = settle ? "" : `translate3d(${d}px,0,0) rotate(${(d / 20).toFixed(2)}deg)`; lean(settle ? 0 : d); };
    stage.addEventListener("pointerdown", e => {
      if (!run || run !== r) return;
      if (r.state === "wait" || r.state === "flash") { proceed(); return; }
      if (r.state !== "play" || r.locked || (typeof e.button === "number" && e.button > 0) || id != null) return;
      id = e.pointerId == null ? 0 : e.pointerId; sx = e.clientX; dx = 0;
      try { stage.setPointerCapture(id); } catch (x) { }
      r.card_el.classList.add("drag");
    });
    stage.addEventListener("pointermove", e => {
      if (id == null || (e.pointerId != null && e.pointerId !== id)) return;
      dx = e.clientX - sx; put(dx, false);
    });
    const up = cancelled => e => {
      if (id == null || (e.pointerId != null && e.pointerId !== id)) return;
      try { stage.releasePointerCapture(id); } catch (x) { }
      id = null; r.card_el.classList.remove("drag");
      const th = Math.max(56, (stage.clientWidth || 0) * 0.16);
      if (!cancelled && Math.abs(dx) >= th && run === r) { lean(0); choose(dx < 0 ? "L" : "R"); }
      else { r.card_el.classList.add("settle"); put(0, true); }       // a touch the system took over (a call, a gesture) never chooses
      dx = 0;
    };
    stage.addEventListener("pointerup", up(false)); stage.addEventListener("pointercancel", up(true));
  }
  function onVis() {
    const r = run; if (!r || r.dead) return;
    if (document.hidden) { if (r.state === "play" && !r.paused) { r.paused = true; r.pausedAt = now(); } }
    else if (r.paused) { $("#fl-pause", r.el).hidden = false; const b = $("#fl-resume", r.el); if (b) try { b.focus(); } catch (e) { } }
  }
  function resume() {
    const r = run; if (!r || !r.paused) return;
    const gap = now() - r.pausedAt; r.cardAt += gap; r.lastT = now(); r.paused = false; $("#fl-pause", r.el).hidden = true;
  }
  // the cross and Esc: in a run they end it (the results show how it went), on the results they leave Flyt for the front page
  function leave() {
    const r = run; if (!r) return;
    if (r.state === "over") return toMenu();
    if (r.cards === 0) { const sel = r.cfg.sel; return setup(sel); }
    end("left");
  }
  // the front page, the same place the NORSK link at the top of every page goes to
  function toMenu() {
    stop();
    if (location.hash.replace(/^#\/?/, "")) location.hash = ""; else N.route();
  }

  // ---------- the end of a run ----------
  function end(reason) {
    const r = run; if (!r || r.state === "over") return;
    r.state = "over"; r.locked = true; r.reason = reason; r.timers.forEach(clearTimeout); r.timers = [];
    const prev = bestOf(r.vibe); r.isBest = r.score > prev && r.score > 0;
    if (r.isBest) store.set(K.best(r.vibe), r.score);
    r.el.classList.add("over"); r.el.classList.remove("fl-missed", "lean-L", "lean-R");
    sfx.over(r.isBest);
    const acc = r.cards ? Math.round(100 * r.right / r.cards) : 0;
    const head = reason === "lives" ? ["Ingen hjerter igjen", "No hearts left. The sentences below are worth another look."]
      : acc >= 90 ? ["Bra jobbet", "Well done. Smooth water."] : acc >= 70 ? ["Godt gjort", "Well done. A good drift."] : ["Neste gang", "Next time. The cards below will help."];
    mood(acc >= 90 ? "proud" : acc >= 70 ? "happy" : "disappointed", 0);
    const seen = r.missed.slice(0, 6);
    const list = seen.length ? `<div class="fl-miss"><h3>Worth another look</h3><ul>${seen.map(c => `<li><b>${esc(c.flash)}</b><span>${c.why}</span></li>`).join("")}</ul>${r.missed.length > seen.length ? `<p class="muted">and ${r.missed.length - seen.length} more, saved to Review.</p>` : `<p class="muted">Saved to Review, so you can type them later.</p>`}</div>` : (r.cards ? `<p class="fl-clean">Not a single miss. Try a faster pace.</p>` : "");
    const ui = $(".fl-ui", r.el), review = r.missed.length || N.getM().length;
    ui.innerHTML = `<div class="fl-hud fl-res-hud"><button class="fl-btn" id="fl-home" aria-label="Main menu" title="Main menu (Esc)">${crossSvg}</button></div>
      <div class="fl-res" tabindex="-1">
      <div class="fl-res-cat" id="fl-cat">${pic("cat", r.mood, 96)}</div>
      <h2 class="fl-res-h" lang="nb">${head[0]}</h2><p class="fl-res-line">${esc(head[1])}</p>
      <div class="fl-res-score"><b>${fmt(r.score)}</b>${r.isBest ? `<span class="new">New best</span>` : prev ? `<span>Best ${fmt(prev)}</span>` : ""}</div>
      <dl class="fl-stats"><div><dt>Right</dt><dd>${acc}%</dd></div><div><dt>Longest streak</dt><dd>${r.longest}</dd></div><div><dt>Cards</dt><dd>${r.cards}</dd></div></dl>
      ${list}
      ${review ? `<p class="fl-more"><button class="fl-link" id="fl-review">Review my mistakes</button></p>` : ""}
      <div class="fl-res-act"><button class="btn" id="fl-again">Go again</button><button class="btn ghost" id="fl-setup">Change setup</button><button class="btn ghost" id="fl-menu">Main menu</button></div>
    </div>`;
    r.catEl = $("#fl-cat", r.el);
    // when the results are taller than the screen the buttons stay at the bottom, so "Go again" is never out of reach
    r.onSize = () => { const u = $(".fl-ui", r.el); if (u) r.el.classList.toggle("fl-long", u.scrollHeight > u.clientHeight + 2); };
    window.addEventListener("resize", r.onSize); r.onSize();
    try { $("#fl-again", r.el).focus({ preventScroll: true }); } catch (e) { }
  }

  // ---------- routes and hooks ----------
  N.routes.push([/^flyt(?:-([0-8](?:-[0-8])*))?$/, m => setup(m[1] ? m[1].split("-").map(Number) : null), "flyt"]);
  N.flyt = {
    CFG, VIBES, FOCI, SCENES, K,
    _: { get run() { return run; }, core, start, stop, setup, choose, proceed, end, frame, now, savedSel, tiles, ART, artScale, probeArt }
  };
})();
