(function () {
  const C = [["i am","i'm|im"],["you are","you're|youre"],["he is","he's|hes"],["she is","she's|shes"],["we are","we're|were"],["they are","they're|theyre"]];
  const ex = a => { const o = a.split("|"); [...o].forEach(s => C.forEach(([f,t]) => { if (s.toLowerCase().includes(f)) t.split("|").forEach(v => o.push(s.toLowerCase().replace(f, v))); })); return o; };
  const L = list => list.map(([q,a,h]) => ({ q, a: ex(a), h: h || "" }));
  const part = (t, x, list) => ({ t, x, qs: L(list) });
  const E = "Translate to English: ", N = "Translate to Norwegian: ";

  const P = [
    ["Jeg bor i Oslo.","I live in Oslo.|I am living in Oslo."], ["Du liker pizza.","You like pizza."],
    ["Han har en bil.","He has a car."], ["Hun ser en katt.","She sees a cat."],
    ["Vi spiser brød.","We eat bread.|We are eating bread."], ["De lærer.","They learn.|They are learning."],
    ["Dere bor i Norge.","You all live in Norway.|You all are living in Norway."], ["Kari spiser fisk.","Kari eats fish.|Kari is eating fish."],
    ["Ola er snill.","Ola is kind.|Ola is nice."], ["Jeg har en hund.","I have a dog."], ["Vi er her.","We are here."],
    ["De har en bok.","They have a book."], ["Han liker brød.","He likes bread."], ["Du er glad.","You are happy."],
    ["Hun bor i Norge.","She lives in Norway.|She is living in Norway."], ["Jeg er trøtt.","I am tired."]
  ];
  const practice = [
    ...L(P.map(([n,e]) => [N + e.split("|")[0], n, "Starts with: " + n.split(" ")[0]])),
    ...L(P.filter((_, i) => i % 2 === 0).map(([n,e]) => [E + n, e]))
  ];

  const D = [
    ["Hei, jeg heter Kari. Jeg bor i Oslo.","Hi, my name is Kari. I live in Oslo."], ["Hei! Vi er i Norge.","Hi! We are in Norway."],
    ["Ola ser en hund. Han er glad.","Ola sees a dog. He is happy."], ["Jeg har en bok. Du har en bil.","I have a book. You have a car."],
    ["Kari liker pizza. Hun spiser pizza.","Kari likes pizza. She eats pizza."], ["Takk, jeg er glad.","Thanks, I am happy."],
    ["De bor i Norge. De liker fisk.","They live in Norway. They like fish."], ["God morgen, Ola! Du er trøtt.","Good morning, Ola! You are tired."],
    ["Nei takk, jeg er trøtt.","No thanks, I am tired."], ["Hun er snill. Hun har en hund.","She is kind. She has a dog."]
  ];
  const challenge = [
    ...L(D.map(([n,e]) => [N + e, n])),
    ...L([["Fix the sentence: Jeg glad.","jeg er glad"],["Fix the sentence: Hun trøtt.","hun er trøtt"],["Fix the sentence (you mean “You have a car”): Du en bil.","du har en bil"],["Fix the sentence (you mean “We are in Norway”): Vi i Norge.","vi er i norge"]])
  ];

  window.LESSON1 = {
    learn: [
      part("Who is doing it? Pronouns",
        "A <b>sentence</b> needs a <b>subject</b> (who or what does or is something) and a <b>verb</b> (a doing or being word, like “run” or “is”). A <b>pronoun</b> is a short word that replaces a name: “she” instead of “Kari”.<br><br><b>jeg</b> = I (sounds like “yai”)<br><b>du</b> = you (one person)<br><b>han</b> = he<br><b>hun</b> = she<br><b>vi</b> = we<br><b>dere</b> = you (two or more people)<br><b>de</b> = they<br><br>English uses “you” for one person or many. Norwegian doesn’t: <b>du</b> for one, <b>dere</b> for more. In the exercises, “you” means one person unless it says “you all”.",
        [["Type: I","jeg","j__"],["Type: you (one person)","du","d_"],["Type: he","han","h__"],["Type: she","hun","not han"],["Type: we","vi","v_"],["Type: you (several people)","dere","d___"],["Type: they","de","d_"],[E+"hun","she"],[E+"dere","you all|you guys"],[E+"vi","we"]]),
      part("To be: er",
        "<b>er</b> = am / is / are. English changes this verb to match the subject: I <i>am</i>, he <i>is</i>, we <i>are</i>. Changing a verb to match who does it is called <b>conjugation</b>. Norwegian doesn’t do this in the present tense, so <b>er</b> is the same for everyone. That’s one form to learn instead of three.<br><br><b>Jeg er glad.</b> I am happy.<br><b>Du er snill.</b> You are kind.<br><b>Han er trøtt.</b> He is tired.<br><b>Hun er søt.</b> She is cute.<br><b>Vi er i Norge.</b> We are in Norway.<br><b>De er her.</b> They are here.<br><br>New words: <b>snill</b> kind or nice (for a person), <b>trøtt</b> tired, <b>stor</b> big, <b>i</b> in, <b>her</b> here, <b>Norge</b> Norway.",
        [["You are kind.","du er snill","snill = kind"],["He is tired.","han er trøtt","trøtt has ø"],["She is cute.","hun er søt"],["We are in Norway.","vi er i norge","i = in"],["They are here.","de er her"],[E+"Han er snill","he is kind|he is nice"],[E+"Du er trøtt","you are tired"],[E+"Hun er stor","she is big"],["Type the Norwegian for “is” in “He is tired”","er"]]),
      part("To have: har",
        "<b>har</b> = have / has. English changes it (I <i>have</i>, she <i>has</i>); Norwegian doesn’t, so <b>har</b> is for everyone.<br><br><b>Jeg har en katt.</b> I have a cat.<br><b>Du har en hund.</b> You have a dog.<br><b>Hun har en bok.</b> She has a book.<br><b>Vi har en bil.</b> We have a car.<br><br>Words: <b>en katt</b> a cat, <b>en hund</b> a dog, <b>en bok</b> a book, <b>en bil</b> a car. <b>en</b> means “a”. For now, learn each as a chunk; Lesson 3 explains why some words use en, ei or et.<br><br><b>Common mistake:</b> Norwegian says <b>Jeg er trøtt</b> (I am tired). Don’t mix up <i>er</i> (being) and <i>har</i> (owning).",
        [["I have a cat.","jeg har en katt","en katt = a cat"],["You have a dog.","du har en hund"],["She has a book.","hun har en bok"],["He has a car.","han har en bil"],["We have a dog.","vi har en hund"],["They have a cat.","de har en katt"],[E+"Jeg har en bil","i have a car"],[E+"Hun har en hund","she has a dog"],["Type the Norwegian for “has” in “She has a cat”","har"]]),
      part("Action verbs",
        "<b>lærer</b> learn(s), <b>ser</b> see(s), <b>bor</b> live(s), <b>liker</b> like(s), <b>spiser</b> eat(s). Like er and har, they never change with the subject. The “to ...” form (the <b>infinitive</b>) is <i>lære, se, bo, like, spise</i>; the present form usually adds -r. English has two ways, “I learn” and “I am learning”. Norwegian has one, <b>Jeg lærer</b>, for both.<br><br>An <b>object</b> is the thing the verb is done to. In “I see a dog”, “a dog” is the object.<br><br><b>Jeg ser en hund.</b> I see a dog.<br><b>Hun bor i Norge.</b> She lives in Norway.<br><b>Vi spiser pizza.</b> We eat pizza.<br><b>De liker fisk.</b> They like fish.<br><br>New words: <b>pizza</b>, <b>fisk</b> fish, <b>brød</b> bread.",
        [["I learn.","jeg lærer|jeg lærer"],["He sees a dog.","han ser en hund"],["She lives in Norway.","hun bor i norge"],["We eat pizza.","vi spiser pizza"],["They like fish.","de liker fisk"],["You eat bread.","du spiser brød","brød has ø"],[E+"Jeg liker pizza","i like pizza"],[E+"Hun spiser fisk","she eats fish|she is eating fish"],[E+"Vi bor i Oslo","we live in oslo|we are living in oslo"],["Type: to learn","lære","from Lesson 0"]]),
      part("Building sentences",
        "The basic order is <b>subject → verb → the rest</b>. Names work as subjects too: <b>Kari har en katt.</b> Kari has a cat.<br><br><b>Ola ser en hund.</b> Ola sees a dog.<br><b>Ola er trøtt.</b> Ola is tired.<br><b>Kari bor i Oslo.</b> Kari lives in Oslo.<br><br><b>Common mistake:</b> leaving out the verb. English “I happy” is wrong too, but it’s easy to do when you translate word by word. Norwegian needs the verb: <b>Jeg er glad</b>, not <s>Jeg glad</s>.",
        [["Kari has a cat.","kari har en katt"],["Ola sees a dog.","ola ser en hund"],["Ola is tired.","ola er trøtt"],["Kari lives in Oslo.","kari bor i oslo"],["Hi! I am Sam. I live in Norway.","hei jeg er sam jeg bor i norge"],[E+"Ola liker pizza","ola likes pizza"],[E+"Kari er glad","kari is happy"],["Which is correct: “Jeg glad” or “Jeg er glad”? Type the correct one.","jeg er glad"],[E+"Du har en bok","you have a book"]])
    ],
    practice, challenge
  };
})();
