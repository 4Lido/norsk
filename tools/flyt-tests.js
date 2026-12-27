// Flyt: the entry points, the start screen, the three paces, scoring, lives, the clock, swiping and keys, scenes, saving misses,
// the results screen, leaving in the middle, pausing, Reset progress, and a long random play-through of every lesson.
// Called from sim.js (or alone: ONLY=flyt node tools/sim.js). The card generator has its own checker: node tools/flyt-cards.js
const BADTXT = /undefined|NaN|\[object/;        // "null" is Norwegian for zero, so it is only looked for in numbers

module.exports = async function flytTests({ boot, go, tick, text, bad }) {
  const F = e => e.w.NORSK.flyt, U = e => F(e)._, R = e => U(e).run;
  const $ = (e, s) => e.d.querySelector(s), $$ = (e, s) => [...e.d.querySelectorAll(s)];
  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const mult = k => Math.min(8, 1 + Math.floor(k / 4));
  const other = s => (s === "L" ? "R" : "L");
  const lcg = seed => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const until = async (e, fn, ms) => { for (let t = 0; t < (ms || 1500); t += 4) { if (fn()) return true; await tick(e.w, 4); } return !!fn(); };
  // after a right answer the next card comes a moment later (at once, in these tests)
  const ready = async e => { for (let i = 0; i < 400 && R(e) && /^(gap|flash|idle)$/.test(R(e).state); i++) await tick(e.w, 1); return R(e); };
  const tap = (e, side) => $(e, ".fl-pad." + side).click();
  const answer = async (e, ok) => { const r = await ready(e); if (!r || r.state !== "play") return false; tap(e, ok ? r.card.goodSide : other(r.card.goodSide)); return true; };
  const key = (e, k) => { const ev = new e.w.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }); e.d.dispatchEvent(ev); return ev; };
  const ptr = (e, type, x) => { const ev = new e.w.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, button: 0 }); Object.defineProperty(ev, "pointerId", { value: 1 }); $(e, "#fl-stage").dispatchEvent(ev); };
  const fresh = async (hash, seed) => { const e = await boot(hash || "", seed || {}); F(e).CFG.fast = true; return e; };
  const begin = async (e, o) => {
    o = o || {};
    e.w.FLYTCARDS.setRandom(lcg(o.seed || 7));
    U(e).start({ sel: o.sel || [0, 1, 2, 3], vibe: o.vibe || "flow", focus: o.focus || "mix" });
    await tick(e.w, 8);
    return R(e);
  };
  const hidden = (e, on) => { Object.defineProperty(e.d, "hidden", { configurable: true, get: () => on }); e.d.dispatchEvent(new e.w.Event("visibilitychange")); };
  const clean = (e, where) => {
    if (R(e)) bad(where, "a game is still marked as running");
    if ($(e, "#flyt")) bad(where, "the game screen was left on the page");
    if (e.d.body.classList.contains("flyt")) bad(where, "body still has the flyt class");
    if (e.d.documentElement.classList.contains("fl-lock")) bad(where, "the page is still locked");
    for (const s of ["header.top", "main", "nav.tabbar"]) if ($(e, s).inert) bad(where, s + " is still inert (nothing could be tapped)");
  };
  // a set of lessons that has enough cards of this focus to play
  const enough = (e, focus) => [[2], [3], [4], [5], [6], [7], [8], [2, 3, 4], [0, 1, 2, 3, 4, 5, 6, 7, 8]].find(s => e.w.FLYTCARDS.count(U(e).core(), s, focus).total >= F(e).CFG.minCards);
  const swallow = (where, e) => { if (e.errors.length) { bad(where, e.errors.slice(0, 3).join(" | ")); e.errors.length = 0; } };

  // a test that crashes is reported as a problem, and the rest still run
  const section = async (name, fn) => { try { await fn(); } catch (err) { bad("flyt: " + name, "the test itself crashed: " + String(err && err.stack || err).split("\n").slice(0, 3).join(" | ")); } };

  // ---------- entry points ----------
  await section("entry points", async () => {
    const e = await fresh("");
    const home = $(e, ".fl-home");
    if (!home || home.getAttribute("href") !== "#flyt") bad("flyt home", "no Flyt row on the front page");
    else if (home.querySelector("img") || $(e, "#cat")) bad("flyt home", "the Flyt row must have no mascot");
    const tabs = $$(e, "nav.tabbar a");
    if (tabs.length !== 5) bad("flyt tabs", "the tab bar should have 5 tabs, it has " + tabs.length);
    if (!tabs.some(a => a.dataset.nav === "flyt" && /Flyt/.test(text(a)))) bad("flyt tabs", "no Flyt tab");
    if (!$(e, '.nav [data-nav="flyt"]')) bad("flyt tabs", "no Flyt link in the header menu");
    await go(e, "lesson-3");
    if (!$(e, 'a[href="#flyt-3"]')) bad("flyt lesson", "no Flyt card on the lesson page");
    await go(e, "review");
    if (!$(e, '.hub a[href="#flyt"]')) bad("flyt review", "no Flyt row in the Review hub");
    await go(e, "flyt");
    if (!$(e, '.nav [data-nav="flyt"][aria-current]') || !$(e, '.tabbar [data-nav="flyt"][aria-current]')) bad("flyt nav", "Flyt is not highlighted on its own page");
    await go(e, "flyt-9");
    if ($(e, ".fs")) bad("flyt route", "there is no Lesson 9, so #flyt-9 should not open the start screen");
    // the files are loaded in the right order and cached for offline use
    const fs = require("fs"), path = require("path"), root = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(root, f), "utf8");
    const idx = read("index.html"), sw = read("sw.js");
    const at = f => idx.indexOf('<script src="' + f + '"></script>');
    if (at("flytcards.js") < 0 || at("flyt.js") < 0 || !(at("app.js") < at("flytcards.js") && at("flytcards.js") < at("flyt.js"))) bad("flyt files", "index.html must load app.js, then flytcards.js, then flyt.js");
    if (!/<link rel="stylesheet" href="flyt\.css">/.test(idx)) bad("flyt files", "index.html does not load flyt.css");
    for (const f of ["flyt.css", "flytcards.js", "flyt.js"]) if (!new RegExp('"' + f.replace(".", "\\.") + '"').test(sw)) bad("flyt files", f + " is not in the offline cache list in sw.js");
    swallow("flyt entry", e);
  });

  // ---------- the start screen ----------
  await section("the start screen", async () => {
    const e = await fresh("flyt");
    const FC = e.w.FLYTCARDS, N = e.w.NORSK, core = U(e).core(), MIN = F(e).CFG.minCards;
    const chips = () => $$(e, "#fs-les [data-les]:not([data-les=all])");
    const chosen = () => chips().filter(b => b.getAttribute("aria-pressed") === "true").map(b => b.dataset.les).join(",");
    const pace = () => $(e, "[data-vibe][aria-checked=true]").dataset.vibe;
    const focus = () => $(e, "[data-foc][aria-pressed=true]").dataset.foc;
    const total = (sel, foc) => FC.count(core, sel, foc).total;
    const press = s => $(e, s).click();
    if (!$(e, ".fs") || !/flow/.test(text($(e, ".fs-gloss")))) bad("flyt setup", "no start screen, or no note saying that flyt means flow");
    if (chips().length !== 9) bad("flyt setup", "there should be one chip for each of the 9 lessons");
    if (chosen() !== "0") bad("flyt setup", "with no progress only Lesson 0 should be chosen, got " + chosen());
    if (text($(e, "#fs-count")) !== fmt(total([0], "mix")) + " cards") bad("flyt setup", "card count: " + text($(e, "#fs-count")));
    if (pace() !== "flow" || focus() !== "mix") bad("flyt setup", "the defaults should be Flow and Mix");
    press('[data-vibe="calm"]');
    if (pace() !== "calm" || text($(e, "#fs-vibenote")) !== F(e).VIBES.calm.line) bad("flyt setup", "the pace note did not change");
    press('[data-les="2"]');
    if (chosen() !== "0,2") bad("flyt setup", "lesson chips add: " + chosen());
    press('[data-les="0"]');
    if (chosen() !== "2") bad("flyt setup", "lesson chips remove: " + chosen());
    press('[data-les="2"]');
    if (chosen() !== "2") bad("flyt setup", "the last chosen lesson must stay chosen");
    if (text($(e, "#fs-count")) !== fmt(total([2], "mix")) + " cards") bad("flyt setup", "the count did not follow the lessons: " + text($(e, "#fs-count")));
    press('[data-les="all"]');
    if (chosen() !== "0,1,2,3,4,5,6,7,8" || $(e, '[data-les="all"]').getAttribute("aria-pressed") !== "true") bad("flyt setup", "All should choose every lesson");
    press('[data-les="3"]');
    if ($(e, '[data-les="all"]').getAttribute("aria-pressed") === "true") bad("flyt setup", "All stays pressed after a lesson is taken off");
    press('[data-les="all"]');
    // a set with too few cards cannot be played: the button is off and says why
    for (let n = 1; n <= 8; n++) press('[data-les="' + n + '"]');
    press('[data-foc="order"]');
    if (chosen() !== "0" || focus() !== "order") bad("flyt setup", "could not narrow down to Lesson 0 and word order");
    if (total([0], "order") !== 0) bad("flyt setup", "Lesson 0 has no word-order cards (the checks below rely on that)");
    if (!$(e, "#fs-play").disabled || $(e, "#fs-low").hidden || !text($(e, "#fs-low")) || text($(e, "#fs-count")) !== "No cards") bad("flyt setup", "Play should be off, with a note, when there are no cards");
    $(e, "#fs-play").click();
    if (R(e)) bad("flyt setup", "a disabled Play button started a game");
    U(e).start({ sel: [0], vibe: "calm", focus: "order" });
    if (R(e) || $(e, "#flyt") || !$(e, ".fs")) bad("flyt setup", "a set with no cards must not start a game");
    press('[data-les="2"]');
    if ($(e, "#fs-play").disabled !== (total([0, 2], "order") < MIN)) bad("flyt setup", "Play is on or off at the wrong card count");
    press('[data-les="all"]');
    if ($(e, "#fs-play").disabled || !$(e, "#fs-low").hidden) bad("flyt setup", "Play should work for word order across all lessons");
    // sound
    press("#fs-snd");
    if (!N.opt("nosound") || !/off/i.test(text($(e, "#fs-snd")))) bad("flyt setup", "the sound chip did not mute");
    press("#fs-snd");
    if (N.opt("nosound") || !/on/i.test(text($(e, "#fs-snd")))) bad("flyt setup", "the sound chip did not unmute");
    // Play starts what was set up, and remembers it
    press('[data-vibe="rapids"]'); press('[data-foc="ikke"]');
    press("#fs-play"); await tick(e.w, 10);
    const r = R(e);
    if (!r || r.vibe !== "rapids" || r.cfg.focus !== "ikke" || r.cfg.sel.join() !== "0,1,2,3,4,5,6,7,8") bad("flyt setup", "Play did not start the run that was set up: " + JSON.stringify(r && r.cfg));
    if (e.ls.getItem("flytvibe") !== '"rapids"' || e.ls.getItem("flytfocus") !== '"ikke"' || e.ls.getItem("flytsel") !== "[0,1,2,3,4,5,6,7,8]") bad("flyt setup", "the choices were not saved");
    U(e).stop();
    // what was saved comes back
    const back = await fresh("flyt", { flytsel: "[3,4]", flytvibe: '"calm"', flytfocus: '"meaning"', "flytbest-flow": "1234" });
    const bc = $$(back, "#fs-les [aria-pressed=true]").map(b => b.dataset.les).join(",");
    if (bc !== "3,4" || $(back, "[data-vibe][aria-checked=true]").dataset.vibe !== "calm" || $(back, "[data-foc][aria-pressed=true]").dataset.foc !== "meaning") bad("flyt setup", "saved choices were not restored: " + bc);
    if (text($(back, '[data-best="flow"]')) !== "Best 1,234" || text($(back, '[data-best="calm"]')) !== "") bad("flyt setup", "the best score should show on its own pace only");
    const junk = await fresh("flyt", { flytsel: "[11,99]", flytvibe: '"warp"', flytfocus: '"nope"' });
    if ($$(junk, "#fs-les [aria-pressed=true]").map(b => b.dataset.les).join(",") !== "0" || $(junk, "[data-vibe][aria-checked=true]").dataset.vibe !== "flow" || $(junk, "[data-foc][aria-pressed=true]").dataset.foc !== "mix") bad("flyt setup", "bad saved values should fall back to the defaults");
    const prog = await fresh("flyt", { "done0-learn": "1", "part1-0": "1" });
    if ($$(prog, "#fs-les [aria-pressed=true]").map(b => b.dataset.les).join(",") !== "0,1") bad("flyt setup", "lessons with progress should be chosen by default");
    const deep = await fresh("flyt-3");
    if ($$(deep, "#fs-les [aria-pressed=true]").map(b => b.dataset.les).join(",") !== "3") bad("flyt setup", "#flyt-3 should choose Lesson 3");
    const multi = await fresh("flyt-1-2");
    if ($$(multi, "#fs-les [aria-pressed=true]").map(b => b.dataset.les).join(",") !== "1,2") bad("flyt setup", "#flyt-1-2 should choose Lessons 1 and 2");
    for (const x of [e, back, junk, prog, deep, multi]) swallow("flyt setup", x);
  });

  // ---------- Calm: no clock, no lives, and a wrong answer waits for you ----------
  await section("Calm: no clock, no lives, and a wrong answer waits for you", async () => {
    const e = await fresh("");
    let finished = 0; e.d.addEventListener("norsk:finish", () => finished++);
    const r = await begin(e, { vibe: "calm", sel: [0, 1, 2] });
    if (!$(e, "#flyt") || !e.d.body.classList.contains("flyt") || !e.d.documentElement.classList.contains("fl-lock")) bad("flyt calm", "the game screen did not open");
    for (const s of ["header.top", "main", "nav.tabbar"]) if (!$(e, s).inert) bad("flyt calm", s + " should not be usable behind the game");
    if ($$(e, "#flyt").length !== 1) bad("flyt calm", "there should be exactly one game screen");
    if ($(e, "#fl-hearts").children.length) bad("flyt calm", "Calm should have no hearts");
    if (!$(e, "#fl-bar").hidden || r.limit) bad("flyt calm", "Calm should have no clock");
    const c0 = r.card, padL = text($(e, ".fl-pad.L .t")), padR = text($(e, ".fl-pad.R .t"));
    if ((c0.goodSide === "L" ? padL : padR) !== c0.good || (c0.goodSide === "L" ? padR : padL) !== c0.bad) bad("flyt calm", "the pads do not show the card's answers on the sides it says");
    if (padL === padR) bad("flyt calm", "both pads say the same thing");
    if (text($(e, "#fl-card .p")) !== c0.prompt) bad("flyt calm", "the card shows the wrong prompt");
    if ($(e, "#fl-card .p").getAttribute("lang") !== (c0.lang === "no" ? "nb" : "en")) bad("flyt calm", "the prompt has the wrong language mark");
    if ($(e, ".fl-pad.L").getAttribute("aria-label") !== padL) bad("flyt calm", "a pad has no label for screen readers");
    // scoring: ten points times the multiplier, and five times that on a gold card
    let want = 0;
    for (let i = 1; i <= 30; i++) {
      await ready(e);
      const gold = R(e).card.gold, sc = R(e).score;
      tap(e, R(e).card.goodSide);
      if (i === 1 && R(e).mood !== "happy") bad("flyt calm", "Frøya should be happy after a right answer, she is " + R(e).mood);
      const got = R(e).score - sc, exp = 10 * mult(i) * (gold ? 5 : 1);
      want += exp;
      if (got !== exp) { bad("flyt calm score", `answer ${i} (${gold ? "gold" : "plain"}) should score ${exp}, got ${got}`); break; }
    }
    if (R(e).score !== want) bad("flyt calm score", `score ${R(e).score}, expected ${want}`);
    if (R(e).streak !== 30 || R(e).longest !== 30 || R(e).right !== 30 || R(e).cards !== 30) bad("flyt calm score", "the counters are wrong");
    if (text($(e, "#fl-combo")) !== "×8 · 30 in a row") bad("flyt calm score", "combo text: " + text($(e, "#fl-combo")));
    if (text($(e, "#fl-score")) !== fmt(R(e).score)) bad("flyt calm score", "the score on screen is not the score");
    // a wrong answer stops, explains, and waits
    await ready(e);
    const missed = R(e).card, before = R(e).score;
    tap(e, other(missed.goodSide));
    if (R(e).mood !== "oops") bad("flyt calm miss", "Frøya should look worried after a miss, she is " + R(e).mood);
    if (R(e).state !== "wait") bad("flyt calm miss", "state should be wait, it is " + R(e).state);
    if (R(e).score !== before || R(e).streak !== 0 || R(e).longest !== 30) bad("flyt calm miss", "a miss should keep the score and the best streak, and end the streak");
    const note = text($(e, "#fl-note"));
    if (!$(e, ".fl-note.why") || !note.includes(text({ textContent: missed.flash })) || !/Tap to go on/.test(note)) bad("flyt calm miss", "the explanation is missing: " + note);
    if (!/\bgood\b/.test($(e, ".fl-pad." + missed.goodSide).className)) bad("flyt calm miss", "the right pad is not marked");
    if (!/\bbad\b/.test($(e, ".fl-pad." + other(missed.goodSide)).className)) bad("flyt calm miss", "the pad that was picked is not marked");
    await tick(e.w, 60);
    if (R(e).state !== "wait" || R(e).card !== missed) bad("flyt calm miss", "Calm must wait for you, but it moved on by itself");
    tap(e, missed.goodSide);                              // a tap on a pad also goes on
    if (R(e).state !== "play" || R(e).card === missed) bad("flyt calm miss", "tapping should go on to the next card");
    // it comes back soon
    const seen = [];
    for (let i = 0; i < 12; i++) { await ready(e); seen.push(R(e).card.key); tap(e, R(e).card.goodSide); }
    if (seen.indexOf(missed.key) < 0) bad("flyt calm miss", "the missed card did not come back within 12 cards");
    // a tap on the card goes on too
    await ready(e);
    tap(e, other(R(e).card.goodSide));
    ptr(e, "pointerdown", 100); ptr(e, "pointerup", 100);
    if (R(e).state !== "play") bad("flyt calm miss", "touching the card should go on from the explanation");
    // leaving with Escape shows the results, and the best score is kept
    await ready(e);
    const sc = R(e).score; key(e, "Escape");
    if (!$(e, ".fl-res") || R(e).state !== "over") bad("flyt calm end", "Escape should end the run with a results screen");
    if (e.ls.getItem("flytbest-calm") !== String(sc)) bad("flyt calm end", "best score not saved: " + e.ls.getItem("flytbest-calm") + " vs " + sc);
    if (!/New best/.test(text($(e, ".fl-res"))) || !/Neste gang|Godt gjort|Bra jobbet/.test(text($(e, ".fl-res-h")))) bad("flyt calm end", "results: " + text($(e, ".fl-res")).slice(0, 160));
    if (finished) bad("flyt calm", "Flyt must not send norsk:finish (it would end Frøya's cool-down)");
    const stray = Object.keys(e.ls).filter(k => !/^(flyt|mistakes|opt-)/.test(k));
    if (stray.length) bad("flyt calm", "Flyt wrote lesson progress: " + stray.join(", "));
    swallow("flyt calm", e);
    U(e).stop(); clean(e, "flyt calm");
  });

  // ---------- Flow and Rapids: hearts, levels, extra lives, the results screen ----------
  await section("Flow and Rapids: hearts, levels, extra lives, the results screen", async () => {
    const e = await fresh("");
    const N = e.w.NORSK;
    let r = await begin(e, { vibe: "flow", sel: [0, 1, 2] });
    if ($$(e, "#fl-hearts .h").length !== 3 || r.lives !== 3) bad("flyt flow", "Flow starts with 3 hearts");
    if ($(e, "#fl-hearts").getAttribute("aria-label") !== "3 of 3 lives left") bad("flyt flow", "the hearts have no label: " + $(e, "#fl-hearts").getAttribute("aria-label"));
    if (!r.limit || r.limit < 9000 || r.limit > 12000 || $(e, "#fl-bar").hidden) bad("flyt flow", "the Flow clock at level 0 is 9 seconds plus up to 3 for long cards, it is " + r.limit);
    await ready(e);
    tap(e, R(e).card.goodSide);
    const first = R(e).log[0], unit = first.gold ? 5 : 1;
    if (first.pts < 10 * unit || first.pts > 18 * unit) bad("flyt flow score", "a quick first answer is worth 10 to 18 points (times 5 if gold), got " + first.pts);
    for (let i = 0; i < 4; i++) await answer(e, true);
    if (R(e).level !== 1) bad("flyt flow level", "5 right in a row should reach level 1, it is " + R(e).level);
    await ready(e);
    const m1 = R(e).card;
    tap(e, other(m1.goodSide));
    if (R(e).lives !== 2 || $$(e, "#fl-hearts .h.lost").length !== 1 || $(e, "#fl-hearts").getAttribute("aria-label") !== "2 of 3 lives left") bad("flyt flow miss", "a miss should cost a heart");
    if (R(e).level !== 0 || R(e).streak !== 0) bad("flyt flow miss", "a miss should drop the level by two (never below 0) and end the streak");
    if (m1.src && N.getM().indexOf(m1.src.q) < 0) bad("flyt flow miss", "the missed sentence was not saved to Review");
    if (!/<b>/.test($(e, "#fl-note").innerHTML) || /Tap to go on/.test(text($(e, "#fl-note")))) bad("flyt flow miss", "Flow shows the right answer for a moment, it does not wait: " + text($(e, "#fl-note")));
    // twelve in a row earns a heart back
    for (let i = 0; i < 12; i++) await answer(e, true);
    if (R(e).lives !== 3 || R(e).streak !== 12) bad("flyt flow lives", "12 right in a row should earn a heart back, lives " + R(e).lives);
    // out of hearts ends the run
    for (let i = 0; i < 3 && R(e).state !== "over"; i++) { await answer(e, false); await ready(e); }
    const rr = R(e);
    if (rr.state !== "over" || rr.reason !== "lives" || rr.lives !== 0) bad("flyt flow end", "three misses should end the run, state " + rr.state + ", lives " + rr.lives);
    const acc = Math.round(100 * rr.right / rr.cards);
    if (rr.right !== 17 || rr.wrong !== 4 || rr.cards !== 21) bad("flyt flow end", `the counters should be 17 right of 21, they are ${rr.right} of ${rr.cards}`);
    if (!/Ingen hjerter igjen/.test(text($(e, ".fl-res-h")))) bad("flyt results", "headline: " + text($(e, ".fl-res-h")));
    const stats = $$(e, ".fl-stats dd").map(text);
    if (stats.join("|") !== [acc + "%", String(rr.longest), String(rr.cards)].join("|")) bad("flyt results", "the stats do not match the run: " + stats.join("|"));
    if (text($(e, ".fl-res-score b")) !== fmt(rr.score)) bad("flyt results", "the score on the results screen is not the score");
    const res = text($(e, ".fl-res"));
    if (BADTXT.test(res) || /\bnull\b/.test(text($(e, ".fl-res-score")) + text($(e, ".fl-stats")))) bad("flyt results", "bad text on the results screen: " + res.slice(0, 200));
    const items = $$(e, ".fl-miss li").length;
    if (!items || items > 6) bad("flyt results", "the list of misses is missing or too long: " + items);
    if (!$(e, "#fl-again") || !$(e, "#fl-setup") || !$(e, "#fl-review") || !$(e, "#fl-menu") || !$(e, "#fl-home")) bad("flyt results", "buttons missing");
    if (text($(e, "#fl-menu")) !== "Main menu" || $(e, "#fl-home").getAttribute("aria-label") !== "Main menu") bad("flyt results", "the way out should be called Main menu");
    if ($(e, "#fl-review").closest(".fl-res-act") || !/Review my mistakes/.test(text($(e, "#fl-review")))) bad("flyt results", "Review my mistakes belongs under the list, not among the big buttons");
    if ($$(e, ".fl-res-act button").map(b => b.id).join() !== "fl-again,fl-setup,fl-menu") bad("flyt results", "the big buttons should be Go again, Change setup, Main menu: " + $$(e, ".fl-res-act button").map(b => b.id).join());
    if ($(e, ".fl-ui").firstElementChild.id !== "" || $(e, ".fl-ui").firstElementChild.firstElementChild.id !== "fl-home") bad("flyt results", "the cross should come first, in the corner where the game's cross was");
    // the buttons stick to the bottom only when the results are taller than the screen (jsdom has no layout, so the sizes are given)
    const ui = $(e, ".fl-ui");
    Object.defineProperty(ui, "clientHeight", { configurable: true, value: 600 });
    Object.defineProperty(ui, "scrollHeight", { configurable: true, value: 900 }); e.w.dispatchEvent(new e.w.Event("resize"));
    if (!$(e, "#flyt").classList.contains("fl-long")) bad("flyt results", "tall results should keep the buttons at the bottom of the screen");
    Object.defineProperty(ui, "scrollHeight", { configurable: true, value: 500 }); e.w.dispatchEvent(new e.w.Event("resize"));
    if ($(e, "#flyt").classList.contains("fl-long")) bad("flyt results", "short results should not need the buttons to stick");
    if (e.ls.getItem("flytbest-flow") !== String(rr.score) || !/New best/.test(res)) bad("flyt results", "the Flow best was not saved");
    // go again: a new run with the same set-up, a fresh score and fresh hearts
    $(e, "#fl-again").click(); await tick(e.w, 10);
    if (!R(e) || R(e).score !== 0 || R(e).vibe !== "flow" || R(e).state === "over" || R(e).lives !== 3 || $(e, ".fl-res")) bad("flyt results", "Go again should start a fresh Flow run");
    if (R(e).cfg.sel.join() !== "0,1,2") bad("flyt results", "Go again changed the lessons");
    // a lower score is not a new best, and shows the old one
    await answer(e, true); key(e, "Escape");
    if (/New best/.test(text($(e, ".fl-res"))) || !new RegExp("Best " + fmt(rr.score)).test(text($(e, ".fl-res-score")))) bad("flyt results", "a lower score should show the old best, not New best: " + text($(e, ".fl-res-score")));
    if (e.ls.getItem("flytbest-flow") !== String(rr.score)) bad("flyt results", "a lower score replaced the best");
    // change setup comes back to the start screen
    $(e, "#fl-setup").click();
    if (!$(e, ".fs") || $(e, "#flyt") || $$(e, "#fs-les [aria-pressed=true]").map(b => b.dataset.les).join(",") !== "0,1,2") bad("flyt results", "Change setup should show the start screen with the same lessons chosen");
    clean(e, "flyt change setup");
    // review my mistakes opens the review and leaves the game
    await begin(e, { vibe: "flow", sel: [2] });
    for (let i = 0; i < 3 && R(e).state !== "over"; i++) { await answer(e, false); await ready(e); }
    if (R(e).state !== "over") bad("flyt results", "expected the run to be over");
    $(e, "#fl-review").click(); await tick(e.w, 25);
    if (e.w.location.hash !== "#review-mistakes" || !e.w.__app.S) bad("flyt results", "Review my mistakes should open the review: " + e.w.location.hash);
    clean(e, "flyt to review");
    // Rapids is stricter
    const rp = await begin(e, { vibe: "rapids", sel: [0, 1, 2] });
    if (rp.lives !== 2 || $$(e, "#fl-hearts .h").length !== 2) bad("flyt rapids", "Rapids has 2 hearts");
    if (rp.limit < 6000 || rp.limit > 9000) bad("flyt rapids", "the Rapids clock at level 0 is 6 seconds plus up to 3 for long cards, it is " + rp.limit);
    await ready(e); tap(e, other(R(e).card.goodSide)); await ready(e); tap(e, other(R(e).card.goodSide)); await ready(e);
    if (R(e).state !== "over" || R(e).reason !== "lives") bad("flyt rapids", "two misses should end a Rapids run");
    U(e).stop();
    swallow("flyt flow", e);
  });

  // ---------- a long streak: the clock tightens, the multiplier tops out, hearts never go past the start ----------
  await section("a long streak: the clock tightens, the multiplier tops out, hearts nev", async () => {
    const e = await fresh("");
    const r = await begin(e, { vibe: "flow", sel: [0, 1, 2, 3] });
    for (let i = 0; i < 40; i++) if (!(await answer(e, true))) { bad("flyt streak", "the game stopped at answer " + i); break; }
    await ready(e);
    if (R(e).level !== 8) bad("flyt streak", "40 right in a row should reach level 8, it is " + R(e).level);
    if (R(e).limit < 4500 || R(e).limit > 7500) bad("flyt streak", "at level 8 the Flow clock is 4.5 seconds plus up to 3 for long cards, it is " + R(e).limit);
    if (R(e).lives !== 3) bad("flyt streak", "hearts must never go past the starting number, lives " + R(e).lives);
    if ($(e, "#flyt").dataset.mult !== "8" || !/×8/.test(text($(e, "#fl-combo")))) bad("flyt streak", "the multiplier should top out at ×8");
    await tick(e.w, 600);
    if (!(R(e).speed > 1.5)) bad("flyt streak", "the river should be much faster after a long streak, its speed is " + R(e).speed.toFixed(2));
    swallow("flyt streak", e);
    U(e).stop();
  });

  // ---------- the clock: running out of time costs a heart, a slow answer pays less, and nothing runs while the page is hidden ----------
  await section("the clock: running out of time costs a heart, a slow answer pays less,", async () => {
    const e = await fresh("");
    F(e).CFG.fast = false; F(e).CFG.timeScale = 0.02;                // a 9 second clock becomes 180 ms
    await begin(e, { vibe: "flow", sel: [0, 1] });
    const bar = $(e, "#fl-bar i");
    await tick(e.w, 60);
    const mid = Number((bar.style.transform.match(/scaleX\(([\d.]+)\)/) || [])[1]);
    if (!(mid > 0 && mid < 0.95)) bad("flyt clock", "the time bar should be draining, it is " + bar.style.transform);
    await until(e, () => R(e).lives < 3, 2000);
    if (R(e).lives !== 2 || R(e).streak !== 0) bad("flyt clock", "running out of time should cost a heart, lives " + R(e).lives);
    if (!/Too slow/.test(text($(e, "#fl-note")))) bad("flyt clock", "the note should say Too slow: " + text($(e, "#fl-note")));
    const last = R(e).log[R(e).log.length - 1];
    if (!last || last.side !== null || last.ok) bad("flyt clock", "a time-out is a miss with no side");
    U(e).stop();

    // a quick answer pays more than a slow one
    F(e).CFG.fast = true; F(e).CFG.timeScale = 0.12;                 // about 1.1 seconds
    const q = await begin(e, { vibe: "flow", sel: [0, 1], seed: 11 });
    await ready(e);
    const lim = R(e).limit;
    tap(e, R(e).card.goodSide);
    const quick = R(e).log[0].pts / (R(e).log[0].gold ? 5 : 1);
    await ready(e);
    await tick(e.w, Math.round(lim * 0.55));
    tap(e, R(e).card.goodSide);
    const slow = R(e).log[1].pts / (R(e).log[1].gold ? 5 : 1) / R(e).log[1].mult;
    if (R(e).log[1].ok === false) bad("flyt clock", "the slow answer ran out of time in the test (the clock was " + lim + " ms)");
    else if (!(quick >= 17 && slow >= 10 && slow <= 15 && slow < quick)) bad("flyt clock", `a quick answer should pay 17 to 18 and a slow one less, got ${quick} and ${slow}`);
    if (!q) bad("flyt clock", "no run");
    U(e).stop();

    // while the page is hidden the clock stands still, and coming back asks first
    F(e).CFG.fast = false; F(e).CFG.timeScale = 0.05;                // about 450 ms
    await begin(e, { vibe: "flow", sel: [0, 1] });
    await tick(e.w, 80);
    hidden(e, true);
    await tick(e.w, 900);
    if (R(e).lives !== 3 || R(e).state !== "play" || !R(e).paused) bad("flyt pause", "nothing should be lost while the page is hidden: lives " + R(e).lives + ", " + R(e).state);
    hidden(e, false);
    if ($(e, "#fl-pause").hidden) bad("flyt pause", "coming back should show the Paused card");
    await tick(e.w, 300);
    if (R(e).lives !== 3 || !R(e).paused) bad("flyt pause", "the clock ran behind the Paused card");
    tap(e, R(e).card.goodSide);
    if (R(e).log.length) bad("flyt pause", "a pad must not answer while the game is paused");
    $(e, "#fl-resume").click();
    if (R(e).paused || !$(e, "#fl-pause").hidden || R(e).lives !== 3) bad("flyt pause", "Back in should resume without costing a heart");
    if (U(e).now() - R(e).cardAt > 400) bad("flyt pause", "the time spent paused was counted against the card: " + Math.round(U(e).now() - R(e).cardAt) + " ms");
    await until(e, () => R(e).lives < 3, 2000);
    if (R(e).lives !== 2) bad("flyt pause", "the clock should run again after Back in");
    U(e).stop();
    swallow("flyt clock", e);
  });

  // ---------- after a miss in Flow the right answer stays up for a moment ----------
  await section("the answer after a miss in Flow", async () => {
    const e = await fresh("");
    F(e).CFG.fast = false;
    const MISS = F(e).CFG.miss, SKIP = F(e).CFG.skip;
    await begin(e, { vibe: "flow", sel: [0, 1] });
    let c = R(e).card;
    tap(e, other(c.goodSide));
    if (R(e).state !== "flash") bad("flyt flash", "the answer should be shown after a miss, the state is " + R(e).state);
    tap(e, c.goodSide); key(e, " ");                       // right away: a fumbled double tap must not skip it
    if (R(e).state !== "flash" || R(e).card !== c) bad("flyt flash", "a second tap right after a miss must not skip the answer");
    await tick(e.w, SKIP + 80);
    key(e, " ");                                           // a moment later: it goes on
    if (R(e).state !== "play" || R(e).card === c) bad("flyt flash", "a tap after a moment should go on to the next card");
    c = R(e).card;                                         // left alone, it goes on by itself
    tap(e, other(c.goodSide));
    await tick(e.w, MISS - 400);
    if (R(e).state !== "flash" || R(e).card !== c) bad("flyt flash", "the answer should still be showing before " + MISS + " ms are up");
    await until(e, () => R(e).state === "play", 1000);
    if (R(e).state !== "play" || R(e).card === c) bad("flyt flash", "it should go on by itself after " + MISS + " ms");
    U(e).stop();
    swallow("flyt flash", e);
  });

  // ---------- keys, swiping, and ignoring stray taps ----------
  await section("keys, swiping, and ignoring stray taps", async () => {
    const e = await fresh("");
    await begin(e, { vibe: "calm", sel: [0, 1] });
    for (const [k, s] of [["ArrowLeft", "L"], ["ArrowRight", "R"], ["a", "L"], ["d", "R"], ["1", "L"], ["2", "R"], ["A", "L"], ["D", "R"]]) {
      await ready(e);
      const n = R(e).log.length; key(e, k);
      const last = R(e).log[R(e).log.length - 1];
      if (R(e).log.length !== n + 1 || last.side !== s) bad("flyt keys", `the key ${k} should choose ${s}`);
      if (R(e).state === "wait") key(e, " ");
    }
    await ready(e);
    if (key(e, "x").defaultPrevented || R(e).log.length !== 8) bad("flyt keys", "other keys should do nothing");
    // a second tap on the same card, before the next one is up, is ignored
    const n = R(e).log.length, g = R(e).card.goodSide;
    tap(e, g); tap(e, g); tap(e, other(g));
    if (R(e).log.length !== n + 1) bad("flyt taps", "taps on a card that was already answered must be ignored");
    // swiping: far enough chooses a side, too short springs back
    await ready(e);
    let before = R(e).log.length;
    ptr(e, "pointerdown", 200); ptr(e, "pointermove", 150); ptr(e, "pointermove", 120);
    if (!/translate3d\(-/.test($(e, "#fl-card").style.transform) || !$(e, "#flyt").classList.contains("lean-L")) bad("flyt swipe", "the card should follow the finger and the left pad should light up: " + $(e, "#fl-card").style.transform);
    ptr(e, "pointerup", 120);
    if (R(e).log.length !== before + 1 || R(e).log[before].side !== "L") bad("flyt swipe", "a long swipe to the left should choose the left pad");
    if ($(e, "#flyt").classList.contains("lean-L")) bad("flyt swipe", "the pad stays lit after the swipe");
    if (R(e).state === "wait") key(e, "Enter");
    await ready(e);
    before = R(e).log.length;
    ptr(e, "pointerdown", 200); ptr(e, "pointermove", 215); ptr(e, "pointerup", 215);
    if (R(e).log.length !== before || $(e, "#fl-card").style.transform) bad("flyt swipe", "a short drag should not choose, and the card should spring back");
    ptr(e, "pointerdown", 100); ptr(e, "pointermove", 260); ptr(e, "pointerup", 260);
    if (R(e).log.length !== before + 1 || R(e).log[before].side !== "R") bad("flyt swipe", "a long swipe to the right should choose the right pad");
    if (R(e).state === "wait") key(e, "Enter");
    await ready(e);
    before = R(e).log.length;
    ptr(e, "pointerdown", 100); ptr(e, "pointermove", 260); ptr(e, "pointercancel", 260);
    if (R(e).log.length !== before) bad("flyt swipe", "a cancelled touch must not choose");
    // M mutes, and so does the speaker button
    const was = e.w.NORSK.opt("nosound");
    key(e, "m");
    if (e.w.NORSK.opt("nosound") === was || !$(e, "#fl-snd").classList.contains("muted")) bad("flyt keys", "M should toggle sound");
    key(e, "M");
    if (e.w.NORSK.opt("nosound") !== was || $(e, "#fl-snd").classList.contains("muted")) bad("flyt keys", "M again should toggle it back");
    $(e, "#fl-snd").click();
    if (!e.w.NORSK.opt("nosound") || !$(e, "#fl-snd").classList.contains("muted")) bad("flyt keys", "the speaker button should mute");
    $(e, "#fl-snd").click();
    // Escape twice (or the cross twice) goes from the game, to the results, to the front page
    key(e, "Escape");
    if (R(e).state !== "over") bad("flyt keys", "Escape should end the run");
    key(e, "a"); key(e, "ArrowRight");
    if (R(e).log.length > 15) bad("flyt keys", "keys must do nothing on the results screen");
    key(e, "Escape");
    if ($(e, ".fs") || !$(e, ".fl-home") || R(e)) bad("flyt keys", "Escape twice should end the run and leave Flyt for the front page");
    clean(e, "flyt keys");
    // the cross ends a run with nothing in it without a results screen
    await begin(e, { vibe: "calm", sel: [0, 1] });
    $(e, "#fl-x").click();
    if (!$(e, ".fs") || R(e)) bad("flyt keys", "the cross on an empty run should go straight back to the start screen");
    clean(e, "flyt cross");
    swallow("flyt keys", e);
  });

  // ---------- a run leaves no listeners behind ----------
  await section("a run leaves no listeners behind", async () => {
    const e = await fresh("");
    const track = target => {
      const live = new Map(), add = target.addEventListener.bind(target), rem = target.removeEventListener.bind(target);
      const key = (t, o) => t + (o === true || (o && o.capture) ? " (capture)" : "");
      target.addEventListener = (t, f, o) => { const k = key(t, o); if (!live.has(k)) live.set(k, new Set()); live.get(k).add(f); return add(t, f, o); };
      target.removeEventListener = (t, f, o) => { const set = live.get(key(t, o)); if (set) set.delete(f); return rem(t, f, o); };
      return live;
    };
    const seen = { window: track(e.w), document: track(e.d) };
    for (let i = 0; i < 4; i++) {
      U(e).ART.body = i === 2 ? { w: 64, h: 80 } : null;   // with her own body picture the game also follows the window size
      await begin(e, { vibe: i === 1 ? "flow" : "calm", sel: [0, 1] });
      await answer(e, true); if (i !== 3) key(e, "Escape");            // ends in the results screen, which has its own listener (the last one is stopped in the middle of a run)
    }
    U(e).ART.body = null;
    U(e).stop();
    const left = [];
    Object.keys(seen).forEach(n => seen[n].forEach((set, k) => { if (set.size) left.push(`${n} ${k} x${set.size}`); }));
    if (left.length) bad("flyt listeners", "listeners left behind after the runs ended: " + left.join(", "));
    swallow("flyt listeners", e);
  });

  // ---------- scenes ----------
  await section("scenes", async () => {
    const e = await fresh("");
    await begin(e, { vibe: "calm", sel: [0, 1, 2, 3, 4] });
    const S = F(e).SCENES, per = F(e).CFG.scene, banner = () => text($(e, "#fl-banner"));
    if (!banner().startsWith(S[0].no) || R(e).scene !== 0) bad("flyt scenes", "the first scene should be " + S[0].no + ": " + banner());
    for (let i = 0; i < per - 1; i++) await answer(e, true);
    if (!banner().startsWith(S[0].no)) bad("flyt scenes", "the scene changed too early");
    await answer(e, true);
    if (!banner().startsWith(S[1].no) || R(e).scene !== 1) bad("flyt scenes", `after ${per} right answers the scene should be ${S[1].no}: ${banner()}`);
    for (let i = 0; i < per * 3; i++) await answer(e, true);
    if (!banner().startsWith(S[0].no) || R(e).scene !== 0) bad("flyt scenes", "the scenes should start over after the last one: " + banner());
    if (/midnight|midnatt/i.test(JSON.stringify(S) + JSON.stringify(F(e).VIBES) + JSON.stringify(F(e).FOCI))) bad("flyt scenes", "the secret word must not appear anywhere");
    swallow("flyt scenes", e);
    U(e).stop();
  });

  // ---------- the river moves; with Reduce motion it stands still ----------
  await section("the river moves; with Reduce motion it stands still", async () => {
    const e = await fresh("");
    await begin(e, { vibe: "calm", sel: [0] });
    await tick(e.w, 150);
    if (!/translate3d/.test($(e, ".fl-lay.wa").style.transform)) bad("flyt motion", "the water should be moving: '" + $(e, ".fl-lay.wa").style.transform + "'");
    U(e).stop();
    const c = await fresh("", { "opt-calm": "1" });
    await begin(c, { vibe: "calm", sel: [0] });
    await tick(c.w, 150);
    if ($(c, ".fl-lay.wa").style.transform) bad("flyt motion", "with Reduce motion on, the water must stand still");
    if (!c.d.documentElement.classList.contains("calm")) bad("flyt motion", "the calm class is not on the page");
    U(c).stop();
    for (const x of [e, c]) swallow("flyt motion", x);
  });

  // ---------- misses go to Review (vocabulary cards have no sentence to save) ----------
  await section("misses go to Review (vocabulary cards have no sentence to save)", async () => {
    const e = await fresh("");
    const N = e.w.NORSK, sel = enough(e, "order");
    if (!sel) bad("flyt review", "no set of lessons has enough word-order cards");
    else {
      await begin(e, { vibe: "calm", sel, focus: "order" });
      const c = R(e).card;
      if (c.fam !== "order" && c.fam !== "fix") bad("flyt review", "word order focus gave a " + c.fam + " card");
      tap(e, other(c.goodSide));
      if (!c.src || N.getM().indexOf(c.src.q) < 0) bad("flyt review", "the missed sentence was not saved to Review");
      const n = N.getM().length; N.addM(c.src);
      if (N.getM().length !== n) bad("flyt review", "a sentence was saved twice");
      U(e).stop();
    }
    await begin(e, { vibe: "calm", sel: [0, 1], focus: "meaning" });
    let word = null;
    for (let i = 0; i < 400 && !word; i++) { await ready(e); if (R(e).card.fam === "word") word = R(e).card; else tap(e, R(e).card.goodSide); }
    if (!word) bad("flyt review", "no vocabulary card in 400 cards of Lessons 0 and 1");
    else {
      const m = N.getM().length; tap(e, other(word.goodSide));
      if (N.getM().length !== m) bad("flyt review", "a vocabulary card should not add to Review");
    }
    U(e).stop();
    await go(e, "review-mistakes");                       // everything saved can be opened by Review
    if (!e.w.__app.S && N.getM().length) bad("flyt review", "Review could not open the saved sentences");
    swallow("flyt review", e);
  });

  // ---------- a gold card is worth five times as much and looks different ----------
  await section("a gold card is worth five times as much and looks different", async () => {
    const e = await fresh("");
    await begin(e, { vibe: "calm", sel: [0, 1, 2, 3, 4, 5, 6, 7, 8] });
    let found = 0;
    for (let i = 0; i < 400 && found < 3; i++) {
      await ready(e);
      const card = R(e).card, gold = $(e, "#fl-card").classList.contains("gold");
      if (gold !== !!card.gold) bad("flyt gold", "the card " + (card.gold ? "is gold but does not look it" : "looks gold but is not"));
      const st = R(e).streak, sc = R(e).score;
      tap(e, card.goodSide);
      if (card.gold) { found++; if (R(e).score - sc !== 10 * mult(st + 1) * 5) bad("flyt gold", "a gold card should score five times as much"); }
    }
    if (found < 3) bad("flyt gold", "fewer than 3 gold cards in 400");
    U(e).stop();
    swallow("flyt gold", e);
  });

  // ---------- course text is never run as HTML (only the explanation, which the generator escapes itself, is HTML) ----------
  await section("course text is never run as HTML (only the explanation, which the gene", async () => {
    const e = await fresh("");
    await begin(e, { vibe: "flow", sel: [0] });
    await ready(e);
    const evil = Object.assign({}, R(e).card, { flash: "<img src=x onerror=alert(1)> = x", prompt: "<b>x</b>", good: "<i>g</i>", bad: "<u>b</u>", kicker: "<s>k</s>", gold: false, src: null });
    R(e).deck.next = () => evil;
    tap(e, R(e).card.goodSide);
    await ready(e);
    if ($(e, "#fl-card b, #fl-card s") || $(e, ".fl-pad i, .fl-pad u")) bad("flyt html", "card text was run as HTML");
    if (text($(e, "#fl-card .p")) !== "<b>x</b>") bad("flyt html", "the card should show the text as it is");
    tap(e, other(evil.goodSide));
    if ($(e, "#fl-note img")) bad("flyt html", "the answer shown after a miss was run as HTML");
    U(e).stop();
    swallow("flyt html", e);
  });

  // ---------- leaving in the middle cleans up everything ----------
  for (const how of ["vocab", "review", "home"]) await section("leaving in the middle: " + how, async () => {
    const e = await fresh("flyt");
    const r = await begin(e, { vibe: "flow", sel: [0, 1] });
    await answer(e, true);
    e.w.location.hash = how === "home" ? "" : "#" + how;
    await tick(e.w, 40);
    clean(e, "flyt leave " + how);
    const n = r.log.length; await tick(e.w, 80);
    if (r.log.length !== n || r.timers.length || !r.dead) bad("flyt leave " + how, "timers kept running after leaving");
    if (!$(e, "#page").textContent.trim()) bad("flyt leave " + how, "the page is empty after leaving");
    swallow("flyt leave " + how, e);
  });

  // ---------- the way out of the results: the cross, the Main menu button and Escape all go to the front page ----------
  for (const how of ["cross", "button", "escape"]) for (const from of ["the start screen", "the front page"]) await section(`leaving the results with the ${how}, run started from ${from}`, async () => {
    const e = await fresh(from === "the start screen" ? "flyt" : "");
    const where = `flyt menu ${how} / ${from}`;
    if (from === "the start screen") { $(e, "#fs-play").click(); await tick(e.w, 8); if (!R(e)) return bad(where, "Play did not start a run"); if (e.w.location.hash !== "#flyt") bad(where, "the run should be on #flyt, it is " + e.w.location.hash); }
    else await begin(e, { vibe: "flow", sel: [0, 1] });
    await answer(e, true); key(e, "Escape");
    if (!$(e, ".fl-res") || R(e).state !== "over") return bad(where, "Escape in a run should show the results first");
    if (!$(e, "#fl-home") || !$(e, "#fl-menu")) return bad(where, "no way out on the results screen");
    const r = R(e);
    if (how === "cross") $(e, "#fl-home").click(); else if (how === "button") $(e, "#fl-menu").click(); else key(e, "Escape");
    await tick(e.w, 40);
    clean(e, where);
    const h = e.w.location.hash; if (h !== "" && h !== "#") bad(where, "should be on the front page, the address is " + h);
    if ($(e, ".fs")) bad(where, "it went to the Flyt start screen, not the front page");
    if (!$(e, ".fl-home") || !$(e, "#page").textContent.trim()) bad(where, "the front page is not showing");
    const n = r.log.length; await tick(e.w, 60);
    if (!r.dead || r.timers.length || r.log.length !== n) bad(where, "the run was not shut down");
    swallow(where, e);
  });
  // before any card is answered the cross has nothing to show, so it goes back to the start screen
  await section("the cross before the first answer goes back to the start screen", async () => {
    const e = await fresh("flyt");
    $(e, "#fs-play").click(); await tick(e.w, 8);
    if (!R(e) || R(e).cards !== 0) return bad("flyt first cross", "no run, or it already has answers");
    $(e, "#fl-x").click(); await tick(e.w, 8);
    if (!$(e, ".fs") || R(e)) bad("flyt first cross", "should be back on the start screen");
    clean(e, "flyt first cross");
    swallow("flyt first cross", e);
  });

  // ---------- a small set of cards keeps coming: the deck starts over when it runs out ----------
  for (const [sel, focus] of [[[4], "ikke"], [[3, 6], "ikke"], [[5, 6], "ikke"]]) await section(`a small deck loops: lessons ${sel.join("+")}, ${focus}`, async () => {
    const e = await fresh("");
    const where = `flyt loop L${sel.join("")} ${focus}`, size = e.w.FLYTCARDS.count(U(e).core(), sel, focus).total;
    if (size < F(e).CFG.minCards || size > 20) return bad(where, "expected a deck of 12 to 20 cards, got " + size);
    const r = await begin(e, { vibe: "calm", sel, focus, seed: 5 });
    let prev = null, n = 0;
    for (let i = 0; i < size * 4 + 5; i++) {
      const run = R(e); if (!run || run.state === "over") break;
      if (!(await answer(e, true))) break;
      n++; if (prev && run.log.length && r.card && r.card.base === prev) bad(where, "the same sentence came twice in a row at card " + i);
      prev = r.card ? r.card.base : null;
    }
    if (!R(e) || R(e).state === "over" || R(e).reason === "empty") bad(where, `the run ended after ${n} cards, but a deck of ${size} cards should go round again and again`);
    if (n < size * 4) bad(where, `only ${n} of ${size * 4} cards were played`);
    U(e).stop(); swallow(where, e);
  });

  // ---------- Frøya on her log: her own pictures (cat-body.png and log.png) are used when they are there ----------
  await section("Frøya's pictures: a made log without them, her own with them, and a mood still changes her face", async () => {
    const e = await fresh("");
    const A = U(e).ART, froya = () => $(e, "#fl-froya");
    // nothing there: a log made in CSS, her head over it
    await begin(e, { vibe: "calm", sel: [0, 1] });
    if (!$(e, ".fl-froya .fl-log") || $(e, ".fl-body") || $(e, ".fl-logimg") || froya().classList.contains("has-body")) bad("flyt art", "without pictures there should be the made log and no body");
    if (!$(e, "#fl-cat img")) bad("flyt art", "no head");
    // both pictures
    A.body = { w: 64, h: 80 }; A.log = { w: 96, h: 24 };
    await begin(e, { vibe: "calm", sel: [0, 1] });
    const f = froya(), seat = $(e, ".fl-seat");
    if (!f.classList.contains("has-body") || $(e, ".fl-log") || !$(e, ".fl-logimg")) bad("flyt art", "with both pictures there should be a body and a log picture, and no made log");
    if (!seat || $(e, ".fl-body").getAttribute("src") !== "cat-body.png" || $(e, ".fl-logimg").getAttribute("src") !== "log.png") bad("flyt art", "the picture files are wrong");
    if (!seat.contains($(e, ".fl-body")) || !seat.contains($(e, "#fl-cat")) || seat.querySelector(".fl-body").compareDocumentPosition($(e, "#fl-cat")) !== 4) bad("flyt art", "the head must come after the body inside the seat, so it is on top");
    if ($(e, "#fl-cat").querySelector(".fl-body")) bad("flyt art", "the body picture must not be inside the head (the mood changes the first picture in there)");
    const st = f.getAttribute("style") || "";
    if (!/--bw:\s*64/.test(st) || !/--bh:\s*80/.test(st) || !/--hx:\s*8\b/.test(st) || !/--lw:\s*96/.test(st) || !/--lh:\s*24/.test(st)) bad("flyt art", "the picture sizes were not handed to the stylesheet: " + st);
    if (!/^[12]$/.test(f.style.getPropertyValue("--u"))) bad("flyt art", "no scale was chosen: " + f.style.getPropertyValue("--u"));
    await answer(e, true);
    if (R(e).mood !== "happy" || !/cat-happy\.png/.test($(e, "#fl-cat img").getAttribute("src")) || $(e, ".fl-body").getAttribute("src") !== "cat-body.png") bad("flyt art", "a right answer should change her face, and only her face");
    // a body but no log: the made log stays; a log but no body: the head peeks over her log picture
    A.log = null; await begin(e, { vibe: "calm", sel: [0, 1] });
    if (!froya().classList.contains("has-body") || !$(e, ".fl-log") || $(e, ".fl-logimg")) bad("flyt art", "a body with no log picture should sit on the made log");
    A.body = null; A.log = { w: 96, h: 24 }; await begin(e, { vibe: "calm", sel: [0, 1] });
    if (froya().classList.contains("has-body") || $(e, ".fl-body") || !$(e, ".fl-logimg") || $(e, ".fl-log")) bad("flyt art", "a log picture with no body should hold her head");
    A.log = null; U(e).stop(); swallow("flyt art", e);
  });
  await section("Frøya's pictures: how big she is drawn, and the river makes room", async () => {
    const e = await fresh(""), sc = U(e).artScale;
    const roomy = sc({ bodyH: 80, logH: 24, riv0: 112, room: 420, card: 150 });
    if (roomy.u !== 2 || roomy.riv !== (80 + 24 - 4) * 2 + 14) bad("flyt art scale", "with room she should be drawn at 2, in a river of " + ((80 + 24 - 4) * 2 + 14) + ": " + JSON.stringify(roomy));
    const edge = sc({ bodyH: 80, logH: 24, riv0: 112, room: 150 + 24 + (214 - 112), card: 150 });
    if (edge.u !== 2) bad("flyt art scale", "exactly enough room is enough: " + JSON.stringify(edge));
    const tight = sc({ bodyH: 80, logH: 24, riv0: 112, room: 150 + 24 + (214 - 112) - 1, card: 150 });
    if (tight.u !== 1 || tight.riv !== 114) bad("flyt art scale", "one pixel short of room she should drop to 1: " + JSON.stringify(tight));
    const small = sc({ bodyH: 48, logH: 4, riv0: 112, room: 100, card: 150 });
    if (small.u !== 1 || small.riv !== 112) bad("flyt art scale", "the river is never made smaller than usual: " + JSON.stringify(small));
    // the same thing in a run: the room is read from the stage, and changes when the window does
    const A = U(e).ART; A.body = { w: 64, h: 80 }; A.log = { w: 96, h: 24 };
    const r = await begin(e, { vibe: "flow", sel: [0, 1] });
    const stage = $(e, "#fl-stage"), f = $(e, "#fl-froya"), root = $(e, "#flyt");
    const size = h => { Object.defineProperty(stage, "clientHeight", { configurable: true, value: h }); e.w.dispatchEvent(new e.w.Event("resize")); };
    size(520);
    if (f.style.getPropertyValue("--u") !== "2" || root.style.getPropertyValue("--riv") !== "214px") bad("flyt art scale", `a roomy screen: --u ${f.style.getPropertyValue("--u")}, --riv ${root.style.getPropertyValue("--riv")}`);
    size(200);
    if (f.style.getPropertyValue("--u") !== "1" || root.style.getPropertyValue("--riv") !== "114px") bad("flyt art scale", `a short screen: --u ${f.style.getPropertyValue("--u")}, --riv ${root.style.getPropertyValue("--riv")}`);
    // after the run, the resize listener is gone and a later resize does nothing
    U(e).stop(); size(520);
    if (r.el.style.getPropertyValue("--riv") !== "114px") bad("flyt art scale", "a stopped run still followed the window");
    A.body = null; A.log = null; swallow("flyt art scale", e);
  });
  await section("Frøya's pictures are looked for once, and only sensible sizes are used", async () => {
    const e = await boot("", {});
    const made = []; class Fake { constructor() { made.push(this); } set src(v) { this._src = v; } get src() { return this._src; } }
    e.w.Image = Fake;
    const warned = []; const was = e.w.console.warn; e.w.console.warn = m => warned.push(m);
    F(e).CFG.fast = true;
    await go(e, "flyt");
    if (made.map(i => i.src).join() !== "cat-body.png,log.png") bad("flyt art probe", "the start screen should look for cat-body.png and log.png, it asked for " + made.map(i => i.src).join());
    await go(e, "flyt-3"); await go(e, "flyt");
    if (made.length !== 2) bad("flyt art probe", "the pictures should be looked for once, not " + made.length / 2 + " times");
    const A = U(e).ART, load = (i, w, h) => { i.naturalWidth = w; i.naturalHeight = h; i.onload(); };
    load(made[0], 300, 300); load(made[1], 2, 2);
    if (A.body || A.log) bad("flyt art probe", "pictures of a silly size must not be used: " + JSON.stringify([A.body, A.log]));
    if (warned.length !== 2 || !/cat-body\.png is 300 by 300/.test(warned[0])) bad("flyt art probe", "a picture that cannot be used should say why in the console: " + warned.join(" | "));
    // each limit on its own: one side too big or too small is enough to be turned down
    for (const [w, h, name] of [[200, 80, "body too wide"], [64, 200, "body too tall"], [40, 80, "body too narrow"], [64, 40, "body too short"]]) {
      load(made[0], w, h); if (A.body) { bad("flyt art probe", name + " (" + w + " by " + h + ") was used"); A.body = null; }
    }
    for (const [w, h, name] of [[300, 24, "log too wide"], [96, 100, "log too tall"], [4, 24, "log too narrow"], [96, 2, "log too short"]]) {
      load(made[1], w, h); if (A.log) { bad("flyt art probe", name + " (" + w + " by " + h + ") was used"); A.log = null; }
    }
    for (const [w, h, name] of [[48, 48, "the smallest body"], [160, 160, "the biggest body"]]) {
      load(made[0], w, h); if (!A.body) bad("flyt art probe", name + " (" + w + " by " + h + ") was turned down"); A.body = null;
    }
    for (const [w, h, name] of [[8, 4, "the smallest log"], [240, 80, "the biggest log"]]) {
      load(made[1], w, h); if (!A.log) bad("flyt art probe", name + " (" + w + " by " + h + ") was turned down"); A.log = null;
    }
    load(made[0], 64, 80); load(made[1], 96, 24);
    if (!A.body || A.body.w !== 64 || A.body.h !== 80 || !A.log || A.log.w !== 96 || A.log.h !== 24) bad("flyt art probe", "good pictures were not taken: " + JSON.stringify([A.body, A.log]));
    e.w.console.warn = was; swallow("flyt art probe", e);
  });

  // ---------- Reset progress wipes Flyt's scores and choices, but not the sound setting ----------
  await section("Reset progress wipes the Flyt scores and choices, but not the sound setting", async () => {
    const e = await fresh("", { "flytbest-flow": "900", "flytbest-calm": "50", flytsel: "[1]", flytvibe: '"rapids"', flytfocus: '"ikke"', "opt-nosound": "1" });
    await go(e, "settings");
    e.d.getElementById("reset1").click();
    const yes = e.d.getElementById("reset-yes");
    if (!yes) bad("flyt reset", "no confirmation step");
    else yes.click();
    for (const k of ["flytbest-flow", "flytbest-calm", "flytsel", "flytvibe", "flytfocus"]) if (e.ls.getItem(k) != null) bad("flyt reset", k + " survived Reset progress");
    if (e.ls.getItem("opt-nosound") !== "1") bad("flyt reset", "the sound setting should survive Reset progress");
    swallow("flyt reset", e);
  });

  // ---------- a long random play-through of every lesson, every pace and every focus ----------
  await section("a long random play-through of every lesson, every pace and every focus", async () => {
    const e = await fresh("");
    const rnd = lcg(99), V = ["calm", "flow", "rapids"], FO = ["mix", "order", "ikke", "meaning"];
    const sets = [[0], [1], [2], [3], [4], [5], [6], [7], [8], [0, 1, 2, 3, 4, 5, 6, 7, 8], [2, 3, 4, 5, 6, 7, 8], [5, 6, 7, 8]];
    const NEG = /\b(ikke|aldri)\b|\bnot\b|\bnever\b|n't/i;
    let cards = 0, runs = 0;
    for (let i = 0; i < sets.length * 3; i++) {
      const sel = sets[i % sets.length], vibe = V[Math.floor(rnd() * 3)], focus = rnd() < 0.4 ? "mix" : FO[Math.floor(rnd() * 4)];
      if (e.w.FLYTCARDS.count(U(e).core(), sel, focus).total < F(e).CFG.minCards) continue;
      await begin(e, { vibe, sel, focus, seed: 100 + i }); runs++;
      const where = `flyt play ${vibe} L${sel.join("")} ${focus}`;
      let last = 0;
      for (let step = 0; step < 90 && R(e) && R(e).state !== "over"; step++) {
        const r = R(e);
        if (r.state === "wait") { key(e, " "); continue; }
        if (r.state !== "play") { await tick(e.w, 2); continue; }
        const c = r.card, L = text($(e, ".fl-pad.L .t")), Rt = text($(e, ".fl-pad.R .t"));
        const shown = [c.kicker, c.prompt, L, Rt, text($(e, "#fl-score")), text($(e, "#fl-combo"))].join(" | ");
        if (!c.prompt || !L || !Rt || L === Rt) { bad(where, "empty or identical pads: " + shown); break; }
        if (BADTXT.test(shown) || /\bnull\b/.test(text($(e, "#fl-score")) + text($(e, "#fl-combo")))) { bad(where, "bad text: " + shown); break; }
        if ((c.goodSide === "L" ? L : Rt) !== c.good || (c.goodSide === "L" ? Rt : L) !== c.bad) { bad(where, "the pads do not match the card: " + shown); break; }
        if (focus === "order" && c.fam !== "order" && c.fam !== "fix") { bad(where, "word order focus gave " + c.fam); break; }
        if (focus === "meaning" && c.fam !== "mean" && c.fam !== "say" && c.fam !== "word") { bad(where, "meaning focus gave " + c.fam); break; }
        if (focus === "ikke" && !NEG.test(c.prompt + " " + c.good + " " + c.bad)) { bad(where, "ikke focus gave a card with no ikke or aldri in it: " + shown); break; }
        if (r.maxLives && $$(e, "#fl-hearts .h:not(.lost)").length !== r.lives) { bad(where, "the hearts on screen do not match the lives"); break; }
        if (r.score < last) { bad(where, "the score went down"); break; }
        last = r.score; cards++;
        tap(e, rnd() < 0.82 ? c.goodSide : other(c.goodSide));
        await tick(e.w, 1);
      }
      if (R(e) && R(e).reason === "empty") bad(where, "the deck ran dry");
      swallow(where, e);
      U(e).stop();
    }
    if (runs < 28 || cards < 500) bad("flyt play", `the random play-through only covered ${cards} cards in ${runs} runs`);
  });
};
