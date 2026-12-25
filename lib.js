// Shared helpers for building NORSK lessons.
(function () {
  // English contractions: typing "i'm" or "i am" are both accepted.
  const C = [
    ["i am", "i'm|im"], ["you are", "you're|youre"], ["he is", "he's|hes"], ["she is", "she's|shes"],
    ["it is", "it's|its"], ["we are", "we're|were"], ["they are", "they're|theyre"],
    ["there is", "there's|theres"], ["what is", "what's|whats"], ["who is", "who's|whos"],
    ["where is", "where's|wheres"], ["how is", "how's|hows"], ["that is", "that's|thats"],
    ["cannot", "can't|cant|can not"], ["do not", "don't|dont"], ["does not", "doesn't|doesnt"],
    ["is not", "isn't|isnt"], ["are not", "aren't|arent"], ["will not", "won't|wont"],
    ["i will", "i'll|ill"], ["you will", "you'll|youll"], ["we will", "we'll|well"]
  ];
  const ex = a => {
    const out = a.split("|");
    [...out].forEach(s => C.forEach(([f, t]) => {
      if (s.toLowerCase().includes(f)) t.split("|").forEach(v => out.push(s.toLowerCase().replace(f, v)));
    }));
    return out;
  };

  const E = "Translate to English: ", N = "Translate to Norwegian: ";
  // [prompt, accepted answers separated by |, hint, why]
  // Items that are already objects (mc, wr) pass through unchanged.
  const L = list => list.map(it => Array.isArray(it) ? { q: it[0], a: ex(it[1]), h: it[2] || "", w: it[3] || "" } : it);
  const part = (t, x, list) => ({ t, x, qs: L(list) });

  // Multiple choice: the app shuffles the options.
  const mc = (q, right, wrong, w) => ({ q, a: [right], o: [right, ...wrong], h: "", w: w || "" });
  // Writing task: the page cannot mark it, so it shows a model answer to compare with.
  const wr = (q, model, h) => ({ q, a: [], write: true, m: model, h: h || "" });

  // [norwegian (alternatives with |), english (alternatives with |)] pairs become two-way drills.
  const drill = (pairs, every = 2) => [
    ...L(pairs.map(([n, e]) => [N + e.split("|")[0], n, "Starts with: " + n.split("|")[0].split(" ")[0]])),
    ...L(pairs.filter((_, i) => i % every === 0).map(([n, e]) => [E + n.split("|")[0], e]))
  ];

  // Markup helpers for lesson notes. <b> is always Norwegian, <i> a grammar term or gloss.
  const eg = (no, en) => `<p class="eg"><b>${no}</b><span>${en}</span></p>`;
  const egs = list => `<div class="egs">${list.map(([n, e]) => eg(n, e)).join("")}</div>`;
  // [norwegian, english, optional "the" form]
  const words = list => `<ul class="words">${list.map(([n, e, d]) =>
    `<li><b>${n}</b><span>${e}</span>${d ? `<em>${d}</em>` : ""}</li>`).join("")}</ul>`;
  const rule = t => `<div class="rule"><strong>Rule</strong>${t}</div>`;
  const mistake = t => `<div class="mistake"><strong>Common mistake</strong>${t}</div>`;
  const tbl = (head, rows) => `<table class="tbl"><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${
    rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

  window.NK = { ex, L, part, mc, wr, drill, E, N, eg, egs, words, rule, mistake, tbl };
})();
