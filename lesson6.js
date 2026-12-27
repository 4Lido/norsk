// Lesson 6: Adjectives and possessives
(function () {
  const { L, part, mc, wr, drill, E, N, egs, words, rule, mistake, tbl } = window.NK;
  const F = "Fill in the blank: ";

  const P = [
    ["Bilen er ny.", "The car is new."],
    ["Huset er stort.", "The house is big."],
    ["Hundene er snille.", "The dogs are kind.|The dogs are nice."],
    ["Katten min er liten.", "My cat is small."],
    ["Jeg har en stor, svart hund.", "I have a big black dog.|I have a big, black dog."],
    ["Vi bor i et lite hus.", "We live in a small house.|We are living in a small house.|We live in a little house."],
    ["Den gamle bilen er billig.", "The old car is cheap."],
    ["Det nye huset er dyrt.", "The new house is expensive."],
    ["De små barna sover.", "The small children are sleeping.|The small children sleep.|The little children are sleeping."],
    ["Jeg liker denne boka.|Jeg liker denne boken.", "I like this book."],
    ["Dette eplet er rødt.", "This apple is red."],
    ["Disse bilene er nye.", "These cars are new."],
    ["Moren min er lærer.|Mora mi er lærer.", "My mother is a teacher."],
    ["Faren hans har en stor bil.", "His father has a big car."],
    ["Huset vårt er gammelt.", "Our house is old."],
    ["Vennene mine bor i Oslo.", "My friends live in Oslo.|My friends are living in Oslo."],
    ["Hunden deres er veldig snill.", "Their dog is very kind.|Your dog is very kind.|Their dog is very nice.|Your dog is very nice."],
    ["Jeg ser den lille katten.", "I see the small cat.|I see the little cat."],
    ["Elgen er veldig stor.", "The moose is very big."],
    ["Katten hennes er grå.", "Her cat is grey.|Her cat is gray."],
    ["Barnet er trøtt.", "The child is tired."],
    ["Eplene er røde.", "The apples are red."]
  ];

  const D = [
    ["The old man has a small dog.", "den gamle mannen har en liten hund"],
    ["My house is new, but our car is old.", "huset mitt er nytt men bilen vår er gammel"],
    ["I see the red car, and I like the big house.", "jeg ser den røde bilen og jeg liker det store huset"],
    ["These children are not tired, but their dog is tired.", "disse barna er ikke trøtte men hunden deres er trøtt"],
    ["Is your cat small? No, my cat is very big.", "er katten din liten nei katten min er veldig stor"],
    ["Her house is not big, but it is very pretty.", "huset hennes er ikke stort men det er veldig pent"],
    ["The small white cat is sleeping on the big chair.", "den lille hvite katten sover på den store stolen"],
    ["What is this? This is my new phone.", "hva er dette dette er min nye telefon|hva er dette dette er den nye telefonen min"],
    ["Our teacher is old, but he is very kind.", "læreren vår er gammel men han er veldig snill"],
    ["Where are the big books? They are on my table.", "hvor er de store bøkene de er på bordet mitt"],
    ["Hi! My name is Kari, and I have two small cats.", "hei jeg heter kari og jeg har to små katter"]
  ];

  const practice = [
    ...drill(P),
    mc("Which is the correct way to say “the small cat”?", "den lille katten", ["den liten katten", "den lille katt", "lille katten"], "After den the adjective takes -e (liten becomes lille), and the noun keeps its “the” ending."),
    mc("“Bilene er ___.” Which adjective fits?", "store", ["stor", "stort", "stora"], "Plural nouns need the plural adjective, with -e."),
    mc("Which means “our house”?", "huset vårt", ["huset vår", "huset våre", "huset deres"], "Huset is an et-word, so the possessive is vårt."),
    mc("Which sentence is correct?", "Barnet er snilt", ["Barnet er snill", "Barnet er snille", "Barnet snilt er"], "Barnet is an et-word, so the adjective takes -t."),
    mc("Which means “this house”?", "dette huset", ["denne huset", "dette hus", "disse huset"], "Dette goes with et-words, and the noun keeps its “the” ending.")
  ];

  const challenge = [
    ...L(D.map(([e, n]) => [N + e, n])),
    ...L([
      ["Fix the sentence: Huset er stor.", "huset er stort", "", "Huset is an et-word, so the adjective needs -t."],
      ["Fix the sentence: Jeg har en stort hund.", "jeg har en stor hund", "", "Hund is an en-word, so the adjective keeps its basic form."],
      ["Fix the sentence: Jeg ser den stor hunden.", "jeg ser den store hunden", "", "After den the adjective takes -e."],
      ["Fix the sentence: Hunden mi er stor.", "hunden min er stor", "", "Hunden is an en-word, so the possessive is min."]
    ]),
    wr("Describe your room or your home in 4 sentences. Use at least two adjectives, one colour and one possessive.",
      ["Rommet mitt er lite, men det er pent.", "Det er et stort vindu i rommet.", "Sengen min er blå.", "Jeg har to hvite lamper."], "Remember: huset mitt, bilen min."),
    wr("Describe a person or an animal you know in 3 sentences. Use “the” with an adjective and a possessive.",
      ["Katten min er liten og grå.", "Den lille katten er veldig snill.", "Vennen min har en stor hund."], "den lille katten, vennen min...")
  ];

  window.LESSON6 = {
    learn: [
      part("Describing things with “er”",
        "<p>An <i>adjective</i> is a word that describes a noun: <i>big</i>, <i>red</i>, <i>new</i>. The easiest place to start is after <b>er</b>.</p>" +
        egs([["Bilen er stor.", "The car is big."], ["Hunden er snill.", "The dog is kind."], ["Byen er gammel.", "The city is old."], ["Stolen er dyr.", "The chair is expensive."], ["Jenta er pen.", "The girl is pretty."], ["Elgen er veldig stor.", "The moose is very big."]]) +
        words([["stor", "big"], ["liten", "small"], ["ny", "new"], ["gammel", "old"], ["god", "good"], ["pen", "pretty"], ["fin", "nice"], ["kald", "cold"], ["varm", "warm"], ["dyr", "expensive"], ["billig", "cheap"], ["lang", "long, tall"], ["kort", "short"]]) +
        words([["rød", "red"], ["blå", "blue"], ["grønn", "green"], ["gul", "yellow"], ["svart", "black"], ["hvit", "white"], ["grå", "grey"]]) +
        "<p><b>veldig</b> means <i>very</i> and goes right before the adjective: <b>veldig stor</b>.</p>" +
        rule("For en-words and ei-words (and for <b>jeg</b>, <b>du</b>, <b>han</b>, <b>hun</b>) the adjective is in its basic form. This is the form in the word lists. Other nouns need a changed form, and that is the next part."),
        [["Type: big", "stor"], ["Type: small", "liten"], ["Type: new", "ny"], ["Type: old", "gammel"], ["Type: cheap", "billig"], ["Type: expensive", "dyr"], ["Type: yellow", "gul"], ["Type: black", "svart"], ["Type: very", "veldig"],
         [N + "The car is new.", "bilen er ny"], [N + "The dog is very big.", "hunden er veldig stor"], [N + "The school is old.", "skolen er gammel"], [N + "The chair is expensive.", "stolen er dyr"],
         [E + "Katten er liten", "the cat is small"], [E + "Byen er veldig stor", "the city is very big"], [E + "Bilen er billig", "the car is cheap"]]),

      part("Adjectives agree with the noun",
        "<p>In Norwegian the adjective <b>agrees</b> with the noun, meaning its ending changes to match. After <b>er</b> there are three forms:</p>" +
        tbl(["Noun is…", "Adjective", "Example"], [["an en-word or ei-word", "basic form", "<b>Bilen er stor.</b>"], ["an et-word", "add <b>-t</b>", "<b>Huset er stort.</b>"], ["plural", "add <b>-e</b>", "<b>Bilene er store.</b> <b>Husene er store.</b>"]]) +
        "<p>The same works for pronouns: <b>Jeg er trøtt</b>, but <b>Vi er trøtte</b>. <b>Du er snill</b>, but <b>Dere er snille</b>.</p>" +
        tbl(["basic", "with et-words", "plural", "note"], [
          ["stor", "stort", "store", ""], ["ny", "nytt", "nye", "the t doubles"], ["god", "godt", "gode", ""], ["pen", "pent", "pene", ""], ["fin", "fint", "fine", ""], ["kald", "kaldt", "kalde", ""], ["varm", "varmt", "varme", ""],
          ["dyr", "dyrt", "dyre", ""], ["lang", "langt", "lange", ""], ["kort", "kort", "korte", "already ends in -t"], ["gammel", "gammelt", "gamle", "the e drops in the plural"], ["snill", "snilt", "snille", "ll becomes lt"],
          ["trøtt", "trøtt", "trøtte", "already ends in -tt"], ["rød", "rødt", "røde", ""], ["grønn", "grønt", "grønne", "nn becomes nt"], ["gul", "gult", "gule", ""], ["svart", "svart", "svarte", "already ends in -t"],
          ["hvit", "hvitt", "hvite", "the t doubles"], ["blå", "blått", "blå", "plural does not change"], ["grå", "grått", "grå", "plural does not change"], ["billig", "billig", "billige", "-ig never takes -t"], ["liten", "lite", "små", "irregular"]
        ]) +
        "<p>Do not try to memorise rules for all of these. Learn each adjective as three forms in a row: <b>stor – stort – store</b>. The gender of the noun is why you learned <b>en hund</b> and <b>et hus</b> together from the start.</p>" +
        mistake("Using the dictionary form for everything: <s>Huset er stor</s>. A house is an et-word, so say <b>Huset er stort</b>."),
        [[F + "Huset er ___. (stor)", "stort", "", "Huset is an et-word, so the adjective takes -t."], [F + "Bilen er ___. (ny)", "ny", "", "Bilen is an en-word, so the basic form stays."],
         [F + "Barnet er ___. (snill)", "snilt", "", "Barnet is an et-word: snill becomes snilt."], [F + "Bilene er ___. (stor)", "store", "", "Plural nouns need the adjective with -e."],
         [F + "Huset er ___. (ny)", "nytt", "", "Et-word: ny becomes nytt."], [F + "Hundene er ___. (snill)", "snille"], [F + "Eplet er ___. (rød)", "rødt"], [F + "Bordet er ___. (gammel)", "gammelt"],
         [F + "Husene er ___. (gammel)", "gamle", "", "In the plural the e before l drops: gamle."], [F + "Huset er ___. (grønn)", "grønt", "", "nn becomes nt."], [F + "Vi er ___. (trøtt)", "trøtte"], [F + "Boka er ___. (billig)", "billig"],
         [F + "Huset er ___. (liten)", "lite", "", "liten is irregular: lite with et-words."], [F + "Barna er ___. (liten)", "små", "", "liten is irregular: små in the plural."],
         [N + "The house is big.", "huset er stort"], [N + "The apples are red.", "eplene er røde"], [N + "The books are cheap.", "bøkene er billige"], [E + "Bordet er dyrt", "the table is expensive"], [E + "Barna er snille", "the children are kind|the children are nice"]]),

      part("Adjectives before the noun",
        "<p>Adjectives go before the noun, as in English, and they still agree:</p>" +
        tbl(["", "en-word", "et-word", "plural"], [["a big…", "<b>en stor hund</b>", "<b>et stort hus</b>", "<b>store hunder</b>, <b>store hus</b>"], ["a new…", "<b>en ny bil</b>", "<b>et nytt hus</b>", "<b>nye biler</b>"],
          ["a small…", "<b>en liten katt</b>", "<b>et lite hus</b>", "<b>små katter</b>"], ["an old…", "<b>en gammel bil</b>", "<b>et gammelt hus</b>", "<b>gamle biler</b>"], ["a red…", "<b>en rød bil</b>", "<b>et rødt eple</b>", "<b>røde biler</b>"]]) +
        egs([["Jeg har en stor hund.", "I have a big dog."], ["Hun har et nytt hus.", "She has a new house."], ["Vi har tre små barn.", "We have three small children."], ["De har to hvite katter.", "They have two white cats."], ["Jeg ser en grønn bil.", "I see a green car."]]) +
        "<p>With two or more adjectives, put them in a row: <b>en stor, svart hund</b>, or join them with <b>og</b>: <b>Hunden er stor og svart.</b></p>",
        [["Type: a big dog", "en stor hund"], ["Type: a big house", "et stort hus"], ["Type: a small cat", "en liten katt"], ["Type: a small house", "et lite hus"], ["Type: small cats", "små katter"], ["Type: a new car", "en ny bil"],
         ["Type: a new house", "et nytt hus"], ["Type: old cars", "gamle biler"], ["Type: a red apple", "et rødt eple"], ["Type: white cats", "hvite katter"],
         [N + "I have a big dog.", "jeg har en stor hund"], [N + "She has a new house.", "hun har et nytt hus"], [N + "We have three small children.", "vi har tre små barn"], [N + "They have two white cats.", "de har to hvite katter"],
         [E + "Jeg ser en grønn bil", "i see a green car"], [E + "Hun har et lite barn", "she has a small child|she has a little child"]]),

      part("“The” with an adjective",
        "<p>To say “the big dog”, Norwegian uses <b>three</b> signals: a pointing word (<b>den</b>, <b>det</b> or <b>de</b>), the adjective with <b>-e</b>, and the noun with its “the” ending.</p>" +
        tbl(["", "en/ei-word", "et-word", "plural"], [["the big…", "<b>den store hunden</b>", "<b>det store huset</b>", "<b>de store hundene</b>"], ["the small…", "<b>den lille katten</b>", "<b>det lille huset</b>", "<b>de små barna</b>"],
          ["the red…", "<b>den røde bilen</b>", "<b>det røde huset</b>", "<b>de røde bilene</b>"], ["the blue…", "<b>den blå bilen</b>", "<b>det blå huset</b>", "<b>de blå bilene</b>"], ["the old / new…", "<b>den gamle mannen</b>", "<b>det nye huset</b>", "<b>de nye bøkene</b>"]]) +
        "<p>The adjective always takes <b>-e</b> here, even with an et-word. <b>liten</b> becomes <b>lille</b> (or <b>små</b> in the plural). Here <b>den</b>, <b>det</b> and <b>de</b> mean “the”, not “it” or “they”.</p>" +
        egs([["Jeg ser den store hunden.", "I see the big dog."], ["Den lille katten sover.", "The small cat is sleeping."], ["Det nye huset er stort.", "The new house is big."], ["De små barna er hjemme.", "The small children are at home."], ["Vi bor i det lille huset.", "We live in the small house."]]) +
        "<p>Compare: <b>Hunden er stor</b> (The dog is big: basic form after <b>er</b>) and <b>den store hunden</b> (the big dog).</p>" +
        mistake("Leaving something out: <s>den stor hunden</s> needs the -e, <s>store hunden</s> needs <b>den</b>, and <s>den store hund</s> needs the noun ending."),
        [["Type: the big dog", "den store hunden"], ["Type: the big house", "det store huset"], ["Type: the big dogs", "de store hundene"], ["Type: the small cat", "den lille katten"], ["Type: the small house", "det lille huset"],
         ["Type: the small children", "de små barna|de små barnene"], ["Type: the red car", "den røde bilen"], ["Type: the new house", "det nye huset"], ["Type: the old man", "den gamle mannen"], ["Type: the blue car", "den blå bilen", "blå never changes"],
         [N + "I see the big dog.", "jeg ser den store hunden"], [N + "The small cat is sleeping.", "den lille katten sover"], [N + "We live in the small house.", "vi bor i det lille huset"], [N + "The old cars are cheap.", "de gamle bilene er billige"],
         [E + "Jeg liker den røde bilen", "i like the red car"], ["Fix the sentence: Jeg ser den stor hunden.", "jeg ser den store hunden", "", "After den the adjective takes -e."], ["Fix the sentence: Jeg ser store hunden.", "jeg ser den store hunden", "", "You still need den."]]),

      part("This and these",
        "<p><b>denne</b> (en/ei-words), <b>dette</b> (et-words) and <b>disse</b> (plural) mean <i>this</i> and <i>these</i>. The noun keeps its “the” ending.</p>" +
        egs([["denne hunden", "this dog"], ["dette huset", "this house"], ["disse hundene", "these dogs"], ["Denne bilen er ny.", "This car is new."], ["Dette huset er stort.", "This house is big."], ["Disse bøkene er billige.", "These books are cheap."], ["Dette er en bok.", "This is a book."]]) +
        "<p>With an adjective it goes between: <b>denne store hunden</b>, <b>dette store huset</b>, <b>disse store hundene</b>.</p>",
        [["Type: this dog", "denne hunden"], ["Type: this house", "dette huset"], ["Type: these cars", "disse bilene"], ["Type: this child", "dette barnet"], ["Type: these children", "disse barna|disse barnene"],
         [N + "This car is new.", "denne bilen er ny"], [N + "This house is big.", "dette huset er stort"], [N + "These books are cheap.", "disse bøkene er billige"], [N + "I like this big dog.", "jeg liker denne store hunden"],
         [E + "Dette er en bok", "this is a book"], [E + "Disse eplene er røde", "these apples are red"], mc("Which means “this house”?", "dette huset", ["denne huset", "dette hus", "disse huset"], "Dette goes with et-words.")]),

      part("Whose is it? My, your, his, her",
        "<p>These words say who owns something. Norwegian puts them <b>after</b> the noun, and the noun keeps its “the” ending: <b>hunden min</b> (literally “the dog my”).</p>" +
        tbl(["", "en-word", "ei-word", "et-word", "plural"], [["my", "<b>min</b>", "<b>mi</b> (or min)", "<b>mitt</b>", "<b>mine</b>"], ["your (one person)", "<b>din</b>", "<b>di</b> (or din)", "<b>ditt</b>", "<b>dine</b>"], ["our", "<b>vår</b>", "<b>vår</b>", "<b>vårt</b>", "<b>våre</b>"]]) +
        "<p><b>hans</b> (his), <b>hennes</b> (her) and <b>deres</b> (their, or your for several people) never change.</p>" +
        egs([["hunden min", "my dog"], ["huset mitt", "my house"], ["bilene mine", "my cars"], ["boka mi", "my book"], ["vennen din", "your friend"], ["katten hans", "his cat"], ["huset hennes", "her house"], ["bilen vår", "our car"], ["huset vårt", "our house"], ["barna våre", "our children"], ["hunden deres", "their dog"]]) +
        "<p>The possessive agrees with the noun in gender and number, so you need the noun’s gender again. Family words work the same way: <b>moren min</b>, <b>faren min</b>, <b>broren min</b>, <b>søsteren min</b>, <b>læreren min</b>.</p>" +
        egs([["Hunden min er stor.", "My dog is big."], ["Huset vårt er nytt.", "Our house is new."], ["Katten hennes er liten.", "Her cat is small."], ["Vennene mine bor i Oslo.", "My friends live in Oslo."]]) +
        mistake("<b>min</b> is not always right. <b>Huset</b> is an et-word, so it is <b>huset mitt</b>, not <s>huset min</s>."),
        [["Type: my dog", "hunden min"], ["Type: my house", "huset mitt"], ["Type: my cars", "bilene mine"], ["Type: your dog (one person)", "hunden din"], ["Type: your house (one person)", "huset ditt"], ["Type: his car", "bilen hans"],
         ["Type: her cat", "katten hennes"], ["Type: our house", "huset vårt"], ["Type: our car", "bilen vår"], ["Type: our children", "barna våre|barnene våre"], ["Type: their dog", "hunden deres"], ["Type: my mother", "moren min|mora mi"],
         [N + "My dog is big.", "hunden min er stor"], [N + "Our house is new.", "huset vårt er nytt"], [N + "Her cat is small.", "katten hennes er liten"], [N + "His friends live in Oslo.", "vennene hans bor i oslo"],
         [E + "Bilen din er rød", "your car is red"], [E + "Barna mine er hjemme", "my children are at home|my kids are at home|my children are home"],
         mc("Which means “my house”?", "huset mitt", ["huset min", "huset mi", "huset mine"], "Huset is an et-word, so mitt."), ["Fix the sentence: Huset min er stort.", "huset mitt er stort", "", "Huset is an et-word, so the possessive is mitt."]]),

      part("Putting it together",
        "<p>Read this, then answer the questions. Notice the adjectives and possessives in action.</p>" +
        "<div class='dialog'><p>Hei! Jeg heter Kari. Jeg bor i et lite, gammelt hus i Oslo. Huset mitt er rødt og veldig pent.</p><p>Jeg har en stor hund og en liten katt. Hunden min er svart. Katten min er grå, og den heter Misse.</p>" +
        "<p>Hunden er snill, men katten er ikke snill! I dag er jeg hjemme, og jeg er glad.</p></div>" +
        "<p>To ask how something is, use <b>Hvordan er…?</b> <b>Hvordan er huset?</b> <b>Det er gammelt.</b></p>",
        [["Hvor bor Kari? Answer with two words (i + the place).", "i oslo"], ["Er huset rødt? Answer with ja or nei.", "ja"], ["Hva heter katten? Answer with one word.", "misse"], ["Er hunden snill? Answer with ja or nei.", "ja"],
         ["Er katten snill? Answer with ja or nei.", "nei"], ["Er hunden svart? Answer with ja or nei.", "ja"],
         [N + "My dog is big and kind.", "hunden min er stor og snill"], [N + "Our house is new and small.", "huset vårt er nytt og lite"], [N + "The big black dog is sleeping.", "den store svarte hunden sover"],
         [N + "I have a small old car.", "jeg har en liten gammel bil"], [N + "How is the house? It is old.", "hvordan er huset det er gammelt"], [E + "Hvordan er katten din?", "how is your cat"]])
    ],
    practice, challenge
  };
})();
