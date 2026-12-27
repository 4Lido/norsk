// Plays the real app in jsdom: every stage of every lesson, right answers and wrong ones,
// plus review, vocabulary, the match game and the grammar page.
//   npm i jsdom            (or set JSDOM=/path/to/node_modules/jsdom)
//   node tools/sim.js
const fs = require("fs"), path = require("path");
const { JSDOM, VirtualConsole } = require(process.env.JSDOM || "jsdom");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const bare = html.replace(/<script src="[^"]+"><\/script>/g, "");
const code = Object.fromEntries(scripts.map(f => [f, fs.readFileSync(path.join(root, f), "utf8")]));

const problems = [], notes = [];
const bad = (where, msg) => { problems.push(`${where}: ${msg}`); };
const BADTEXT = /undefined|NaN|\[object|\bnull\b/;

async function boot(hash = "", seed = {}, search = "") {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", e => errors.push("jsdomError: " + (e.detail && e.detail.stack || e.message)));
  vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));
  const dom = new JSDOM(bare, { url: "http://localhost/" + search + (hash ? "#" + hash : ""), runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  await new Promise(r => w.document.readyState === "complete" ? r() : w.addEventListener("load", r));
  w.scrollTo = () => { }; w.Element.prototype.scrollIntoView = () => { };
  w.matchMedia = w.matchMedia || (() => ({ matches: false }));
  w.confirm = () => true;
  Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  w.__NORSK_TEST = true;
  w.addEventListener("error", e => errors.push("window error: " + e.message));
  for (const f of scripts) { try { w.eval(code[f]); } catch (e) { errors.push(`script ${f}: ${e.stack}`); } }
  await tick(w, 5);
  return { w, d: w.document, errors, ls: w.localStorage };
}
const tick = (w, ms = 0) => new Promise(r => w.setTimeout(r, ms));
async function go(env, hash) {
  const w = env.w;
  if (w.location.hash.replace(/^#/, "") === hash) w.__app.route(); else w.location.hash = hash;
  await tick(w, 5);
}
const text = el => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
// Reset progress now lives at the bottom of Settings and needs two clicks.
async function resetViaSettings(env) {
  await go(env, "settings");
  env.d.getElementById("reset1").click();
  const yes = env.d.getElementById("reset-yes");
  if (!yes) return bad("reset", "no confirmation step after the first click");
  yes.click();
}
const NAMES = () => global.__NAMES || [];

function mutate(q) {
  const a = q.a[0], t = a.split(" ");
  if (t.length >= 2) { const r = t.slice().reverse().join(" "); return r === a ? a + " x" : r; }
  return a + "x";
}
function tilesFor(env, q) {
  const { w, d } = env, names = w.NAMES || [];
  const tw = x => { x = x.replace(/[.,!?]/g, ""); return names.find(n => n.toLowerCase() === x.toLowerCase()) || x.toLowerCase(); };
  return q.a[0].split(" ").map(tw);
}

// Drive the current session to its end. opts: { wrongFirst, allWrong }
async function drive(env, label, opts = {}) {
  const { w, d } = env, st = { right: 0, wrong: 0, steps: 0, wrote: 0, mc: 0, typed: 0, tiles: 0 };
  const mood = () => { const i = d.querySelector("#cat img"); return i ? i.dataset.m : (d.querySelector("#cat") ? "fallback" : "none"); };
  const checkMood = (ok, kindLabel) => {
    const m = mood();
    if (m !== (ok ? "happy" : "oops")) bad(label, `cat mood after ${ok ? "right" : "wrong"} answer is ${m} (${kindLabel})`);
  };
  const checkFb = () => {
    const out = d.getElementById("out");
    if (!out) return bad(label, "no #out after answering");
    const t = text(out);
    if (BADTEXT.test(t)) bad(label, "bad text in feedback: " + t.slice(0, 160));
    if (!out.querySelector(".fb")) bad(label, "no feedback card");
  };
  while (st.steps++ < 4000) {
    const S = w.__app.S;
    if (!S) { bad(label, "session vanished"); break; }
    if (d.querySelector(".intro")) { d.getElementById("go").click(); continue; }
    if (!S.cur) break;
    const q = S.cur;
    if (q.write) {
      const go1 = d.getElementById("go"); go1.click();
      if (!d.querySelector(".model")) bad(label, "no model answer shown");
      d.getElementById("go").click(); st.wrote++; continue;
    }
    const first = !S.wrong.has(q);
    const wrongNow = opts.allWrong || (opts.wrongFirst && first);
    if (q.o) {
      st.mc++;
      const opts2 = [...d.querySelectorAll(".opt")];
      if (opts2.length < 2) bad(label, "MC with <2 options: " + q.q);
      const labelOf = b => text(b.querySelector("span"));
      const pickB = wrongNow ? opts2.find(b => labelOf(b) !== q.a[0]) : opts2.find(b => labelOf(b) === q.a[0]);
      if (!pickB) { bad(label, "MC option missing for " + q.q); break; }
      pickB.click(); checkFb();
      const right = !!d.querySelector(".fb.ok"); checkMood(right, "mc");
      if (right === wrongNow) bad(label, `MC graded wrong: ${q.q}`);
      right ? st.right++ : st.wrong++;
      d.getElementById("go").click(); continue;
    }
    if (S.kind === "tiles") {
      st.tiles++;
      let words = tilesFor(env, q);
      if (wrongNow) words = words.slice().reverse();
      for (const wd of words) {
        const t = [...d.querySelectorAll(".tiles .tile")].find(b => text(b) === wd);
        if (!t) { bad(label, `tile "${wd}" missing for ${q.a[0]}`); break; }
        t.click();
      }
      d.getElementById("go").click(); checkFb();
      const right = !!d.querySelector(".fb.ok");
      right ? st.right++ : st.wrong++;
      d.getElementById("go").click(); continue;
    }
    // typed
    st.typed++;
    const inp = d.getElementById("in");
    if (!inp) { bad(label, "no input for " + q.q); break; }
    inp.value = wrongNow ? mutate(q) : q.a[0];
    d.getElementById("go").click(); checkFb();
    const ok = !!d.querySelector(".fb.ok"); checkMood(ok, "typed");
    if (S.kind === "boss") { const tr = d.getElementById("troll"); if (!tr.classList.contains(ok ? "hit" : "taunt")) bad(label, "troll animation class missing"); }
    if (S.kind === "learn" && !ok && !/Re-read/.test(text(d.getElementById("out")))) bad(label, "no re-read link on a wrong learn answer: " + q.q);
    if (!wrongNow && !ok) bad(label, `right answer rejected: ${q.q} -> ${q.a[0]}`);
    if (!ok && !d.querySelector(".fb.no .diff")) bad(label, `no diff for wrong typed answer: ${q.q}`);
    ok ? st.right++ : st.wrong++;
    d.getElementById("go").click();
    if (S.cur === null && w.__app.S === S && S.kind !== "boss" && mood() !== "happy" && !d.querySelector(".intro") && S.kind) { /* finished: cat is happy */ }
    else if (w.__app.S.cur && mood() !== "idle") bad(label, "cat did not return to idle after Next: " + mood());
  }
  if (st.steps >= 4000) bad(label, "did not finish");
  await tick(w, 1);   // let the page settle, as a browser does between taps
  if (d.body.classList.contains("typing")) bad(label, "tab bar still hidden on the result screen");
  return st;
}


// Frøya's Trial helper: get the first `slips` questions wrong, the rest right. onStep(i) runs before each answer,
// onWrong(i, queueLengthBefore) right after each wrong answer.
async function driveSlips(env, slips, onWrong, onStep) {
  const { w, d } = env; let i = 0;
  if (d.querySelector(".intro")) d.getElementById("go").click();
  while (w.__app.S && w.__app.S.cur && i < 100) {
    const q = w.__app.S.cur, before = w.__app.S.queue.length;
    if (onStep) onStep(i);
    d.getElementById("in").value = i < slips ? "zzz qqq" : q.a[0];
    d.getElementById("go").click();
    if (i < slips && onWrong) onWrong(i, before);
    d.getElementById("go").click(); i++;
  }
  return i;
}

(async () => {
  const t0 = Date.now();
  let env = await boot("");
  const w0 = env.w, N = w0.NORSK;
  const nLessons = N.LES.filter(Boolean).length;
  if (nLessons !== 9) bad("boot", "expected 9 lessons, got " + nLessons);
  global.__NAMES = w0.NAMES;
  if (env.errors.length) bad("boot", env.errors.join(" | "));
  const report = () => {
    if (env.errors.length) bad("run", env.errors.slice(0, 5).join(" | "));
    console.log(notes.slice(0, 12).join("\n"));
    console.log(`\n${((Date.now() - t0) / 1000).toFixed(1)}s`);
    if (problems.length) { console.log(`\n${problems.length} PROBLEMS`); problems.slice(0, 60).forEach(p => console.log(" - " + p)); process.exit(1); }
    console.log("\nNo problems found.");
    process.exit(0);
  };
  // Frøya's secret fight only (about 15 seconds):  ONLY=froya node tools/sim.js
  if (process.env.ONLY === "froya") { await require("./froya-tests")({ boot, go, tick, text, bad, drive }); report(); }
  // Flyt only (about 30 seconds):  ONLY=flyt node tools/sim.js
  if (process.env.ONLY === "flyt") { await require("./flyt-tests")({ boot, go, tick, text, bad, drive }); report(); }

  // ---- home
  let t = text(env.d.getElementById("page"));
  if (env.d.querySelectorAll(".toc li").length !== 9) bad("home", "toc rows != 9");
  if (!/Start here/.test(t)) bad("home", "no Start here: " + t.slice(0, 120));
  if (env.d.querySelector("#cat")) bad("home", "mascot on the front page");
  // nav highlighting
  if (!env.d.querySelector('.nav [data-nav="lessons"][aria-current]')) bad("nav", "lessons not highlighted");

  // ---- lesson pages + every stage
  for (let n = 0; n <= 8; n++) {
    await go(env, "lesson-" + n);
    const lt = text(env.d.getElementById("page"));
    if (!/Class mode/.test(lt) || !/Play mode/.test(lt)) bad("lesson " + n, "page incomplete: " + lt.slice(0, 80));
    const partRows = env.d.querySelectorAll(".parts li").length;
    if (partRows !== N.LES[n].learn.length) bad("lesson " + n, "parts rows " + partRows);

    // learn (alternate: wrong-first on odd lessons)
    await go(env, `lesson-${n}-learn`);
    let st = await drive(env, `L${n} learn`, { wrongFirst: n % 2 === 1 });
    for (let p = 0; p < N.LES[n].learn.length; p++) if (!env.ls.getItem(`part${n}-${p}`)) bad(`L${n} learn`, `part ${p} not saved`);
    if (!env.ls.getItem(`done${n}-learn`)) bad(`L${n} learn`, "done-learn not saved");
    notes.push(`L${n} learn: ${st.right} right, ${st.wrong} wrong, ${st.mc} MC, ${st.typed} typed`);

    for (const kind of ["practice", "challenge"]) {
      await go(env, `lesson-${n}-${kind}`);
      st = await drive(env, `L${n} ${kind}`, { wrongFirst: n % 3 === 0 });
      if (!env.ls.getItem(`done${n}-${kind}`)) bad(`L${n} ${kind}`, "done not saved");
      const fin = text(env.d.getElementById("qa"));
      if (!/right the first time/.test(fin)) bad(`L${n} ${kind}`, "finish text: " + fin.slice(0, 100));
      if (kind === "challenge" && st.wrote < 1) bad(`L${n} challenge`, "no writing task seen");
      if (kind === "practice" && st.wrote) bad(`L${n} practice`, "writing task in practice");
    }
    // test: all right, then all wrong (best must stay)
    await go(env, `lesson-${n}-test`);
    st = await drive(env, `L${n} test`);
    if (env.ls.getItem("best" + n) !== "100") bad(`L${n} test`, "best != 100: " + env.ls.getItem("best" + n));
    if (st.wrote) bad(`L${n} test`, "writing in test");
    await go(env, `lesson-${n}-test`);
    const tw = await drive(env, `L${n} test wrong`, { allWrong: true });
    if (env.ls.getItem("best" + n) !== "100") bad(`L${n} test wrong`, "best overwritten");
    if (!/0%/.test(text(env.d.getElementById("qa")))) bad(`L${n} test wrong`, "no 0%");
    // Frøya's Trial: opens with the star (the test above ended on 100%). 40 typed questions, strict rules, best score kept.
    await go(env, `lesson-${n}`);
    if (!env.d.querySelector(".tcard")) bad(`L${n} trial`, "no trial card after earning the star");
    await go(env, `lesson-${n}-trial`);
    {
      const d = env.d, S0 = env.w.__app.S, Q = S0 && S0.queue || [];
      if (!d.querySelector(".trial-intro .say") || !/Frøya/.test(text(d.querySelector(".trial-intro .say")))) bad(`L${n} trial`, "Frøya intro missing");
      if (!d.querySelector(".prog.off")) bad(`L${n} trial`, "progress row should be hidden during the intro");
      const ownSet = new Set(N.allOf(N.LES[n]).map(q => q.q));
      const olderSet = new Set(N.LES.slice(0, n).flatMap(L => N.allOf(L)).map(q => q.q));
      if (Q.length !== 40) bad(`L${n} trial`, "queue length " + Q.length);
      if (Q.some(q => q.o || q.write)) bad(`L${n} trial`, "multiple choice or writing task in the trial");
      if (new Set(Q.map(q => q.q)).size !== Q.length) bad(`L${n} trial`, "duplicate questions");
      const ownN = Q.filter(q => ownSet.has(q.q)).length;
      if (ownN !== (n === 0 ? 40 : 28)) bad(`L${n} trial`, `${ownN} questions from the lesson itself`);
      if (Q.some(q => !ownSet.has(q.q) && !olderSet.has(q.q))) bad(`L${n} trial`, "question from a later lesson");
      if (n >= 2 && !Q.some(q => !ownSet.has(q.q) && N.allOf(N.LES[n - 1]).some(x => x.q === q.q))) bad(`L${n} trial`, "nothing from the previous lesson");
      const stT = await drive(env, `L${n} trial`);
      if (stT.right !== 40 || stT.wrong || stT.mc || stT.wrote) bad(`L${n} trial`, `perfect run: ${JSON.stringify(stT)}`);
      const m = d.querySelector(".medal");
      if (!m || !m.classList.contains("night")) bad(`L${n} trial`, "a perfect run should give the midnight card");
      else {
        if (m.querySelectorAll(".tw").length < 5) bad(`L${n} trial`, "midnight card has no sparkles");
        if (!/Perfect\./.test(text(m.querySelector("h1")))) bad(`L${n} trial`, "no Perfect. heading");
        if (m.querySelector(".mcat img").dataset.m !== "proud") bad(`L${n} trial`, "cat mood on a perfect run: " + m.querySelector(".mcat img").dataset.m);
        if (!/Highest score 100%/.test(text(m.querySelector(".hsline")))) bad(`L${n} trial`, "highest score line: " + text(m.querySelector(".hsline")));
      }
      if (env.ls.getItem("trial" + n) !== "100") bad(`L${n} trial`, "trial best != 100: " + env.ls.getItem("trial" + n));
      if (env.ls.getItem(`done${n}-trial`)) bad(`L${n} trial`, "trial should not write a done key");
      if (BADTEXT.test(text(d.getElementById("qa")))) bad(`L${n} trial`, "bad text on the result: " + (text(d.getElementById("qa")).match(BADTEXT) || [])[0]);
      await go(env, `lesson-${n}`);
      const card = env.d.querySelector(".tcard");
      if (!card || !card.classList.contains("night") || !/100%/.test(text(card))) bad(`L${n} trial`, "lesson page card should be midnight 100%");
      if (n === 0 || n === 3 || n === 8) {
        await go(env, `lesson-${n}-trial`);
        await drive(env, `L${n} trial wrong`, { allWrong: true });
        if (env.ls.getItem("trial" + n) !== "100") bad(`L${n} trial wrong`, "best overwritten by a worse run");
        const m2 = env.d.querySelector(".medal");
        if (!m2 || !m2.classList.contains("ice") || !/Not yet\./.test(text(m2))) bad(`L${n} trial wrong`, "expected the plain 'Not yet.' card");
        if (m2 && /New best/.test(text(m2))) bad(`L${n} trial wrong`, "'New best' on a worse run");
      }
    }
    // boss: win, then lose
    await go(env, `lesson-${n}-boss`);
    st = await drive(env, `L${n} boss`);
    if (!env.ls.getItem("boss" + n)) bad(`L${n} boss`, "boss not saved");
    if (!/Tore is defeated/.test(text(env.d.getElementById("qa")))) bad(`L${n} boss`, "no win screen");
    else {
      const cm = env.d.querySelector("#cat img").dataset.m, tm = env.d.querySelector("#troll img").dataset.m;
      if (cm !== "proud") bad(`L${n} boss win`, "cat mood " + cm);
      if (tm !== "shock") bad(`L${n} boss win`, "troll mood " + tm);
    }
    await go(env, `lesson-${n}-boss`);
    await drive(env, `L${n} boss lose`, { allWrong: true });
    if (!/Tore wins/.test(text(env.d.getElementById("qa")))) bad(`L${n} boss lose`, "no lose screen: " + text(env.d.getElementById("qa")).slice(0, 80));
    else {
      const cm = env.d.querySelector("#cat img").dataset.m, tm = env.d.querySelector("#troll img").dataset.m;
      if (cm !== "disappointed") bad(`L${n} boss lose`, "cat mood " + cm);
      if (tm !== "smug") bad(`L${n} boss lose`, "troll mood " + tm);
      if (!/🖤🖤🖤/.test(text(env.d.getElementById("hearts")))) bad(`L${n} boss lose`, "hearts " + text(env.d.getElementById("hearts")));
    }
    // tiles
    await go(env, `lesson-${n}-tiles`);
    st = await drive(env, `L${n} tiles`);
    if (st.tiles < 3) bad(`L${n} tiles`, "only " + st.tiles + " tile questions");
    if (st.wrong) bad(`L${n} tiles`, "right tile order graded wrong " + st.wrong + "x");
  }
  if (env.errors.length) bad("lessons", env.errors.slice(0, 5).join(" | "));

  // ---- Frøya's Trial scenarios (fresh windows, so they do not disturb the run above)
  {
    // The level above gold is a secret: nothing the player can see before reaching it may mention it.
    const SECRET = /midnight|perfect|level above/i;
    // locked until the test has a star
    for (const seed of [{}, { best2: "89" }]) {
      const e = await boot("lesson-2-trial", seed);
      if (e.w.location.hash !== "#lesson-2") bad("trial locked", "address not sent back: " + e.w.location.hash);
      if (e.d.querySelector(".tcard") || e.w.__app.S) bad("trial locked", "trial started or card shown without a star");
      if (!e.d.querySelector(".lhead")) bad("trial locked", "lesson page not shown");
      if (e.errors.length) bad("trial locked", e.errors.join(" | "));
    }
    {
      const e = await boot("lesson-2", { best2: "90" });
      const c = e.d.querySelector(".tcard");
      if (!c || !c.classList.contains("new") || !/Not tried yet/.test(text(c))) bad("trial unlock", "90% should open the trial: " + text(e.d.getElementById("page")).slice(-120));
    }
    for (const tr of [null, "76", "93"]) {
      const eh = await boot("lesson-3", tr ? { best3: "95", trial3: tr } : { best3: "95" });
      const c = eh.d.querySelector(".tcard");
      if (!c) { bad("trial secret", "no card for " + tr); continue; }
      if (SECRET.test(text(c))) bad("trial secret", `lesson card (${tr || "new"}) mentions the secret: ${text(c)}`);
    }
    // scoring tiers, highest score, strict rules
    const e = await boot("lesson-3-trial", { best3: "95" });
    const plan = [[5, "ice", 88, "Close."], [4, "gold", 90, "Gold."], [1, "gold", 98, "Gold."], [0, "night", 100, "Perfect."], [6, "ice", 85, "Close."]];
    let best = 0;
    for (const [slips, tier, pct, head] of plan) {
      await go(e, "lesson-3-trial");
      if (!e.d.querySelector(".trial-intro")) bad("trial run", "no intro on a fresh start");
      else if (SECRET.test(text(e.d.querySelector(".trial-intro")))) bad("trial secret", "intro mentions the secret: " + text(e.d.querySelector(".trial-intro")));
      let pill = null;
      await driveSlips(e, slips, (i, before) => {
        const S = e.w.__app.S, perf = e.d.getElementById("perf");
        if (S.queue.length !== before - 1) bad("trial run", "wrong answer was re-queued (no second tries)");
        if (e.d.getElementById("hintbtn")) bad("trial run", "hint button in the trial");
        if (i === slips - 1) pill = { cls: perf.className, txt: text(perf) };
      }, i => {
        const t = text(e.d.getElementById("perf"));
        if (SECRET.test(t)) bad("trial secret", "line under the bar mentions the secret: " + t);
        if (i === 0 && t) bad("trial secret", "line under the bar should be empty before the first slip: " + t);
      });
      if (slips === 4 && !(pill && /gold/.test(pill.cls) && /4 slips/.test(pill.txt))) bad("trial run", "4 slips should still be gold: " + JSON.stringify(pill));
      if (slips === 5 && !(pill && /out/.test(pill.cls) && /out of reach/.test(pill.txt))) bad("trial run", "5 slips should be out of reach: " + JSON.stringify(pill));
      const m = e.d.querySelector(".medal");
      if (m && tier !== "night" && SECRET.test(text(m))) bad("trial secret", `${slips} slips: result card mentions the secret: ` + text(m));
      if (!m || !m.classList.contains(tier)) bad("trial run", `${slips} slips: expected ${tier}, got ${m && m.className}`);
      if (m && (!new RegExp(pct + "%").test(text(m.querySelector(".mscore"))) || !m.querySelector("h1").textContent.startsWith(head))) bad("trial run", `${slips} slips: ${text(m.querySelector(".mscore"))} ${text(m.querySelector("h1"))}`);
      best = Math.max(best, pct);
      if (e.ls.getItem("trial3") !== String(best)) bad("trial run", `${slips} slips: stored ${e.ls.getItem("trial3")}, expected ${best}`);
      const txt = text(e.d.getElementById("qa"));
      const upgraded = (slips === 4 && /now gold/.test(txt)) || (slips === 0 && /now midnight/.test(txt));
      if ((slips === 4 || slips === 0) && !upgraded) bad("trial run", `${slips} slips: no outline-upgrade line`);
      if ((slips === 5 || slips === 1 || slips === 6) && /outline on the lesson page/.test(txt)) bad("trial run", `${slips} slips: outline line should not show`);
      if (slips === 6 && /New best/.test(txt)) bad("trial run", "'New best' shown for a worse run");
      if (slips === 1 && !/New best/.test(txt)) bad("trial run", "'New best' missing at 98 after 90");
      if (slips === 1 && !/1 slip\./.test(txt)) bad("trial run", "no '1 slip.' line on the gold result");
      if (e.d.querySelector(".prog:not(.off)")) bad("trial run", "progress row still visible on the result");
      if (slips === 0) { const mist = JSON.parse(e.ls.getItem("mistakes") || "[]"); if (!mist.length) bad("trial run", "trial misses not saved to Review"); }
      if (m && /Gold\.|Perfect\./.test(m.querySelector("h1").textContent) && m.querySelector(".tw") === null) bad("trial run", "no glints on a gold or midnight card");
    }
    // "Go again" skips the intro
    {
      await go(e, "lesson-3-trial"); await driveSlips(e, 40);
      e.d.getElementById("again").click(); await tick(e.w, 5);
      if (e.d.querySelector(".trial-intro") || !e.w.__app.S || e.w.__app.S.kind !== "trial" || e.w.__app.S.queue.length !== 40) bad("trial again", "restart should skip the intro and build a new 40-question run");
    }
    if (e.errors.length) bad("trial runs", e.errors.slice(0, 3).join(" | "));
    // the hint on the test result
    {
      const e1 = await boot("lesson-1-test", { best1: "40" });
      await drive(e1, "door test");
      if (!e1.d.querySelector(".door") || !/See what opened/.test(text(e1.d.querySelector(".actions")))) bad("trial door", "no hint after the first star");
      const e2 = await boot("lesson-1-test", { best1: "95", trial1: "80" });
      await drive(e2, "door test 2");
      if (e2.d.querySelector(".door")) bad("trial door", "hint shown after the trial was already played");
      const e3 = await boot("lesson-1-test", {});
      await drive(e3, "door test 3", { allWrong: true });
      if (e3.d.querySelector(".door")) bad("trial door", "hint shown without a star");
    }
    // marks on the home list, and reset
    {
      const e1 = await boot("", { best1: "95", trial1: "100", best2: "95", trial2: "93", best3: "95", trial3: "70" });
      if (!e1.d.querySelector(".toc li:nth-child(2) .tm.night")) bad("trial marks", "no midnight mark on lesson 1");
      if (!e1.d.querySelector(".toc li:nth-child(3) .tm.gold")) bad("trial marks", "no gold mark on lesson 2");
      if (e1.d.querySelector(".toc li:nth-child(4) .tm")) bad("trial marks", "mark shown for a 70% trial");
      await resetViaSettings(e1);
      if (e1.ls.getItem("trial1") || e1.ls.getItem("trial2") || e1.ls.getItem("best1")) bad("trial reset", "trial scores not cleared");
    }
  }

  // ---- home after everything
  await go(env, "");
  t = text(env.d.getElementById("page"));
  if (!/All done/.test(t)) bad("home done", "expected All done: " + t.slice(0, 160));
  if (env.d.querySelectorAll(".toc .tm.night").length !== 9) bad("home done", "midnight marks = " + env.d.querySelectorAll(".toc .tm.night").length);
  if (env.d.querySelectorAll(".pips i.on").length !== 36) bad("home done", "pips on = " + env.d.querySelectorAll(".pips i.on").length);

  // ---- review: mistakes were saved by the wrong runs
  const saved = JSON.parse(env.ls.getItem("mistakes") || "[]");
  notes.push("mistakes saved after wrong runs: " + saved.length);
  await go(env, "review");
  if (!/Review my mistakes/.test(text(env.d.getElementById("page")))) bad("review", "hub missing");
  await go(env, "review-mistakes");
  let st = await drive(env, "review mistakes");
  const left = JSON.parse(env.ls.getItem("mistakes") || "[]").length;
  notes.push(`review pass 1: ${st.right} right; mistakes left ${left}`);
  // keep clearing (cap is 25 per round)
  for (let i = 0; i < 40 && JSON.parse(env.ls.getItem("mistakes") || "[]").length; i++) {
    await go(env, "review-mixed"); await go(env, "review-mistakes");
    if (!env.w.__app.S) break;
    await drive(env, "review mistakes loop");
  }
  const left2 = JSON.parse(env.ls.getItem("mistakes") || "[]").length;
  if (left2) bad("review", `${left2} mistakes never cleared`);
  await go(env, "review-mistakes");
  if (!/No mistakes saved/.test(text(env.d.getElementById("page")))) bad("review", "empty state missing");
  await go(env, "review-mixed");
  st = await drive(env, "review mixed", { wrongFirst: true });
  if (st.right < 20) bad("review mixed", "only " + st.right + " right");

  // ---- vocabulary
  await go(env, "vocab");
  const vrows = env.d.querySelectorAll(".vlist li").length;
  if (vrows !== env.w.VOCAB.length) bad("vocab", `rows ${vrows} != ${env.w.VOCAB.length}`);
  const search = env.d.getElementById("vq"); search.value = "katt"; search.dispatchEvent(new env.w.Event("input"));
  if (!/en katt/.test(text(env.d.getElementById("vres")))) bad("vocab", "search katt failed");
  search.value = "zzzzz"; search.dispatchEvent(new env.w.Event("input"));
  if (!/No words match/.test(text(env.d.getElementById("vres")))) bad("vocab", "empty search state missing");
  search.value = ""; search.dispatchEvent(new env.w.Event("input"));
  env.d.querySelector('#vchips [data-t="v"]').click();
  const verbRows = env.d.querySelectorAll(".vlist li").length;
  if (!verbRows || verbRows >= vrows) bad("vocab", "verb chip filter: " + verbRows);
  env.d.querySelector('#vchips [data-t="all"]').click();
  const sel = env.d.getElementById("vl"); sel.value = "4"; sel.dispatchEvent(new env.w.Event("change"));
  if (env.d.querySelectorAll(".vgroup").length !== 1) bad("vocab", "lesson filter groups");
  if (BADTEXT.test(text(env.d.getElementById("vres")))) bad("vocab", "bad text in list: " + (text(env.d.getElementById("vres")).match(BADTEXT) || [])[0]);
  for (const nn of [null, 0, 1, 2, 3, 4, 5, 6, 7, 8]) {
    await go(env, nn == null ? "vocab-quiz" : "vocab-quiz-" + nn);
    if (!env.w.__app.S) { bad("vocab quiz " + nn, "no session"); continue; }
    const s1 = await drive(env, "vocab quiz " + nn, { wrongFirst: true });
    if (!s1.right) bad("vocab quiz " + nn, "nothing right");
    if (JSON.parse(env.ls.getItem("mistakes") || "[]").length) bad("vocab quiz " + nn, "vocab misses leaked into mistakes");
  }
  // Every vocab question, answered with its stored answer, must be accepted
  {
    const mod = env.w.NORSK;
    for (let rep = 0; rep < 30; rep++) {
      await go(env, "vocab-quiz"); await go(env, "vocab-quiz");
      const Q = [...env.w.__app.S.queue];
      for (const q of Q) {
        if (!q.a.length || q.a.some(a => !a)) bad("vocab q", "empty answer in " + q.q);
        if (!env.w.ENGINE.isCorrect(q, q.a[0])) bad("vocab q", "own answer rejected " + q.q);
      }
    }
  }
  for (const nn of [null, 0, 3]) {
    await go(env, nn == null ? "vocab-match" : "vocab-match-" + nn);
    const d = env.d;
    for (let round = 0; round < 3; round++) {
      const left = [...d.querySelectorAll(".m-l")], right = [...d.querySelectorAll(".m-r")];
      if (left.length < 3 || left.length !== right.length) { bad("match " + nn, "bad grid " + left.length + "/" + right.length); break; }
      // wrong pairing first
      const l0 = left[0], r1 = right.find(r => r.dataset.id !== l0.dataset.id);
      l0.click(); r1.click(); await tick(env.w, 520);
      if (d.querySelector(".match .bad")) bad("match " + nn, "bad state not cleared");
      for (const l of left) { const r = right.find(x => x.dataset.id === l.dataset.id); l.click(); r.click(); await tick(env.w, 460); }
      const done = text(d.getElementById("mg"));
      if (!/All matched/.test(done)) { bad("match " + nn, "no finish: " + done.slice(0, 80)); break; }
      d.getElementById("nextset").click(); await tick(env.w, 5);
    }
  }

  // ---- grammar
  await go(env, "grammar");
  const gt = text(env.d.getElementById("page"));
  if (env.d.querySelectorAll(".refsec").length !== env.w.REFERENCE.length) bad("grammar", "sections");
  {
    // the short "i or på" note: the rule, the island exception and the country mistake must all be on the page
    const ipa = env.d.getElementById("ref-ipa"), it = ipa ? text(ipa) : "";
    if (!/Choosing i or på/.test(it) || !/på Island/.test(it) || !/Jeg bor på Norge/.test(it) || !/Jeg bor i Norge/.test(it)) bad("grammar", "i or på section is missing or incomplete");
    if (ipa && ipa.querySelectorAll("table tr").length < 8) bad("grammar", "i or på table is too short");
  }
  if (env.d.querySelectorAll(".lnotes > details").length !== 9) bad("grammar", "lesson details");
  if (BADTEXT.test(gt)) bad("grammar", "bad text: " + (gt.match(BADTEXT) || [])[0]);
  env.d.querySelector("#refnav .chip").click();

  // ---- phone tab bar: hidden while a text box is focused, and never stuck hidden once that box is gone.
  // Safari (and jsdom) send no focusout when the focused box is removed from the page. That used to leave the bar
  // hidden on every page after you left a lesson in the middle of a question.
  {
    const typing = e => e.d.body.classList.contains("typing");
    const e = await boot("lesson-3-trial", { best3: "95" });
    if (typing(e)) bad("tab bar", "hidden on the trial intro, where nothing is being typed");
    e.d.getElementById("go").click(); await tick(e.w, 5);
    if (!e.d.activeElement || e.d.activeElement.id !== "in") bad("tab bar", "setup: the question's typing box is not focused");
    else if (!typing(e)) bad("tab bar", "should hide while the typing box is focused");
    for (const hash of ["lesson-3", "", "review", "vocab", "grammar"]) {   // leave mid-question, then visit the main pages
      await go(e, hash);
      if (typing(e)) bad("tab bar", `stuck hidden on #${hash || "lessons"} after leaving a run mid-question`);
    }
    // a text box on a normal page (the vocabulary search) hides the bar, and leaving the page brings it back
    await go(e, "vocab");
    const search = e.d.querySelector("#page input");
    if (search) {
      search.focus(); await tick(e.w, 5);
      if (!typing(e)) bad("tab bar", "should hide while the vocabulary search box is focused");
      await go(e, "grammar");
      if (typing(e)) bad("tab bar", "stuck hidden after leaving the vocabulary search with the box focused");
    }
    if (e.errors.length) bad("tab bar", e.errors.join(" | "));
  }

  // ---- settings: gear, switches, hints / letter buttons / calm mode, the two-step reset, and the question report
  {
    const e = await boot("");
    const gear = e.d.querySelector("header .gear");
    if (!gear || gear.getAttribute("href") !== "#settings") bad("settings", "no gear link to #settings in the header");
    if (e.d.getElementById("reset")) bad("settings", "Reset progress should no longer be on the lesson list");
    await go(e, "settings");
    if (!/^Settings/.test(text(e.d.querySelector("#page h1")))) bad("settings", "page did not open");
    if (!gear.hasAttribute("aria-current")) bad("settings", "gear not marked as the current page");
    const sw = k => e.d.querySelector(`.sw[data-k="${k}"]`);
    if (e.d.querySelectorAll(".sw:not(.sw-x)").length !== 3) bad("settings", "expected 3 switches");
    for (const k of ["nohints", "nokeys", "calm"]) {
      if (sw(k).getAttribute("aria-checked") !== "true") bad("settings", k + " switch should start on");
      sw(k).click();
      if (e.ls.getItem("opt-" + k) !== "1" || sw(k).getAttribute("aria-checked") !== "false") bad("settings", k + " did not save when turned off");
      sw(k).click();
      if (e.ls.getItem("opt-" + k) !== null || sw(k).getAttribute("aria-checked") !== "true") bad("settings", k + " did not clear when turned on again");
    }
    sw("calm").click();
    if (!e.d.documentElement.classList.contains("calm")) bad("settings", "calm class not applied right away");
    sw("calm").click();
    if (e.d.documentElement.classList.contains("calm")) bad("settings", "calm class not removed");
    const lr = e.d.getElementById("lastrep");
    if (!lr.disabled) bad("settings", "Copy the last report should be disabled before any report");
    if (e.errors.length) bad("settings", e.errors.join(" | "));

    // Open a practice run and answer correctly until a typed question (with a hint, if asked) is on screen.
    const typedWith = async (seed, needHint = true) => {
      const x = await boot("lesson-1-practice", seed);
      for (let i = 0; i < 80 && x.w.__app.S && x.w.__app.S.cur; i++) {
        const q = x.w.__app.S.cur, inp = x.d.getElementById("in");
        if (inp && !q.write && (!needHint || q.h)) return x;
        if (q.write) x.d.getElementById("skip").click();
        else if (inp) { inp.value = q.a[0]; x.d.getElementById("go").click(); x.d.getElementById("go").click(); }
        else if (q.o) { [...x.d.querySelectorAll(".opt")].find(o => o.textContent.slice(1).trim() === q.a[0]).click(); x.d.getElementById("go").click(); }
        else x.d.getElementById("go").click();
        await tick(x.w, 1);
      }
      return null;
    };
    const base = await typedWith({});
    if (!base) bad("settings", "setup: no typed practice question with a hint found");
    else {
      if (!base.d.getElementById("hintbtn")) bad("settings", "hint button missing with the default settings");
      if (base.d.querySelectorAll(".key").length !== 3) bad("settings", "letter buttons missing with the default settings");
    }
    const noH = await typedWith({ "opt-nohints": "1" });
    if (noH && noH.d.getElementById("hintbtn")) bad("settings", "hint button still shown with hints off");
    if (noH && noH.d.querySelectorAll(".key").length !== 3) bad("settings", "hints off should not hide the letter buttons");
    const noK = await typedWith({ "opt-nokeys": "1" });
    if (noK && noK.d.querySelector(".key")) bad("settings", "letter buttons still shown with them off");
    if (noK && !noK.d.getElementById("hintbtn")) bad("settings", "hint button should stay when only the letter buttons are off");
    if (noK && !noK.d.querySelector(".keys .hintbtn")) bad("settings", "hint button lost its row");
    const both = await typedWith({ "opt-nokeys": "1", "opt-nohints": "1" });
    if (both && both.d.querySelector(".keys")) bad("settings", "an empty letter row is left behind when both are off");
    const calm = await boot("", { "opt-calm": "1" });
    if (!calm.d.documentElement.classList.contains("calm")) bad("settings", "saved calm option not applied on load");

    // reset: nothing happens until the second click, Cancel backs out, and the settings survive
    const r = await boot("settings", { best1: "95", boss2: "1", mistakes: JSON.stringify(["x"]), "opt-calm": "1", "opt-nokeys": "1", "opt-nohints": "1" });
    r.d.getElementById("reset1").click();
    if (r.ls.getItem("best1") !== "95") bad("reset", "first click already erased progress");
    if (!/Erase everything/.test(text(r.d.getElementById("danger")))) bad("reset", "no confirmation text");
    if (r.d.activeElement !== r.d.getElementById("reset-no")) bad("reset", "Cancel should have the focus, so a stray Enter cannot erase");
    r.d.getElementById("reset-no").click();
    if (r.ls.getItem("best1") !== "95" || !r.d.getElementById("reset1")) bad("reset", "Cancel did not back out");
    r.d.getElementById("reset1").click(); r.d.getElementById("reset-yes").click();
    if (r.ls.getItem("best1") || r.ls.getItem("boss2") || r.ls.getItem("mistakes")) bad("reset", "progress not erased");
    if (r.ls.getItem("opt-calm") !== "1" || r.ls.getItem("opt-nokeys") !== "1" || r.ls.getItem("opt-nohints") !== "1") bad("reset", "settings were erased by the reset");
    if (!/Progress erased/.test(text(r.d.getElementById("danger")))) bad("reset", "no done message");
    if (r.errors.length) bad("reset", r.errors.join(" | "));

    // report: a wrong answer shows the link, it copies a readable text, and a right answer shows nothing
    const rep = async (phone) => {
      const x = await typedWith({}, false);
      const sent = { copied: null, shared: null };
      Object.defineProperty(x.w.navigator, "clipboard", { configurable: true, value: { writeText: async t => { sent.copied = t; } } });
      if (phone) {
        x.w.matchMedia = q => ({ matches: /pointer: coarse/.test(q) });
        Object.defineProperty(x.w.navigator, "share", { configurable: true, value: async o => { sent.shared = o; } });
      }
      const q = x.w.__app.S.cur;
      x.d.getElementById("in").value = "zzz"; x.d.getElementById("go").click();
      const b = x.d.getElementById("report");
      if (!b) { bad("report", "no Report link after a wrong answer"); return; }
      b.click(); await tick(x.w, 5);
      const t = phone ? sent.shared && sent.shared.text : sent.copied;
      if (phone ? !sent.shared || sent.copied : !t) bad("report", phone ? "phone should use the share sheet" : "nothing copied");
      if (t) for (const part of ["NORSK question report", "Lesson 1, Practice", "Question: " + q.q, "My answer: zzz", "Marked: wrong", q.a[0], "What I think is wrong:"])
        if (!t.includes(part)) bad("report", "text is missing: " + part + "\n" + t);
      if (!/Copied|Shared/.test(text(b))) bad("report", "no confirmation on the button: " + text(b));
      if (x.d.activeElement !== x.d.getElementById("go")) bad("report", "focus should move to Next, so Enter does not copy again");
      await go(x, "settings");
      if (x.d.getElementById("lastrep").disabled) bad("report", "Copy the last report should work after a report");
      if (x.errors.length) bad("report", x.errors.join(" | "));
    };
    await rep(false); await rep(true);
    const ok = await typedWith({}, false);
    ok.d.getElementById("in").value = ok.w.__app.S.cur.a[0]; ok.d.getElementById("go").click();
    if (ok.d.getElementById("report")) bad("report", "Report link shown after a right answer");
    // no clipboard at all: the text appears in a box to copy by hand
    const nc = await typedWith({}, false);
    Object.defineProperty(nc.w.navigator, "clipboard", { configurable: true, value: undefined });
    nc.w.document.execCommand = () => false;
    nc.d.getElementById("in").value = "zzz"; nc.d.getElementById("go").click();
    nc.d.getElementById("report").click(); await tick(nc.w, 5);
    const ta = nc.d.querySelector(".rtext");
    if (!ta || !/NORSK question report/.test(ta.value)) bad("report", "no fallback text box when copying is not possible");
  }

  // ---- Frøya's secret fight
  await require("./froya-tests")({ boot, go, tick, text, bad, drive });

  // ---- Flyt
  await require("./flyt-tests")({ boot, go, tick, text, bad, drive });

  // ---- reset, fresh storage compat: old keys only
  await resetViaSettings(env);
  await go(env, "");
  if (env.ls.getItem("best0") || env.ls.getItem("part0-0") || env.ls.getItem("mistakes")) bad("reset", "storage not cleared");
  const realPrompt = N.LES[0].practice[0].q;
  const fresh = await boot("", { best1: "95", boss2: "1", "done0-learn": "1", "done0-practice": "1", mistakes: JSON.stringify([realPrompt, "A prompt that no longer exists"]) });
  const ft = text(fresh.d.getElementById("page"));
  if (!/Continue/.test(ft)) bad("compat", "no Continue strip: " + ft.slice(0, 100));
  if (!fresh.d.querySelector(".toc li:nth-child(2) .meta").textContent.includes("★")) bad("compat", "star from old best1 missing");
  if (!fresh.d.querySelector(".toc li:nth-child(3) .meta").textContent.includes("⚔")) bad("compat", "boss mark from old boss2 missing");
  if (!/Lesson 0, Challenge/.test(ft)) bad("compat", "continue should point at Lesson 0 Challenge: " + ft.slice(0, 160));
  await go(fresh, "review-mistakes");
  if (!fresh.w.__app.S) bad("compat", "old mistake prompt not found by review");
  if (fresh.errors.length) bad("compat", fresh.errors.join(" | "));

  // ---- the page background must stay #101114
  const css = fs.readFileSync(path.join(root, "style.css"), "utf8");
  if (!/--bg:#101114/.test(css) || !/body\{[^}]*background:var\(--bg\)/.test(css)) bad("css", "page background changed");

  report();
})().catch(e => { console.error("sim crashed:", e); process.exit(2); });
