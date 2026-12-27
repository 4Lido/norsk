// Lesson 8: Combining sentences
(function () {
  const { L, part, mc, wr, drill, E, N, egs, words, rule, mistake, tbl } = window.NK;
  const J = "Join with ";

  const P = [
    ["Jeg er trøtt, men jeg må jobbe.", "I am tired, but I have to work.|I am tired, but I must work."],
    ["Vil du ha kaffe eller te?", "Do you want coffee or tea?"],
    ["Jeg er trøtt, så jeg sover.", "I am tired, so I sleep.|I am tired, so I am sleeping."],
    ["Han liker pizza, og hun liker fisk.", "He likes pizza, and she likes fish."],
    ["Jeg vet at han er hjemme.", "I know that he is at home.|I know he is at home.|I know that he is home.|I know he is home."],
    ["Jeg vet at han ikke er hjemme.", "I know that he is not at home.|I know he is not at home.|I know that he is not home.|I know he is not home."],
    ["Hun sier at hun ikke har tid.", "She says that she does not have time.|She says she does not have time.|She says that she has no time.|She says she has no time."],
    ["Jeg tror at du er trøtt.", "I think that you are tired.|I think you are tired.|I believe that you are tired.|I believe you are tired."],
    ["Jeg vet at han alltid drikker kaffe.", "I know that he always drinks coffee.|I know he always drinks coffee."],
    ["Jeg sover fordi jeg er trøtt.", "I sleep because I am tired.|I am sleeping because I am tired."],
    ["Når jeg er trøtt, drikker jeg kaffe.|Jeg drikker kaffe når jeg er trøtt.", "When I am tired, I drink coffee.|I drink coffee when I am tired."],
    ["Hvis det er kaldt, går vi hjem.|Vi går hjem hvis det er kaldt.", "If it is cold, we go home.|We go home if it is cold.|If it is cold, we are going home.|We are going home if it is cold."],
    ["Jeg er hjemme fordi jeg ikke jobber i dag.", "I am at home because I am not working today.|I am at home because I do not work today.|I am home because I am not working today.|I am home because I do not work today."],
    ["Jeg har en hund som er stor.", "I have a dog that is big.|I have a dog who is big.|I have a dog which is big."],
    ["Jeg ser en mann som jobber i butikken.", "I see a man who works in the shop.|I see a man that works in the shop.|I see a man who works in the store.|I see a man that works in the store."],
    ["Hun har en katt som aldri sover.", "She has a cat that never sleeps.|She has a cat who never sleeps."],
    ["Jeg har en venn som ikke spiser fisk.", "I have a friend who does not eat fish.|I have a friend that does not eat fish."],
    ["Vet du at hun bor i Oslo?", "Do you know that she lives in Oslo?|Do you know she lives in Oslo?"],
    ["Tror du at han er hjemme?", "Do you think that he is at home?|Do you think he is at home?|Do you think that he is home?|Do you think he is home?"],
    ["Når han kommer hjem, spiser vi pizza.|Vi spiser pizza når han kommer hjem.", "When he comes home, we eat pizza.|We eat pizza when he comes home.|When he gets home, we eat pizza.|We eat pizza when he gets home."],
    ["Jeg forstår at du er trøtt.", "I understand that you are tired.|I understand you are tired."],
    ["Hvis du er hjemme i morgen, kan vi spille.|Vi kan spille hvis du er hjemme i morgen.", "If you are at home tomorrow, we can play.|We can play if you are at home tomorrow.|If you are home tomorrow, we can play.|We can play if you are home tomorrow."]
  ];

  const D = [
    ["I know that you are tired, but I have to work today.", "jeg vet at du er trøtt men jeg må jobbe i dag|jeg vet at du er trøtt men i dag må jeg jobbe"],
    ["She is at home today because she is tired.", "hun er hjemme i dag fordi hun er trøtt|i dag er hun hjemme fordi hun er trøtt"],
    ["When I am at home, I read a book and drink tea.", "når jeg er hjemme leser jeg en bok og drikker te|når jeg er hjemme leser jeg ei bok og drikker te|jeg leser en bok og drikker te når jeg er hjemme|jeg leser ei bok og drikker te når jeg er hjemme"],
    ["I have a friend who never eats pizza.", "jeg har en venn som aldri spiser pizza"],
    ["If you do not understand, I can say it again.", "hvis du ikke forstår kan jeg si det igjen|jeg kan si det igjen hvis du ikke forstår"],
    ["I think that he works in a shop, but I do not know.", "jeg tror at han jobber i en butikk men jeg vet ikke"],
    ["The man who lives here has a big dog.", "mannen som bor her har en stor hund"],
    ["We are going to eat pizza when the children come home.", "vi skal spise pizza når barna kommer hjem|når barna kommer hjem skal vi spise pizza|vi skal spise pizza når barnene kommer hjem|når barnene kommer hjem skal vi spise pizza"],
    ["She says that she always drinks coffee, but I know that she also drinks tea.", "hun sier at hun alltid drikker kaffe men jeg vet at hun også drikker te"],
    ["Do you know that I am learning Norwegian?", "vet du at jeg lærer norsk"],
    ["I am happy because the dog is not tired.", "jeg er glad fordi hunden ikke er trøtt"]
  ];

  const practice = [
    ...drill(P),
    ...L([
      [J + "“fordi”: Jeg er hjemme. Jeg er trøtt.", "jeg er hjemme fordi jeg er trøtt"],
      [J + "“at”: Hun sier. Hun er ikke trøtt.", "hun sier at hun ikke er trøtt", "", "In a sub-clause ikke goes before the verb."],
      [J + "“som”: Vi har en katt. Katten er svart.", "vi har en katt som er svart"],
      [J + "“når”: Jeg drikker kaffe. Jeg er hjemme.", "jeg drikker kaffe når jeg er hjemme|når jeg er hjemme drikker jeg kaffe"],
      [J + "“hvis”: Vi går hjem. Det er kaldt.", "vi går hjem hvis det er kaldt|hvis det er kaldt går vi hjem"],
      [J + "“men”: Han er stor. Han er snill.", "han er stor men han er snill"],
      [J + "“så”: Jeg har ikke tid. Jeg går hjem.", "jeg har ikke tid så jeg går hjem"],
      [J + "“eller”: Er du hjemme? Er du på skolen?", "er du hjemme eller er du på skolen|er du hjemme eller på skolen"],
      [J + "“at”: Jeg vet. Du jobber alltid.", "jeg vet at du alltid jobber", "", "In a sub-clause alltid goes before the verb."],
      [J + "“fordi”: Han sover ikke. Han er ikke trøtt.", "han sover ikke fordi han ikke er trøtt"]
    ]),
    mc("Which is correct for “I know that you are not tired”?", "Jeg vet at du ikke er trøtt", ["Jeg vet at du er ikke trøtt", "Jeg vet du at ikke er trøtt", "Jeg vet at ikke du er trøtt"], "In a sub-clause ikke goes before the verb."),
    mc("Which is correct for “If it is cold, I go home”?", "Hvis det er kaldt, går jeg hjem", ["Hvis det er kaldt, jeg går hjem", "Hvis det kaldt er, går jeg hjem", "Hvis det er kaldt, hjem går jeg"], "After a first sub-clause the verb of the main clause comes next."),
    mc("Which word fits: “Jeg har en bil ___ er rød”?", "som", ["at", "fordi", "hvis"], "som = who, which or that."),
    mc("Which word fits: “Jeg vet ___ du er hjemme”?", "at", ["som", "hvis", "men"], "at = that."),
    mc("Which word fits: “Jeg sover ___ jeg er trøtt”?", "fordi", ["så", "eller", "som"], "fordi = because."),
    mc("Which word fits: “Jeg er trøtt, ___ jeg sover”?", "så", ["fordi", "hvis", "at"], "så = so, and it shows a result.")
  ];

  const challenge = [
    ...L(D.map(([e, n]) => [N + e, n])),
    ...L([
      ["Fix the sentence: Jeg vet at han kommer ikke i morgen.", "jeg vet at han ikke kommer i morgen", "", "In a sub-clause ikke goes before the verb."],
      ["Fix the sentence: Når jeg er hjemme, jeg leser en bok.", "når jeg er hjemme leser jeg en bok|når jeg er hjemme leser jeg ei bok", "", "After a first sub-clause the verb comes next, then the subject."],
      ["Fix the sentence: Hun har en hund som den er stor.", "hun har en hund som er stor", "", "som is already the subject, so do not add another one."],
      ["Fix the sentence: Hvis du er trøtt, du kan sove.", "hvis du er trøtt kan du sove", "", "After a first sub-clause the verb comes next."]
    ]),
    wr("Write 4 sentences about why you are learning Norwegian. Use fordi once and at once.",
      ["Jeg lærer norsk fordi jeg liker norsk musikk.", "Jeg vet at jeg må lese hver dag.", "Hvis jeg har tid, skriver jeg hver dag.", "Jeg er glad når jeg forstår."], "fordi jeg…, at jeg… (ikke goes before the verb)."),
    wr("Write 4 sentences about a friend or a pet. Use som once, men once, and når or hvis once.",
      ["Jeg har en venn som bor i Oslo.", "Han er snill, men han jobber hver dag.", "Når han er hjemme, spiller vi spill.", "Hvis han har tid, kommer han i morgen."], "After a first når or hvis clause the verb comes next.")
  ];

  window.LESSON8 = {
    learn: [
      part("And, but, or, so",
        "<p>You know <b>og</b> (and) and <b>men</b> (but). Two more small words join sentences:</p>" +
        words([["eller", "or"], ["så", "so, then"]]) +
        egs([["Jeg er trøtt, men jeg må jobbe.", "I am tired, but I have to work."], ["Vil du ha kaffe eller te?", "Do you want coffee or tea?"], ["Jeg er trøtt, så jeg sover.", "I am tired, so I sleep."], ["Han liker pizza, og hun liker fisk.", "He likes pizza, and she likes fish."], ["Hun er hjemme, men han er på skolen.", "She is at home, but he is at school."]]) +
        rule("<b>og</b>, <b>men</b>, <b>eller</b> and <b>så</b> join two complete sentences, and <b>neither sentence changes</b>. Each one keeps the normal order: subject, verb, <b>ikke</b>. Write a comma before <b>men</b> and <b>så</b>.") +
        "<p>When both parts share the same subject, you can say it once: <b>Jeg leser og skriver</b>. <b>Jeg kjøper brød og melk</b>.</p>" +
        "<p>One more use to know: when <b>så</b> starts a sentence and means “then”, it is a time word, so the verb comes right after it: <b>Så spiser vi.</b> (Then we eat.)</p>",
        [["Type: or", "eller"], ["Type: so (as a result)", "så"], [N + "I am tired, but I have to work.", "jeg er trøtt men jeg må jobbe"], [N + "Do you want coffee or tea?", "vil du ha kaffe eller te"], [N + "I am tired, so I sleep.", "jeg er trøtt så jeg sover"],
         [N + "He likes pizza, and she likes fish.", "han liker pizza og hun liker fisk"], [N + "She is at home, but he is at school.", "hun er hjemme men han er på skolen"], [N + "Is the car red or blue?", "er bilen rød eller blå"],
         [N + "I do not have time, so I do not buy food.", "jeg har ikke tid så jeg kjøper ikke mat"], [N + "I read and write every day.", "jeg leser og skriver hver dag"],
         [E + "Vil du sove eller spise?", "do you want to sleep or eat|would you like to sleep or eat"], [E + "Jeg er hjemme, men han jobber", "i am at home but he works|i am at home but he is working|i am home but he works|i am home but he is working"],
         [E + "Hunden er stor, men katten er liten", "the dog is big but the cat is small"], [E + "Det er kaldt, så jeg er hjemme", "it is cold so i am at home|it is cold so i am home"],
         mc("Choose the best word: “Jeg vil sove, ___ jeg må jobbe”.", "men", ["eller", "så", "at"], "I want to sleep, but I have to work."), mc("Which word means “so” (as a result)?", "så", ["men", "eller", "fordi"], "Så shows a result.")]),

      part("Main clauses and sub-clauses: at",
        "<p>A <i>clause</i> is a group of words with a subject and a verb. A <i>main clause</i> can stand alone: <b>Han er hjemme.</b> A <i>sub-clause</i> cannot, because it depends on another clause. It starts with a small word such as <b>at</b> (that), <b>fordi</b>, <b>når</b>, <b>hvis</b> or <b>som</b>.</p>" +
        tbl(["", "Main clause", "Sub-clause"], [["Order", "subject – verb – <b>ikke</b>", "joiner – subject – <b>ikke</b> – verb"], ["Example", "<b>Han er ikke hjemme.</b>", "<b>at han ikke er hjemme</b>"], ["Stands alone?", "yes", "no"]]) +
        "<p>The first sub-clause word is <b>at</b>. You use it after verbs like <b>vite</b> (know), <b>si</b> (say), <b>tro</b> (think, believe) and <b>forstå</b> (understand):</p>" +
        egs([["Jeg vet at han er hjemme.", "I know that he is at home."], ["Jeg vet at han ikke er hjemme.", "I know that he is not at home."], ["Hun sier at hun ikke har tid.", "She says that she does not have time."], ["Jeg tror at du er trøtt.", "I think that you are tired."], ["Jeg vet at han alltid drikker kaffe.", "I know that he always drinks coffee."], ["Hun sier at de aldri spiser fisk.", "She says that they never eat fish."]]) +
        rule("In a sub-clause, <b>ikke</b> and the little adverbs (<b>alltid</b>, <b>ofte</b>, <b>aldri</b>, <b>også</b>, <b>bare</b>) go <b>before the verb</b>. In a main clause they go after it.") +
        "<p>In everyday speech Norwegians often leave out <b>at</b>: <b>Jeg tror han er hjemme</b>. Here we always keep it, so you can see the rule clearly.</p>" +
        mistake("Using main clause order after <b>at</b>: <s>Jeg vet at han er ikke hjemme</s>. Say <b>Jeg vet at han ikke er hjemme</b>."),
        [["Type: that (as in I know that…)", "at"], [N + "I know that he is at home.", "jeg vet at han er hjemme"], [N + "I know that he is not at home.", "jeg vet at han ikke er hjemme", "", "In a sub-clause ikke goes before the verb."],
         [N + "She says that she does not have time.", "hun sier at hun ikke har tid"], [N + "I think that you are tired.", "jeg tror at du er trøtt"], [N + "I understand that you are tired.", "jeg forstår at du er trøtt"],
         [N + "I know that he always drinks coffee.", "jeg vet at han alltid drikker kaffe"], [N + "She says that they never eat fish.", "hun sier at de aldri spiser fisk"], [N + "He knows that I do not speak Norwegian.", "han vet at jeg ikke snakker norsk"],
         [N + "Do you know that she lives in Oslo?", "vet du at hun bor i oslo"], [N + "Do you think that he is at home?", "tror du at han er hjemme"],
         [E + "Jeg vet at du jobber", "i know that you work|i know that you are working|i know you work|i know you are working"], [E + "Hun sier at hun ikke er trøtt", "she says that she is not tired|she says she is not tired"],
         [E + "Vi tror at han bor i Oslo", "we think that he lives in oslo|we think he lives in oslo|we believe that he lives in oslo|we believe he lives in oslo"],
         ["Fix the sentence: Jeg vet at han er ikke hjemme.", "jeg vet at han ikke er hjemme", "", "In a sub-clause ikke goes before the verb."], ["Fix the sentence: Hun sier at hun har ikke tid.", "hun sier at hun ikke har tid", "", "In a sub-clause ikke goes before the verb."],
         ["Fix the sentence: Jeg tror at han spiser aldri fisk.", "jeg tror at han aldri spiser fisk", "", "In a sub-clause aldri goes before the verb."],
         mc("Which is correct for “I know that she is not tired”?", "Jeg vet at hun ikke er trøtt", ["Jeg vet at hun er ikke trøtt", "Jeg vet hun at ikke er trøtt", "Jeg vet at ikke hun er trøtt"], "After at the order is subject, ikke, verb.")]),

      part("Because, when, if: fordi, når, hvis",
        "<p>Three more sub-clause words:</p>" +
        words([["fordi", "because"], ["når", "when"], ["hvis", "if"]]) +
        egs([["Jeg sover fordi jeg er trøtt.", "I sleep because I am tired."], ["Jeg er hjemme fordi jeg ikke jobber i dag.", "I am at home because I am not working today."], ["Jeg drikker kaffe når jeg er trøtt.", "I drink coffee when I am tired."], ["Vi går hjem hvis det er kaldt.", "We go home if it is cold."]]) +
        "<p>You already know <b>fordi</b> from answering <b>Hvorfor…?</b> Remember that <b>når</b> also starts questions (<b>Når kommer du?</b>), but here it joins clauses.</p>" +
        "<p>A sub-clause can also come <b>first</b>. Then the whole clause counts as the first part of the sentence, so the main clause that follows starts with its <b>verb</b>, and the subject comes behind it. This is the verb-second rule again.</p>" +
        tbl(["Sub-clause last", "Sub-clause first"], [["<b>Jeg drikker kaffe når jeg er trøtt.</b>", "<b>Når jeg er trøtt, drikker jeg kaffe.</b>"], ["<b>Vi går hjem hvis det er kaldt.</b>", "<b>Hvis det er kaldt, går vi hjem.</b>"]]) +
        mistake("Keeping the subject first after the comma: <s>Når jeg er trøtt, jeg drikker kaffe</s>. Say <b>Når jeg er trøtt, drikker jeg kaffe</b>."),
        [["Type: because", "fordi"], ["Type: when", "når"], ["Type: if", "hvis"], [N + "I sleep because I am tired.", "jeg sover fordi jeg er trøtt"], [N + "I drink coffee when I am tired.", "jeg drikker kaffe når jeg er trøtt|når jeg er trøtt drikker jeg kaffe"],
         [N + "We go home if it is cold.", "vi går hjem hvis det er kaldt|hvis det er kaldt går vi hjem"], [N + "I am at home because I am not working today.", "jeg er hjemme fordi jeg ikke jobber i dag"],
         [N + "When I am at home, I read a book.", "når jeg er hjemme leser jeg en bok|når jeg er hjemme leser jeg ei bok|jeg leser en bok når jeg er hjemme|jeg leser ei bok når jeg er hjemme"],
         [N + "If you are tired, you can sleep.", "hvis du er trøtt kan du sove|du kan sove hvis du er trøtt"], [N + "When he comes home, we eat.", "når han kommer hjem spiser vi|vi spiser når han kommer hjem"],
         [N + "Why are you at home? Because I am tired.", "hvorfor er du hjemme fordi jeg er trøtt"], [E + "Jeg er glad fordi jeg har en katt", "i am happy because i have a cat"],
         [E + "Hvis du er trøtt, må du sove", "if you are tired you have to sleep|if you are tired you must sleep"], [E + "Når jeg jobber, drikker jeg kaffe", "when i work i drink coffee|when i am working i drink coffee"],
         ["Make the sentence start with “Når”: Jeg sover når jeg er trøtt.", "når jeg er trøtt sover jeg", "", "After the first sub-clause the verb comes next."],
         ["Fix the sentence: Når jeg er trøtt, jeg sover.", "når jeg er trøtt sover jeg", "", "After the first sub-clause the verb comes next."], ["Fix the sentence: Hvis det er kaldt, vi går hjem.", "hvis det er kaldt går vi hjem"],
         ["Fix the sentence: Jeg er hjemme fordi jeg jobber ikke i dag.", "jeg er hjemme fordi jeg ikke jobber i dag", "", "In a sub-clause ikke goes before the verb."],
         mc("Which is correct for “When I am tired, I sleep”?", "Når jeg er trøtt, sover jeg", ["Når jeg er trøtt, jeg sover", "Når jeg trøtt er, sover jeg", "Når jeg er trøtt, sover det"], "The verb comes straight after the first sub-clause.")]),

      part("Who, which, that: som",
        "<p><b>som</b> adds information about a noun. It means “who”, “which” or “that”, and it is the <b>subject</b> of the little clause, so the verb comes straight after it.</p>" +
        egs([["Jeg har en hund som er stor.", "I have a dog that is big."], ["Jeg ser en mann som jobber i butikken.", "I see a man who works in the shop."], ["Vi har en lærer som snakker norsk og engelsk.", "We have a teacher who speaks Norwegian and English."], ["Det er en bok som er veldig god.", "It is a book that is very good."], ["Hun har en katt som aldri sover.", "She has a cat that never sleeps."], ["Jeg har en venn som ikke spiser fisk.", "I have a friend who does not eat fish."], ["Jenta som bor i Oslo er vennen min.", "The girl who lives in Oslo is my friend."]]) +
        "<p><b>som</b> clauses are sub-clauses too, so <b>ikke</b> and <b>aldri</b> go before the verb: <b>som aldri sover</b>, <b>som ikke spiser fisk</b>.</p>" +
        rule("Use one word, <b>som</b>, for who, which and that, whether the noun is a person, an animal or a thing. Do not add another subject after it.") +
        mistake("Adding a second subject: <s>en hund som den er stor</s>. The word <b>som</b> already does that job: <b>en hund som er stor</b>."),
        [["Type: who, which, that", "som"], [N + "I have a dog that is big.", "jeg har en hund som er stor"], [N + "I see a man who works in the shop.", "jeg ser en mann som jobber i butikken"], [N + "We have a teacher who speaks Norwegian.", "vi har en lærer som snakker norsk"],
         [N + "It is a book that is very good.", "det er en bok som er veldig god"], [N + "She has a cat that never sleeps.", "hun har en katt som aldri sover"], [N + "I have a friend who does not eat fish.", "jeg har en venn som ikke spiser fisk"],
         [N + "He has a car that is old.", "han har en bil som er gammel"], [N + "The girl who lives in Oslo is my friend.", "jenta som bor i oslo er vennen min|jenten som bor i oslo er vennen min"],
         [E + "Jeg har en katt som er grå", "i have a cat that is grey|i have a cat that is gray|i have a cat which is grey|i have a cat which is gray|i have a cat who is grey|i have a cat who is gray"], [E + "Mannen som jobber her er snill", "the man who works here is kind|the man that works here is kind|the man who works here is nice|the man that works here is nice"],
         [E + "Vi har en hund som aldri sover", "we have a dog that never sleeps|we have a dog who never sleeps"], ["Fix the sentence: Jeg har en hund som den er stor.", "jeg har en hund som er stor", "", "som is already the subject, so do not add another one."],
         ["Fix the sentence: Jeg har en venn som spiser ikke fisk.", "jeg har en venn som ikke spiser fisk", "", "In a sub-clause ikke goes before the verb."],
         mc("Which is correct for “a house that is old”?", "et hus som er gammelt", ["et hus som gammelt er", "et hus som det er gammelt", "et hus at er gammelt"], "som is followed straight away by the verb.")]),

      part("Building longer sentences",
        "<p>Now you can build long sentences from short ones. Choose a joiner, then check the word order:</p>" +
        tbl(["Joiner", "Kind", "Word order afterwards", "Example"], [["<b>og</b>, <b>men</b>, <b>eller</b>, <b>så</b>", "joins main clauses", "unchanged: subject – verb – ikke", "<b>Jeg er trøtt, men jeg jobber ikke.</b>"], ["<b>at</b>, <b>fordi</b>, <b>når</b>, <b>hvis</b>, <b>som</b>", "starts a sub-clause", "subject – ikke – verb", "<b>Jeg vet at du ikke jobber.</b>"]]) +
        "<p>If the sub-clause comes first, the main clause that follows starts with its verb: <b>Når jeg jobber, drikker jeg ikke kaffe.</b></p>" +
        egs([["Jeg vet at du er trøtt, men jeg må jobbe.", "I know that you are tired, but I have to work."], ["Jeg har en venn som bor i Oslo, og jeg vet at han har et stort hus.", "I have a friend who lives in Oslo, and I know that he has a big house."], ["Jeg tror at han er på skolen, men han er hjemme.", "I think that he is at school, but he is at home."]]),
        [[N + "I am tired, but I do not sleep.", "jeg er trøtt men jeg sover ikke"], [N + "I know that you are tired, but I have to work.", "jeg vet at du er trøtt men jeg må jobbe"], [N + "She is at home because she is tired.", "hun er hjemme fordi hun er trøtt"],
         [N + "I think that he is at school, but he is at home.", "jeg tror at han er på skolen men han er hjemme"], [N + "When I work, I do not drink coffee.", "når jeg jobber drikker jeg ikke kaffe|jeg drikker ikke kaffe når jeg jobber"],
         [N + "I have a friend who lives in Oslo, and I know that he has a big house.", "jeg har en venn som bor i oslo og jeg vet at han har et stort hus"], [N + "If you are at home tomorrow, we can play.", "hvis du er hjemme i morgen kan vi spille|vi kan spille hvis du er hjemme i morgen"],
         [N + "She says that she works in a shop.", "hun sier at hun jobber i en butikk"], [E + "Jeg liker pizza, men jeg spiser aldri fisk", "i like pizza but i never eat fish"],
         [E + "Jeg vet at du er hjemme fordi jeg ser bilen din", "i know that you are at home because i see your car|i know you are at home because i see your car|i know that you are home because i see your car|i know you are home because i see your car"],
         [E + "Når han kommer hjem, spiser vi pizza", "when he comes home we eat pizza|when he gets home we eat pizza"],
         [J + "“fordi”: Jeg er glad. Jeg har en katt.", "jeg er glad fordi jeg har en katt"], [J + "“at”: Jeg vet. Han er ikke hjemme.", "jeg vet at han ikke er hjemme"], [J + "“som”: Jeg har en hund. Hunden er stor.", "jeg har en hund som er stor"],
         [J + "“når”: Jeg er hjemme. Jeg leser.", "jeg leser når jeg er hjemme|når jeg er hjemme leser jeg"], [J + "“hvis”: Du er trøtt. Du kan sove.", "du kan sove hvis du er trøtt|hvis du er trøtt kan du sove"], [J + "“men”: Jeg er trøtt. Jeg jobber.", "jeg er trøtt men jeg jobber"]]),

      part("Reading: why are you learning Norwegian?",
        "<p>Read the conversation. Find the sub-clauses and look at where <b>ikke</b> and the verbs are.</p>" +
        "<div class='dialog'><p><b>Kari:</b> Hei Sam! Hvorfor lærer du norsk?</p><p><b>Sam:</b> Jeg lærer norsk fordi jeg bor i Oslo. Jeg jobber i en butikk, og jeg vil snakke norsk med vennene mine.</p>" +
        "<p><b>Kari:</b> Forstår du norsk når jeg snakker?</p><p><b>Sam:</b> Ja, jeg forstår litt. Jeg vet at du snakker bra norsk, og jeg lærer norsk hver dag.</p>" +
        "<p><b>Kari:</b> Det er bra! Jeg har en venn som snakker engelsk og norsk. Hvis du er hjemme i morgen, kan han komme.</p><p><b>Sam:</b> Ja takk! Jeg er hjemme i morgen.</p></div>",
        [["Hvorfor lærer Sam norsk? Start with “fordi”.", "fordi han bor i oslo"], ["Hvor jobber Sam? Answer with: i + noun with article.", "i en butikk"], ["Forstår Sam litt norsk? Answer with ja or nei.", "ja"],
         ["Hva snakker vennen? Answer with: engelsk og …", "engelsk og norsk"], ["Når kan vennen komme? Answer with two words.", "i morgen"], ["Er Sam hjemme i morgen? Answer with ja or nei.", "ja"],
         [N + "I learn Norwegian every day.", "jeg lærer norsk hver dag|hver dag lærer jeg norsk"], [N + "If you are at home tomorrow, he can come.", "hvis du er hjemme i morgen kan han komme|han kan komme hvis du er hjemme i morgen"],
         [N + "I know that you speak Norwegian well.", "jeg vet at du snakker bra norsk"]])
    ],
    practice, challenge
  };
})();
