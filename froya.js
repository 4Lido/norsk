// NORSK: Frøya's secret fight. Everything about it lives in this file and froya.css.
// A dare for after Lesson 8: 50 hard timed questions, 3 hearts, a screen that cracks. No reward, just bragging rights.
//
// How it is reached: Settings has one extra last row, "???". It is greyed out until the ★ on Lesson 8's test (90%).
// Flipping it locks the page and plays the intro (black, one line, "Fool.", white, Frøya), then the fight starts at "Bring it".
// After a mistake the explanation stays up for CFG.review seconds (a bar drains) and then the next question comes by itself.
// Next skips ahead, nothing holds it back. There is no pause: the only thing that stops the clocks is the page being hidden.
// Three mistakes (a wrong answer or the clock running out) lose. A loss, leaving the page mid-fight, or closing the app
// mid-fight all end the same way: back on Settings, the switch slams off and greys out until any lesson stage, review or quiz
// is finished (app.js sends "norsk:finish"). A win saves the fastest time and has no other effect.
// To try it without the ★ and without waiting: open the site with ?preview=froya on the end of the address, for example
// .../norsk/?preview=froya#settings . That opens the gate, clears the cool-down and does not save a record.
// Tests: ONLY=froya node tools/sim.js (tools/froya-tests.js). Sounds are synthesized here, nothing is downloaded.
(function () {
  "use strict";
  const N = window.NORSK, E = window.ENGINE;
  if (!N || !E) return;
  const { store, esc, clean, ALLQ, opt, render } = N;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---------- numbers you may want to tune ----------
  const CFG = {
    length: 50,                 // right answers needed to win
    spare: 8,                   // extra questions in the queue, so a mistake never runs it dry
    hearts: 3,
    base: 13, perWord: 2.2, minTime: 19, maxTime: 45,   // seconds per question = base + perWord x words, kept between min and max
    review: 5,                  // seconds the explanation after a mistake stays up, then the next question comes by itself
    advance: 800,               // ms between a right answer and the next question
    slamDelay: 1500,            // ms the switch stays on, once the page is back, before it is slammed off
    fast: false,                // tests only: skip every cinematic delay
    timeScale: 1                // tests only: shrink the question timers and the review
  };
  // What is kept on the device. All of them start with "boss", so Reset progress wipes them too.
  const K = { run: "bossfroya-run", lock: "bosslock", slam: "bossslam", rec: "bossfroya" };

  // ---------- who may play ----------
  const preview = () => /[?&]preview=froya\b/.test(location.search);       // the owner's test link: gate open, no cool-down, no record
  const unlocked = () => preview() || N.best(8) >= 90;                      // the ★ on Lesson 8's test
  const cooling = () => !preview() && !!store.num(K.lock);                  // after a loss: finish any lesson stage or review first
  const state = () => (!unlocked() ? "locked" : cooling() ? "cooling" : "ready");
  const rec = () => store.json(K.rec, null);
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const now = () => performance.now();
  const touch = () => !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
  const calm = () => opt("calm") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ---------- the questions: long, tricky, typed ----------
  const TRICK = /^(Fix the sentence|Make a question|Make the sentence start|Start with|Answer|Join with)/;
  const wordsOf = q => q.a[0].split(/\s+/).length;
  function hardPool() {
    const seen = new Set(), out = [];
    ALLQ.forEach(({ q, n }) => {
      if (q.o || q.write || seen.has(q.q)) return;
      const words = wordsOf(q);
      if (words > 14) return;
      const trick = TRICK.test(q.q) && !/^Join with “fordi”/.test(q.q);    // “fordi” can also come first, which this question would mark wrong
      const tr = /^Translate to Norwegian/.test(q.q), bare = !q.q.includes(":"), fix = /^Fix the sentence/.test(q.q);
      if (!((trick && (words >= 4 || (fix && words >= 3))) || (tr && words >= 5) || (bare && words >= 5))) return;
      seen.add(q.q);
      out.push({ q, n, words, trick, fix });
    });
    return out;
  }
  // Weighted draw without replacement (long, tricky and late-lesson questions are likelier), then a gentle ramp: short ones first.
  function buildQueue() {
    const pool = hardPool(), want = CFG.length + CFG.spare;
    const w = x => Math.pow(x.words - 2, 1.1) * (x.trick ? 1.8 : 1) * (x.fix ? 1.25 : 1) * (1 + x.n / 6);
    const picked = pool.map(x => ({ x, k: Math.pow(Math.random(), 1 / w(x)) })).sort((a, b) => b.k - a.k).slice(0, want).map(o => o.x);
    picked.forEach(x => { x.rank = x.words * 0.7 + Math.random() * 5; });
    return picked.sort((a, b) => a.rank - b.rank).map(x => x.q);
  }
  const timeFor = q => Math.min(CFG.maxTime, Math.max(CFG.minTime, CFG.base + CFG.perWord * wordsOf(q))) * CFG.timeScale;

  // ---------- sound: a few tiny synthesized effects. They stay quiet, and the speaker button in the arena mutes them ----------
  let AC = null, MASTER = null, NOISE = null;
  function chain(ctx) {                    // everything goes through one volume knob and a compressor, so nothing is ever loud
    const g = ctx.createGain(), comp = ctx.createDynamicsCompressor();
    g.gain.value = 0.8; g.connect(comp); comp.connect(ctx.destination); return g;
  }
  function audio() {
    if (AC) return AC;
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      AC = new C(); MASTER = chain(AC);
    } catch (e) { AC = null; }
    return AC;
  }
  const soundOn = () => { if (!AC || opt("nosound")) return false; if (AC.state === "suspended" && AC.resume) AC.resume().catch(() => { }); return true; };
  function tone(o) {
    if (!soundOn()) return;
    const t0 = AC.currentTime + (o.at || 0), t = o.t || 0.2, osc = AC.createOscillator(), g = AC.createGain();
    osc.type = o.type || "sine"; osc.frequency.setValueAtTime(o.f, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.f2), t0 + t);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(o.g || 0.1, t0 + (o.a || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + t);
    osc.connect(g); g.connect(MASTER); osc.start(t0); osc.stop(t0 + t + 0.05);
  }
  function noise(o) {
    if (!soundOn()) return;
    if (!NOISE) { NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t0 = AC.currentTime + (o.at || 0), t = o.t || 0.1, src = AC.createBufferSource(), g = AC.createGain(), hp = AC.createBiquadFilter();
    src.buffer = NOISE; hp.type = "highpass"; hp.frequency.value = o.hp || 800;
    g.gain.setValueAtTime(o.g || 0.1, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + t);
    src.connect(hp); let last = hp;
    if (o.lp) { const lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = o.lp; hp.connect(lp); last = lp; }
    last.connect(g); g.connect(MASTER); src.start(t0, Math.random() * 0.5); src.stop(t0 + t + 0.05);
  }
  // A phone speaker cannot play deep bass, so each low sound also carries a higher "knock" that a small speaker can reproduce.
  const sfx = {
    bzzt() { for (let i = 0; i < 6; i++) tone({ f: 90 + Math.random() * 80, type: "sawtooth", t: 0.045, g: 0.2, at: i * 0.05 }); tone({ f: 60, type: "square", t: 0.3, g: 0.09 }); noise({ t: 0.28, g: 0.12, hp: 2500 }); },
    thud(k) { k = k || 1; tone({ f: 130, f2: 40, t: 0.36, g: 0.9 * k }); tone({ f: 260, f2: 90, type: "triangle", t: 0.12, g: 0.5 * k }); noise({ t: 0.1, g: 0.35 * k, hp: 80, lp: 900 }); },
    beat() { tone({ f: 62, f2: 44, t: 0.17, g: 0.6 }); tone({ f: 124, f2: 88, type: "triangle", t: 0.1, g: 0.25 }); tone({ f: 56, f2: 42, t: 0.2, g: 0.5, at: 0.2 }); tone({ f: 112, f2: 84, type: "triangle", t: 0.1, g: 0.2, at: 0.2 }); },
    crack(level) { noise({ t: 0.16 + level * 0.07, g: 0.3, hp: 2500 }); for (let i = 0; i < 3 + level * 2; i++) noise({ t: 0.014, g: 0.3, hp: 3500, at: 0.02 + i * 0.032 }); tone({ f: 1000, f2: 220, type: "triangle", t: 0.22, g: 0.12 }); if (level === 3) sfx.thud(1.4); },
    hit() { tone({ f: 880, f2: 1400, t: 0.13, g: 0.16 }); tone({ f: 1760, f2: 2200, t: 0.08, g: 0.05 }); },
    sweep() { tone({ f: 140, f2: 900, t: 1.5, g: 0.1, a: 0.4 }); tone({ f: 280, f2: 1800, type: "triangle", t: 1.5, g: 0.03, a: 0.5 }); },
    chime() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone({ f, t: 1.8, g: 0.07, at: i * 0.13, a: 0.02 })); }
  };
  const buzz = p => { try { if (!calm() && navigator.vibrate) navigator.vibrate(p); } catch (e) { } };

  // ---------- a little timeline machinery ----------
  let run = null, F = null, slamAt = 0;
  const ABORT = { abort: true };
  const guard = p => p.catch(e => { if (e !== ABORT) { try { console.error(e); } catch (x) { } } });
  // A wait belongs to the run that started it: if that run is over, every step still queued behind it is dropped.
  const wait = ms => { const mine = run; return new Promise((res, rej) => setTimeout(() => (run && run === mine && !run.dead ? res() : rej(ABORT)), CFG.fast ? 0 : ms)); };
  const sleep = ms => new Promise(res => setTimeout(res, CFG.fast ? 0 : ms));
  const retrigger = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const shell = () => ["header.top", "main", "nav.tabbar"].map(s => $(s)).filter(Boolean);

  // ---------- starting ----------
  function begin(btn) {
    if (run || state() !== "ready") return;
    const a = audio(); if (a && a.state === "suspended" && a.resume) a.resume().catch(() => { });
    run = { dead: false, ending: false, locked: true, seed: (Math.random() * 1e9) | 0, hidden: 0 };
    store.set(K.run, 1);
    btn.setAttribute("aria-checked", "true");
    // taps are blocked from this very moment
    const fx = document.createElement("div"); fx.id = "fx"; fx.setAttribute("aria-live", "polite"); document.body.appendChild(fx);
    shell().forEach(e => { e.inert = true; });
    document.documentElement.classList.add("fa-lock");
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("hashchange", onHash);
    document.addEventListener("visibilitychange", onVis);
    guard(intro());
  }
  // While she is on stage nothing can be pressed. In the fight itself Enter also means "Next" when the answer box has no focus.
  function onKey(e) {
    if (!run) return;
    if (run.locked) { e.preventDefault(); e.stopPropagation(); return; }
    if (e.key === "Enter" && F && F.phase === "feedback" && !/^(BUTTON|A|SUMMARY|INPUT|TEXTAREA)$/.test(e.target.tagName)) { e.preventDefault(); primary(); }
  }
  // Leaving by any other way (the back button, a new address) counts as running away: the switch slams off and she waits.
  function onHash() {
    if (!run) return;
    if (run.ending) { cleanup(); return; }               // already won or lost: just tidy up behind the new page
    abandon();
  }
  function abandon() {
    store.del(K.run); store.set(K.lock, 1); store.set(K.slam, 1);
    cleanup();
    if (location.hash.replace(/^#\/?/, "") !== "settings") history.replaceState(null, "", "#settings");
    N.route();
  }
  function cleanup(keepFx) {
    if (!run) return;
    run.dead = true;
    if (run.raf) cancelAnimationFrame(run.raf);
    document.removeEventListener("keydown", onKey, true); window.removeEventListener("hashchange", onHash); document.removeEventListener("visibilitychange", onVis);
    $$("#fa-cracks,.fa-flash").forEach(e => e.remove());
    if (!keepFx) $$("#fx").forEach(e => e.remove());
    const de = document.documentElement; de.classList.remove("fa-lock", "fa-void", "fa-drain"); document.body.classList.remove("froya");
    shell().forEach(e => { e.inert = false; e.classList.remove("fa-shake1", "fa-shake2", "fa-shake3"); });
    run = null; F = null;
  }

  // ---------- the cinematic ----------
  // Three stacked copies of a line: the white one, plus a red and a cyan one that split away when it glitches.
  function line(fx, text, cls) {
    const el = document.createElement("div"); el.className = "fx-line " + cls;
    el.innerHTML = `<span class="gl base">${esc(text)}</span><span class="gl r" aria-hidden="true">${esc(text)}</span><span class="gl c" aria-hidden="true">${esc(text)}</span>`;
    fx.appendChild(el); return el;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  async function glitchOut(el, fx, ms) {
    if (calm() || CFG.fast) { el.classList.remove("on"); await wait(500); return; }
    const [base, red, cyan] = $$(".gl", el), bars = [0, 1, 2].map(() => { const b = document.createElement("div"); b.className = "fx-bar"; fx.appendChild(b); return b; });
    const t0 = now(), slice = k => { const a = rnd(0, 88), h = rnd(4, 14 + 40 * k); return `inset(${a}% 0 ${Math.max(0, 100 - a - h)}% 0)`; };
    let p;
    while ((p = (now() - t0) / ms) < 1) {
      const k = p * p;
      base.style.transform = `translate(${rnd(-1, 1) * 26 * k}px,${rnd(-1, 1) * 5 * k}px)`;
      base.style.clipPath = Math.random() < 0.25 + 0.5 * k ? slice(k) : "none";
      base.style.opacity = Math.random() < 0.1 + 0.55 * k ? 0 : 1;
      red.style.opacity = cyan.style.opacity = 0.5 + 0.5 * k;
      red.style.transform = `translate(${-3 - rnd(0, 20) * k}px,${rnd(-2, 2)}px)`; cyan.style.transform = `translate(${3 + rnd(0, 20) * k}px,${rnd(-2, 2)}px)`;
      red.style.clipPath = slice(k); cyan.style.clipPath = slice(k);
      bars.forEach(b => { b.style.top = rnd(0, 100) + "%"; b.style.height = rnd(1, 7) + "px"; b.style.opacity = Math.random() < 0.35 + 0.4 * k ? rnd(0.3, 0.9) : 0; });
      await wait(rnd(40, 80));
    }
    bars.forEach(b => b.remove()); el.style.transition = "none"; el.classList.remove("on");
  }
  // Frøya flickers into the white with a "bzzt".
  async function spriteGlitchIn() {
    const box = $("#fa-boss"), img = box && box.firstElementChild; if (!box) return;
    if (calm() || CFG.fast) { box.style.opacity = 1; return; }
    sfx.bzzt();
    const frames = [[0, 0, 0], [1, -12, 0], [0, 0, 0], [1, 9, 1], [0, 0, 0], [1, -6, 2], [1, 7, 0], [0, 0, 0], [1, -4, 1], [1, 3, 0], [0, 0, 0], [1, 0, 0]];
    for (const [vis, dx, cut] of frames) {
      box.style.opacity = vis; img.style.transform = `translateX(${dx}px)`;
      img.style.filter = vis && (dx || cut) ? "drop-shadow(-6px 0 0 rgba(255,0,90,.95)) drop-shadow(6px 0 0 rgba(0,210,255,.95))" : "";
      img.style.clipPath = cut === 1 ? "inset(0 0 55% 0)" : cut === 2 ? "inset(38% 0 18% 0)" : "none";
      await wait(rnd(45, 95));
    }
    img.style.transform = ""; img.style.filter = ""; img.style.clipPath = "";
  }
  // Types a line into Frøya's speech spot (instantly when animations are off).
  async function sayTyped(text, gloss) {
    const el = $("#fa-say"); if (!el) return; const id = run.say = (run.say || 0) + 1;
    if (calm() || CFG.fast) return sayNow(text, gloss);
    el.textContent = "";
    for (let i = 1; i <= text.length; i++) { if (run.say !== id) return; el.textContent = text.slice(0, i); await wait(rnd(22, 40)); }
    if (gloss) el.insertAdjacentHTML("beforeend", `<small>${esc(gloss)}</small>`);
  }
  function sayNow(text, gloss) {
    const el = $("#fa-say"); if (!el) return; if (run) run.say = (run.say || 0) + 1;
    el.innerHTML = esc(text) + (gloss ? `<small>${esc(gloss)}</small>` : "");
  }

  async function intro() {
    const fx = $("#fx"), de = document.documentElement;
    await wait(340);                                      // the switch finishes flipping
    fx.classList.add("black"); await wait(1200);          // the screen goes dark
    sfx.beat(); await wait(750); sfx.beat(); await wait(1000);
    const l1 = line(fx, "you think you’re ready to challenge me?", "l1");
    await wait(60); l1.classList.add("on"); await wait(3300);
    sfx.bzzt(); await glitchOut(l1, fx, 1050); l1.remove();
    await wait(1100);
    const l2 = line(fx, "Fool.", "l2"); l2.classList.add("on", "slam"); sfx.thud(1.4); buzz(40);
    await wait(1900); l2.remove();
    mountArena(); de.classList.add("fa-void");           // built in the dark, ready for the white
    await wait(1000);
    sfx.sweep(); fx.classList.remove("black"); fx.classList.add("white"); await wait(1750);
    fx.classList.add("cut"); fx.classList.remove("white"); void fx.offsetWidth;    // the page behind is white too, so nothing flashes
    await spriteGlitchIn(); await wait(1500);
    de.classList.add("fa-drain"); void de.offsetWidth; de.classList.remove("fa-void");
    await wait(1600);
    await sayTyped("Fifty questions. Three hearts. The clock does not wait.");
    await wait(500);
    const st = $("#fa-start"); if (st) { st.hidden = false; st.style.animation = "fa-pop .44s cubic-bezier(.2,1.5,.4,1) backwards"; }
    // she is waiting: give the page back
    run.locked = false; fx.remove(); shell().forEach(e => { e.inert = false; }); $("header.top").inert = true; $("nav.tabbar").inert = true;
    de.classList.remove("fa-lock", "fa-drain");
    const b = $("#fa-go0"); if (b) b.focus({ preventScroll: true });
  }

  // ---------- the arena ----------
  const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
  const HEART_HTML = `<span class="fa-heart"><span class="hh l">${HEART}</span><span class="hh r">${HEART}</span><span class="ho">${HEART}</span></span>`;
  const SPEAKER = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><g class="on"><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></g><g class="off"><path d="M16 9.5l5 5M21 9.5l-5 5"/></g></svg>`;
  function mountArena() {
    F = { phase: "intro", queue: buildQueue(), idx: 0, correct: 0, hearts: CFG.hearts, mistakes: 0, cur: null, locked: "", say: 0, last: {}, startedAt: 0 };
    document.body.classList.add("froya");
    render(`<div class="fa intro" id="fa">
      <div class="fa-top"><div class="fa-hearts" id="fa-hearts">${HEART_HTML.repeat(CFG.hearts)}</div>
        <div class="fa-meta"><span class="fa-count" id="fa-count">0<small> / ${CFG.length}</small></span><button type="button" class="fa-mute${opt("nosound") ? " muted" : ""}" id="fa-mute" aria-label="Sound effects">${SPEAKER}</button></div></div>
      <div class="fa-ticks" id="fa-ticks" aria-hidden="true">${"<i></i>".repeat(CFG.length)}</div>
      <div class="fa-stage"><div class="fa-boss glitchy" id="fa-boss" style="opacity:0"><img class="px" src="cat-idle.png" alt=""></div>
        <div class="fa-say" id="fa-say" aria-live="polite"></div></div>
      <div class="fa-start" id="fa-start" hidden><button type="button" class="fa-btn" id="fa-go0">Bring it</button></div>
      <div class="fa-fight">
        <div class="fa-clock"><div class="fa-time" id="fa-time" role="progressbar" aria-label="Time left" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i id="fa-bar"></i></div><span class="fa-sec" id="fa-sec"></span></div>
        <div class="fa-qwrap"><div class="fa-qlabel" id="fa-ql"></div><div class="fa-qbody" id="fa-qb"></div></div>
        <label class="sr" for="fa-in">Your answer</label>
        <input class="fa-in" id="fa-in" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" lang="nb">
        <div class="keys" id="fa-keys">${opt("nokeys") ? "" : ["æ", "ø", "å"].map(c => `<button class="key" type="button" data-c="${c}">${c}</button>`).join("")}</div>
        <div class="actions"><button type="button" class="fa-btn" id="fa-go">Check</button></div>
        <div id="fa-out" aria-live="polite"></div>
      </div></div>`, false);
    $("#fa-mute").onclick = () => { const m = !opt("nosound"); N.setOpt("nosound", m); $("#fa-mute").classList.toggle("muted", m); if (!m) sfx.hit(); };
    $("#fa-go0").onclick = startFight;
    $("#fa-go").onclick = primary;
    $("#fa-go").onpointerdown = e => e.preventDefault();         // tapping Check must not close the phone keyboard
    const input = $("#fa-in");
    input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); primary(); } });
    input.addEventListener("input", () => { if (F && F.phase !== "ask") input.value = F.locked; });     // frozen while she is judging you
    $$(".key").forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => { if (!F || F.phase !== "ask") return; input.setRangeText(b.dataset.c, input.selectionStart, input.selectionEnd, "end"); input.focus(); }; });
    ["header.top", "nav.tabbar"].forEach(s => { const e = $(s); if (e) e.inert = true; });
  }
  function startFight() {
    if (!F || F.phase !== "intro") return;
    F.phase = "ask"; F.startedAt = now(); run.hiddenAt = 0;
    const fa = $("#fa"); fa.classList.remove("intro"); fa.classList.add("fight");
    sayNow("Let’s see.");
    window.scrollTo(0, 0);
    nextQuestion(true);
    loop();
  }
  const primary = () => { if (!F) return; if (F.phase === "ask") submit(); else if (F.phase === "feedback") nextQuestion(true); };

  // One countdown at a time: a question's clock, or the review after a mistake. Both hold still while the page is hidden.
  function arm(ms) { F.limit = ms; F.deadline = now() + ms; F.left = ms; F.paused = document.hidden; }

  // byHand: someone tapped or pressed Next. Only a tap lets a phone open its keyboard, so the box is only focused on its own
  // when the review ran out by itself on a computer (or when it already has the focus).
  function nextQuestion(byHand) {
    if (!F || F.dead) return;
    if (F.idx >= F.queue.length) F.queue.push(...buildQueue());      // cannot happen with the spare questions, but never run dry
    const q = F.cur = F.queue[F.idx++], input = $("#fa-in");
    const m = q.q.match(/^([^:]{3,48}): (.+)$/s);
    $("#fa-ql").textContent = m ? m[1] : ""; $("#fa-qb").textContent = m ? m[2] : q.q;
    $("#fa-out").innerHTML = ""; $("#fa-go").textContent = "Check"; $(".fa-clock").classList.remove("rest");
    F.phase = "ask"; F.locked = ""; input.value = "";
    setBoss("idle");
    arm(timeFor(q) * 1000);
    const bar = $("#fa-bar"); bar.classList.remove("refill"); bar.style.transform = "scaleX(1)"; $("#fa-time").classList.remove("low");
    if (window.scrollY > 1) window.scrollTo(0, 0);                    // the explanation may have been scrolled to: bring the question back
    if (!touch() || byHand || document.activeElement === input) input.focus({ preventScroll: true });
  }
  // the clock, and the review after a mistake
  function loop() {
    if (!run || run.dead) return;
    if (F && !F.paused) {
      if (F.phase === "ask") {
        const left = F.deadline - now(), f = Math.max(0, left / F.limit);
        $("#fa-bar").style.transform = `scaleX(${f})`;
        const s = Math.ceil(Math.max(0, left) / 1000 / CFG.timeScale);
        if (s !== run.sec) { run.sec = s; $("#fa-sec").textContent = s; $("#fa-time").setAttribute("aria-valuenow", Math.round(f * 100)); }
        const low = f < 0.25; if (low !== run.low) { run.low = low; $("#fa-time").classList.toggle("low", low); }
        if (left <= 0) timeUp();
      } else if (F.phase === "feedback") review();
    }
    run.raf = requestAnimationFrame(loop);
  }
  // While the explanation is up a bar drains. When it is empty the next question simply arrives.
  function review() {
    const left = F.deadline - now(), f = Math.max(0, left / F.limit), bar = $("#fa-rbar"), n = $("#fa-rsec");
    if (bar) bar.style.transform = `scaleX(${f})`;
    const s = Math.ceil(Math.max(0, left) / 1000 / CFG.timeScale);
    if (n && s !== run.rsec) { run.rsec = s; n.textContent = s; }
    const low = f < 0.25; if (low !== run.rlow) { run.rlow = low; const rv = $("#fa-rv"); if (rv) rv.classList.toggle("low", low); }
    if (left <= 0) nextQuestion(false);
  }
  function onVis() {
    if (!run || !F) return;
    const timed = F.phase === "ask" || F.phase === "feedback";
    if (document.hidden) { run.hiddenAt = now(); if (timed && !F.paused) { F.paused = true; F.left = F.deadline - now(); } }
    else { if (run.hiddenAt) { run.hidden += now() - run.hiddenAt; run.hiddenAt = 0; } if (F.paused) { F.paused = false; F.deadline = now() + F.left; } }
  }
  const refill = () => { const bar = $("#fa-bar"); if (!bar) return; bar.classList.add("refill"); bar.style.transform = "scaleX(1)"; $("#fa-time").classList.remove("low"); $("#fa-sec").textContent = ""; run.sec = -1; run.low = false; };

  // ---------- answering ----------
  // [what she says, a small translation under it]. Every Norwegian line carries its English, so each one teaches a word.
  const LINES = {
    right: [["Hm."], ["Lucky."], ["Again."], ["Fine."], ["Ikke dårlig.", "Not bad."], ["Don’t get cocky."], ["…"], ["Beginner’s luck."],
      ["Bare flaks.", "Just luck."], ["Irriterende.", "Annoying."], ["Hvordan?", "How?"], ["Pass deg.", "Watch yourself."], ["Ikke så fort.", "Not so fast."],
      ["Fine. Neste.", "neste = next"], ["Hm. Imponerende.", "imponerende = impressive"]],
    wrong: [["Fool."], ["Tsk."], ["Feil.", "Wrong."], ["Pathetic."], ["Is that all?"], ["Sit down."], ["Hah."],
      ["Tosk.", "Fool."], ["Stakkars deg.", "Poor you."], ["Elendig.", "Wretched."], ["Gå hjem.", "Go home."], ["Så synd.", "Too bad."],
      ["Aldri i livet.", "Never in your life."], ["Sit down, tosk.", "tosk = fool"]],
    late: [["Too slow."], ["For sent.", "Too late."], ["Tick tock."], ["For treg.", "Too slow."], ["Tiden er ute.", "Time is up."], ["Sneglefart.", "Snail’s pace."]]
  };
  const LOSE = [["Fool."], ["Tosk.", "Fool."]];          // the last word, with the mistake that loses
  const MILES = { 10: "Ten. You’re still here?", 25: "Halfway. Annoying.", 40: "…how.", 49: "No. No no no.", 50: "No." };
  function pickLine(kind) {
    const list = LINES[kind]; let i; do { i = Math.floor(Math.random() * list.length); } while (list.length > 1 && F.last[kind] === i);
    F.last[kind] = i; return list[i];
  }
  const setBoss = mood => { const img = $("#fa-boss img"); if (img) img.src = `cat-${mood}.png`; };
  function submit() {
    const input = $("#fa-in");
    if (!clean(input.value)) { retrigger(input, "shake"); input.focus(); return; }       // an empty box costs nothing
    F.phase = "judge"; F.locked = input.value; refill();
    const q = F.cur, ok = E.isCorrect(q, input.value);
    if (ok) right(); else miss("wrong", input.value);
  }
  function timeUp() { if (F.phase !== "ask") return; const input = $("#fa-in"); F.phase = "judge"; F.locked = input.value; refill(); miss("late", input.value); }
  function right() {
    F.correct++; F.phase = "hit";
    $$("#fa-ticks i").slice(0, F.correct).forEach(i => i.classList.add("on"));
    $("#fa-count").innerHTML = `${F.correct}<small> / ${CFG.length}</small>`;
    setBoss("oops"); retrigger($("#fa-boss"), "hit"); sfx.hit();
    const ml = MILES[F.correct], ln = ml ? [ml] : pickLine("right"); sayNow(ln[0], ln[1]);
    if (F.correct >= CFG.length) return guard(win());
    guard(wait(CFG.advance).then(nextQuestion));
  }
  function miss(kind, val) {
    F.hearts--; F.mistakes++;
    const heart = $$("#fa-hearts .fa-heart")[F.hearts]; if (heart) heart.classList.add("lost");
    crack(F.mistakes);
    setBoss("happy"); const ln = F.hearts <= 0 ? LOSE[Math.floor(Math.random() * LOSE.length)] : pickLine(kind === "late" ? "late" : "wrong"); sayNow(ln[0], ln[1]);
    if (F.hearts <= 0) return guard(lose());
    F.phase = "feedback"; F.locked = val;
    const q = F.cur, empty = !clean(val), wasRight = !empty && E.isCorrect(q, val);       // typed the right thing, but too late
    const ex = empty || wasRight ? null : E.explain(q, val, q.q);
    const ans = ex ? E.diffHtml(q, val, ex) : `<div class="diff"><div><em>Answer</em><p>${esc(q.a[0])}</p></div></div>`;
    const lines = ex ? ex.lines.map(l => `<p class="why">${l}</p>`).join("") : wasRight ? `<p class="why">That was right. It was also too late.</p>` : "";
    const why = q.w ? `<p class="why">${esc(q.w)}</p>` : "";
    const toks = ex ? ex.b : [], gloss = toks.length ? `<details><summary>Word by word</summary><div class="inner">${E.glossHtml(toks)}</div></details>` : "";
    const head = kind === "late" ? "Too slow." : ex && ex.close ? "Close. Not enough." : "Not quite.";
    const rv = `<div class="fa-rv" id="fa-rv" aria-hidden="true"><div class="fa-rt"><i id="fa-rbar"></i></div><span class="fa-rs">Next in <b id="fa-rsec">${CFG.review}</b></span></div>`;
    $("#fa-out").innerHTML = `<div class="fa-fb">${rv}<h3>${head}</h3>${ans}${lines}${why}${gloss}</div>`;
    $(".fa-clock").classList.add("rest"); run.rsec = CFG.review; run.rlow = false;
    arm(CFG.review * 1000 * CFG.timeScale);                      // the explanation is on screen: from now on the clock is the bar in it
    if (touch()) $("#fa-in").blur();                             // on a phone the keyboard would cover the explanation; tapping Next brings it back
    $("#fa-go").textContent = "Next";
    const r = $("#fa-out").getBoundingClientRect(); if (r.top > innerHeight * 0.65) window.scrollBy({ top: r.top - innerHeight * 0.45, behavior: calm() ? "auto" : "smooth" });
  }

  // ---------- the screen cracks ----------
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const IMPACT = [[0.82, 0.14], [0.14, 0.82], [0.5, 0.44]];     // 1st: top right, 2nd: bottom left, 3rd: right through the middle
  function pointAt(pts, d, cx, cy) {
    for (let i = 1; i < pts.length; i++) {
      const a = Math.hypot(pts[i - 1][0] - cx, pts[i - 1][1] - cy), b = Math.hypot(pts[i][0] - cx, pts[i][1] - cy);
      if (b >= d && b > a) { const t = (d - a) / (b - a); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]; }
    }
    return pts[pts.length - 1];
  }
  // One crack, as SVG: rays that wobble away from the hit, branches, ring-shaped chords between the rays, and a few glass chips.
  function crackSvg(level, W, H, seed) {
    const r = mulberry(seed), [px, py] = IMPACT[level], cx = px * W, cy = py * H, S = Math.min(W, H);
    const Lmax = [S * 0.78, S * 1.05, Math.hypot(W, H) * 0.66][level], nRay = [10, 14, 22][level];
    const paths = [], rays = [];
    for (let k = 0; k < nRay; k++) {
      const base = (k + (r() - 0.5) * 0.7) * Math.PI * 2 / nRay, len = Lmax * (0.16 + 0.84 * Math.pow(r(), 1.7)), pts = [[cx, cy]];
      let a = base, d = 0;
      while (d < len) { d += 9 + r() * 26; a += (r() - 0.5) * 0.36; pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); }
      rays.push({ pts, len });
      paths.push({ pts, w: 1.6 - 0.7 * (len / Lmax), cls: "ray", at: 0 });
      for (let j = 2; j < pts.length - 1; j++) if (r() < 0.26) {
        const side = r() < 0.5 ? -1 : 1, dir = Math.atan2(pts[j][1] - pts[j - 1][1], pts[j][0] - pts[j - 1][0]) + side * (0.4 + r() * 0.55);
        const bmax = Math.max(14, (len - j * 18) * (0.15 + r() * 0.4)), bp = [pts[j].slice()]; let bl = 0, aa = dir, bx = pts[j][0], by = pts[j][1];
        while (bl < bmax) { const st = 7 + r() * 15; aa += (r() - 0.5) * 0.45; bx += Math.cos(aa) * st; by += Math.sin(aa) * st; bl += st; bp.push([bx, by]); }
        paths.push({ pts: bp, w: 0.9, cls: "branch", at: Math.hypot(pts[j][0] - cx, pts[j][1] - cy) / Lmax });
      }
    }
    [0.09, 0.18, 0.29, 0.43].forEach(f => {
      const rr = Lmax * f;
      for (let k = 0; k < nRay; k++) {
        const A = rays[k], B = rays[(k + 1) % nRay]; if (A.len < rr || B.len < rr || r() < 0.3) continue;
        const pa = pointAt(A.pts, rr, cx, cy), pb = pointAt(B.pts, rr, cx, cy), mid = [(pa[0] + pb[0]) / 2 + (r() - 0.5) * 9, (pa[1] + pb[1]) / 2 + (r() - 0.5) * 9];
        paths.push({ pts: [pa, mid, pb], w: 0.9, cls: "ring", at: f });
      }
    });
    for (let k = 0; k < 16; k++) {          // pulverised glass around the impact
      const a = r() * Math.PI * 2, l = 5 + r() * 20;
      paths.push({ pts: [[cx + Math.cos(a) * 3, cy + Math.sin(a) * 3], [cx + Math.cos(a + (r() - 0.5) * 0.5) * l, cy + Math.sin(a + (r() - 0.5) * 0.5) * l]], w: 1.1, cls: "ray", at: 0 });
    }
    const f1 = v => v.toFixed(1);
    const d = p => "M" + p.pts.map(q => f1(q[0]) + " " + f1(q[1])).join("L");
    const make = layer => paths.map(p => `<path class="${p.cls}" pathLength="1" d="${d(p)}" stroke-width="${layer === "sh" ? p.w + 1.6 : p.w}" style="--d:${(p.at * 0.3).toFixed(3)}s"${layer === "sh" ? ' transform="translate(1.2 1.4)"' : ""}/>`).join("");
    let chips = "";
    for (let k = 0; k < 9; k++) { const a = r() * Math.PI * 2, dd = 8 + r() * 46, x = cx + Math.cos(a) * dd, y = cy + Math.sin(a) * dd, s = 3 + r() * 7; chips += `<path class="chip" d="M${f1(x)} ${f1(y)}l${f1(s * (r() - 0.3))} ${f1(s * (r() - 0.5))}l${f1(-s * r())} ${f1(s * (0.4 + r() * 0.6))}z"/>`; }
    return `<g class="crack" data-level="${level + 1}"><g class="sh">${make("sh")}</g><g class="hi">${make("hi")}</g>${chips}<path class="core" d="M${f1(cx - 2.4)} ${f1(cy)}a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0z"/></g>`;
  }
  function crack(level) {
    const W = Math.max(320, innerWidth), H = Math.max(480, innerHeight);
    let svg = $("#fa-cracks");
    if (!svg) { document.body.insertAdjacentHTML("beforeend", `<svg id="fa-cracks" class="fa-cracks" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"></svg>`); svg = $("#fa-cracks"); }
    svg.insertAdjacentHTML("beforeend", crackSvg(level - 1, W, H, run.seed + level * 977));
    if (!calm()) {
      const [px, py] = IMPACT[level - 1];
      document.body.insertAdjacentHTML("beforeend", `<div class="fa-flash${level === 3 ? " big" : ""}" style="background:${level === 3 ? "#fff" : `radial-gradient(circle at ${px * 100}% ${py * 100}%,#fff,rgba(255,255,255,.4) 30%,transparent 62%)`}"></div>`);
      setTimeout(() => $$(".fa-flash").forEach(e => e.remove()), 800);
      const cls = "fa-shake" + level; shell().concat(level === 3 ? [svg] : []).forEach(e => { e.classList.remove("fa-shake1", "fa-shake2", "fa-shake3"); void e.offsetWidth; e.classList.add(cls); });
    }
    sfx.crack(level); buzz(level === 3 ? [60, 40, 120] : 50);
  }

  // ---------- losing ----------
  async function lose() {
    F.phase = "dying"; run.ending = true; refill();
    store.del(K.run); store.set(K.lock, 1); store.set(K.slam, 1);        // from this moment you have lost, whatever happens next
    $("#fa-in").blur();
    await wait(1250);                                     // the shake plays out
    run.locked = true;
    let fx = $("#fx"); if (!fx) { fx = document.createElement("div"); fx.id = "fx"; document.body.appendChild(fx); }
    fx.className = "slow"; void fx.offsetWidth; fx.classList.add("black");
    await wait(1600); await wait(600);                    // fade to black, then a moment of nothing
    // back to Settings, as if nothing happened. The switch is still on, for a second.
    slamAt = now() + 1500 + CFG.slamDelay;
    cleanup(true);
    N.route();
    await sleep(500);
    fx.classList.remove("black");
    await sleep(1300); fx.remove();
  }

  // ---------- winning ----------
  async function win() {
    F.phase = "won"; run.ending = true; refill();
    const secs = Math.max(1, (now() - F.startedAt - run.hidden) / 1000), hearts = F.hearts, slips = F.mistakes;
    run.locked = true; $("#fa-in").blur();
    const fx = document.createElement("div"); fx.id = "fx"; document.body.appendChild(fx);
    store.del(K.run);
    if (!preview()) { const r = rec() || { t: 1e9, h: 0, n: 0 }; store.set(K.rec, JSON.stringify({ t: Math.min(r.t, Math.round(secs)), h: Math.max(r.h, hearts), n: r.n + 1 })); }
    await wait(900);
    $(".fa-top").style.cssText = $(".fa-ticks").style.cssText = $(".fa-fight").style.cssText = "opacity:0;transition:opacity .7s";
    // she comes apart
    const box = $("#fa-boss"), img = box.firstElementChild; box.classList.remove("glitchy");
    if (!calm() && !CFG.fast) {
      const t0 = now(); let p; run.buzzed = -1;
      while ((p = (now() - t0) / 1600) < 1) {
        const k = 0.25 + p;
        img.style.transform = `translate(${rnd(-1, 1) * 16 * k}px,${rnd(-1, 1) * 6 * k}px)`;
        img.style.filter = `drop-shadow(${-3 - 9 * p}px 0 0 rgba(255,0,90,.9)) drop-shadow(${3 + 9 * p}px 0 0 rgba(0,210,255,.9))`;
        img.style.clipPath = Math.random() < 0.4 + 0.4 * p ? `inset(${rnd(0, 80)}% 0 ${rnd(0, 20)}% 0)` : "none";
        box.style.opacity = Math.random() < 0.12 + 0.3 * p ? 0.15 : 1;
        if (p > run.buzzed) { sfx.bzzt(); run.buzzed = p + 0.3; }
        await wait(rnd(40, 75));
      }
    }
    // white-out: the glitch is gone, the cracks mend, and she is herself again
    fx.className = "cut white"; sfx.chime(); buzz([30, 50, 30]);
    await wait(700);
    $$("#fa-cracks").forEach(e => e.remove());
    renderWin(secs, hearts, slips);
    await wait(500);
    fx.className = "slow"; void fx.offsetWidth;        // let the white drain away
    await wait(1500); fx.remove();
    await wait(200); setBoss("idle");
    await sayTyped("…You really did learn something.");
    await wait(900); setBoss("happy");
    await sayTyped("I let you win, of course.");
    await wait(700);
    const card = $("#fa-card"); card.hidden = false; setBoss("proud");
    run.locked = false; shell().forEach(e => { e.inert = false; }); $("header.top").inert = true; $("nav.tabbar").inert = true;
    document.documentElement.classList.remove("fa-lock");
    const bk = $("#fa-back"); if (bk) bk.focus({ preventScroll: true });
    F.phase = "done";
  }
  function renderWin(secs, hearts, slips) {
    const spark = ["-30", "-12", "8", "26", "-20", "16"].map((x, i) => `<span class="sp" style="--x:${x}px;left:${14 + i * 14}%;top:${10 + (i % 3) * 18}px;animation-delay:${i * 0.12}s">✨</span>`).join("");
    const line = hearts === CFG.hearts ? "Not one crack. Frøya is a little concerned." : slips === 1 ? "One crack. She will tell people it was none." : "Cracked, but not broken.";
    render(`<div class="fa-win" id="fa-win">
      <div class="fa-boss" id="fa-boss" style="position:relative"><img class="px" src="cat-disappointed.png" alt="">${spark}</div>
      <div class="fa-say" id="fa-say" aria-live="polite"></div>
      <div class="fa-card" id="fa-card" hidden>
        <h1>You beat Frøya.</h1><p>${esc(line)}</p>
        <div class="fa-stats"><div><b>${mmss(secs)}</b><span>time</span></div><div><b>${hearts}/${CFG.hearts}</b><span>hearts left</span></div><div><b>${CFG.length}</b><span>answers</span></div></div>
        <p>No prize, no unlock. Only the bragging rights.</p>
        <div class="actions"><button type="button" class="btn" id="fa-back">Back to settings</button></div>
      </div></div>`, false);
    $("#fa-back").onclick = () => { store.del(K.run); cleanup(); N.route(); };
    $("#fa-boss").style.opacity = 1;
  }

  // ---------- the ??? row in Settings ----------
  function rowText() {
    const st = state(), r = rec();
    return st === "locked" ? "Not yet." : st === "cooling" ? "Study first. Finish any lesson stage or review, then come back." : r ? `Beaten. Fastest time ${mmss(r.t)}. Again?` : "Don’t.";
  }
  function rowHtml() {
    const holding = !!store.num(K.slam), dis = !holding && state() !== "ready";
    return `<li class="froya-li" id="froya-li"><button type="button" class="sw sw-x" id="froya-sw" role="switch" aria-checked="${holding}"${dis ? " disabled" : ""}><b>???</b><small id="froya-sm">${esc(holding ? "Don’t." : rowText())}</small><span class="track" aria-hidden="true"></span></button></li>`;
  }
  // A slam is pending while "bossslam" is set. It plays on whichever copy of the row is on screen when its time comes,
  // so a second render of the page (the back button, a reload) cannot lose it.
  let slamTimer = 0;
  function bindRow() {
    const b = $("#froya-sw"); if (!b) return;
    if (store.num(K.slam)) {
      b.classList.add("holding"); clearTimeout(slamTimer);
      slamTimer = setTimeout(doSlam, CFG.fast ? 5 : slamAt ? Math.max(300, slamAt - now()) : CFG.slamDelay);
      return;
    }
    b.onclick = () => begin(b);
  }
  function doSlam() {
    const b = $("#froya-sw"); if (!b) return;           // not on Settings right now: it will play when the page is next shown
    store.del(K.slam); slamAt = 0;
    b.classList.remove("holding"); b.classList.add("slam"); b.setAttribute("aria-checked", "false");
    sfx.thud(1.5); buzz([70, 30, 40]);
    if (!calm()) shell().forEach(e => { e.classList.remove("thud"); void e.offsetWidth; e.classList.add("thud"); setTimeout(() => e.classList.remove("thud"), 700); });
    setTimeout(() => { const c = $("#froya-sw"); if (!c) return; c.disabled = state() !== "ready"; const sm = $("#froya-sm"); if (sm) sm.textContent = rowText(); }, CFG.fast ? 0 : 380);
  }
  function refreshRow() { const li = $("#froya-li"); if (!li) return; li.outerHTML = rowHtml(); bindRow(); }

  // ---------- hooks ----------
  // Finishing any lesson stage, review or quiz ends the cool-down after a loss.
  document.addEventListener("norsk:finish", () => { if (store.num(K.lock)) store.del(K.lock); });
  // Opening the owner's preview link starts fresh: no cool-down, so the fight can be tried again straight away.
  if (preview()) store.del(K.lock);
  // If the app was closed or reloaded in the middle of a fight, that counts as running away.
  if (store.num(K.run)) {
    store.del(K.run); store.set(K.lock, 1); store.set(K.slam, 1);
    if (location.hash.replace(/^#\/?/, "") !== "settings") history.replaceState(null, "", "#settings");
  }

  N.froya = { rowHtml, bindRow, refreshRow, state, CFG };
  if (window.__NORSK_TEST) N.froya._ = { get run() { return run; }, get F() { return F; }, K, buildQueue, hardPool, timeFor, crackSvg, sfx, audio, LINES, LOSE, pickLine, useContext(ctx) { AC = ctx; MASTER = chain(ctx); } };
})();
