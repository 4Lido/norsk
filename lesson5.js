// Lesson 5: Questions and sentence order
(function () {
  const { L, part, mc, wr, drill, E, N, egs, words, rule, mistake, tbl } = window.NK;

  const P = [
    ["Har du en hund?", "Do you have a dog?"],
    ["Bor du i Oslo?", "Do you live in Oslo?|Are you living in Oslo?"],
    ["Er hun lærer?", "Is she a teacher?"],
    ["Kan han snakke norsk?", "Can he speak Norwegian?"],
    ["Liker dere pizza?", "Do you all like pizza?|Do you like pizza?"],
    ["Hvor er katten?", "Where is the cat?"],
    ["Hva spiser du?", "What do you eat?|What are you eating?"],
    ["Hvem er han?", "Who is he?"],
    ["Hvorfor er du trøtt?", "Why are you tired?"],
    ["Når spiser vi?", "When do we eat?|When are we eating?"],
    ["Hvordan har du det?", "How are you?"],
    ["Hva heter hun?", "What is her name?|What is she called?"],
    ["Hvor mange hunder har du?", "How many dogs do you have?"],
    ["Hvem har en katt?", "Who has a cat?"],
    ["I dag spiser vi fisk.", "Today we eat fish.|Today we are eating fish."],
    ["Nå bor jeg i Oslo.", "Now I live in Oslo.|Now I am living in Oslo."],
    ["I morgen er jeg hjemme.", "Tomorrow I am at home.|Tomorrow I am home."],
    ["Her er boka.|Her er boken.", "Here is the book."],
    ["Er det en hund?", "Is it a dog?|Is that a dog?"],
    ["Har du ikke en bil?", "Do you not have a car?|Don't you have a car?|Do you not have a car"],
    ["Hvor bor læreren?", "Where does the teacher live?|Where is the teacher living?"],
    ["Hva liker barna?|Hva liker barnene?", "What do the children like?"]
  ];

  const toQ = [
    ["Han bor i Norge.", "bor han i norge"], ["Du er trøtt.", "er du trøtt"], ["Hun har en bil.", "har hun en bil"], ["De kan snakke norsk.", "kan de snakke norsk"],
    ["Vi spiser fisk.", "spiser vi fisk"], ["Dere liker katter.", "liker dere katter"], ["Han ser ikke hunden.", "ser han ikke hunden"], ["Læreren er hjemme.", "er læreren hjemme"]
  ];

  const D = [
    ["Hi! What is your name? My name is Sam.", "hei hva heter du jeg heter sam"],
    ["Where do you live? I live in Oslo.", "hvor bor du jeg bor i oslo"],
    ["Do you have a cat? No, I do not have a cat.", "har du en katt nei jeg har ikke en katt"],
    ["Why do you speak Norwegian? Because I live in Norway.", "hvorfor snakker du norsk fordi jeg bor i norge"],
    ["Today I am at school, but tomorrow I am at home.", "i dag er jeg på skolen men i morgen er jeg hjemme"],
    ["How many children do you have? I have three children.", "hvor mange barn har du jeg har tre barn"],
    ["Who is that? That is the teacher.", "hvem er det det er læreren"],
    ["Can you run? Yes, I can run.", "kan du løpe ja jeg kan løpe"],
    ["What do you eat today? Today I eat pizza.", "hva spiser du i dag i dag spiser jeg pizza"],
    ["Now we live in Oslo, and we have two cats.", "nå bor vi i oslo og vi har to katter"]
  ];

  const practice = [
    ...drill(P),
    ...L(toQ.map(([s, q]) => ["Make a question: " + s, q, "The verb goes first", "A yes/no question puts the verb first and the subject after it."])),
    mc("Which is correct?", "Hvor bor du?", ["Hvor du bor?", "Hvor bor?", "Bor hvor du?"], "Question word first, then the verb, then the subject."),
    mc("Which answers “Hvorfor sover du?”", "Fordi jeg er trøtt.", ["Hvor jeg er trøtt.", "Når jeg er trøtt?", "Jeg er trøtt hvem."], "Hvorfor (why) is answered with fordi (because)."),
    mc("“Har du ikke en bil?” means:", "Do you not have a car?", ["Do you have a car?", "I have no car.", "Where is the car?"], "ikke after the subject makes the question negative."),
    mc("You are asked “Har du ikke en bil?” and you do have one. Which word do you use for “yes”?", "Jo", ["Ja", "Nei", "Takk"], "Jo is “yes” to a negative question."),
    mc("In “Hva liker du?”, which word is in second position?", "liker", ["hva", "du", "hvor"], "The verb is always in second position.")
  ];

  const challenge = [
    ...L(D.map(([e, n]) => [N + e, n])),
    ...L([
      ["Fix the sentence (make it a question): Du liker fisk?", "liker du fisk", "", "A real question puts the verb first."],
      ["Fix the sentence: Hva du liker?", "hva liker du", "", "Question word, verb, then subject."],
      ["Fix the sentence: I morgen jeg kan sove.", "i morgen kan jeg sove", "", "The verb must be in second position."],
      ["Fix the sentence: Er han en lærer?", "er han lærer", "", "No article before a job, even in a question."]
    ]),
    wr("Write a short conversation (4 lines) between you and a new friend: names, where you live, and a question each.",
      ["– Hei! Hva heter du?", "– Jeg heter Sam. Og du?", "– Jeg heter Kari. Bor du i Oslo?", "– Ja, jeg bor i Oslo. Har du en hund?"],
      "Use hva heter, bor du and har du."),
    wr("Write 4 questions you could ask a classmate. Use hva, hvor, hvem and one yes/no question.",
      ["Hva heter du?", "Hvor bor du?", "Hvem er læreren?", "Liker du pizza?"], "Remember: question word, verb, subject.")
  ];

  window.LESSON5 = {
    learn: [
      part("Yes or no questions: flip the verb",
        "<p>In English you add a helper word: “<i>Do</i> you like pizza?”. Norwegian has no “do”. You just <b>swap the subject and the verb</b>.</p>" +
        tbl(["Statement", "Question"], [
          ["<b>Du har en hund.</b>", "<b>Har du en hund?</b>"], ["<b>Hun er glad.</b>", "<b>Er hun glad?</b>"], ["<b>Han kan løpe.</b>", "<b>Kan han løpe?</b>"],
          ["<b>Dere snakker norsk.</b>", "<b>Snakker dere norsk?</b>"], ["<b>De bor i Oslo.</b>", "<b>Bor de i Oslo?</b>"]
        ]) +
        "<p>Because Norwegian verbs never change for the subject, the same question works for every subject: <b>Liker du pizza?</b>, <b>Liker hun pizza?</b>, <b>Liker dere pizza?</b></p>" +
        "<p>Answers are short: <b>Ja.</b> or <b>Nei.</b>, or a full sentence: <b>Ja, jeg har en hund.</b> / <b>Nei, jeg har ikke en hund.</b></p>" +
        rule("<b>ikke</b> still goes right after the verb, but in a question the subject sits between them: <b>Har du <u>ikke</u> en bil?</b> (Do you not have a car?)") +
        "<p>If someone asks a <i>negative</i> question and the answer is yes, Norwegian has a special word: <b>jo</b>.</p>" +
        egs([["Har du ikke en bil?", "Don't you have a car?"], ["Jo, jeg har en bil.", "Yes, I do have a car."], ["Nei, jeg har ikke en bil.", "No, I do not have a car."]]) +
        mistake("<s>Du har en hund?</s> is how some people ask in casual speech, with a rising voice. In writing and at this stage, flip it: <b>Har du en hund?</b>"),
        [["Make a question: Du har en hund.", "har du en hund", "", "In a yes/no question the verb comes first: Har du en hund?"], ["Make a question: Hun er glad.", "er hun glad"], ["Make a question: Han kan løpe.", "kan han løpe"],
         ["Make a question: Dere snakker norsk.", "snakker dere norsk"], ["Make a question: De bor i Oslo.", "bor de i oslo"], ["Make a question: Du liker pizza.", "liker du pizza"],
         [N + "Do you have a cat?", "har du en katt", "no “do” in Norwegian"], [N + "Is he tired?", "er han trøtt"], [N + "Can she run?", "kan hun løpe"], [N + "Do you all speak English?", "snakker dere engelsk"],
         [N + "Does she not have a car?", "har hun ikke en bil", "ikke goes after the subject in a question"], [E + "Liker du fisk?", "do you like fish"], [E + "Er det en hund?", "is it a dog|is that a dog"],
         ["Answer yes in a full sentence: Har du en hund?", "ja jeg har en hund"], ["Answer no in a full sentence: Har du en bil?", "nei jeg har ikke en bil"],
         ["Someone asks: Har du ikke en bil? Type the one word for “yes, I do”.", "jo", "", "Jo is the yes for a negative question."]]),

      part("Question words",
        words([["hva", "what"], ["hvem", "who"], ["hvor", "where"], ["når", "when"], ["hvorfor", "why"], ["hvordan", "how"], ["hvor mange", "how many"]]) +
        "<p>Most start with <b>hv-</b>, where the <b>h</b> is silent: <b>hva</b> sounds like “va”. The odd one out is <b>når</b>. Do not mix it up with <b>hvor</b>: <b>når</b> is about time, <b>hvor</b> is about place.</p>" +
        "<p>To answer <b>hvorfor</b> (why) you use <b>fordi</b> (because).</p>" +
        egs([["Hva er det?", "What is that?"], ["Hvem er han?", "Who is he?"], ["Hvor bor du?", "Where do you live?"], ["Når spiser vi?", "When do we eat?"], ["Hvorfor sover du?", "Why are you sleeping?"],
          ["Fordi jeg er trøtt.", "Because I am tired."], ["Hvor mange katter har du?", "How many cats do you have?"], ["Hva heter du?", "What is your name?"]]) +
        "<p><b>Hva heter du?</b> is how you ask someone’s name. It literally means “What are you called?”, and you answer with <b>Jeg heter Sam.</b></p>",
        [["Type: what", "hva"], ["Type: who", "hvem"], ["Type: where", "hvor"], ["Type: when", "når"], ["Type: why", "hvorfor"], ["Type: how", "hvordan"], ["Type: how many", "hvor mange"], ["Type: because", "fordi"],
         mc("Which word means “where”?", "hvor", ["hva", "hvem", "når"], "hvor = where, hva = what, hvem = who, når = when."), mc("Which word means “who”?", "hvem", ["hva", "hvor", "hvorfor"], "hvem = who."),
         mc("Which word asks about time?", "når", ["hvor", "hvem", "hvordan"], "når = when."),
         [E + "Hva heter du?", "what is your name|what are you called"], [E + "Hvor mange?", "how many"], [E + "Hvorfor?", "why"]]),

      part("Question word + verb + subject",
        "<p>With a question word, the order is: <b>question word → verb → subject</b>.</p>" +
        tbl(["1st", "2nd", "3rd"], [["<b>Hvor</b>", "<b>bor</b>", "<b>du</b>?"], ["<b>Hva</b>", "<b>har</b>", "<b>du</b>?"], ["<b>Hvorfor</b>", "<b>er</b>", "<b>du</b> trøtt?"], ["<b>Når</b>", "<b>spiser</b>", "<b>vi</b>?"]]) +
        "<p>The verb stays in second place. The question word simply takes first place.</p>" +
        egs([["Hva liker du?", "What do you like?"], ["Hvem ser du?", "Who do you see?"], ["Hvor er katten?", "Where is the cat?"], ["Hvorfor er du trøtt?", "Why are you tired?"], ["Når spiser vi?", "When do we eat?"], ["Hvor mange katter har du?", "How many cats do you have?"]]) +
        rule("When the question word <i>is</i> the subject, nothing flips, because the subject is already first: <b>Hvem bor her?</b> (Who lives here?), <b>Hvem har en hund?</b> (Who has a dog?)") +
        mistake("English adds “do” and Norwegian does not. <s>Hvor du bor?</s> and <s>Hva du har?</s> are wrong. Say <b>Hvor bor du?</b> and <b>Hva har du?</b>"),
        [[N + "Where do you live?", "hvor bor du"], [N + "What do you have?", "hva har du"], [N + "What do you like?", "hva liker du"], [N + "Who do you see?", "hvem ser du"], [N + "Where is the cat?", "hvor er katten"],
         [N + "Why are you tired?", "hvorfor er du trøtt"], [N + "When do we eat?", "når spiser vi"], [N + "Who lives here?", "hvem bor her", "hvem is the subject, so no flip", "If the question word is the subject, the verb follows it directly."],
         [N + "How many cats do you have?", "hvor mange katter har du"], [N + "Who has a dog?", "hvem har en hund", "hvem is the subject"],
         [E + "Hva spiser du?", "what do you eat|what are you eating"], [E + "Hvor bor læreren?", "where does the teacher live|where is the teacher living"],
         [E + "Hvorfor snakker du norsk?", "why do you speak norwegian|why are you speaking norwegian"],
         ["Fix the sentence: Hvor du bor?", "hvor bor du", "", "Question word, verb, subject."], ["Fix the sentence: Hva du har?", "hva har du", "", "Question word, verb, subject."]]),

      part("Answering and small talk",
        "<p>A few questions you will hear and ask in every Norwegian conversation:</p>" +
        egs([["Hva heter du?", "What is your name?"], ["Jeg heter Sam.", "My name is Sam."], ["Hvor bor du?", "Where do you live?"], ["Jeg bor i Oslo.", "I live in Oslo."], ["Hvordan har du det?", "How are you?"],
          ["Jeg har det bra, takk. Og du?", "I am fine, thanks. And you?"], ["Hvordan går det?", "How is it going?"], ["Det går bra.", "It is going well."], ["Hva er det?", "What is that?"], ["Det er en katt.", "It is a cat."],
          ["Hvor er hunden?", "Where is the dog?"], ["Den er hjemme.", "It is at home."], ["Hvem er det?", "Who is that?"], ["Det er læreren.", "That is the teacher."]]) +
        "<p><b>Hvordan har du det?</b> literally says “How have you it?”. It is a fixed phrase, so learn it whole. <b>bra</b> means <i>good</i> or <i>well</i> and never changes.</p>" +
        "<p>Notice <b>den</b> and <b>det</b> again: <b>hunden</b> is an en-word, so you answer <b>Den er hjemme</b>. For “who is that?” and “what is that?” you always use <b>det</b>: <b>Det er læreren.</b></p>",
        [[N + "What is your name?", "hva heter du"], [N + "How are you?", "hvordan har du det"], [N + "I am fine, thanks.", "jeg har det bra takk"], [N + "And you?", "og du"], [N + "How is it going?", "hvordan går det"],
         [N + "It is going well.", "det går bra"], [N + "What is that?", "hva er det"], [N + "It is a cat.", "det er en katt"], ["Answer: Hvor er hunden? (It is at home.)", "den er hjemme", "den for an en-word"],
         ["Answer: Hvem er det? (That is the teacher.)", "det er læreren"], ["Answer: Hvor bor du? (I live in Oslo.)", "jeg bor i oslo"], ["Answer: Snakker du norsk? (Yes, I am learning Norwegian.)", "ja jeg lærer norsk"],
         ["Answer: Hvorfor er du trøtt? (Because I am tired.)", "fordi jeg er trøtt"], ["Answer: Hva liker du? (I like pizza.)", "jeg liker pizza"], [E + "Hvordan går det?", "how is it going|how are things"]]),

      part("Sentence order: the verb is second",
        "<p>Every question so far follows one big rule that also governs ordinary sentences. A clause is a group of words with a subject and a verb. In a Norwegian main clause, <b>the verb is always the second element</b>. The first element can be the subject, but it can be something else, like a time or a place. When it is, the subject moves behind the verb.</p>" +
        tbl(["1st", "2nd (verb)", "3rd", "rest"], [
          ["<b>Jeg</b>", "<b>spiser</b>", "", "fisk i dag."], ["<b>I dag</b>", "<b>spiser</b>", "<b>jeg</b>", "fisk."], ["<b>Nå</b>", "<b>bor</b>", "<b>vi</b>", "i Oslo."],
          ["<b>Her</b>", "<b>bor</b>", "<b>jeg</b>.", ""], ["<b>I morgen</b>", "<b>kan</b>", "<b>hun</b>", "løpe."], ["<b>Hjemme</b>", "<b>har</b>", "<b>jeg</b>", "en hund."]
        ]) +
        "<p><b>I dag</b> is two words but one <i>element</i>, one piece of the sentence, so the verb comes after both words. That is why the English “Today I eat fish” becomes <b>I dag spiser jeg fisk</b>: the verb must be second. Time words: <b>nå</b> (now), <b>i dag</b> (today), <b>i morgen</b> (tomorrow). Place words: <b>her</b> (here), <b>der</b> (there), <b>hjemme</b> (at home).</p>" +
        egs([["Nå bor vi i Oslo.", "Now we live in Oslo."], ["I morgen kan hun løpe.", "Tomorrow she can run."], ["I dag spiser jeg ikke fisk.", "Today I do not eat fish."], ["Der er katten.", "There is the cat."]]) +
        mistake("Copying English order: <s>I dag jeg spiser fisk</s> puts the verb third. Norwegian needs <b>I dag spiser jeg fisk</b>."),
        [["Start with “i dag”: Jeg spiser fisk i dag.", "i dag spiser jeg fisk", "", "Verb second: i dag + verb + subject."], ["Start with “nå”: Vi bor i Oslo nå.", "nå bor vi i oslo"],
         ["Start with “i morgen”: Hun kan løpe i morgen.", "i morgen kan hun løpe"], ["Start with “her”: Jeg bor her.", "her bor jeg"], ["Start with “hjemme”: Jeg har en hund hjemme.", "hjemme har jeg en hund"],
         [N + "Today I eat bread.", "i dag spiser jeg brød"], [N + "Now we are at home.", "nå er vi hjemme"], [N + "Tomorrow I can sleep.", "i morgen kan jeg sove"], [N + "Today she does not eat fish.", "i dag spiser hun ikke fisk"],
         [E + "I morgen er jeg hjemme", "tomorrow i am at home|tomorrow i am home"], ["Fix the sentence: I dag jeg spiser pizza.", "i dag spiser jeg pizza", "", "The verb must be in second position: after “i dag” comes the verb, then the subject."],
         ["Fix the sentence: Nå vi bor i Norge.", "nå bor vi i norge", "", "The verb must be in second position."],
         mc("Which sentence has the verb in second position?", "I morgen spiser vi fisk", ["I morgen vi spiser fisk", "Vi i morgen spiser fisk", "Spiser i morgen vi fisk"], "Element one: i morgen. Element two: the verb.")]),

      part("Reading a conversation",
        "<p>Read this conversation, then answer the questions. You know every word.</p>" +
        "<div class='dialog'><p><b>Kari:</b> Hei! Hva heter du?</p><p><b>Sam:</b> Hei! Jeg heter Sam. Og du?</p><p><b>Kari:</b> Jeg heter Kari. Bor du i Oslo?</p><p><b>Sam:</b> Ja, jeg bor i Oslo. Hvor bor du?</p>" +
        "<p><b>Kari:</b> Jeg bor i en by i Norge. Har du en hund?</p><p><b>Sam:</b> Nei, jeg har ikke en hund. Jeg har en katt.</p><p><b>Kari:</b> Hva heter katten?</p><p><b>Sam:</b> Katten heter Misse.</p><p><b>Kari:</b> Ha det bra!</p></div>" +
        "<p>Notice <b>heter</b> for both people and animals, and the three kinds of question: yes/no (<b>Bor du i Oslo?</b>), question word (<b>Hvor bor du?</b>), and the answers that follow.</p>",
        [["Hva heter Kari? Answer with one word.", "kari"], ["Har Sam en hund? Answer with ja or nei.", "nei"], ["Hva har Sam? Answer with two words.", "en katt"], ["Hva heter katten? Answer with one word.", "misse"],
         ["Hvor bor Sam? Answer with two words (i + the place).", "i oslo"], ["Hvor bor Kari? Answer with three words: i + en + the place type.", "i en by", "", "Kari lives in a city in Norway."],
         [N + "Do you have a dog? No, I have a cat.", "har du en hund nei jeg har en katt"], [N + "What is your name? My name is Kari.", "hva heter du jeg heter kari"]])
    ],
    practice, challenge
  };
})();
