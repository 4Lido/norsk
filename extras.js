// Extra questions for Lessons 0 to 3: multiple choice and writing tasks.
// The app adds these to each lesson's practice and challenge lists when it loads.
(function () {
  const { mc, wr } = window.NK;
  window.EXTRAS = {
    0: {
      practice: [
        mc("Which of these is a Norwegian letter?", "ø", ["ñ", "ü", "ç"], "Norwegian adds three letters at the end of the alphabet: æ, ø and å."),
        mc("How do you say “good morning”?", "God morgen", ["God natt", "Ha det", "Takk"], "God morgen = good morning. God natt = good night."),
        mc("What does “takk” mean?", "thanks", ["bye", "yes", "hello"], "Takk = thanks. Ja takk = yes please."),
        mc("Which sentence means “My name is Sam”?", "Jeg heter Sam", ["Jeg heter er Sam", "Sam jeg heter", "Jeg Sam heter"], "Jeg heter Sam. The verb heter comes right after jeg."),
        mc("How do you say “I am happy”?", "Jeg er glad", ["Jeg glad er", "Jeg heter glad", "Jeg er glad er"], "Subject, then er, then the word: Jeg er glad."),
        mc("Which phrase means “bye”?", "Ha det", ["Hei", "Takk", "Nei"], "Ha det = bye. Hei = hi.")
      ],
      challenge: [
        window.NK.wr("Introduce yourself in 2 or 3 sentences. Say hi, say your name and say how you are.",
          ["Hei! Jeg heter Sam.", "Jeg er glad."], "Hei, jeg heter … Jeg er …")
      ]
    },
    1: {
      practice: [
        mc("Which word means “we”?", "vi", ["de", "dere", "du"], "Vi = we. De = they. Dere = you (several people)."),
        mc("Which word means “you” when you talk to several people?", "dere", ["du", "de", "vi"], "Du is for one person. Dere is for two or more."),
        mc("Which is correct for “I have a dog”?", "Jeg har en hund", ["Jeg er en hund", "Jeg har hund en", "Jeg heter en hund"], "Har = have. Er = am, is, are."),
        mc("Which is correct for “They are here”?", "De er her", ["De har her", "Dere her er", "De er heter"], "De = they, er = are, her = here."),
        mc("Which pronoun do you use for a girl or woman?", "hun", ["han", "de", "vi"], "Hun = she. Han = he.")
      ],
      challenge: [
        wr("Write 3 sentences about yourself. Say where you live, what you like and what you have.",
          ["Jeg bor i Oslo.", "Jeg liker pizza.", "Jeg har en katt."], "Jeg bor i …  Jeg liker …  Jeg har …")
      ]
    },
    2: {
      practice: [
        mc("Where does “ikke” go in “She is not tired”?", "Hun er ikke trøtt", ["Hun ikke er trøtt", "Hun er trøtt ikke", "Ikke hun er trøtt"], "Ikke goes right after the verb."),
        mc("Which word means “but”?", "men", ["og", "ikke", "kan"], "Men = but. Og = and."),
        mc("Which is correct for “I can run”?", "Jeg kan løpe", ["Jeg kan løper", "Jeg løpe kan", "Jeg kan er løpe"], "After kan the verb stays plain: løpe."),
        mc("What does “vil” mean in “Jeg vil sove”?", "want to", ["can", "have", "am"], "Vil = want to. Jeg vil sove = I want to sleep.")
      ],
      challenge: [
        wr("Write 3 sentences. Use ikke once, og once and men once.",
          ["Jeg er ikke trøtt.", "Jeg liker pizza og brød.", "Jeg har en katt, men jeg har ikke en hund."], "Remember: ikke goes after the verb.")
      ]
    },
    3: {
      practice: [
        mc("Which article goes with “hus”?", "et", ["en", "ei", "to"], "Hus is an et-word: et hus."),
        mc("Which is correct for “the dog”?", "hunden", ["hund en", "enhund", "den hund"], "The “the” goes on the end of the noun: hund + en = hunden."),
        mc("Which pronoun stands for “bilen”?", "den", ["det", "dem", "dere"], "Bil is an en-word, so you say den."),
        mc("Which pronoun stands for “huset”?", "det", ["den", "dem", "dere"], "Hus is an et-word, so you say det.")
      ],
      challenge: [
        wr("Write 3 sentences about things you have or can see. Use en, ei or et and one noun with its “the” ending.",
          ["Jeg har et bord.", "Jeg har en bok.", "Jeg ser huset."], "en bok, et bord, boka / boken")
      ]
    }
  };
})();
