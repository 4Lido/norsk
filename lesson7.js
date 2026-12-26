// Lesson 7: Present tense and common verbs
(function () {
  const { L, part, mc, wr, drill, E, N, egs, words, rule, mistake, tbl } = window.NK;
  const F = "Fill in the blank: ";
  const PT = "Present tense of ";

  const P = [
    ["Jeg leser en bok hver dag.|Jeg leser ei bok hver dag.", "I read a book every day.|I am reading a book every day."],
    ["Hun skriver en bok.|Hun skriver ei bok.", "She writes a book.|She is writing a book."],
    ["Vi drikker kaffe.", "We drink coffee.|We are drinking coffee."],
    ["Han kjøper brød og melk.", "He buys bread and milk.|He is buying bread and milk."],
    ["De jobber i en butikk.", "They work in a shop.|They work in a store.|They are working in a shop.|They are working in a store."],
    ["Jeg spiller et spill.", "I play a game.|I am playing a game."],
    ["Hører du musikken?", "Do you hear the music?|Can you hear the music?"],
    ["Hun kommer hjem i morgen.|I morgen kommer hun hjem.", "She comes home tomorrow.|She is coming home tomorrow.|She will come home tomorrow."],
    ["Jeg går hjem.", "I go home.|I am going home.|I walk home.|I am walking home."],
    ["Jeg vet ikke.", "I do not know."],
    ["Jeg forstår ikke norsk.", "I do not understand Norwegian."],
    ["Hva gjør du i dag?", "What are you doing today?|What do you do today?"],
    ["Han sier ikke nei.", "He does not say no."],
    ["Jeg tar en kaffe.", "I will have a coffee.|I take a coffee."],
    ["Barna elsker å spille.", "The children love to play.|The kids love to play.|The children love playing.|The kids love playing."],
    ["Jeg liker å lese.", "I like to read.|I like reading."],
    ["Vi lærer å snakke norsk.", "We are learning to speak Norwegian.|We learn to speak Norwegian."],
    ["Jeg drikker alltid kaffe.", "I always drink coffee."],
    ["Hun spiser aldri fisk.", "She never eats fish."],
    ["Han liker også pizza.", "He also likes pizza.|He likes pizza too."],
    ["Jeg har bare to katter.", "I only have two cats.|I have only two cats."],
    ["Jeg snakker litt norsk.", "I speak a little Norwegian."],
    ["I morgen skal jeg jobbe.|Jeg skal jobbe i morgen.", "Tomorrow I am going to work.|Tomorrow I will work.|I am going to work tomorrow.|I will work tomorrow."]
  ];

  const D = [
    ["Every day I drink coffee and read a book.", "hver dag drikker jeg kaffe og leser en bok|hver dag drikker jeg kaffe og leser ei bok|jeg drikker kaffe og leser en bok hver dag|jeg drikker kaffe og leser ei bok hver dag"],
    ["I do not understand, but I am learning to speak Norwegian.", "jeg forstår ikke men jeg lærer å snakke norsk"],
    ["Tomorrow I have to work, but today I am at home.", "i morgen må jeg jobbe men i dag er jeg hjemme|i dag er jeg hjemme men i morgen må jeg jobbe|jeg må jobbe i morgen men i dag er jeg hjemme"],
    ["She always buys bread and milk in the shop.", "hun kjøper alltid brød og melk i butikken"],
    ["We never eat fish, but we like pizza.", "vi spiser aldri fisk men vi liker pizza"],
    ["Do you often listen to music?", "hører du ofte på musikk"],
    ["My friend comes home tomorrow.", "vennen min kommer hjem i morgen|i morgen kommer vennen min hjem"],
    ["I only speak a little Norwegian.", "jeg snakker bare litt norsk"],
    ["What does she do? She works in a shop.", "hva gjør hun hun jobber i en butikk"],
    ["We are going to buy a new car and a big house.", "vi skal kjøpe en ny bil og et stort hus"],
    ["The children sleep, but the dog is running.", "barna sover men hunden løper"]
  ];

  const practice = [
    ...drill(P),
    ...L([
      ["Put “aldri” into the sentence: Jeg spiser fisk.", "jeg spiser aldri fisk", "", "aldri goes right after the verb."],
      ["Put “ofte” into the sentence: Hun drikker te.", "hun drikker ofte te", "", "ofte goes right after the verb."],
      ["Put “alltid” into the sentence: Vi spiser brød.", "vi spiser alltid brød"],
      ["Put “også” into the sentence: Jeg liker musikk.", "jeg liker også musikk"],
      ["Put “bare” into the sentence: Han har en katt.", "han har bare en katt"],
      ["Make the sentence start with “I dag”: Jeg jobber hjemme i dag.", "i dag jobber jeg hjemme", "", "The verb stays second, so it comes before jeg."],
      ["Make the sentence start with “Hver dag”: Jeg spiser pizza hver dag.", "hver dag spiser jeg pizza"],
      ["Make the sentence start with “I morgen”: Vi skal kjøpe mat i morgen.", "i morgen skal vi kjøpe mat"],
      [PT + "“å forstå”:", "forstår"], [PT + "“å skrive”:", "skriver"], [PT + "“å vite”:", "vet"], [PT + "“å gjøre”:", "gjør"], [PT + "“å si”:", "sier"], [PT + "“å høre”:", "hører"]
    ]),
    mc("Which sentence is correct for “She has to work today”?", "Hun må jobbe i dag", ["Hun må å jobbe i dag", "Hun må jobber i dag", "Hun må jobbe å i dag"], "After må (and kan, vil, skal) comes the plain verb, with no å and no -r."),
    mc("How do you say “I love to read”?", "Jeg elsker å lese", ["Jeg elsker lese", "Jeg elsker leser", "Jeg elsker å leser"], "After elsker you need å, and then the plain verb."),
    mc("Where does “aldri” go: “He never eats fish”?", "Han spiser aldri fisk", ["Han aldri spiser fisk", "Han spiser fisk aldri", "Aldri han spiser fisk"], "In a normal sentence the adverb comes right after the verb."),
    mc("Which sentence is correct for “Today I am tired”?", "I dag er jeg trøtt", ["I dag jeg er trøtt", "I dag trøtt er jeg", "Jeg i dag er trøtt"], "A sentence that starts with “I dag” still has the verb second."),
    mc("Which is the present tense of “å gjøre”?", "gjør", ["gjører", "gjorde", "gjøre"], "Gjøre is irregular: gjør."),
    mc("Which means “I go home”?", "Jeg går hjem", ["Jeg går hjemme", "Jeg gå hjem", "Jeg er hjem"], "Hjem is for movement towards home. Hjemme is for being there.")
  ];

  const challenge = [
    ...L(D.map(([e, n]) => [N + e, n])),
    ...L([
      ["Fix the sentence: Jeg liker lese bøker.", "jeg liker å lese bøker", "", "After liker you need å."],
      ["Fix the sentence: Hun aldri spiser fisk.", "hun spiser aldri fisk", "", "The verb must be second, so aldri goes after it."],
      ["Fix the sentence: I morgen jeg må jobbe.", "i morgen må jeg jobbe", "", "After “I morgen” the verb comes next."],
      ["Fix the sentence: Vi kan å spise pizza.", "vi kan spise pizza", "", "No å after kan."]
    ]),
    wr("Write 4 sentences about your day. Use “hver dag”, one of alltid, ofte or aldri, and one verb with å.",
      ["Hver dag drikker jeg kaffe.", "Jeg spiser alltid brød.", "Jeg liker å lese.", "Jeg jobber ikke i dag."], "Remember: the adverb goes right after the verb."),
    wr("Write 3 sentences about tomorrow. Use skal or må, and begin one sentence with “I morgen”.",
      ["I morgen skal jeg jobbe.", "Jeg må kjøpe mat.", "Vi skal se en film."], "After “I morgen” the verb comes second: I morgen skal jeg…")
  ];

  window.LESSON7 = {
    learn: [
      part("The present tense",
        "<p>The dictionary form of a verb is the <i>infinitive</i>. In Norwegian it usually starts with <b>å</b>: <b>å snakke</b> means “to speak”. The <i>present tense</i> tells what happens now, and for almost every verb you make it by dropping <b>å</b> and adding <b>-r</b>.</p>" +
        tbl(["Infinitive", "Present", "Meaning"], [
          ["å lese", "<b>leser</b>", "read(s)"], ["å skrive", "<b>skriver</b>", "write(s)"], ["å drikke", "<b>drikker</b>", "drink(s)"], ["å kjøpe", "<b>kjøper</b>", "buy(s)"], ["å jobbe", "<b>jobber</b>", "work(s)"],
          ["å spille", "<b>spiller</b>", "play(s)"], ["å høre", "<b>hører</b>", "hear(s)"], ["å komme", "<b>kommer</b>", "come(s)"], ["å gå", "<b>går</b>", "go(es), walk(s)"], ["å ta", "<b>tar</b>", "take(s)"],
          ["å få", "<b>får</b>", "get(s)"], ["å forstå", "<b>forstår</b>", "understand(s)"], ["å bo", "<b>bor</b>", "live(s)"], ["å tro", "<b>tror</b>", "think(s), believe(s)"]
        ]) +
        "<p>The best news is that the verb is the <b>same for every subject</b>: <b>jeg leser</b>, <b>du leser</b>, <b>han leser</b>, <b>vi leser</b>, <b>de leser</b>. There is no extra -s for he and she. Norwegian also has just one present tense, so <b>Jeg leser</b> means both “I read” and “I am reading”.</p>" +
        rule("Present tense = infinitive without å + <b>r</b>. A few common verbs are irregular and just have to be learned: <b>å være → er</b>, <b>å ha → har</b>, <b>å gjøre → gjør</b>, <b>å vite → vet</b>, <b>å si → sier</b>.") +
        mistake("Using the infinitive after a subject: <s>Han lese en bok</s>. Say <b>Han leser en bok</b>."),
        [[PT + "“å lese”:", "leser"], [PT + "“å skrive”:", "skriver"], [PT + "“å drikke”:", "drikker"], [PT + "“å kjøpe”:", "kjøper"], [PT + "“å jobbe”:", "jobber"], [PT + "“å spille”:", "spiller"],
         [PT + "“å høre”:", "hører"], [PT + "“å komme”:", "kommer"], [PT + "“å gå”:", "går"], [PT + "“å ta”:", "tar"], [PT + "“å få”:", "får"], [PT + "“å forstå”:", "forstår"],
         [PT + "“å gjøre”:", "gjør", "", "Irregular: gjør, not gjører."], [PT + "“å vite”:", "vet", "", "Irregular: vet."], [PT + "“å si”:", "sier", "", "Irregular: sier."], [PT + "“å tro”:", "tror"],
         [N + "He reads.", "han leser"], [N + "We write.", "vi skriver"], [N + "They work.", "de jobber"], [E + "Hun spiller", "she plays|she is playing"], [E + "Vi kommer", "we come|we are coming"],
         ["Fix the sentence: Hun skrive en bok.", "hun skriver en bok|hun skriver ei bok", "", "Use the present tense: skriver."]]),

      part("Things to eat, drink and do",
        "<p>Here are the new nouns for this lesson. Drinks and food in general take <b>no article</b>, just like in English: <b>Jeg drikker kaffe</b> (I drink coffee), <b>Jeg liker musikk</b> (I like music).</p>" +
        words([["en kaffe", "coffee", "kaffen"], ["en te", "tea", "teen"], ["et vann", "water", "vannet"], ["ei/en melk", "milk", "melka/melken"], ["en mat", "food", "maten"], ["en musikk", "music", "musikken"],
          ["en film", "film, movie", "filmen"], ["et spill", "game", "spillet"], ["en jobb", "job, work", "jobben"], ["ei/en tid", "time", "tida/tiden"], ["en dag", "day", "dagen"]]) +
        "<p>When you mean one cup or one portion, you can say <b>en kaffe</b>: <b>Jeg vil ha en kaffe</b> (I want a coffee). <b>vil ha</b> means “want” and is how you order things. <b>Jeg tar en kaffe</b> also means “I’ll have a coffee”.</p>" +
        egs([["Jeg drikker vann.", "I drink water."], ["Hun kjøper mat.", "She buys food."], ["Vi ser en film.", "We watch a film."], ["Han spiller et spill.", "He plays a game."], ["Jeg hører på musikk.", "I listen to music."], ["Jeg har ikke tid.", "I do not have time."]]) +
        "<p>Two verbs to watch: you <b>se</b> (see) a film, and <b>høre</b> means “hear” while <b>høre på</b> means “listen to”.</p>",
        [["Type: coffee", "kaffe"], ["Type: tea", "te"], ["Type: water", "vann"], ["Type: milk", "melk"], ["Type: food", "mat"], ["Type: music", "musikk"], ["Type: film", "film"], ["Type: game", "spill"], ["Type: job", "jobb"], ["Type: time", "tid"], ["Type: day", "dag"],
         ["Type: the water", "vannet"], ["Type: the coffee", "kaffen"], ["Type: the food", "maten"], ["Type: the film", "filmen"], ["Type: the game", "spillet"], ["Type: the day", "dagen"],
         [N + "I drink coffee.", "jeg drikker kaffe"], [N + "She drinks tea.", "hun drikker te"], [N + "We buy food.", "vi kjøper mat"], [N + "He likes music.", "han liker musikk"], [N + "I watch a film.", "jeg ser en film"], [N + "I play a game.", "jeg spiller et spill"],
         [N + "I do not have time.", "jeg har ikke tid"], [N + "I want a coffee.", "jeg vil ha en kaffe|jeg vil ha kaffe"], [E + "Jeg drikker vann", "i drink water|i am drinking water"], [E + "Vannet er kaldt", "the water is cold"],
         [E + "Jeg hører på musikk", "i listen to music|i am listening to music"], [E + "Han har en ny jobb", "he has a new job"],
         mc("Which sentence is correct for “I drink coffee every day”?", "Jeg drikker kaffe hver dag", ["Jeg drikke kaffe hver dag", "Jeg kaffe drikker hver dag", "Drikker jeg kaffe hver dag"], "Subject first, then the verb in the present tense.")]),

      part("More useful verbs, and to, from, with",
        "<p>These verbs are everywhere in Norwegian. Learn them as sets.</p>" +
        egs([["Hva gjør du?", "What are you doing?"], ["Jeg vet ikke.", "I do not know."], ["Hva sier han?", "What does he say?"], ["Hun sier ja.", "She says yes."], ["Jeg tar bilen.", "I take the car."], ["Han får en ny telefon.", "He gets a new phone."], ["Forstår du?", "Do you understand?"]]) +
        "<p>Four small words show where things move. They are very common:</p>" +
        words([["til", "to"], ["fra", "from"], ["med", "with"], ["hjem", "(to) home"]]) +
        egs([["Jeg går til skolen.", "I walk to school."], ["Hvor kommer du fra?", "Where do you come from?"], ["Jeg kommer fra Norge.", "I come from Norway."], ["Jeg spiller med vennene mine.", "I play with my friends."]]) +
        "<p><b>hjem</b> and <b>hjemme</b> are different. <b>Hjemme</b> means “at home” (where you are). <b>Hjem</b> means “(to) home” (where you are going): <b>Jeg er hjemme</b>, but <b>Jeg går hjem</b>.</p>" +
        mistake("<s>Jeg går hjemme</s> says you are walking around inside your home. To say you are going there, use <b>Jeg går hjem</b>."),
        [["Type: to", "til"], ["Type: from", "fra"], ["Type: with", "med"], ["Type: home (where you go)", "hjem"], ["Type: at home", "hjemme"], [F + "Jeg er ___. (at home)", "hjemme", "", "Hjemme is for being at home."], [F + "Jeg går ___. (home)", "hjem", "", "Hjem is for going home."],
         [N + "She comes home tomorrow.", "hun kommer hjem i morgen|i morgen kommer hun hjem"], [N + "I come from Norway.", "jeg kommer fra norge"], [N + "Where do you come from?", "hvor kommer du fra"], [N + "I walk to school.", "jeg går til skolen"],
         [N + "We go home.", "vi går hjem"], [N + "I play with my friends.", "jeg spiller med vennene mine"], [N + "What are you doing?", "hva gjør du"], [N + "What does he say?", "hva sier han"], [N + "I do not understand.", "jeg forstår ikke"],
         [N + "Do you understand?", "forstår du"], [N + "I do not know.", "jeg vet ikke"], [N + "He takes the car.", "han tar bilen"], [N + "She gets a new phone.", "hun får en ny telefon"],
         [E + "Jeg vet ikke", "i do not know"], [E + "Han sier nei", "he says no"], [E + "Hun går hjem", "she goes home|she is going home|she walks home|she is walking home"]]),

      part("Verbs together: å and the modals",
        "<p>When two verbs come together, the second one is in the infinitive. It depends on the first verb whether you need <b>å</b>:</p>" +
        tbl(["After…", "You use", "Example"], [["<b>liker</b>, <b>elsker</b>, <b>lærer</b>", "<b>å</b> + infinitive", "<b>Jeg liker å lese.</b> <b>Hun elsker å spise.</b>"], ["<b>kan</b>, <b>vil</b>, <b>må</b>, <b>skal</b>", "infinitive only, <b>no å</b>", "<b>Jeg kan lese.</b> <b>Han vil sove.</b>"]]) +
        egs([["Vi lærer å snakke norsk.", "We are learning to speak Norwegian."], ["Jeg kan snakke norsk.", "I can speak Norwegian."], ["Du må jobbe i dag.", "You have to work today."], ["Vi skal spille.", "We are going to play."], ["Hun vil bo i Oslo.", "She wants to live in Oslo."]]) +
        "<p>The four modal verbs mean: <b>kan</b> = can, <b>vil</b> = want to, <b>må</b> = must or have to, <b>skal</b> = shall or am going to (a plan). The modal verb itself never changes: it is <b>kan</b> for every subject.</p>" +
        mistake("<s>Jeg kan å lese</s> has an extra å, and <s>Jeg liker lese</s> is missing one. The modals never take å, but verbs like liker always do."),
        [[N + "I like to read.", "jeg liker å lese"], [N + "She loves to eat.", "hun elsker å spise"], [N + "We are learning to speak Norwegian.", "vi lærer å snakke norsk"], [N + "I can speak Norwegian.", "jeg kan snakke norsk"], [N + "He wants to sleep.", "han vil sove"],
         [N + "You have to work today.", "du må jobbe i dag|i dag må du jobbe"], [N + "We are going to play.", "vi skal spille"], [N + "I have to go home.", "jeg må gå hjem"], [N + "She is going to buy food.", "hun skal kjøpe mat"], [N + "They love music.", "de elsker musikk"],
         [F + "Jeg liker ___ lese. (å or nothing)", "å", "", "After liker you need å."], [E + "Jeg elsker å spille spill", "i love to play games|i love playing games"], [E + "Hun må jobbe", "she has to work|she must work"], [E + "Skal du kjøpe en bil?", "are you going to buy a car|will you buy a car"],
         [E + "Vil du spise?", "do you want to eat|would you like to eat"], ["Fix the sentence: Jeg kan å lese.", "jeg kan lese", "", "No å after kan."], ["Fix the sentence: Jeg liker lese.", "jeg liker å lese", "", "After liker you need å."], ["Fix the sentence: Han vil sover.", "han vil sove", "", "After vil the verb is in its plain form: sove."],
         mc("Which is correct for “I can read”?", "Jeg kan lese", ["Jeg kan å lese", "Jeg kan leser", "Jeg kan lese å"], "A modal verb is followed by the plain verb."), mc("Which is correct for “She loves to eat”?", "Hun elsker å spise", ["Hun elsker spise", "Hun elsker spiser", "Hun elsker å spiser"], "After elsker you need å and the plain verb.")]),

      part("How often? alltid, ofte, aldri, også, bare, litt",
        "<p>These small words change the meaning of a sentence a lot:</p>" +
        words([["alltid", "always"], ["ofte", "often"], ["aldri", "never"], ["også", "also, too"], ["bare", "only, just"], ["litt", "a little"]]) +
        "<p>In a normal sentence they go <b>straight after the verb</b>, in the same place as <b>ikke</b>:</p>" +
        egs([["Jeg spiser alltid pizza.", "I always eat pizza."], ["Hun drikker ofte kaffe.", "She often drinks coffee."], ["Han spiser aldri fisk.", "He never eats fish."], ["Jeg liker også pizza.", "I also like pizza."], ["Vi har bare to katter.", "We only have two cats."], ["Jeg snakker litt norsk.", "I speak a little Norwegian."]]) +
        "<p>In a question the verb comes first and the little word comes after the subject: <b>Spiser du ofte pizza?</b> <b>Drikker du alltid kaffe?</b></p>" +
        rule("<b>aldri</b> already means “not ever”, so you never need <b>ikke</b> with it. Say <b>Jeg spiser aldri fisk</b>, not <s>Jeg spiser ikke aldri fisk</s>.") +
        mistake("Putting the adverb in front of the verb, as in English: <s>Jeg aldri spiser fisk</s>. In Norwegian the verb has to be second."),
        [["Type: always", "alltid"], ["Type: often", "ofte"], ["Type: never", "aldri"], ["Type: also", "også"], ["Type: only", "bare"], ["Type: a little", "litt"],
         [N + "I always eat pizza.", "jeg spiser alltid pizza"], [N + "She often drinks coffee.", "hun drikker ofte kaffe"], [N + "He never eats fish.", "han spiser aldri fisk"], [N + "I also like pizza.", "jeg liker også pizza"], [N + "We only have two cats.", "vi har bare to katter"],
         [N + "I speak a little Norwegian.", "jeg snakker litt norsk"], [N + "Do you often eat pizza?", "spiser du ofte pizza"], [N + "Do you always drink coffee?", "drikker du alltid kaffe"], [N + "They never sleep.", "de sover aldri"],
         [E + "Jeg leser ofte", "i often read|i read often"], [E + "Han er alltid trøtt", "he is always tired"], [E + "Hun jobber også hjemme", "she also works at home|she works at home too|she is also working at home|she is working at home too"],
         ["Fix the sentence: Jeg aldri spiser fisk.", "jeg spiser aldri fisk", "", "The verb must be second, so aldri goes after it."], ["Fix the sentence (you mean “never”): Han spiser ikke aldri pizza.", "han spiser aldri pizza", "", "Aldri already means not ever, so ikke is not needed."]]),

      part("When? Hver dag, i dag, i morgen",
        "<p>Time words can go at the end of a sentence, or at the beginning. If you put one first, the <b>verb stays second</b> and the subject moves behind it. You saw this rule in Lesson 5.</p>" +
        tbl(["Normal order", "Time word first"], [["<b>Jeg drikker kaffe hver dag.</b>", "<b>Hver dag drikker jeg kaffe.</b>"], ["<b>Jeg jobber hjemme i dag.</b>", "<b>I dag jobber jeg hjemme.</b>"], ["<b>Jeg skal kjøpe mat i morgen.</b>", "<b>I morgen skal jeg kjøpe mat.</b>"]]) +
        "<p>Both orders are correct and mean the same. Starting with the time word puts the focus on <i>when</i>. Words like <b>ikke</b> still go after the subject: <b>I dag jobber jeg ikke.</b></p>" +
        mistake("Leaving the subject in front of the verb: <s>I dag jeg jobber hjemme</s>. Say <b>I dag jobber jeg hjemme</b>."),
        [["Make the sentence start with “I dag”: Jeg jobber hjemme i dag.", "i dag jobber jeg hjemme", "", "The verb stays second, so it comes before jeg."], ["Make the sentence start with “Hver dag”: Jeg spiser pizza hver dag.", "hver dag spiser jeg pizza"],
         ["Make the sentence start with “I morgen”: Jeg skal jobbe i morgen.", "i morgen skal jeg jobbe"],
         [N + "Every day I read a book.", "hver dag leser jeg en bok|hver dag leser jeg ei bok|jeg leser en bok hver dag|jeg leser ei bok hver dag"], [N + "Today I am at home.", "i dag er jeg hjemme|jeg er hjemme i dag"],
         [N + "Tomorrow we are going to buy a car.", "i morgen skal vi kjøpe en bil|vi skal kjøpe en bil i morgen"], [N + "Today I do not work.", "i dag jobber jeg ikke|jeg jobber ikke i dag"], [N + "Every day we eat bread.", "hver dag spiser vi brød|vi spiser brød hver dag"],
         [N + "Tomorrow she is coming home.", "i morgen kommer hun hjem|hun kommer hjem i morgen"], [E + "I morgen går vi hjem", "tomorrow we go home|tomorrow we are going home|tomorrow we will go home|we go home tomorrow|we are going home tomorrow"],
         [E + "Hver dag drikker han te", "every day he drinks tea|he drinks tea every day"], ["Fix the sentence: I dag jeg er trøtt.", "i dag er jeg trøtt", "", "After “I dag” the verb comes second."], ["Fix the sentence: Hver dag jeg spiller et spill.", "hver dag spiller jeg et spill"],
         ["Fix the sentence: I morgen jeg skal jobbe.", "i morgen skal jeg jobbe"], mc("Which sentence is correct for “Tomorrow Per is coming”?", "I morgen kommer Per", ["I morgen Per kommer", "Per i morgen kommer", "I morgen kommer Per ikke"], "After “I morgen” the verb comes next, then the subject.")]),

      part("Phrases every learner needs",
        "<p>You are learning a language, so these sentences will be useful right away:</p>" +
        egs([["Jeg forstår ikke.", "I do not understand."], ["Jeg forstår litt norsk.", "I understand a little Norwegian."], ["Jeg snakker litt norsk.", "I speak a little Norwegian."], ["Snakker du engelsk?", "Do you speak English?"], ["Kan du si det igjen?", "Can you say it again?"], ["Hva betyr hund?", "What does hund mean?"], ["Jeg lærer å snakke norsk.", "I am learning to speak Norwegian."]]) +
        words([["igjen", "again"], ["å bety → betyr", "to mean → means"]]) +
        "<p>To ask what something is called, use <b>Hva heter … på norsk?</b> (What is … called in Norwegian?). It is the same verb <b>heter</b> as in <b>Jeg heter Sam</b>.</p>",
        [[N + "I do not understand.", "jeg forstår ikke"], [N + "I understand a little Norwegian.", "jeg forstår litt norsk"], [N + "I speak a little Norwegian.", "jeg snakker litt norsk"], [N + "Do you speak English?", "snakker du engelsk"], [N + "Can you say it again?", "kan du si det igjen"],
         [N + "What does hund mean?", "hva betyr hund"], [N + "I am learning to speak Norwegian.", "jeg lærer å snakke norsk"], ["Type: again", "igjen"], [PT + "“å bety”:", "betyr"],
         [E + "Jeg forstår ikke", "i do not understand"], [E + "Kan du snakke engelsk?", "can you speak english|do you speak english"], [E + "Hva betyr kaffe?", "what does coffee mean|what does kaffe mean"], [E + "Kan du si det igjen?", "can you say it again|could you say it again"],
         [F + "Hva ___ “book” på norsk? (is called)", "heter", "", "Heter is the verb in Jeg heter Sam, and it also asks what a word is called."]]),

      part("Reading: a day with Nora",
        "<p>Read this text. Notice the present tense, the little adverbs and the time words.</p>" +
        "<div class='dialog'><p>Hei! Jeg heter Nora, og jeg bor i Oslo. Jeg jobber i en butikk. Hver dag drikker jeg kaffe, og jeg går til jobben.</p>" +
        "<p>I dag jobber jeg ikke. I dag er jeg hjemme. Jeg leser en bok, og jeg hører på musikk. Jeg liker norsk musikk!</p>" +
        "<p>I morgen kommer vennen min Per. Vi skal spise pizza og se en film. Per snakker bare engelsk, men han lærer å snakke norsk.</p></div>",
        [["Hvor bor Nora? Answer with two words (i + the city).", "i oslo|oslo"], ["Hva drikker Nora hver dag? Answer with one word.", "kaffe"], ["Jobber Nora i dag? Answer with ja or nei.", "nei"], ["Hvor er Nora i dag? Answer with one word.", "hjemme"],
         ["Hvem kommer i morgen? Answer with one word.", "per"], ["Hva skal de spise? Answer with one word.", "pizza"], ["Snakker Per norsk? Answer with ja or nei.", "nei"], ["Hva lærer Per å gjøre? Answer with: å + verb + language.", "å snakke norsk|snakke norsk"],
         [N + "Every day I read a book and drink coffee.", "hver dag leser jeg en bok og drikker kaffe|hver dag leser jeg ei bok og drikker kaffe|jeg leser en bok og drikker kaffe hver dag|jeg leser ei bok og drikker kaffe hver dag"],
         [N + "Today I am listening to music.", "i dag hører jeg på musikk|jeg hører på musikk i dag"], [N + "Tomorrow my friend is coming.", "i morgen kommer vennen min|vennen min kommer i morgen"]])
    ],
    practice, challenge
  };
})();
