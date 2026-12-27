(function () {
  const C = [["i am","i'm|im"],["you are","you're|youre"],["he is","he's|hes"],["she is","she's|shes"],["we are","we're|were"],["they are","they're|theyre"],["cannot","can't|cant|can not"],["do not","don't|dont"],["does not","doesn't|doesnt"],["is not","isn't|isnt"],["are not","aren't|arent"],["will not","won't|wont"]];
  const ex = a => { const o = a.split("|"); [...o].forEach(s => C.forEach(([f,t]) => { if (s.toLowerCase().includes(f)) t.split("|").forEach(v => o.push(s.toLowerCase().replace(f, v))); })); return o; };
  const L = list => list.map(([q,a,h]) => ({ q, a: ex(a), h: h || "" }));
  const part = (t, x, list) => ({ t, x, qs: L(list) });
  const E = "Translate to English: ", N = "Translate to Norwegian: ";

  const P = [
    ["Jeg er ikke trøtt.","I am not tired."], ["Han har ikke en bil.","He does not have a car."],
    ["Vi bor ikke i Oslo.","We do not live in Oslo.|We are not living in Oslo."], ["Hun liker ikke fisk.","She does not like fish."],
    ["De spiser ikke pizza.","They do not eat pizza.|They are not eating pizza."], ["Jeg har en katt og en hund.","I have a cat and a dog."],
    ["Du liker brød, men du liker ikke fisk.","You like bread, but you do not like fish."], ["Jeg kan løpe.","I can run."],
    ["Han kan ikke sove.","He cannot sleep."], ["Vi kan snakke norsk.","We can speak Norwegian."],
    ["Jeg vil sove.","I want to sleep.|I will sleep."], ["Hun vil ikke spise.","She does not want to eat.|She will not eat."],
    ["De vil lære engelsk.","They want to learn English.|They will learn English."], ["Du kan ikke se en hund.","You cannot see a dog."],
    ["Ola vil ha pizza.","Ola wants pizza.|Ola wants to have pizza."], ["Dere kan bo i Norge.","You all can live in Norway."],
    ["Jeg lærer norsk.","I am learning Norwegian.|I learn Norwegian."]
  ];
  const practice = [
    ...L(P.map(([n,e]) => [N + e.split("|")[0], n, "Starts with: " + n.split(" ")[0]])),
    ...L(P.filter((_, i) => i % 2 === 0).map(([n,e]) => [E + n, e]))
  ];

  const D = [
    ["Jeg har en katt, men jeg har ikke en hund.","I have a cat, but I do not have a dog."], ["Hun kan løpe, og han kan sove.","She can run, and he can sleep."],
    ["Vi vil ikke spise fisk, men vi vil spise pizza.","We do not want to eat fish, but we want to eat pizza."],
    ["Jeg lærer norsk, men jeg kan ikke snakke norsk.","I am learning Norwegian, but I cannot speak Norwegian.|I learn Norwegian, but I cannot speak Norwegian."],
    ["Du er ikke trøtt, og du vil ikke sove.","You are not tired, and you do not want to sleep."], ["Ola kan ikke løpe, men han kan se en hund.","Ola cannot run, but he can see a dog."],
    ["De vil ha en hund, men de har en katt.","They want a dog, but they have a cat."], ["Hei! Jeg heter Sam, og jeg vil lære norsk.","Hi! My name is Sam, and I want to learn Norwegian."],
    ["Kari bor ikke i Oslo, men hun bor i Norge.","Kari does not live in Oslo, but she lives in Norway."], ["Nei takk, jeg vil ikke spise.","No thanks, I do not want to eat."]
  ];
  const challenge = [
    ...L(D.map(([n,e]) => [N + e.split("|")[0], n])),
    ...L([["Fix the sentence: Jeg ikke kan løpe.","jeg kan ikke løpe"],["Fix the sentence: Han ikke er glad.","han er ikke glad"],["Fix the sentence: Hun kan snakker norsk.","hun kan snakke norsk"],["Fix the sentence: Vi vil spiser pizza.","vi vil spise pizza"]])
  ];

  window.LESSON2 = {
    learn: [
      part("Saying no: ikke",
        "<b>ikke</b> = not. In a normal statement, the verb comes second and <b>ikke</b> goes straight after it.<br><br><b>Jeg er ikke glad.</b> I am not happy.<br><b>Han har ikke en bil.</b> He does not have a car.<br><b>Hun bor ikke i Oslo.</b> She does not live in Oslo.<br><b>De liker ikke fisk.</b> They do not like fish.<br><br>Notice English adds a helper, “do not” or “does not”. Norwegian has no such helper. You just put <b>ikke</b> after the verb: <b>Jeg liker ikke fisk</b>, with no word for “do” at all.",
        [["Type: not","ikke","i___"],["I am not happy.","jeg er ikke glad"],["He is not tired.","han er ikke trøtt"],["We do not have a car.","vi har ikke en bil"],["She does not live in Oslo.","hun bor ikke i oslo"],["They do not like fish.","de liker ikke fisk"],[E+"Du er ikke snill","you are not kind|you are not nice"],[E+"Jeg ser ikke en hund","i do not see a dog|i am not seeing a dog"],[E+"Ola spiser ikke brød","ola does not eat bread|ola is not eating bread"]]),
      part("Joining ideas: og and men",
        "<b>og</b> = and (adds). <b>men</b> = but (contrasts). They join single words or whole sentences. When you join two full sentences, a comma usually goes before <b>men</b> (the answer checker ignores commas).<br><br><b>Jeg har en katt og en hund.</b> I have a cat and a dog.<br><b>Vi spiser pizza og brød.</b> We eat pizza and bread.<br><b>Hun er glad, men han er trøtt.</b> She is happy, but he is tired.<br><b>Jeg liker pizza, men jeg liker ikke fisk.</b> I like pizza, but I do not like fish.<br><br>Each half of a joined sentence keeps its own normal order: subject, verb, the rest.",
        [["Type: and","og","o_"],["Type: but","men","m__"],["I have a cat and a dog.","jeg har en katt og en hund"],["She is happy, but he is tired.","hun er glad men han er trøtt"],["We eat pizza and bread.","vi spiser pizza og brød"],["I like pizza, but I do not like fish.","jeg liker pizza men jeg liker ikke fisk"],[E+"Du er snill, og du er glad","you are kind and you are happy|you are nice and you are happy|you're kind and you're happy|youre kind and youre happy|you're nice and you're happy|youre nice and youre happy"],[E+"Han er trøtt, men han er glad","he is tired but he is happy|he's tired but he's happy|hes tired but hes happy"],["You have a book, but you do not have a car.","du har en bok men du har ikke en bil"]]),
      part("Can: kan",
        "<b>kan</b> = can (be able to). It is a <b>modal verb</b>, a helper verb that adds meaning like ability or wish. The main verb after it stays in its base “to” form (the infinitive), with no -r: <b>Jeg kan lære</b>, not <s>jeg kan lærer</s>. And <b>kan</b> never changes with the subject either.<br><br><b>Jeg kan løpe.</b> I can run.<br><b>Du kan sove.</b> You can sleep.<br><b>Han kan snakke norsk.</b> He can speak Norwegian.<br><b>Hun kan ikke løpe.</b> She cannot run.<br><br>Why “kan ikke”? <b>Kan</b> is the verb in second place, and <b>ikke</b> goes right after it.<br><br>New words: <b>løpe</b> run, <b>sove</b> sleep, <b>snakke</b> speak, <b>norsk</b> Norwegian (the language), <b>engelsk</b> English.",
        [["Type: can (ability)","kan","k__"],["I can run.","jeg kan løpe","løpe = run"],["You can sleep.","du kan sove","sove = sleep"],["He can speak Norwegian.","han kan snakke norsk","snakke = speak"],["We can see a dog.","vi kan se en hund"],["She cannot run.","hun kan ikke løpe","ikke goes after kan"],[E+"De kan lære norsk","they can learn norwegian"],[E+"Jeg kan ikke sove","i cannot sleep"],[E+"Du kan snakke engelsk","you can speak english"],["Type: to run","løpe"]]),
      part("Want to: vil",
        "<b>vil</b> = want to (sometimes it means “will”). It is a modal verb too, so it works exactly like <b>kan</b>: same form for everyone, base-form verb after it, <b>ikke</b> right after it.<br><br><b>Jeg vil sove.</b> I want to sleep.<br><b>Hun vil spise pizza.</b> She wants to eat pizza.<br><b>De vil ikke løpe.</b> They do not want to run.<br><br>To say you want a <i>thing</i>, use <b>ha</b> (the base form of <i>har</i>): <b>Han vil ha en hund.</b> He wants a dog. Literally “he wants to have a dog”, so <b>vil ha</b> means “want”, never “will have”.",
        [["Type: want to","vil","v__"],["I want to sleep.","jeg vil sove"],["She wants to eat pizza.","hun vil spise pizza"],["We want to learn Norwegian.","vi vil lære norsk"],["They do not want to run.","de vil ikke løpe"],["He wants a dog.","han vil ha en hund","ha = have, after vil"],[E+"Jeg vil ha en katt","i want a cat|i want to have a cat"],[E+"Du vil ikke spise fisk","you do not want to eat fish|you will not eat fish"],[E+"Hun vil bo i Norge","she wants to live in norway"],[E+"Han er trøtt, men han vil ikke sove","he is tired but he does not want to sleep|he is tired but he will not sleep"]]),
      part("Putting it together",
        "Combine everything with these rules:<br>1. Subject, then verb.<br>2. <b>ikke</b> comes right after the verb (after <b>kan</b> or <b>vil</b> if you use them).<br>3. A verb after <b>kan</b> or <b>vil</b> uses the base form.<br>4. <b>og</b> and <b>men</b> join two sentences, and each half follows these rules.<br><br><b>Jeg kan løpe, men jeg vil ikke løpe.</b> I can run, but I do not want to run.<br><b>Han kan ikke sove, og han er ikke glad.</b> He cannot sleep, and he is not happy.<br><br><b>Common mistake:</b> English word order carries over: “I can not run” becomes <s>jeg ikke kan løpe</s>. Correct: <b>jeg kan ikke løpe</b>.",
        [["I can run, but I do not want to run.","jeg kan løpe men jeg vil ikke løpe"],["I do not have a car, but I have a dog.","jeg har ikke en bil men jeg har en hund"],["He cannot sleep, and he is not happy.","han kan ikke sove og han er ikke glad"],["Fix the sentence: Jeg ikke kan løpe.","jeg kan ikke løpe"],["Fix the sentence: Han ikke er glad.","han er ikke glad"],["Fix the sentence: Jeg kan snakker norsk.","jeg kan snakke norsk"],[E+"Vi kan ikke spise, men vi vil spise","we cannot eat but we want to eat"],["Hi! I am Sam, and I want to learn Norwegian.","hei jeg er sam og jeg vil lære norsk"],["Kari can speak English, but she cannot speak Norwegian.","kari kan snakke engelsk men hun kan ikke snakke norsk"]])
    ],
    practice, challenge
  };
})();
