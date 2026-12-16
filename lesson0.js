// Question format: q = question, a = accepted answers, h = hint
window.LESSON0 = {
  learn: [
    { t: "Three new letters", x: "Norwegian has æ (like a in “cat”), ø (like u in “burn”, lips rounded) and å (like aw in “saw”). They are real letters, so swapping in a or o is a spelling mistake. On iPhone, hold a or o. On PC, use the buttons under the answer box.<br><br><b>blå</b> = blue, <b>rød</b> = red, <b>lære</b> = to learn",
      qs: [ {q:"Type: blue", a:["blå"], h:"bl + the aw letter"}, {q:"Type: red", a:["rød"], h:"r_d, with ø"}, {q:"Type: to learn", a:["lære"], h:"l_re, with æ"} ] },
    { t: "Hello and goodbye", x: "<b>Hei</b> = hi. <b>Ha det</b> = bye. <b>God morgen</b> = good morning. <b>God natt</b> = good night.",
      qs: [ {q:"Type: hi", a:["hei"], h:"h_i"}, {q:"Type: bye", a:["ha det","ha det bra"], h:"ha ___"}, {q:"Type: good morning", a:["god morgen"], h:"god m_____"}, {q:"Type: good night", a:["god natt"], h:"god n___"} ] },
    { t: "Yes, no, thanks", x: "<b>Ja</b> = yes. <b>Nei</b> = no. <b>Takk</b> = thanks. <b>Ja, takk</b> = yes, please. <b>Nei, takk</b> = no, thanks.",
      qs: [ {q:"Type: thanks", a:["takk"], h:"double k"}, {q:"Type: yes, please", a:["ja takk"], h:"yes + thanks"}, {q:"Type: no, thanks", a:["nei takk"], h:"n__ takk"} ] },
    { t: "Your first sentences", x: "<b>Jeg</b> = I. <b>Heter</b> = am called. <b>Er</b> = am. A <i>verb</i> is the doing or being word (heter, er). In a simple statement, the person comes first, then the verb.<br><br><b>Jeg heter Sam.</b> = My name is Sam.<br><b>Jeg er glad.</b> = I am happy.",
      qs: [ {q:"Type: I", a:["jeg"], h:"j__"}, {q:"My name is Sam.", a:["jeg heter sam"], h:"I + am called + name"}, {q:"I am happy.", a:["jeg er glad"], h:"I + am + glad"} ] }
  ],
  practice: [
    {q:"My name is Kari.", a:["jeg heter kari"], h:"jeg h____"}, {q:"I am Ola.", a:["jeg er ola"], h:"jeg __"},
    {q:"I am blue.", a:["jeg er blå"], h:"blue has å"}, {q:"Yes, thanks.", a:["ja takk"], h:"ja …"},
    {q:"Good morning!", a:["god morgen"], h:"god …"}, {q:"Translate to English: Ha det", a:["bye","goodbye","bye bye"], h:"said when leaving"},
    {q:"Translate to English: Jeg er glad", a:["i am happy","im happy","i'm happy","i am glad","i'm glad","im glad"], h:"er = am"}
  ],
  challenge: [
    {q:"Hi! My name is Sam.", a:["hei jeg heter sam"]}, {q:"No, thanks. Bye!", a:["nei takk ha det","nei takk ha det bra"]},
    {q:"Good morning, I am happy.", a:["god morgen jeg er glad"]}, {q:"Yes, I am Kari.", a:["ja jeg er kari"]},
    {q:"Thanks, good night.", a:["takk god natt"]}, {q:"Hi, I am red.", a:["hei jeg er rød"]}
  ]
};
