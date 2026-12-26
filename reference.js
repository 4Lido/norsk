// Grammar reference: short tables to look things up quickly.
// The lessons' own notes are added below these on the Grammar page.
(function () {
  const { egs, rule, mistake, tbl } = window.NK;
  window.REFERENCE = [
    {
      id: "pronouns", title: "Pronouns, er and har",
      html:
        tbl(["", "Pronoun", "to be", "to have"], [
          ["I", "<b>jeg</b>", "<b>er</b>", "<b>har</b>"], ["you (one person)", "<b>du</b>", "<b>er</b>", "<b>har</b>"], ["he", "<b>han</b>", "<b>er</b>", "<b>har</b>"], ["she", "<b>hun</b>", "<b>er</b>", "<b>har</b>"],
          ["it", "<b>den</b> (en- and ei-words), <b>det</b> (et-words)", "<b>er</b>", "<b>har</b>"], ["we", "<b>vi</b>", "<b>er</b>", "<b>har</b>"], ["you (several people)", "<b>dere</b>", "<b>er</b>", "<b>har</b>"], ["they", "<b>de</b>", "<b>er</b>", "<b>har</b>"]
        ]) +
        rule("A verb never changes with the subject. <b>er</b> and <b>har</b> are the same for everyone.")
    },
    {
      id: "nouns", title: "Nouns: a, the and more than one",
      html:
        tbl(["Kind", "a…", "the…", "plural", "the (plural)"], [
          ["en-word", "<b>en hund</b>", "<b>hunden</b>", "<b>hunder</b>", "<b>hundene</b>"], ["ei-word", "<b>ei bok</b>", "<b>boka</b> (or boken)", "<b>bøker</b>", "<b>bøkene</b>"], ["et-word", "<b>et hus</b>", "<b>huset</b>", "<b>hus</b>", "<b>husene</b>"]
        ]) +
        tbl(["Plural of…", "Rule", "Example"], [
          ["most en- and ei-words", "add <b>-er</b>", "<b>hund → hunder</b>, <b>bil → biler</b>"], ["words ending in <b>-e</b>", "add <b>-r</b>", "<b>jente → jenter</b>, <b>skole → skoler</b>"], ["short et-words (one syllable)", "no change", "<b>et hus → hus</b>, <b>et bord → bord</b>"],
          ["longer et-words", "add <b>-er</b>", "<b>vindu → vinduer</b>"], ["irregular", "learn each one", "<b>mann → menn</b>, <b>bok → bøker</b>, <b>bror → brødre</b>, <b>mor → mødre</b>, <b>far → fedre</b>, <b>ku → kyr</b>"]
        ]) +
        rule("Jobs, drinks and food in general, and plurals take no article: <b>Hun er lærer.</b> <b>Jeg drikker kaffe.</b> <b>Jeg har tre katter.</b>")
    },
    {
      id: "numbers", title: "Numbers 1 to 10",
      html:
        tbl(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], [["<b>en/ei/et</b> (<b>ett</b> when counting)", "<b>to</b>", "<b>tre</b>", "<b>fire</b>", "<b>fem</b>", "<b>seks</b>", "<b>sju</b> or <b>syv</b>", "<b>åtte</b>", "<b>ni</b>", "<b>ti</b>"]]) +
        egs([["Jeg har to hunder.", "I have two dogs."], ["Det er tre bøker på bordet.", "There are three books on the table."]])
    },
    {
      id: "order", title: "Word order",
      html:
        tbl(["Kind of sentence", "Pattern", "Example"], [
          ["Statement", "subject – <b>verb</b> – (ikke) – rest", "<b>Jeg liker ikke fisk.</b>"], ["Yes/no question", "<b>verb</b> – subject – rest", "<b>Liker du fisk?</b>"], ["Question word", "question word – <b>verb</b> – subject", "<b>Hva liker du?</b>"],
          ["Time or place first", "first part – <b>verb</b> – subject – rest", "<b>I dag spiser jeg fisk.</b>"], ["Sub-clause (at, fordi, når, hvis, som)", "joiner – subject – (ikke) – <b>verb</b>", "<b>Jeg vet at han ikke er hjemme.</b>"],
          ["Sub-clause first", "sub-clause – <b>verb</b> – subject", "<b>Når jeg er trøtt, sover jeg.</b>"]
        ]) +
        rule("In a statement the verb is always the second item. <b>ikke</b>, <b>alltid</b>, <b>ofte</b>, <b>aldri</b>, <b>også</b> and <b>bare</b> go right after the verb in a main clause, and before the verb in a sub-clause.")
    },
    {
      id: "questions", title: "Question words",
      html:
        tbl(["Word", "Meaning", "Example"], [
          ["<b>hva</b>", "what", "<b>Hva heter du?</b>"], ["<b>hvem</b>", "who", "<b>Hvem er det?</b>"], ["<b>hvor</b>", "where", "<b>Hvor bor du?</b>"], ["<b>når</b>", "when", "<b>Når spiser vi?</b>"], ["<b>hvorfor</b>", "why", "<b>Hvorfor er du trøtt?</b>"],
          ["<b>hvordan</b>", "how", "<b>Hvordan har du det?</b>"], ["<b>hvor mange</b>", "how many", "<b>Hvor mange katter har du?</b>"]
        ])
    },
    {
      id: "adjectives", title: "Adjectives, this and my",
      html:
        tbl(["", "en/ei-word", "et-word", "plural"], [
          ["after <b>er</b>", "<b>stor</b>", "<b>stort</b>", "<b>store</b>"], ["a …", "<b>en stor hund</b>", "<b>et stort hus</b>", "<b>store hunder</b>"], ["the …", "<b>den store hunden</b>", "<b>det store huset</b>", "<b>de store hundene</b>"],
          ["this, these", "<b>denne hunden</b>", "<b>dette huset</b>", "<b>disse hundene</b>"], ["my", "<b>hunden min</b>, <b>boka mi</b>", "<b>huset mitt</b>", "<b>hundene mine</b>"], ["your (one person)", "<b>din</b>, <b>di</b>", "<b>ditt</b>", "<b>dine</b>"], ["our", "<b>vår</b>", "<b>vårt</b>", "<b>våre</b>"]
        ]) +
        "<p><b>hans</b> (his), <b>hennes</b> (her) and <b>deres</b> (their) never change. <b>liten</b> is irregular: <b>et lite hus</b>, <b>små hus</b>, <b>den lille katten</b>.</p>"
    },
    {
      id: "verbs", title: "Verbs",
      html:
        tbl(["Infinitive", "Present", "Note"], [
          ["å snakke", "<b>snakker</b>", "most verbs: add <b>-r</b>"], ["å gå", "<b>går</b>", "also add <b>-r</b>"], ["å være", "<b>er</b>", "irregular"], ["å ha", "<b>har</b>", "irregular"], ["å gjøre", "<b>gjør</b>", "irregular"], ["å vite", "<b>vet</b>", "irregular"], ["å si", "<b>sier</b>", "irregular"]
        ]) +
        tbl(["Modal", "Meaning", "Example"], [["<b>kan</b>", "can", "<b>Jeg kan lese.</b>"], ["<b>vil</b>", "want to", "<b>Jeg vil sove.</b>"], ["<b>må</b>", "must, have to", "<b>Jeg må jobbe.</b>"], ["<b>skal</b>", "shall, am going to", "<b>Jeg skal spille.</b>"]]) +
        rule("After a modal verb the plain verb follows, with no <b>å</b>. After <b>liker</b>, <b>elsker</b> and <b>lærer</b> you need <b>å</b>: <b>Jeg liker å lese.</b>")
    },
    {
      id: "little", title: "Small words that matter",
      html:
        tbl(["Word", "Meaning", "Word", "Meaning"], [
          ["<b>alltid</b>", "always", "<b>i</b>", "in"], ["<b>ofte</b>", "often", "<b>på</b>", "on, at"], ["<b>aldri</b>", "never", "<b>til</b>", "to"], ["<b>også</b>", "also, too", "<b>fra</b>", "from"], ["<b>bare</b>", "only, just", "<b>med</b>", "with"], ["<b>litt</b>", "a little", "<b>hjemme</b> / <b>hjem</b>", "at home / (to) home"]
        ]) +
        egs([["Jeg spiser alltid pizza.", "I always eat pizza."], ["Han spiser aldri fisk.", "He never eats fish."], ["Jeg er hjemme. Jeg går hjem.", "I am at home. I am going home."]])
    },
    {
      id: "ipa", title: "Choosing i or på",
      html:
        "<p><b>i</b> means <i>in</i>: inside something with borders. <b>på</b> means <i>on</i>, but Norwegian stretches it to cover <i>at</i>, <i>in</i>, <i>for</i> and <i>about</i> as well. English picks in, on or at by habit, and so does Norwegian, so learn the common ones as chunks.</p>" +
        tbl(["", "Used for", "Examples"], [
          ["<b>i</b>", "countries and cities", "<b>i Norge</b>, <b>i Oslo</b>"],
          ["<b>i</b>", "inside a place or thing", "<b>i huset</b>, <b>i parken</b>, <b>i bilen</b>"],
          ["<b>i</b>", "months, today, this year", "<b>i januar</b>, <b>i dag</b>, <b>i år</b>"],
          ["<b>på</b>", "on a surface", "<b>på bordet</b>, <b>på stolen</b>"],
          ["<b>på</b>", "a place where you do something", "<b>på skolen</b> (at school), <b>på jobb</b> (at work), <b>på kjøkkenet</b> (in the kitchen)"],
          ["<b>på</b>", "islands", "<b>på Island</b> (in Iceland), <b>på Svalbard</b>"],
          ["<b>på</b>", "languages", "<b>på norsk</b> (in Norwegian), <b>på engelsk</b> (in English)"],
          ["<b>på</b>", "days and parts of the day", "<b>på mandag</b> (on Monday), <b>på kvelden</b> (in the evening)"],
          ["<b>på</b>", "after some verbs", "<b>vente på</b> (wait for), <b>se på</b> (look at), <b>tenke på</b> (think about)"]
        ]) +
        egs([["Jeg bor i Norge.", "I live in Norway."], ["Jeg bor på Island.", "I live in Iceland."], ["Katten er på stolen.", "The cat is on the chair."], ["Hva heter “book” på norsk?", "What is “book” called in Norwegian?"]]) +
        mistake("<s>Jeg bor på Norge.</s> Norge is a country, and countries and cities take <b>i</b>: <b>Jeg bor i Norge.</b> Islands are the exception: <b>på Island</b>, <b>på Svalbard</b>.")
    },
    {
      id: "joining", title: "Joining sentences",
      html:
        tbl(["Joiner", "Meaning", "Word order afterwards"], [
          ["<b>og</b>, <b>men</b>, <b>eller</b>, <b>så</b>", "and, but, or, so", "unchanged"], ["<b>at</b>", "that", "subject – ikke – verb"], ["<b>fordi</b>", "because", "subject – ikke – verb"], ["<b>når</b>", "when", "subject – ikke – verb"], ["<b>hvis</b>", "if", "subject – ikke – verb"], ["<b>som</b>", "who, which, that", "verb straight after"]
        ]) +
        egs([["Jeg er trøtt, men jeg må jobbe.", "I am tired, but I have to work."], ["Jeg vet at han ikke er hjemme.", "I know that he is not at home."], ["Når jeg er trøtt, drikker jeg kaffe.", "When I am tired, I drink coffee."], ["Jeg har en hund som er stor.", "I have a dog that is big."]])
    }
  ];
})();
