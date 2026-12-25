(function () {
  const C = [["i am","i'm|im"],["you are","you're|youre"],["he is","he's|hes"],["she is","she's|shes"],["we are","we're|were"],["they are","they're|theyre"],["it is","it's|its"],["cannot","can't|cant|can not"],["do not","don't|dont"],["does not","doesn't|doesnt"],["is not","isn't|isnt"],["are not","aren't|arent"]];
  const ex = a => { const o = a.split("|"); [...o].forEach(s => C.forEach(([f,t]) => { if (s.toLowerCase().includes(f)) t.split("|").forEach(v => o.push(s.toLowerCase().replace(f, v))); })); return o; };
  const L = list => list.map(([q,a,h]) => ({ q, a: ex(a), h: h || "" }));
  const part = (t, x, list) => ({ t, x, qs: L(list) });
  const E = "Translate to English: ", N = "Translate to Norwegian: ", A = "Type the article: ", D = "Add “the”: ";

  const P = [
    ["Jeg ser hunden.","I see the dog."], ["Katten er søt.","The cat is cute."], ["Huset er i Oslo.","The house is in Oslo."],
    ["Mannen har en bil.","The man has a car."], ["Jenta liker pizza.|Jenten liker pizza.","The girl likes pizza."],
    ["Barnet spiser et eple.","The child eats an apple.|The child is eating an apple."], ["Gutten har en hund.","The boy has a dog."],
    ["Jeg har en hund, og hunden er stor.","I have a dog, and the dog is big."], ["Vi bor i et hus.","We live in a house.|We are living in a house."],
    ["Du har et bord.","You have a table."], ["Hun ser døra.|Hun ser døren.","She sees the door."], ["Bilen er rød.","The car is red."],
    ["Jeg liker boka.|Jeg liker boken.","I like the book."], ["Mannen kan ikke løpe.","The man cannot run."],
    ["Barnet vil ha et eple.","The child wants an apple.|The child wants to have an apple."], ["Du har en venn.","You have a friend."],
    ["Gutten er glad, men jenta er trøtt.|Gutten er glad, men jenten er trøtt.","The boy is happy, but the girl is tired."]
  ];
  const practice = [
    ...L(P.map(([n,e]) => [N + e.split("|")[0], n, "Starts with: " + n.split(" ")[0]])),
    ...L(P.filter((_, i) => i % 2 === 0).map(([n,e]) => [E + n.split("|")[0], e]))
  ];

  const Dd = [
    ["I have a cat and a dog. The cat is cute.","jeg har en katt og en hund katten er søt"],
    ["The man sees a house. The house is in Norway.","mannen ser et hus huset er i norge"],
    ["She has a book, but she does not have a table.","hun har ei bok men hun har ikke et bord|hun har en bok men hun har ikke et bord"],
    ["The boy wants an apple, but the girl wants pizza.","gutten vil ha et eple men jenta vil ha pizza|gutten vil ha et eple men jenten vil ha pizza"],
    ["I have a car, and it is red.","jeg har en bil og den er rød"], ["We have a house, and it is in Oslo.","vi har et hus og det er i oslo"],
    ["The child cannot run, but the dog can run.","barnet kan ikke løpe men hunden kan løpe"],
    ["Hi! The dog is big, but the cat is cute.","hei hunden er stor men katten er søt"],
    ["You see the girl, and she is happy.","du ser jenta og hun er glad|du ser jenten og hun er glad"],
    ["I see a dog. It is grey.","jeg ser en hund den er grå"]
  ];
  const challenge = [
    ...L(Dd.map(([e,n]) => [N + e, n])),
    ...L([["Fix the sentence: Jeg har en hus.","jeg har et hus"],["Fix the sentence: Jeg har en barn.","jeg har et barn"],["Fix the sentence (you mean “the dog”): Jeg ser en hunden.","jeg ser hunden"],["Fix the sentence: Jeg har et hus, og den er i Oslo.","jeg har et hus og det er i oslo"]])
  ];

  window.LESSON3 = {
    learn: [
      part("Nouns and their gender",
        "A <b>noun</b> is a naming word: a person, animal, thing or place (<i>dog, house, Oslo</i>). Every Norwegian noun has a <b>gender</b>, a category that decides which little words and endings go with it. There are three: <b>masculine</b> (<b>en</b>), <b>feminine</b> (<b>ei</b>) and <b>neuter</b> (<b>et</b>). All three mean “a” or “an”.<br><br><b>en hund</b> a dog<br><b>ei jente</b> a girl<br><b>et hus</b> a house<br><br>Why does it matter? Gender changes the article now, and later the endings and the word for “it”.<br><br><b>Bokmål quirk:</b> feminine nouns can also take <b>en</b> (<b>en jente</b> is correct too), so many people treat Norwegian as having two genders: en-words and et-words. You still need to recognise <b>ei</b>, and the exercises accept either for feminine words.<br><br><b>Rule one:</b> never learn a noun alone. Learn <i>en hund</i>, not <i>hund</i>. At this stage there are few reliable tricks, so the article travels with the word.",
        [[A+"___ hund (a dog)","en","hund is an en-word"],[A+"___ hus (a house)","et","hus is an et-word"],[A+"___ katt (a cat)","en"],[A+"___ barn (a child)","et"],[A+"___ jente (a girl). Use the feminine one.","ei|en","feminine = ei (en also works)"],[A+"___ eple (an apple)","et"],[A+"___ bil (a car)","en"],[A+"___ dør (a door). Use the feminine one.","ei|en","dør has ø"],[A+"___ bord (a table)","et"]]),
      part("Your first nouns",
        "<b>en-words:</b> <b>en gutt</b> a boy, <b>en mann</b> a man, <b>en venn</b> a friend, <b>en bil</b> a car, <b>en fisk</b> a fish<br><b>ei-words</b> (or en): <b>ei jente</b> a girl, <b>ei bok</b> a book, <b>ei dør</b> a door<br><b>et-words:</b> <b>et hus</b> a house, <b>et barn</b> a child, <b>et eple</b> an apple, <b>et land</b> a country, <b>et bord</b> a table, <b>et brød</b> a loaf of bread<br><br>Earlier you met <b>en bok</b>. That was right: <b>bok</b> is feminine, and feminine words can take <b>en</b>.<br><br><b>Common mistake:</b> using the English article as a guide. “A child” has no connection to the gender of <i>barn</i>. The gender belongs to the Norwegian word, so check it each time you learn one.",
        [["a boy","en gutt"],["a man","en mann"],["a girl","ei jente|en jente"],["a friend","en venn"],["a child","et barn"],["a table","et bord"],["a country","et land"],["a book","ei bok|en bok"],["an apple","et eple"],[E+"et hus","a house|house"],[E+"en venn","a friend|friend"]]),
      part("The: endings on the noun",
        "In English, “the” goes <i>before</i> the noun. In Norwegian it is <b>glued onto the end</b>: <b>en hund</b> a dog → <b>hunden</b> the dog. This form is called the <b>definite form</b> (it points to a specific thing). The ending depends on gender:<br><br>en-words add <b>-en</b>: en hund → <b>hunden</b>, en bil → <b>bilen</b>, en gutt → <b>gutten</b><br>ei-words add <b>-a</b> (or -en): ei jente → <b>jenta</b> (or jenten), ei bok → <b>boka</b> (or boken)<br>et-words add <b>-et</b>: et hus → <b>huset</b>, et barn → <b>barnet</b><br><br>If a word already ends in -e, add only the last letter: <b>et eple → eplet</b>.<br><br><b>Common mistake:</b> using both. The ending already means “the”, so drop <i>en/ei/et</i>: <s>en hunden</s>.",
        [[D+"en hund","hunden"],[D+"et hus","huset"],[D+"en katt","katten"],[D+"ei jente","jenta|jenten"],[D+"et barn","barnet"],[D+"en bil","bilen"],[D+"et eple","eplet","ends in -e already"],[D+"ei bok","boka|boken"],[D+"en gutt","gutten"],[N+"the man","mannen"],[N+"the table","bordet"]]),
      part("Using the nouns in sentences",
        "Use <b>a</b> when you mention something new, and <b>the</b> when it is already known or specific: <b>Jeg har en hund. Hunden er stor.</b> I have a dog. The dog is big.<br><br><b>Jeg ser hunden.</b> I see the dog.<br><b>Katten er søt.</b> The cat is cute.<br><b>Huset er i Oslo.</b> The house is in Oslo.<br><b>Mannen har en bil.</b> The man has a car.<br><b>Jenta liker pizza.</b> The girl likes pizza.<br><br>The sentence order is the same as before: subject, verb, the rest. A noun with an ending (<b>hunden</b>) is just a subject like <b>jeg</b> or <b>han</b>.",
        [[N+"I see the dog.","jeg ser hunden"],["The cat is cute.","katten er søt"],["The house is in Oslo.","huset er i oslo"],["The man has a car.","mannen har en bil"],["The girl likes pizza.","jenta liker pizza|jenten liker pizza"],["The boy is happy.","gutten er glad"],[E+"Barnet spiser et eple","the child eats an apple|the child is eating an apple"],[E+"Hunden er stor","the dog is big"],["I have a dog, and the dog is big.","jeg har en hund og hunden er stor"]]),
      part("It: den and det",
        "English uses “it” for things. Norwegian splits it by gender: <b>den</b> for en-words (and ei-words), <b>det</b> for et-words.<br><br><b>Jeg har en katt, og den er grå.</b> I have a cat, and it is grey.<br><b>Jeg har et hus, og det er i Oslo.</b> I have a house, and it is in Oslo.<br><br>This is why gender matters even when you never write the article. To pick den or det, think of the noun’s article: <i>en katt → den</i>, <i>et hus → det</i>.",
        [["Type: it (for an en-word like hund)","den","den = en-words"],["Type: it (for an et-word like hus)","det","det = et-words"],["I have a cat, and it is grey.","jeg har en katt og den er grå"],["I have a house, and it is in Oslo.","jeg har et hus og det er i oslo"],["I see a car. It is red.","jeg ser en bil den er rød"],["She has an apple, and it is here.","hun har et eple og det er her"],["He has a table, and it is in Norway.","han har et bord og det er i norge"],[E+"Jeg har en bok, og den er her","i have a book and it is here"],["Fix the sentence: Jeg har et hus, og den er i Oslo.","jeg har et hus og det er i oslo"]])
    ],
    practice, challenge
  };
})();
