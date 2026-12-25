// NORSK vocabulary. One line per entry:  type  Norwegian | English | forms
// Types: n noun, v verb, a adjective, p pronoun/determiner, c conjunction, r preposition,
//        d adverb or time word, q question word, m number, x phrase or other.
// "@N" starts the words taught in Lesson N. Alternatives: Norwegian ";"  English " / ".
(function () {
  const SRC = `
@0
x hei | hi / hello
x ha det; ha det bra | bye / goodbye
x god morgen | good morning
x god natt | good night
x ja | yes
x nei | no
x takk | thanks / thank you
x ja takk | yes please / yes thanks
x nei takk | no thanks
p jeg | I
v hete | to be called | heter
v være | to be | er
a glad | happy / glad | glade
a bra | good / well / fine
a blå | blue | blått, blå
a rød | red | rødt, røde
a grå | grey / gray | grått, grå
a grønn | green | grønt, grønne
a søt | cute / sweet | søte
r på | on / at
v lære | to learn | lærer

@1
p du | you (one person)
p han | he
p hun | she
p vi | we
p dere | you (several people) / you all
p de | they
x en | a / an (with en-words)
v ha | to have | har
v se | to see | ser
v bo | to live | bor
v like | to like | liker
v spise | to eat | spiser
n en katt | cat | katten, katter, kattene
n en hund | dog | hunden, hunder, hundene
n ei/en bok | book | boka/boken, bøker, bøkene
n en bil | car | bilen, biler, bilene
n en pizza | pizza | pizzaen
n en fisk | fish | fisken, fiskene
n et brød | bread / loaf of bread | brødet, brød, brødene
a snill | kind / nice | snilt, snille
a trøtt | tired | trøtt, trøtte
a stor | big / large | stort, store
r i | in
d her | here

@2
x ikke | not
c og | and
c men | but
v kan | can / to be able to | (modal)
v vil | want to / will | (modal)
v løpe | to run | løper
v sove | to sleep | sover
v snakke | to speak / to talk | snakker
x norsk | Norwegian | norske
x engelsk | English | engelske

@3
x ei; et | a / an (with ei-words and et-words)
p den | it (en-words and ei-words)
p det | it (et-words)
n en gutt | boy | gutten, gutter, guttene
n en mann | man | mannen, menn, mennene
n en venn | friend | vennen, venner, vennene
n ei/en jente | girl | jenta/jenten, jenter, jentene
n et barn | child | barnet, barn, barna/barnene
n et bord | table | bordet, bord, bordene
n et land | country | landet, land, landene
n et eple | apple | eplet, epler, eplene
n et hus | house | huset, hus, husene
n ei/en dør | door | døra/døren, dører, dørene

@4
n en fugl | bird | fuglen, fugler, fuglene
n en hest | horse | hesten, hester, hestene
n en elg | moose / elk | elgen, elger, elgene
n en bjørn | bear | bjørnen, bjørner, bjørnene
n ei/en ku | cow | kua/kuen, kyr, kyrne
n en stol | chair | stolen, stoler, stolene
n ei/en seng | bed | senga/sengen, senger, sengene
n en lampe | lamp | lampen, lamper, lampene
n et vindu | window | vinduet, vinduer, vinduene
n en telefon | phone | telefonen, telefoner, telefonene
n en penn | pen | pennen, penner, pennene
n et glass | glass | glasset, glass, glassene
n et bilde | picture / photo | bildet, bilder, bildene
n ei/en kvinne | woman | kvinna/kvinnen, kvinner, kvinnene
n ei/en mor | mother | mora/moren, mødre, mødrene
n en far | father | faren, fedre, fedrene
n en bror | brother | broren, brødre, brødrene
n ei/en søster | sister | søstera/søsteren, søstre, søstrene
n en lærer | teacher | læreren, lærere, lærerne
n en elev | pupil / student | eleven, elever, elevene
n en by | city / town | byen, byer, byene
n en skole | school | skolen, skoler, skolene
n en butikk | shop / store | butikken, butikker, butikkene
n en park | park | parken, parker, parkene
n et rom | room | rommet, rom, rommene
n et kjøkken | kitchen | kjøkkenet
d hjemme | at home
m ett | one (counting et-words)
m to | two
m tre | three
m fire | four
m fem | five
m seks | six
m sju; syv | seven
m åtte | eight
m ni | nine
m ti | ten
x det er | there is / there are / it is
x her er | here is / here are

@5
q hva | what
q hvem | who
q hvor | where
q når | when
q hvorfor | why
q hvordan | how
q hvor mange | how many
c fordi | because
x hva heter du | what is your name
x hvordan har du det | how are you
x jeg har det bra | I am fine / I am doing well
x hvordan går det | how is it going
x det går bra | it is going well
x og du | and you
x jo | yes (answer to a negative question)
d nå | now
d der | there
x i dag | today
x i morgen | tomorrow

@6
a liten | small / little | lite, små, lille
a ny | new | nytt, nye
a gammel | old | gammelt, gamle
a god | good | godt, gode
a pen | pretty / good-looking | pent, pene
a fin | nice / fine | fint, fine
a kald | cold | kaldt, kalde
a varm | warm / hot | varmt, varme
a dyr | expensive | dyrt, dyre
a billig | cheap | billig, billige
a lang | long / tall | langt, lange
a kort | short | kort, korte
a gul | yellow | gult, gule
a svart | black | svart, svarte
a hvit | white | hvitt, hvite
d veldig | very
p denne; dette; disse | this / these
p min; mi; mitt; mine | my
p din; di; ditt; dine | your (one person)
p hans | his
p hennes | her
p vår; vårt; våre | our
p deres | their / your (several people)

@7
v lese | to read | leser
v skrive | to write | skriver
v drikke | to drink | drikker
v kjøpe | to buy | kjøper
v jobbe | to work | jobber
v komme | to come | kommer
v gå | to go / to walk | går
v spille | to play | spiller
v høre | to hear / to listen | hører
v vite | to know (a fact) | vet
v få | to get / to receive | får
v gjøre | to do / to make | gjør
v si | to say | sier
v ta | to take | tar
v elske | to love | elsker
v forstå | to understand | forstår
v må | must / have to | (modal)
v skal | shall / going to | (modal)
n en kaffe | coffee | kaffen
n en te | tea | teen
n et vann | water | vannet
n ei/en melk | milk | melka/melken
n en mat | food | maten
n en musikk | music | musikken
n en film | film / movie | filmen, filmer, filmene
n et spill | game | spillet, spill, spillene
n en jobb | job / work | jobben, jobber, jobbene
n ei/en tid | time | tida/tiden
n en dag | day | dagen, dager, dagene
d alltid | always
d ofte | often
d aldri | never
d også | also / too
d bare | only / just
d litt | a little / a bit
x hver dag | every day
x å | to (before a verb)
r til | to
r fra | from
r med | with
d hjem | (to) home
d igjen | again
v bety | to mean | betyr
v tro | to think / to believe | tror

@8
c eller | or
c så | so / then
c at | that
c hvis | if
c som | who / which / that
`;

  const NAMES = ["Sam", "Kari", "Ola", "Nora", "Per", "Lise", "Emil", "Misse", "Oslo", "Norge"];

  // Which lesson teaches each kind of word form (so the coverage check can be strict).
  const FORM_LESSON = { n: [3, 4, 4], a: [6, 6], v: [0, 0], x: [0, 0] };

  function parse() {
    const out = [];
    let lesson = 0;
    for (const raw of SRC.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      if (line[0] === "@") { lesson = Number(line.slice(1)); continue; }
      const [head, en, forms = ""] = line.split(" | ").map(s => s.trim());
      const t = head[0];
      const no = head.slice(2).trim();
      const e = { t, l: lesson, en, eAlts: en.split(" / ").map(s => s.trim()), forms: forms ? forms.split(", ") : [] };
      if (t === "n") {
        const m = no.match(/^(en|ei|et|ei\/en) (.+)$/);
        if (!m) throw new Error("bad noun line: " + line);
        e.art = m[1].split("/"); e.word = m[2];
        e.no = no; e.alts = e.art.map(a => a + " " + e.word);
      } else {
        e.no = no.split(";")[0].trim();
        e.alts = no.split(";").map(s => s.trim());
        if (t === "v") e.alts = e.alts.concat(e.alts.map(a => "å " + a));
      }
      if (t === "v" || t === "a") e.eAlts = e.eAlts.concat(e.eAlts.filter(a => /^to /.test(a)).map(a => a.slice(3)));
      out.push(e);
    }
    return out;
  }

  window.VOCAB = parse();
  window.NAMES = NAMES;
  window.FORM_LESSON = FORM_LESSON;
})();
