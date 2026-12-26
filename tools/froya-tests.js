// Frøya's secret fight: who may open it, the lock during the cinematic, hearts, clock, cracks, losing, winning,
// leaving in the middle, reloading in the middle, Reset progress, and the pool of questions.
// Called from sim.js (or alone: ONLY=froya node tools/sim.js).
const BAD = /undefined|NaN|\[object|\bnull\b/;

module.exports = async function froyaTests({ boot, go, tick, text, bad, drive }) {
  const FA = e => e.w.NORSK.froya, U = e => FA(e)._;
  const $ = (e, s) => e.d.querySelector(s), id = (e, s) => e.d.getElementById(s), row = e => id(e, "froya-sw");
  const until = async (e, fn, ms = 2500) => { for (let t = 0; t < ms; t += 10) { if (fn()) return true; await tick(e.w, 10); } return !!fn(); };
  const toIntro = async e => {
    FA(e).CFG.fast = true; row(e).click();
    return until(e, () => { const s = id(e, "fa-start"), r = U(e).run; return !!(s && !s.hidden && r && !r.locked); });
  };
  const fight = async e => { await toIntro(e); id(e, "fa-go0").click(); await tick(e.w, 50); };
  const typeIn = (e, v) => { id(e, "fa-in").value = v; };
  const answer = async (e, v) => { typeIn(e, v); id(e, "fa-go").click(); await tick(e.w, 14); };
  const right = e => answer(e, U(e).F.cur.a[0]);
  const wrong = e => answer(e, "zzz qqq");
  const next = async e => { id(e, "fa-go").click(); await tick(e.w, 14); };
  const clean = (e, where) => {
    if (U(e).run) bad(where, "the fight is still marked as running");
    if (id(e, "fx")) bad(where, "the dark layer was left on the page");
    if (id(e, "fa-cracks")) bad(where, "cracks were left on the page");
    if (e.d.body.classList.contains("froya")) bad(where, "the page is still in fight mode");
    if (e.d.documentElement.classList.contains("fa-lock") || e.d.documentElement.classList.contains("fa-void")) bad(where, "the page is still locked or white");
    for (const s of ["header.top", "main", "nav.tabbar"]) if ($(e, s).inert) bad(where, s + " is still inert (nothing could be tapped)");
    if (e.ls.getItem("bossfroya-run")) bad(where, "the 'fight running' flag was left behind");
  };
  const slammedRow = (e, where) => {
    const r = row(e);
    if (!r) return bad(where, "no ??? row on the Settings page");
    if (r.getAttribute("aria-checked") !== "false") bad(where, "the switch is still on");
    if (!r.disabled) bad(where, "the switch should be greyed out after the slam");
    if (!r.classList.contains("slam")) bad(where, "the slam animation did not run");
    if (e.ls.getItem("bossslam")) bad(where, "the slam flag was not used up");
    if (!/Study first/.test(text(r))) bad(where, "the greyed row should say how to open it again: " + text(r));
  };

  // ---------- who may open it
  {
    const lock = await boot("settings", { best8: "89" });
    const r = row(lock);
    if (!r) bad("froya gate", "no ??? row in Settings");
    else {
      if (text(r.querySelector("b")) !== "???") bad("froya gate", "the row should be called ???");
      if (!r.disabled) bad("froya gate", "the row should be greyed out below 90%");
      if (!/Not yet/.test(text(r))) bad("froya gate", "locked text: " + text(r));
      if (r.parentNode !== $(lock, ".sets").lastElementChild) bad("froya gate", "the ??? row should be the last one in the list");
      if (lock.d.querySelectorAll(".sw:not(.sw-x)").length !== 3) bad("froya gate", "the other three switches changed");
      r.click(); await tick(lock.w, 30);
      if (U(lock).run) bad("froya gate", "a greyed-out row started the fight");
    }
    if (lock.errors.length) bad("froya gate", lock.errors.join(" | "));
    const cases = [
      [{ best8: "90" }, "", false, /Don’t/, "90% opens it"],
      [{ best8: "100" }, "", false, /Don’t/, "100% opens it"],
      [{ best7: "100", best8: "50" }, "", true, /Not yet/, "only Lesson 8’s ★ counts"],
      [{ best8: "92", bosslock: "1" }, "", true, /Study first/, "cool-down after a loss"],
      [{ best8: "92", bossfroya: JSON.stringify({ t: 754, h: 2, n: 1 }) }, "", false, /Beaten\. Fastest time 12:34\. Again\?/, "after a win"],
      [{ best8: "0" }, "?preview=froya", false, /Don’t/, "preview link opens it"],
      [{ best8: "0", bosslock: "1" }, "?preview=froya", false, /Don’t/, "preview link ignores the cool-down"]
    ];
    for (const [seed, search, off, re, label] of cases) {
      const e = await boot("settings", seed, search), r2 = row(e);
      if (!r2) { bad("froya gate", label + ": no row"); continue; }
      if (r2.disabled !== off) bad("froya gate", `${label}: disabled is ${r2.disabled}, should be ${off}`);
      if (!re.test(text(r2))) bad("froya gate", `${label}: text is "${text(r2)}"`);
      if (search && e.ls.getItem("bosslock")) bad("froya gate", label + ": the cool-down was not cleared");
    }
  }

  // ---------- the cinematic locks everything, and leaving it counts as running away
  {
    const e = await boot("settings", { best8: "92" }), r = row(e);
    FA(e).CFG.slamDelay = 40;
    r.click();
    if (!id(e, "fx")) bad("froya lock", "no dark layer right after the flip");
    if (!e.d.documentElement.classList.contains("fa-lock")) bad("froya lock", "the page is not locked");
    for (const s of ["header.top", "main", "nav.tabbar"]) if (!$(e, s).inert) bad("froya lock", s + " can still be used during the intro");
    if (e.ls.getItem("bossfroya-run") !== "1") bad("froya lock", "the 'fight running' flag was not set");
    if (r.getAttribute("aria-checked") !== "true") bad("froya lock", "the switch did not turn on");
    const ev = new e.w.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    e.d.body.dispatchEvent(ev);
    if (!ev.defaultPrevented) bad("froya lock", "keys are not blocked during the cinematic");
    r.click();                                                    // a second flip must not start a second run
    const run1 = U(e).run; r.click(); if (U(e).run !== run1) bad("froya lock", "a second flip started another run");
    await tick(e.w, 300);
    e.w.location.hash = "grammar"; await tick(e.w, 60);          // the back button, a new address
    if (U(e).run) bad("froya leave", "still running after leaving");
    if (e.ls.getItem("bosslock") !== "1") bad("froya leave", "leaving did not start the cool-down");
    if (!/#settings/.test(e.w.location.hash)) bad("froya leave", "should land on Settings, got " + e.w.location.hash);
    if (!/^Settings/.test(text($(e, "#page h1")))) bad("froya leave", "the Settings page is not showing");
    clean(e, "froya leave");
    await tick(e.w, 600);                                        // the slam, then the switch greys out
    slammedRow(e, "froya leave");
    if (e.d.querySelectorAll("#froya-sw").length !== 1) bad("froya leave", "more than one ??? row");
    if (e.errors.length) bad("froya leave", e.errors.join(" | "));
  }

  // ---------- the question pool
  {
    const e = await boot("settings", { best8: "92" }), u = U(e), E = e.w.ENGINE;
    const q = u.buildQueue(), want = FA(e).CFG.length + FA(e).CFG.spare;
    if (q.length !== want) bad("froya pool", `queue has ${q.length} questions, expected ${want}`);
    if (new Set(q.map(x => x.q)).size !== q.length) bad("froya pool", "the same question twice in one queue");
    let words = 0;
    for (const x of q) {
      if (x.o || x.write) bad("froya pool", "a multiple-choice or writing question: " + x.q);
      if (/^Translate to English/.test(x.q)) bad("froya pool", "an easy question: " + x.q);
      if (/^Join with “fordi”/.test(x.q)) bad("froya pool", "an unfair question (fordi can go first): " + x.q);
      if (!E.isCorrect(x, x.a[0])) bad("froya pool", "the first accepted answer is not accepted: " + x.q);
      const n = x.a[0].split(/\s+/).length; words += n;
      if (n < 3) bad("froya pool", "too short for this fight: " + x.q + " -> " + x.a[0]);
    }
    if (words / q.length < 5.5) bad("froya pool", "the questions are too short on average: " + (words / q.length).toFixed(1) + " words");
    const all = u.hardPool();
    if (all.length < 120) bad("froya pool", "only " + all.length + " questions to draw from");
    for (const x of all) {                   // the whole pool, not only this queue: a bad question must be impossible, not just unlikely
      if (x.q.o || x.q.write) bad("froya pool", "a multiple-choice or writing question can be drawn: " + x.q.q);
      if (/^Translate to English/.test(x.q.q)) bad("froya pool", "an easy question can be drawn: " + x.q.q);
      if (/^Join with “fordi”/.test(x.q.q)) bad("froya pool", "an unfair question can be drawn (fordi can go first): " + x.q.q);
      if (!E.isCorrect(x.q, x.q.a[0])) bad("froya pool", "the first accepted answer is not accepted: " + x.q.q);
    }
    // every question has 3 seconds less than in the first version of the fight (it was 16 + 2.2 per word, between 22 and 48)
    for (const x of all) {
      const t = u.timeFor(x.q), was = Math.min(48, Math.max(22, 16 + 2.2 * x.words));
      if (t < 19 || t > 45) bad("froya pool", `time ${t}s out of range for ${x.q.q}`);
      if (Math.abs(was - t - 3) > 1e-9) bad("froya pool", `the clock should be 3 seconds shorter than before (${was}s -> ${t}s) for ${x.q.q}`);
    }
    if (new Set([...Array(8)].map(() => u.buildQueue()[0].q)).size < 2) bad("froya pool", "every run starts with the same question");
  }

  // ---------- the fight: hearts, clock, cracks, feedback
  {
    const e = await boot("settings", { best8: "92" });
    if (!await toIntro(e)) bad("froya intro", "the intro never reached the Bring it button: " + e.errors.join(" | "));
    const f = U(e);
    if (!f.F || f.F.phase !== "intro") bad("froya intro", "not in the intro phase");
    if (!/Fifty questions/.test(text(id(e, "fa-say")))) bad("froya intro", "her opening line is missing: " + text(id(e, "fa-say")));
    if (id(e, "fx") || e.d.documentElement.classList.contains("fa-lock") || $(e, "main").inert) bad("froya intro", "the page was not given back at the Bring it button");
    if (!e.d.body.classList.contains("froya")) bad("froya intro", "the page is not in fight mode");
    if (e.ls.getItem("bossfroya-run") !== "1") bad("froya intro", "the 'fight running' flag is missing");
    id(e, "fa-go0").click(); await tick(e.w, 60);
    if (!$(e, ".fa.fight")) bad("froya fight", "the fight did not start");
    if (e.d.activeElement !== id(e, "fa-in")) bad("froya fight", "the answer box is not focused (the phone keyboard would not open)");
    if (e.d.querySelectorAll(".fa-heart").length !== 3 || e.d.querySelector(".fa-heart.lost")) bad("froya fight", "should start with 3 whole hearts");
    if (e.d.querySelectorAll("#fa-ticks i").length !== 50) bad("froya fight", "the progress bar should have 50 steps");
    const sec = Number(text(id(e, "fa-sec")));
    if (!(sec >= 19 && sec <= 45)) bad("froya fight", "the clock should show 19 to 45 seconds, shows " + text(id(e, "fa-sec")));
    if (!text(id(e, "fa-qb"))) bad("froya fight", "no question on screen");
    if (e.d.querySelectorAll(".key").length !== 3) bad("froya fight", "the æ ø å buttons are missing");
    if (e.d.getElementById("hintbtn") || /hint/i.test(text(id(e, "fa-out")))) bad("froya fight", "hints should not exist in the fight");

    // an empty answer costs nothing
    typeIn(e, "   "); id(e, "fa-go").click();
    if (f.F.hearts !== 3 || f.F.phase !== "ask" || !id(e, "fa-in").classList.contains("shake")) bad("froya fight", "an empty answer should only shake the box");
    // letter button
    id(e, "fa-in").value = ""; $(e, ".key[data-c='ø']").click();
    if (id(e, "fa-in").value !== "ø") bad("froya fight", "the ø button did not type ø");
    // Enter submits
    const q0 = f.F.cur; typeIn(e, q0.a[0]);
    id(e, "fa-in").dispatchEvent(new e.w.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    if (f.F.correct !== 1) bad("froya fight", "Enter did not submit");
    // right answer: instant feedback in the UI
    if (text(id(e, "fa-count")) !== "1 / 50") bad("froya fight", "count shows " + text(id(e, "fa-count")));
    if (e.d.querySelectorAll("#fa-ticks i.on").length !== 1) bad("froya fight", "the progress bar did not fill one step");
    if (!/cat-oops\.png$/.test($(e, "#fa-boss img").getAttribute("src"))) bad("froya fight", "Frøya should flinch when you are right");
    if (!text(id(e, "fa-say"))) bad("froya fight", "she says nothing after a right answer");
    // typing while she judges is ignored
    id(e, "fa-in").value = "abc"; id(e, "fa-in").dispatchEvent(new e.w.Event("input", { bubbles: true }));
    if (id(e, "fa-in").value !== q0.a[0]) bad("froya fight", "the box should be frozen after you submit");
    await tick(e.w, 30);
    if (f.F.phase !== "ask" || f.F.cur === q0 || id(e, "fa-in").value !== "") bad("froya fight", "the next question did not appear");
    for (let i = 0; i < 4; i++) await right(e);
    if (f.F.correct !== 5 || text(id(e, "fa-count")) !== "5 / 50") bad("froya fight", "five right answers should read 5 / 50");

    // first mistake
    const qa = f.F.cur;
    typeIn(e, "zzz qqq"); id(e, "fa-go").click();
    if (f.F.hearts !== 2 || e.d.querySelectorAll(".fa-heart.lost").length !== 1) bad("froya mistake 1", "a heart should break");
    if (e.d.querySelectorAll("#fa-cracks .crack").length !== 1) bad("froya mistake 1", "the screen should have 1 crack");
    if (!/cat-happy\.png$/.test($(e, "#fa-boss img").getAttribute("src"))) bad("froya mistake 1", "Frøya should smirk");
    const fb = text(id(e, "fa-out"));
    if (!/Not quite|Close/.test(fb) || BAD.test(fb) || fb.length < 40) bad("froya mistake 1", "feedback: " + fb.slice(0, 160));
    if (text(id(e, "fa-go")) !== "Next") bad("froya mistake 1", "the button should say Next");
    if (f.F.correct !== 5) bad("froya mistake 1", "the count changed");
    typeIn(e, qa.a[0]); id(e, "fa-in").dispatchEvent(new e.w.Event("input", { bubbles: true }));
    if (id(e, "fa-in").value !== "zzz qqq") bad("froya mistake 1", "the box should be frozen while you read");
    // the explanation has a five second window, shown as a bar that drains
    const rv = id(e, "fa-rv"), barW = el => { const m = /scaleX\(([\d.]+)\)/.exec(el.style.transform || ""); return m ? parseFloat(m[1]) : 1; };
    if (!rv || !/Next in 5/.test(text(rv))) bad("froya review", "the explanation should show a 'Next in 5' bar: " + (rv ? text(rv) : "missing"));
    if (rv && rv.getAttribute("aria-hidden") !== "true") bad("froya review", "the countdown would be read out by a screen reader every second");
    if (Math.abs(f.F.limit - 5000) > 5 || f.F.paused) bad("froya review", `the review should last 5000 ms and be running (limit ${f.F.limit}, paused ${f.F.paused})`);
    if (!$(e, ".fa-clock").classList.contains("rest")) bad("froya review", "the question's clock should go dim while the explanation is up");
    const r0 = barW(id(e, "fa-rbar")); await tick(e.w, 250);
    if (!(barW(id(e, "fa-rbar")) < r0 - 0.02)) bad("froya review", `the review bar is not draining (${r0} -> ${barW(id(e, "fa-rbar"))})`);
    f.F.deadline = e.w.performance.now() + 2300; await tick(e.w, 60);
    if (text(id(e, "fa-rsec")) !== "3" || Math.abs(barW(id(e, "fa-rbar")) - 0.46) > 0.06) bad("froya review", `2.3 s left should read 3 and a bar at about 46%, not ${text(id(e, "fa-rsec"))} and ${barW(id(e, "fa-rbar"))}`);
    if (id(e, "fa-rv").classList.contains("low")) bad("froya review", "the bar should only pulse in the last second");
    f.F.deadline = e.w.performance.now() + 900; await tick(e.w, 60);
    if (!id(e, "fa-rv").classList.contains("low")) bad("froya review", "the bar should pulse in the last second");
    if (f.F.phase !== "feedback") bad("froya review", "the review ended before its time");
    await next(e);
    if (f.F.phase !== "ask" || id(e, "fa-out").innerHTML !== "" || text(id(e, "fa-go")) !== "Check") bad("froya mistake 1", "Next did not bring the next question");
    if (f.F.cur === qa) bad("froya mistake 1", "a missed question must not come straight back");
    if (id(e, "fa-rv") || $(e, ".fa-clock").classList.contains("rest")) bad("froya review", "the review bar or the dim clock was left behind after Next");
    if (Math.abs(barW(id(e, "fa-bar")) - 1) > 0.03) bad("froya review", "the next question should start with a full clock");

    // second mistake: the clock runs out
    f.F.deadline = e.w.performance.now() - 5;
    await tick(e.w, 70);
    if (f.F.phase !== "feedback" || f.F.hearts !== 1) bad("froya timeout", `phase ${f.F.phase}, hearts ${f.F.hearts}`);
    if (!/Too slow/.test(text(id(e, "fa-out"))) || !new RegExp(f.F.cur.a[0].split(" ")[0]).test(text(id(e, "fa-out")))) bad("froya timeout", "the box should say Too slow and show the answer: " + text(id(e, "fa-out")).slice(0, 120));
    if (e.d.querySelectorAll("#fa-cracks .crack").length !== 2) bad("froya timeout", "the screen should have 2 cracks");
    if (!id(e, "fa-bar").classList.contains("refill")) bad("froya timeout", "the bar should refill");
    if (!id(e, "fa-rv")) bad("froya timeout", "a timeout gets the same five second explanation");
    // left alone, the review runs out by itself: the next question arrives, nothing else is lost
    {
      const qb = f.F.cur, idx0 = f.F.idx;
      f.F.deadline = e.w.performance.now() - 5; await tick(e.w, 80);
      if (f.F.phase !== "ask" || f.F.cur === qb || f.F.idx !== idx0 + 1) bad("froya review", `the next question did not come by itself (phase ${f.F.phase})`);
      if (f.F.hearts !== 1 || f.F.mistakes !== 2 || e.d.querySelectorAll("#fa-cracks .crack").length !== 2) bad("froya review", "running out of review time must not cost anything");
      if (id(e, "fa-out").innerHTML !== "" || id(e, "fa-rv") || text(id(e, "fa-go")) !== "Check") bad("froya review", "the explanation was not cleared");
      if (e.d.activeElement !== id(e, "fa-in")) bad("froya review", "on a computer the box should have the focus again");
      if (Math.abs(barW(id(e, "fa-bar")) - 1) > 0.03 || !(f.F.limit >= 19000 && f.F.limit <= 45000)) bad("froya review", `the new question should have a fresh clock (limit ${f.F.limit})`);
    }
    // the 50th answer is not far off, the clock is only 19 seconds or more: it must tick down
    const w0 = parseFloat(id(e, "fa-bar").style.transform.replace(/[^0-9.]/g, "")) || 1;
    await tick(e.w, 300);
    const w1 = parseFloat(id(e, "fa-bar").style.transform.replace(/[^0-9.]/g, "")) || 1;
    if (!(w1 < w0 - 0.003)) bad("froya fight", `the clock bar is not ticking down (${w0} -> ${w1})`);

    // third mistake: she wins
    typeIn(e, "zzz qqq"); id(e, "fa-go").click();
    if (e.d.querySelectorAll("#fa-cracks .crack").length !== 3) bad("froya mistake 3", "the screen should have 3 cracks");
    if (f.F.phase !== "dying") bad("froya mistake 3", "phase is " + f.F.phase);
    if (id(e, "fa-rv")) bad("froya mistake 3", "the mistake that loses gets no explanation window");
    if (!/^(Fool\.|Tosk\.\s*Fool\.)$/.test(text(id(e, "fa-say")))) bad("froya mistake 3", "her last word should be Fool. or Tosk.: " + text(id(e, "fa-say")));
    if (e.ls.getItem("bosslock") !== "1" || e.ls.getItem("bossslam") !== "1") bad("froya mistake 3", "the loss must be saved at once");
    await until(e, () => !U(e).run, 3000);
    await tick(e.w, 40);
    clean(e, "froya lose");
    if (!/#settings/.test(e.w.location.hash) || !/^Settings/.test(text($(e, "#page h1")))) bad("froya lose", "should end on the Settings page");
    if (e.ls.getItem("bosslock") !== "1") bad("froya lose", "no cool-down after a loss");
    if (e.ls.getItem("bossfroya")) bad("froya lose", "a loss must not save a record");
    await tick(e.w, 100);
    slammedRow(e, "froya lose");
    // finishing a lesson stage brings her back
    const g = await boot("lesson-0-practice", { best8: "92", bosslock: "1" });
    await drive(g, "froya cool-down");
    if (g.ls.getItem("bosslock")) bad("froya cool-down", "finishing a lesson stage should end the cool-down");
    await go(g, "settings");
    if (row(g).disabled || !/Don’t/.test(text(row(g)))) bad("froya cool-down", "the row should open again: " + text(row(g)));
    const h = await boot("lesson-0-practice", { best8: "92", bosslock: "1" });
    h.d.getElementById("go") && h.w.__app.S && (() => { const q = h.w.__app.S.cur; const inp = h.d.getElementById("in"); if (inp) { inp.value = q.a[0]; h.d.getElementById("go").click(); } })();
    if (h.ls.getItem("bosslock") !== "1") bad("froya cool-down", "answering one question must not end the cool-down");
    if (e.errors.length) bad("froya fight", e.errors.slice(0, 3).join(" | "));
  }

  // ---------- the review after a mistake: it runs on its own clock, nothing can hold it, only a hidden page stops it
  {
    const hider = e => h => { Object.defineProperty(e.d, "hidden", { configurable: true, get: () => h }); e.d.dispatchEvent(new e.w.Event("visibilitychange")); };
    // it really waits (shortened to half a second here): not instant, not stuck
    const a = await boot("settings", { best8: "92" }), hideA = hider(a), nowA = () => a.w.performance.now();
    await fight(a);
    const fa = U(a), C = FA(a).CFG;
    if (C.review !== 5) bad("froya review", "the review should last 5 seconds, it is " + C.review);
    const t0 = nowA(); C.timeScale = 0.1; await wrong(a); C.timeScale = 1;
    if (fa.F.phase !== "feedback") bad("froya review", "no explanation after a wrong answer");
    const came = await until(a, () => fa.F.phase === "ask", 1800), took = nowA() - t0;
    if (!came || took < 380 || took > 1300) bad("froya review", `the explanation should stay about half a second at this speed, it stayed ${Math.round(took)} ms (moved on: ${came})`);
    // a hidden page holds the question's clock, and gives back what was left
    fa.F.deadline = nowA() + 4000; hideA(true); await tick(a.w, 100);
    if (!fa.F.paused) bad("froya pause", "a hidden page should hold the question's clock");
    await tick(a.w, 600); hideA(false);
    const left = fa.F.deadline - nowA();
    if (left < 3500 || left > 4000) bad("froya pause", `the question's clock lost or gained time while hidden (${Math.round(left)} ms left of 4000)`);
    if (a.errors.length) bad("froya review", a.errors.slice(0, 3).join(" | "));

    // Next and the end of the review in the same moment advance exactly one question; then a hidden page holds the review too
    const b = await boot("settings", { best8: "92" }), hideB = hider(b), nowB = () => b.w.performance.now();
    await fight(b); const fb = U(b);
    await wrong(b);
    const idx1 = fb.F.idx; fb.F.deadline = nowB() - 5; id(b, "fa-go").click(); await tick(b.w, 120);
    if (fb.F.idx !== idx1 + 1 || fb.F.phase !== "ask") bad("froya review", `Next at the very end of the review skipped a question (index ${idx1} -> ${fb.F.idx})`);
    await wrong(b);                                                // the second and last mistake this fight allows
    fb.F.deadline = nowB() + 600; hideB(true); await tick(b.w, 100);
    if (!fb.F.paused) bad("froya pause", "a hidden page should hold the review too");
    await tick(b.w, 900);
    if (fb.F.phase !== "feedback") bad("froya pause", "the review ran out while the page was hidden");
    hideB(false); await tick(b.w, 60);
    if (fb.F.phase !== "feedback") bad("froya pause", "the review should still have some time left when the page comes back");
    await until(b, () => fb.F.phase === "ask", 1500);
    if (fb.F.phase !== "ask") bad("froya pause", "the review never finished after the page came back");
    if (b.errors.length) bad("froya review", b.errors.slice(0, 3).join(" | "));

    // a right answer given while the page goes hidden must not start a clock nobody can see
    const g = await boot("settings", { best8: "92" }), hideG = h => { Object.defineProperty(g.d, "hidden", { configurable: true, get: () => h }); g.d.dispatchEvent(new g.w.Event("visibilitychange")); };
    await fight(g); const fg = U(g); FA(g).CFG.fast = false;        // real waits again: the next question comes 800 ms after the answer
    await right(g); hideG(true); await tick(g.w, 1100);
    if (fg.F.phase !== "ask" || !fg.F.paused) bad("froya pause", "the next question started its clock while the page was hidden");
    hideG(false);
    if (Math.abs(fg.F.deadline - g.w.performance.now() - fg.F.limit) > 60) bad("froya pause", "the next question should have its whole clock when the page comes back");

    // a phone cannot open its keyboard from a timer, so the box is left alone when the review ends by itself, and focused by a tap on Next
    const p = await boot("settings", { best8: "92" });
    p.w.matchMedia = q => ({ matches: /pointer: coarse/.test(q) });
    await fight(p); const fp = U(p);
    await wrong(p);
    if (p.d.activeElement === id(p, "fa-in")) bad("froya phone review", "the keyboard should close for the explanation");
    fp.F.deadline = p.w.performance.now() - 5; await tick(p.w, 80);
    if (fp.F.phase !== "ask") bad("froya phone review", "the review did not end by itself on a phone");
    if (p.d.activeElement === id(p, "fa-in")) bad("froya phone review", "focusing the box from a timer shows a box without a keyboard on an iPhone; it must wait for a tap");
    await wrong(p); await next(p);
    if (p.d.activeElement !== id(p, "fa-in")) bad("froya phone review", "tapping Next should open the keyboard again");
    if (p.errors.length) bad("froya phone review", p.errors.slice(0, 3).join(" | "));
  }

  // ---------- what she says: all the English she always had, plus Norwegian lines that carry their translation
  {
    const e = await boot("settings", { best8: "92" }); await fight(e);
    const u = U(e), old = {
      right: ["Hm.", "Lucky.", "Again.", "Fine.", "Ikke dårlig.", "Don’t get cocky.", "…", "Beginner’s luck."],
      wrong: ["Fool.", "Tsk.", "Feil.", "Pathetic.", "Is that all?", "Sit down.", "Hah."],
      late: ["Too slow.", "For sent.", "Tick tock."]
    }, english = {                          // the only lines allowed to have no translation: they are English already
      right: ["Hm.", "Lucky.", "Again.", "Fine.", "Don’t get cocky.", "…", "Beginner’s luck."],
      wrong: ["Fool.", "Tsk.", "Pathetic.", "Is that all?", "Sit down.", "Hah."],
      late: ["Too slow.", "Tick tock."]
    };
    for (const kind of ["right", "wrong", "late"]) {
      const seen = new Map(); let prev = null;
      for (let i = 0; i < 600; i++) {
        const ln = u.pickLine(kind), k = ln.join("|");
        if (k === prev) bad("froya lines", `${kind}: the same line twice in a row: ${ln[0]}`);
        prev = k; seen.set(ln[0], ln[1] || "");
      }
      for (const t of old[kind]) if (!seen.has(t)) bad("froya lines", `${kind}: she no longer says "${t}"`);
      const translated = [...seen.values()].filter(Boolean).length, plain = seen.size - translated;
      if (translated < 4) bad("froya lines", `${kind}: only ${translated} lines with a translation, she should have a few new Norwegian ones`);
      if (plain < 2) bad("froya lines", `${kind}: only ${plain} English-only lines, the mix should stay mixed`);
      for (const [t, g] of seen) {
        if (!g && !english[kind].includes(t)) bad("froya lines", `${kind}: "${t}" has no translation (every Norwegian line carries its English)`);
        if (BAD.test(t + g)) bad("froya lines", `${kind}: broken line "${t}" / "${g}"`);
        if (t.length > 24 || g.length > 40) bad("froya lines", `${kind}: "${t}" / "${g}" is too long for the speech spot`);
      }
      if (kind === "wrong" && seen.get("Tosk.") !== "Fool.") bad("froya lines", "Tosk. (fool) should be one of the things she says after a wrong answer");
    }
    if (!u.LOSE.some(l => l[0] === "Fool." && !l[1]) || !u.LOSE.some(l => l[0] === "Tosk." && l[1] === "Fool.")) bad("froya lines", "the losing blow should be Fool. or Tosk.");
    // and the losing blow really is picked from those two
    for (const [r, want] of [[0.01, /^Fool\.$/], [0.99, /^Tosk\.\s*Fool\.$/]]) {
      const g = await boot("settings", { best8: "92" }); await fight(g);
      await wrong(g); await next(g); await wrong(g); await next(g);
      g.w.Math.random = () => r;
      typeIn(g, "zzz qqq"); id(g, "fa-go").click();
      if (!want.test(text(id(g, "fa-say")))) bad("froya lines", `the losing blow said "${text(id(g, "fa-say"))}" for a roll of ${r}`);
    }
    if (e.errors.length) bad("froya lines", e.errors.slice(0, 3).join(" | "));
  }

  // ---------- leaving in the middle of the fight, and reloading in the middle
  {
    const e = await boot("settings", { best8: "92" });
    FA(e).CFG.slamDelay = 40;
    await fight(e); await wrong(e);
    if (!id(e, "fa-cracks")) bad("froya leave", "setup: no crack on screen");
    e.w.location.hash = "lessons"; await tick(e.w, 80);
    clean(e, "froya leave mid-fight");
    if (e.ls.getItem("bosslock") !== "1") bad("froya leave mid-fight", "no cool-down");
    await tick(e.w, 600);
    slammedRow(e, "froya leave mid-fight");
    if (e.errors.length) bad("froya leave mid-fight", e.errors.slice(0, 3).join(" | "));

    const r = await boot("grammar", { best8: "92", "bossfroya-run": "1" });
    if (r.ls.getItem("bossfroya-run")) bad("froya reload", "the flag should be used up");
    if (r.ls.getItem("bosslock") !== "1") bad("froya reload", "closing the app mid-fight should start the cool-down");
    if (!/#settings/.test(r.w.location.hash)) bad("froya reload", "should open on Settings, got " + r.w.location.hash);
    const rr = row(r);
    if (!rr || !rr.classList.contains("holding") || rr.getAttribute("aria-checked") !== "true") bad("froya reload", "the switch should still be on, then slam");
    FA(r).CFG.slamDelay = 40; r.w.__app.route(); await tick(r.w, 600);
    slammedRow(r, "froya reload");
    if (r.errors.length) bad("froya reload", r.errors.slice(0, 3).join(" | "));
  }

  // ---------- winning
  {
    const e = await boot("settings", { best8: "92" });
    await fight(e); await wrong(e); await next(e);
    const f = U(e); f.F.correct = 49;
    await right(e);
    if (e.ls.getItem("bossfroya-run")) bad("froya win", "the 'fight running' flag should be gone at once");
    const shown = await until(e, () => id(e, "fa-card") && !id(e, "fa-card").hidden, 4000);
    if (!shown) bad("froya win", "the win card never appeared: " + e.errors.join(" | "));
    else {
      const t = text(id(e, "fa-card"));
      if (!/You beat Frøya/.test(t) || !/hearts left/.test(t) || BAD.test(t)) bad("froya win", "card text: " + t);
      if (!/2\/3/.test(t)) bad("froya win", "hearts left should read 2/3: " + t);
      const rec = JSON.parse(e.ls.getItem("bossfroya") || "null");
      if (!rec || rec.n !== 1 || rec.h !== 2 || !(rec.t >= 1)) bad("froya win", "record: " + e.ls.getItem("bossfroya"));
      if (e.ls.getItem("bosslock")) bad("froya win", "a win must not start the cool-down");
      id(e, "fa-back").click(); await tick(e.w, 30);
      clean(e, "froya win");
      if (!/^Settings/.test(text($(e, "#page h1")))) bad("froya win", "Back to settings did not open Settings");
      const r = row(e);
      if (r.disabled || !/Beaten\. Fastest time \d+:\d\d\. Again\?/.test(text(r))) bad("froya win", "row after a win: " + text(r));
      // and she can be fought again, and a worse run does not replace the record
      await fight(e); await wrong(e); await next(e); await wrong(e); await next(e); await wrong(e);
      await until(e, () => !U(e).run, 3000); await tick(e.w, 40);
      const rec2 = JSON.parse(e.ls.getItem("bossfroya") || "null");
      if (!rec2 || rec2.n !== 1) bad("froya win", "a loss changed the record: " + e.ls.getItem("bossfroya"));
    }
    if (e.errors.length) bad("froya win", e.errors.slice(0, 3).join(" | "));

    const p = await boot("settings", { best8: "0" }, "?preview=froya");
    await fight(p); U(p).F.correct = 49; await right(p);
    await until(p, () => id(p, "fa-card") && !id(p, "fa-card").hidden, 4000);
    if (p.ls.getItem("bossfroya")) bad("froya preview", "the preview link must not save a record");
  }

  // ---------- phone keyboard and Enter key
  {
    const e = await boot("settings", { best8: "92" });
    e.w.matchMedia = q => ({ matches: /pointer: coarse/.test(q) });
    await fight(e);
    const ev = new e.w.Event("pointerdown", { bubbles: true, cancelable: true });
    id(e, "fa-go").dispatchEvent(ev);
    if (!ev.defaultPrevented) bad("froya phone", "tapping Check would close the phone keyboard");
    await right(e);
    if (e.d.activeElement !== id(e, "fa-in")) bad("froya phone", "the box lost focus after a right answer, so the keyboard would close");
    await wrong(e);
    if (e.d.activeElement === id(e, "fa-in")) bad("froya phone", "the keyboard should close after a mistake so the explanation can be read");
    e.d.body.dispatchEvent(new e.w.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    await tick(e.w, 20);
    if (U(e).F.phase !== "ask" || e.d.activeElement !== id(e, "fa-in")) bad("froya phone", "Enter should bring the next question and focus the box");
    const d = await boot("settings", { best8: "92" });
    await fight(d); await wrong(d);
    if (d.d.activeElement !== id(d, "fa-in")) bad("froya desktop", "on a computer the box keeps its focus after a mistake");
    if (e.errors.length || d.errors.length) bad("froya phone", e.errors.concat(d.errors).slice(0, 3).join(" | "));
  }

  // ---------- calm mode, sound button, Reset progress
  {
    const e = await boot("settings", { best8: "92", "opt-calm": "1" });
    await fight(e); await wrong(e);
    if (!$(e, "#fa-cracks .crack")) bad("froya calm", "the crack should still be drawn");
    if (!$(e, "#fa-rv") || U(e).F.limit !== 5000) bad("froya calm", "the review bar belongs to Calm mode too: it is a clock, not an animation");
    if ($(e, ".fa-flash") || /fa-shake/.test($(e, "main").className)) bad("froya calm", "no flash or shake in calm mode");
    if (e.errors.length) bad("froya calm", e.errors.slice(0, 3).join(" | "));

    const m = await boot("settings", { best8: "92" });
    await fight(m);
    const mute = id(m, "fa-mute");
    mute.click(); if (m.ls.getItem("opt-nosound") !== "1" || !mute.classList.contains("muted")) bad("froya sound", "the mute button did not save");
    mute.click(); if (m.ls.getItem("opt-nosound") !== null || mute.classList.contains("muted")) bad("froya sound", "the mute button did not turn sound back on");
    mute.click();

    const r = await boot("settings", { best8: "92", bosslock: "1", bossslam: "1", bossfroya: JSON.stringify({ t: 700, h: 3, n: 2 }), "opt-nosound": "1", "bossfroya-run": "" });
    id(r, "reset1").click(); id(r, "reset-yes").click();
    for (const k of ["bosslock", "bossfroya", "bossslam", "best8"]) if (r.ls.getItem(k)) bad("froya reset", k + " survived Reset progress");
    if (r.ls.getItem("opt-nosound") !== "1") bad("froya reset", "Reset progress erased the sound setting");
    if (!row(r).disabled || !/Not yet/.test(text(row(r)))) bad("froya reset", "after a reset the row should be locked again: " + text(row(r)));
    if (r.errors.length) bad("froya reset", r.errors.slice(0, 3).join(" | "));
  }
};
