// Lesson 4: Everyday vocabulary and plurals
(function () {
  const { L, part, mc, wr, drill, E, N, egs, words, rule, mistake, tbl } = window.NK;

  const P = [
    ["Jeg ser en elg.", "I see a moose.|I see an elk."],
    ["Hunden sover på kjøkkenet.", "The dog sleeps in the kitchen.|The dog is sleeping in the kitchen."],
    ["Katten er på stolen.", "The cat is on the chair."],
    ["Jeg har to katter og en hund.", "I have two cats and a dog."],
    ["Barna er på skolen.|Barnene er på skolen.", "The children are at school.|The kids are at school.|The children are at the school."],
    ["Moren er hjemme.|Mora er hjemme.", "The mother is at home.|The mother is home."],
    ["Faren er lærer.", "The father is a teacher."],
    ["Jeg liker hester.", "I like horses."],
    ["Vi bor i en by.", "We live in a city.|We live in a town.|We are living in a city.|We are living in a town."],
    ["Det er en fugl i parken.", "There is a bird in the park."],
    ["Jentene spiser epler.", "The girls eat apples.|The girls are eating apples."],
    ["Bøkene er på bordet.", "The books are on the table."],
    ["Hun har tre barn.", "She has three children.|She has three kids."],
    ["Mennene snakker norsk.", "The men speak Norwegian.|The men are speaking Norwegian."],
    ["Læreren har en telefon.", "The teacher has a phone."],
    ["Elevene lærer norsk.", "The pupils learn Norwegian.|The students learn Norwegian.|The pupils are learning Norwegian.|The students are learning Norwegian."],
    ["Jeg ser ikke bjørnen.", "I do not see the bear."],
    ["De har ikke en bil.", "They do not have a car."],
    ["Vi har ti venner.", "We have ten friends."],
    ["Hesten kan løpe.", "The horse can run."],
    ["Det er to hunder i huset.", "There are two dogs in the house."],
    ["Guttene er i parken.", "The boys are in the park."]
  ];

  const D = [
    ["I have a dog and two cats. The dog is big.", "jeg har en hund og to katter hunden er stor"],
    ["The children are at school, but the teacher is at home.", "barna er på skolen men læreren er hjemme|barnene er på skolen men læreren er hjemme"],
    ["There are three books on the table.", "det er tre bøker på bordet"],
    ["The mother is in the kitchen, and the father is in the park.", "moren er på kjøkkenet og faren er i parken|mora er på kjøkkenet og faren er i parken"],
    ["I do not see the cats, but I see the dogs.", "jeg ser ikke kattene men jeg ser hundene"],
    ["We have two cars, but we do not have a house.", "vi har to biler men vi har ikke et hus"],
    ["She is a teacher, and he is a pupil.", "hun er lærer og han er elev"],
    ["The pupils like the teacher.", "elevene liker læreren"],
    ["Five horses are in the park.", "fem hester er i parken"],
    ["The bears can run, but the moose is sleeping.", "bjørnene kan løpe men elgen sover"],
    ["Hi! There is a window in the room.", "hei det er et vindu i rommet"]
  ];

  const practice = [
    ...drill(P),
    mc("Which is the plural of “et hus”?", "hus", ["huser", "huset", "husene"], "One-syllable et-words do not change in the plural: et hus, to hus."),
    mc("How do you say “three cats”?", "tre katter", ["tre katt", "tre kattene", "tre en katter"], "After a number the noun is plural, with no article."),
    mc("Which sentence means “The man is a teacher”?", "Mannen er lærer", ["Mannen lærer er", "Mannen har lærer", "Mannen er lærere"], "Norwegian leaves out the article before a job."),
    mc("Which means “in the park”?", "i parken", ["på parken", "i park", "parken i"], "Park takes i, and the noun gets the “the” ending.")
  ];

  const challenge = [
    ...L(D.map(([e, n]) => [N + e, n])),
    ...L([
      ["Fix the sentence: Jeg har to hund.", "jeg har to hunder", "", "After a number the noun must be plural: to hunder."],
      ["Fix the sentence: Hun er en lærer.", "hun er lærer", "", "No article before a job."],
      ["Fix the sentence: Vi har tre bil.", "vi har tre biler", "", "After a number the noun must be plural."],
      ["Fix the sentence: Det er to barna i parken.", "det er to barn i parken", "", "After a number use the plain plural, not the “the” form."]
    ]),
    wr("Write 3 or 4 sentences about the room you are in right now. Use a number, a plural and at least one place word (i or på).",
      ["Det er et vindu i rommet.", "Det er to stoler og et bord.", "Jeg har en telefon og tre penner.", "Katten er på stolen."],
      "Use det er, jeg har and a number."),
    wr("Write 3 sentences about people you know: who they are and where they are.",
      ["Faren er hjemme.", "Moren er på kjøkkenet.", "Vennen er på skolen, og læreren er i parken."],
      "Use er, a person word and i, på or hjemme.")
  ];

  window.LESSON4 = {
    learn: [
      part("Animals",
        "<p>Learn every noun with its article: <b>en hund</b>, not just <b>hund</b>. The article tells you the gender, and the gender tells you how to say “the” (Lesson 3). New animals:</p>" +
        words([["en fugl", "bird", "fuglen"], ["en hest", "horse", "hesten"], ["en elg", "moose", "elgen"], ["en bjørn", "bear", "bjørnen"], ["ei ku (or en ku)", "cow", "kua or kuen"]]) +
        "<p>You already know <b>en katt</b> (katten), <b>en hund</b> (hunden) and <b>en fisk</b> (fisken). The grey word is the same noun with “the” on the end.</p>" +
        egs([["Fuglen er stor.", "The bird is big."], ["Hesten kan løpe.", "The horse can run."], ["Jeg ser en elg.", "I see a moose."], ["Bjørnen sover.", "The bear is sleeping."], ["Katten ser fuglen.", "The cat sees the bird."], ["Kua er grå.", "The cow is grey."]]) +
        mistake("Do not stack the article and the ending. <s>en fuglen</s> is wrong. Either <b>en fugl</b> (a bird) or <b>fuglen</b> (the bird)."),
        [["Type: a bird", "en fugl"], ["Type: a horse", "en hest"], ["Type: a moose", "en elg"], ["Type: a bear", "en bjørn", "bjørn has ø"],
         ["Type: a cow", "ei ku|en ku", "ku is an ei-word, but en works too"], ["Type: the bird", "fuglen"], ["Type: the horse", "hesten"],
         ["Type: the cow", "kua|kuen", "ei-words can end in -a or -en"], [N + "I see a moose.", "jeg ser en elg"], [N + "The bear is sleeping.", "bjørnen sover"],
         [N + "The cat sees a bird.", "katten ser en fugl"], [E + "Hesten kan løpe", "the horse can run"], [E + "Katten ser fuglen", "the cat sees the bird"]]),

      part("Things around you",
        "<p>Things in a room. Watch for the et-words: <b>et bord</b>, <b>et vindu</b>, <b>et glass</b>, <b>et bilde</b>.</p>" +
        words([["en stol", "chair", "stolen"], ["et bord", "table", "bordet"], ["ei seng (or en seng)", "bed", "senga or sengen"], ["en lampe", "lamp", "lampen"], ["et vindu", "window", "vinduet"],
          ["en telefon", "phone", "telefonen"], ["en penn", "pen", "pennen"], ["et glass", "glass", "glasset"], ["et bilde", "picture", "bildet"]]) +
        "<p>Nouns that already end in <b>-e</b> add only the last letter for “the”: <b>en lampe → lampen</b>, <b>et bilde → bildet</b>.</p>" +
        "<p>Where is it? <b>på</b> means <i>on</i> when something rests on a surface.</p>" +
        egs([["Telefonen er på bordet.", "The phone is on the table."], ["Pennen er på stolen.", "The pen is on the chair."], ["Lampen er på bordet.", "The lamp is on the table."], ["Jeg har et glass.", "I have a glass."]]),
        [["Type: a chair", "en stol"], ["Type: a lamp", "en lampe"], ["Type: a window", "et vindu", "vindu is an et-word"], ["Type: a phone", "en telefon"], ["Type: a pen", "en penn", "double n"],
         ["Type: a glass", "et glass"], ["Type: a picture", "et bilde"], ["Type: a bed", "ei seng|en seng"], ["Type: the window", "vinduet"], ["Type: the lamp", "lampen", "ends in -e, so add only -n"],
         [N + "The phone is on the table.", "telefonen er på bordet"], [N + "The pen is on the chair.", "pennen er på stolen"], [E + "Lampen er på bordet", "the lamp is on the table"]]),

      part("People and family",
        words([["en mann", "man", "mannen"], ["ei kvinne (or en kvinne)", "woman", "kvinna or kvinnen"], ["en gutt", "boy", "gutten"], ["ei jente (or en jente)", "girl", "jenta or jenten"], ["et barn", "child", "barnet"],
          ["en venn", "friend", "vennen"], ["ei mor (or en mor)", "mother", "mora or moren"], ["en far", "father", "faren"], ["en bror", "brother", "broren"], ["ei søster (or en søster)", "sister", "søstera or søsteren"],
          ["en lærer", "teacher", "læreren"], ["en elev", "pupil, student", "eleven"]]) +
        rule("Norwegian leaves out <b>en</b>, <b>ei</b> and <b>et</b> before a job or role. <b>Han er lærer.</b> literally says “He is teacher”. English needs “a teacher”; Norwegian does not.") +
        egs([["Han er lærer.", "He is a teacher."], ["Hun er lærer.", "She is a teacher."], ["Moren snakker norsk.", "The mother speaks Norwegian."], ["Faren ser moren.", "The father sees the mother."], ["Eleven er trøtt.", "The pupil is tired."], ["Søsteren spiser pizza.", "The sister is eating pizza."]]) +
        "<p><b>lærer</b> is both the verb “learns” and the noun “teacher”. Position tells you which: <b>Jeg lærer norsk</b> (I learn Norwegian) but <b>Hun er lærer</b> (She is a teacher).</p>",
        [["Type: a woman", "ei kvinne|en kvinne"], ["Type: a mother", "ei mor|en mor"], ["Type: a father", "en far"], ["Type: a brother", "en bror"], ["Type: a sister", "ei søster|en søster"],
         ["Type: a teacher", "en lærer"], ["Type: the teacher", "læreren"], ["Type: the pupil", "eleven", "elev + en"],
         [N + "He is a teacher.", "han er lærer", "no article before a job", "Norwegian leaves out en/ei/et before a job or role."],
         [N + "She is a teacher.", "hun er lærer", "no article before a job", "Norwegian leaves out en/ei/et before a job or role."],
         [E + "Faren ser moren", "the father sees the mother"], [E + "Eleven er trøtt", "the pupil is tired|the student is tired"], [N + "The mother speaks Norwegian.", "moren snakker norsk|mora snakker norsk"]]),

      part("Places and where things are",
        words([["en by", "city, town", "byen"], ["en skole", "school", "skolen"], ["en butikk", "shop", "butikken"], ["en park", "park", "parken"], ["et rom", "room", "rommet"], ["et kjøkken", "kitchen", "kjøkkenet"], ["et hus", "house", "huset"]]) +
        "<p><b>hjemme</b> means <i>at home</i>. It needs no extra word: <b>Faren er hjemme.</b></p>" +
        "<p><b>i</b> means <i>in</i> and <b>på</b> means <i>on</i> or <i>at</i>. English picks “in”, “on” or “at” by feel, and so does Norwegian, but not always the same way. Learn the common ones as chunks:</p>" +
        egs([["i huset", "in the house"], ["i byen", "in the city"], ["i parken", "in the park"], ["i butikken", "in the shop"], ["i rommet", "in the room"], ["på skolen", "at school"], ["på kjøkkenet", "in the kitchen"]]) +
        "<p>After <b>i</b> or <b>på</b> the noun usually takes its “the” ending. Names of places do not: <b>i Oslo</b>, <b>i Norge</b>. And an unspecific place keeps its article: <b>Vi bor i en by.</b> (We live in a city.)</p>" +
        egs([["Hunden er i huset.", "The dog is in the house."], ["Barnet er på skolen.", "The child is at school."], ["Læreren er i butikken.", "The teacher is in the shop."]]),
        [["Type: a city", "en by"], ["Type: a school", "en skole"], ["Type: a shop", "en butikk", "double k"], ["Type: a park", "en park"], ["Type: a room", "et rom"], ["Type: a kitchen", "et kjøkken", "kjøkken has ø"],
         ["Type: at home", "hjemme", "no i or på needed"], ["Type: in the park", "i parken"], ["Type: at school", "på skolen"],
         ["Type: in the kitchen", "på kjøkkenet", "", "“In the kitchen” is a fixed chunk in Norwegian: på kjøkkenet. Learn it as one piece."],
         [N + "The dog is in the house.", "hunden er i huset"], [N + "The father is at home.", "faren er hjemme"], [N + "The pupil is at school.", "eleven er på skolen"],
         [E + "Vi bor i en by", "we live in a city|we live in a town|we are living in a city|we are living in a town"]]),

      part("More than one: the plural",
        "<p>A <i>plural</i> means more than one: dogs, cars, houses. English nearly always adds -s. Norwegian has several endings, and which one you need depends on the kind of noun.</p>" +
        tbl(["Kind of noun", "Plural", "Examples"], [
          ["most en-words and ei-words", "add <b>-er</b>", "<b>hund → hunder</b>, <b>bil → biler</b>, <b>venn → venner</b>, <b>by → byer</b>"],
          ["words that end in <b>-e</b>", "add <b>-r</b>", "<b>jente → jenter</b>, <b>skole → skoler</b>, <b>eple → epler</b>"],
          ["one-syllable et-words", "no change", "<b>et hus → hus</b>, <b>et bord → bord</b>, <b>et barn → barn</b>"],
          ["longer et-words", "add <b>-er</b>", "<b>et vindu → vinduer</b>"],
          ["a few irregular words", "learn each one", "<b>mann → menn</b>, <b>bok → bøker</b>, <b>bror → brødre</b>, <b>mor → mødre</b>, <b>far → fedre</b>, <b>søster → søstre</b>, <b>ku → kyr</b>"]
        ]) +
        "<p>A <i>syllable</i> is one beat of a word: <b>hus</b> has one, <b>vindu</b> has two.</p>" +
        egs([["Jeg ser katter.", "I see cats."], ["Vi har biler.", "We have cars."], ["Barn liker pizza.", "Children like pizza."], ["Jeg liker hester.", "I like horses."], ["Menn og kvinner snakker norsk.", "Men and women speak Norwegian."]]) +
        mistake("When you talk about cats or cars in general, Norwegian uses no article: <b>Jeg ser katter</b>, not <s>jeg ser en katter</s>."),
        [["Type the plural of “en hund” (no article)", "hunder"], ["Type the plural of “en katt”", "katter"], ["Type the plural of “ei jente”", "jenter", "ends in -e: add only -r"],
         ["Type the plural of “en skole”", "skoler", "ends in -e: add only -r"], ["Type the plural of “et hus”", "hus", "one-syllable et-word: no change"],
         ["Type the plural of “et bord”", "bord", "one-syllable et-word: no change"], ["Type the plural of “et barn”", "barn", "one-syllable et-word: no change"],
         ["Type the plural of “en mann”", "menn", "irregular"], ["Type the plural of “ei bok”", "bøker", "irregular"], ["Type the plural of “et vindu”", "vinduer", "longer et-word: add -er"],
         ["Type the plural of “et eple”", "epler", "ends in -e: add only -r"],
         [N + "I see cats.", "jeg ser katter", "no article with plurals", "Plural nouns used in general (cats, cars) take no article in Norwegian."],
         [N + "We have cars.", "vi har biler"], [N + "Children like pizza.", "barn liker pizza", "barn does not change"], [E + "Jeg liker hester", "i like horses"]]),

      part("The plural with “the”",
        "<p>To say “the dogs”, add <b>-ene</b> to the plain singular word: <b>hund → hundene</b>. If the word already ends in <b>-e</b>, add <b>-ne</b>: <b>jente → jentene</b>.</p>" +
        tbl(["Singular", "the (plural)", "Notes"], [
          ["<b>hund</b>, <b>bil</b>, <b>stol</b>", "<b>hundene</b>, <b>bilene</b>, <b>stolene</b>", "plain + -ene"],
          ["<b>jente</b>, <b>skole</b>, <b>eple</b>", "<b>jentene</b>, <b>skolene</b>, <b>eplene</b>", "ends in -e: + -ne"],
          ["<b>hus</b>, <b>bord</b>, <b>vindu</b>", "<b>husene</b>, <b>bordene</b>, <b>vinduene</b>", "et-words work the same"],
          ["<b>mann</b>, <b>bok</b>, <b>bror</b>", "<b>mennene</b>, <b>bøkene</b>, <b>brødrene</b>", "irregular words follow their plural"],
          ["<b>barn</b>", "<b>barna</b> (or <b>barnene</b>)", "the common exception"]
        ]) +
        egs([["Hundene sover.", "The dogs are sleeping."], ["Barna er på skolen.", "The children are at school."], ["Bøkene er på bordet.", "The books are on the table."], ["Jeg ser bilene.", "I see the cars."], ["Jentene spiser epler.", "The girls eat apples."], ["Guttene liker hundene.", "The boys like the dogs."], ["Mennene snakker norsk.", "The men speak Norwegian."]]) +
        "<p>The verb does not change for a plural subject, just as you learned in Lesson 1: <b>Hunden sover</b>, <b>Hundene sover</b>.</p>",
        [["Type: the dogs", "hundene"], ["Type: the cars", "bilene"], ["Type: the girls", "jentene", "ends in -e: add -ne"], ["Type: the houses", "husene"], ["Type: the tables", "bordene"],
         ["Type: the men", "mennene", "irregular"], ["Type: the books", "bøkene", "irregular"], ["Type: the children", "barna|barnene"], ["Type: the apples", "eplene"],
         [N + "The dogs are sleeping.", "hundene sover"], [N + "The children are at school.", "barna er på skolen|barnene er på skolen"], [N + "The boys like the dogs.", "guttene liker hundene"],
         [E + "Bøkene er på bordet", "the books are on the table"], [E + "Jeg ser bilene", "i see the cars"]]),

      part("Counting to ten and “det er”",
        words([["ett", "1 (en, ei, et)"], ["to", "2"], ["tre", "3"], ["fire", "4"], ["fem", "5"], ["seks", "6"], ["sju (or syv)", "7"], ["åtte", "8"], ["ni", "9"], ["ti", "10"]]) +
        "<p>After a number from two upwards, use the plural with no article: <b>to hunder</b>, <b>tre katter</b>, <b>fem epler</b>. Et-words that do not change in the plural look the same as the singular: <b>seks hus</b> (six houses). For “one”, the article already says it: <b>en hund</b>. <b>ett</b> is the counting form of <b>et</b>, used when you stress “one”: <b>ett hus</b>.</p>" +
        egs([["Jeg har to hunder.", "I have two dogs."], ["Vi har tre barn.", "We have three children."], ["Hun har fem bøker.", "She has five books."]]) +
        "<p><b>Det er</b> means <i>there is</i>, <i>there are</i> or <i>it is</i>. <b>er</b> never changes, so one form covers singular and plural. <b>Her er</b> means <i>here is</i> or <i>here are</i>.</p>" +
        egs([["Det er en katt i parken.", "There is a cat in the park."], ["Det er to katter på kjøkkenet.", "There are two cats in the kitchen."], ["Det er ti elever på skolen.", "There are ten pupils at school."], ["Her er huset.", "Here is the house."], ["Her er bøkene.", "Here are the books."]]),
        [["Type: 2", "to"], ["Type: 3", "tre"], ["Type: 4", "fire"], ["Type: 5", "fem"], ["Type: 6", "seks"], ["Type: 7", "sju|syv"], ["Type: 8", "åtte", "starts with å"], ["Type: 9", "ni"], ["Type: 10", "ti"],
         [N + "Two dogs.", "to hunder"], [N + "Three cats.", "tre katter"], [N + "Five books.", "fem bøker"], [N + "I have four children.", "jeg har fire barn"],
         [N + "There are two cats in the house.", "det er to katter i huset"], [N + "Here is the house.", "her er huset"],
         [E + "Det er ti elever på skolen", "there are ten pupils at school|there are ten students at school|there are ten pupils at the school|there are ten students at the school"],
         [E + "Hun har seks hus", "she has six houses"]])
    ],
    practice, challenge
  };
})();
