/* =========================================================
   NYTÅRSQUIZ – INDHOLD
   Alt indhold rettes her. Design ligger i css/style.css og
   funktionalitet i js/app.js.
   ========================================================= */

window.QUIZ = {
  title: "Hvor godt kender vi egentlig hinanden?",
  kicker: "Nytårsquiz 2026",

  // Alle deltagere
  players: ["Sara", "Carl", "Anna", "Oliver", "Helene", "Mikkel", "Mille", "Holger", "Cecilie"],

  // Par – bruges i Folkets dom, når et spørgsmål har target: "pair"
  pairs: [["Sara", "Carl"], ["Anna", "Oliver"], ["Helene", "Mikkel"], ["Cecilie", "Holger"]],

  // Hold. Tom liste = alle spiller hver for sig. Holdene kan også laves og ændres på siden under "Hold".
  // Eksempel: teams: [{ name: "Hold Glitter", members: ["Sara", "Oliver"] }, ...]
  teams: [],

  // Billeder til pynt på startskærmen og i finalen
  photos: [
    "img/foto-01.jpg", "img/foto-02.jpg", "img/foto-03.jpg", "img/foto-04.jpg",
    "img/foto-05.jpg", "img/foto-06.jpg", "img/foto-07.jpg", "img/foto-08.jpg",
    "img/foto-09.jpg", "img/foto-10.jpg", "img/foto-11.jpg", "img/foto-12.jpg"
  ],

  // Standardtid i sekunder
  defaultTime: 30,

  /* ---------- RUNDER ----------
     Hver runde får sin egen introskærm.
     id, name, tagline (valgfri), rules (valgfri liste)
     style: "dom" giver Folkets dom-udseendet                        */
  rounds: [
    { id: "stalking", name: "Digital stalking", tagline: "Gamle opslag, billeder og kommentarer" },
    { id: "guess", name: "Gæt personen", tagline: "Hvem af jer er det her?" },
    { id: "dom", name: "Folkets dom", tagline: "Most Likely To", style: "dom",
      rules: ["Læs spørgsmålet", "Nedtælling", "PEG NU!", "Flest stemmer = −1 point til holdet"] },
    { id: "cosmic", name: "Cosmic Confessions", tagline: "Stjernerne afslører os", style: "cosmic",
      rules: ["Ren magasinastrologi", "Kun for sjov", "Stjernerne har altid ret"] },
    { id: "bonus", name: "Bonus", tagline: "Dobbeltpoint på spil" }
  ],

  /* ---------- SPØRGSMÅL ----------
     round:      id fra listen ovenfor
     type:       "text"      – deltagerne skriver svaret, facit afsløres
                 "choice"    – svarmuligheder (options)
                 "lie"       – to sandheder og én løgn (statements + lie)
                 "vote"      – Folkets dom: alle peger (target: "person" eller "pair")
                 "interlude" – mellemsekvens uden point: billede, meme eller video
     question:   spørgsmålet
     answer:     facit (til "text" og "choice")
     options:    svarmuligheder (til "choice")
     statements: tre udsagn, lie: nummeret på løgnen (0, 1 eller 2)   (til "lie")
     images:     billeder, fx ["img/billede.jpg"]
     video:      video, fx "media/klip.mp4"   ·   audio: lyd, fx "media/lyd.mp3"
     time:       sekunder til nedtællingen
     double:     true = dobbeltpoint
     mystery:    true = spørgsmålet er skjult bag et mystery-kort, til du viser det
     revealText: ekstra tekst ved afsløringen
     penalty:    point til dem med flest stemmer i "vote" (standard -1)

     Spørgsmålene vises i rækkefølgen herunder.                        */
  questions: [
    /* ---------- DIGITAL STALKING ---------- */
    {
      round: "stalking", type: "text",
      question: "Hvem af os lagde dette billede på Instagram sommeren 2015, inden vi startede på efterskole?",
      answer: "Sara", time: 30,
      images: ["img/q1-sushi-2015.jpg"]
    },
    {
      round: "stalking", type: "text",
      question: "Hvem af os har lagt et Instagram-opslag op med denne billedtekst?",
      answer: "Helene", time: 30,
      images: ["img/q2-billedtekst.jpg"]
    },
    {
      round: "stalking", type: "text",
      question: "Hvem af os har ikke et Instagram-opslag med Balto?",
      answer: "Sara", time: 45,
      images: ["img/q3-balto-1.jpg", "img/q3-balto-2.jpg", "img/q3-balto-3.jpg"]
    },
    {
      round: "stalking", type: "choice",
      question: "Hvad hedder Mikkel på Instagram?",
      options: ["vivmik", "plastikbukser", "mikse123", "mikkelvive"],
      answer: "plastikbukser",
      time: 20,
      images: ["img/i1-tegneserie-1.jpg", "img/i1-tegneserie-2.jpg"]
    },

    /* ---------- GÆT PERSONEN ---------- */
    {
      round: "guess", type: "text",
      question: "Hvis tatovering er dette?",
      answer: "Carl", time: 30,
      images: ["img/q4-tatovering.jpg"]
    },
    {
      round: "guess", type: "choice",
      question: "Hvem er det her som baby?",
      options: ["Helene", "Cecilie", "Anna"],
      answer: "Anna", time: 30,
      images: ["img/q5-baby.jpg"]
    },

    /* ---------- FOLKETS DOM ---------- */
    { round: "dom", type: "vote", target: "person", time: 5, question: "Hvem bliver fuldest i aften?" },
    { round: "dom", type: "vote", target: "pair", time: 5, question: "Hvilket par ville komme hjem fra en ferie med en fælles tatovering?" },
    { round: "dom", type: "vote", target: "pair", time: 5, question: "Hvilket par ville have størst chance for at ende i et realityprogram?" },
    { round: "dom", type: "vote", target: "person", time: 5, question: "Hvem ville blive cancelled efter ét afsnit af sin egen podcast?" },
    { round: "dom", type: "vote", target: "person", time: 5, question: "Hvem ville bruge længst tid på at fortælle en historie uden en pointe?" },
    { round: "dom", type: "vote", target: "pair", time: 5, question: "Hvilket par ville blive uvenner først i et escape room?" },
    { round: "dom", type: "vote", target: "pair", time: 5, question: "Hvilket par ville klare sig dårligst i Luksusfælden?" },
    { round: "dom", type: "vote", target: "pair", time: 5, question: "Hvilket par ville have den mest kaotiske bryllupsfest?" },
    { round: "dom", type: "vote", target: "person", time: 5, question: "Hvem bliver mest fornærmet over resultatet af denne runde?" },

    /* ---------- COSMIC CONFESSIONS ----------
       headline: overskrift på den dramatiske afsløring (sladderblad-stil) */
    {
      round: "cosmic", type: "choice", time: 30,
      question: "Hvis vi byttede lidt rundt på kæresterne og lod stjernerne bestemme, hvem ville så være et godt romantisk match?",
      options: ["Sara og Mikkel", "Sara og Oliver", "Cecilie og Holger", "Helene og Carl"],
      answer: "Sara og Oliver",
      headline: "CHOK!",
      revealText: "Stjernerne har talt, og det er Sara og Oliver! Ingen så det komme. Er nytårsaftenen ved at blive årets største kærlighedsskandale?"
    },
    {
      round: "cosmic", type: "text", time: 30,
      question: "Hvilke to personer glemmer måske, hvad de spiste til aftensmad i går, men kan huske præcis, hvad du sagde under et skænderi i 2018?",
      answer: "Anna og Holger",
      headline: "AFSLØRET!",
      revealText: "De er skorpioner, og skorpionen glemmer aldrig noget. Hvert eneste skænderi siden 2018 ligger gemt i deres hemmelige arkiv."
    },
    {
      round: "cosmic", type: "text", time: 30,
      question: "Hvilket af aftenens par behøver ifølge astrologien mindst hjælp fra en parterapeut?",
      answer: "Anna og Oliver",
      headline: "EKSKLUSIVT",
      revealText: "Begge stjernetegn hører til vandelementet. Ifølge stjernerne kan parterapeuten roligt tage fri i 2027."
    },
    {
      round: "cosmic", type: "text", time: 30,
      question: "Hvem er ifølge sit stjernetegn typen, der først efter en længere diskussion finder ud af, at de faktisk tog fejl?",
      answer: "Mikkel",
      headline: "INDRØMMET!",
      revealText: "Vædderen er impulsiv og konkurrenceminded. Han diskuterer i tre timer og opdager først til allersidst, at han tog fejl."
    },
    {
      round: "cosmic", type: "text", time: 30,
      question: "Hvilke to personer er astrologiske tvillinger og kunne i princippet læse det samme kærlighedshoroskop hver eneste dag?",
      answer: "Mille og Oliver",
      headline: "TILFÆLDE?",
      revealText: "Begge er fisk og har fødselsdag samme dag. Samme kærlighedshoroskop hver eneste dag. Stjernerne siger: Det er skæbnen."
    },

    /* ---------- BONUS ---------- */
    {
      round: "bonus", type: "choice", double: true, mystery: true,
      question: "Hvem har tegnet Carls tatovering?",
      options: ["Han fandt den på Pinterest", "Ham selv", "Hans lillebror", "Holger", "Cecilie"],
      answer: "Hans lillebror", time: 30,
      images: ["img/q4-tatovering.jpg"]
    }

    /* ---------- EKSEMPLER – kopiér og ret ----------
    ,{ round: "guess", type: "lie", question: "Hvilket udsagn om ___ er løgn?",
       statements: ["Udsagn 1", "Udsagn 2", "Udsagn 3"], lie: 1, time: 45 }
    ,{ round: "guess", type: "text", question: "Hvem er det på videoen?", video: "media/klip.mp4", answer: "Navn" }
    ,{ round: "guess", type: "text", question: "Hvis stemme er det?", audio: "media/lyd.mp3", answer: "Navn" }
    ,{ type: "interlude", question: "Pause!", images: ["img/meme.jpg"], revealText: "Tekst under billedet" }
    */
  ]
};
