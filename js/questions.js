/* =========================================================
   NYTÅRSQUIZ – INDHOLD
   Alt indhold rettes her. Design ligger i css/style.css og
   funktionalitet i js/app.js.
   ========================================================= */

window.QUIZ = {
  title: "Hvor godt kender vi egentlig hinanden?",
  kicker: "Nytårsquiz 2026",

  // Alle deltagere
  players: ["Carl", "Anna", "Oliver", "Helene", "Mikkel", "Mille", "Holger", "Cecilie"],

  // Par – bruges i Folkets dom, når et spørgsmål har target: "pair"
  pairs: [["Anna", "Oliver"], ["Helene", "Mikkel"], ["Cecilie", "Holger"]],

  // Hold. Tom liste = alle spiller hver for sig. Holdene kan også laves og ændres på siden under "Hold".
  // Eksempel: teams: [{ name: "Hold Glitter", members: ["Sara", "Oliver"] }, ...]
  teams: [{ name: "Hold 1", members: [] }, { name: "Hold 2", members: [] }, { name: "Hold 3", members: [] }],

  // Collage på forsiden
  coverPhotos: [
    "img/forside-1.jpg", "img/forside-2.jpg", "img/forside-3.jpg", "img/forside-4.jpg",
    "img/forside-5.jpg", "img/forside-6.jpg", "img/forside-7.jpg", "img/forside-8.jpg"
  ],

  // Billeder til pynt i runde-introer og i finalen
  // Billeder i finalen: de første 4 før afsløringen, de næste 4 når vinderen vises
  finalePhotos: ["img/q-uddannelser-1.jpg", "img/foto-02.jpg", "img/q-kaerester-2.jpg", "img/forside-7.jpg",
                 "img/forside-1.jpg", "img/forside-3.jpg", "img/q-kaerester-1.jpg", "img/q-kaerester-5.jpg"],
  photos: [
    "img/foto-01.jpg", "img/foto-02.jpg", "img/foto-03.jpg", "img/foto-04.jpg",
    "img/foto-05.jpg", "img/foto-06.jpg", "img/foto-07.jpg", "img/foto-08.jpg",
    "img/foto-09.jpg", "img/foto-10.jpg", "img/foto-11.jpg", "img/foto-12.jpg"
  ],

  // true = én samlet quiz uden runde-introer og kategorier
  flat: true,

  // Standardtid i sekunder
  defaultTime: 30,

  /* ---------- RUNDER ----------
     Hver runde får sin egen introskærm.
     id, name, tagline (valgfri), rules (valgfri liste)
     style: "dom" giver Folkets dom-udseendet                        */
  rounds: [
    { id: "stalking", name: "Digital stalking", tagline: "Gamle opslag, billeder og kommentarer" },
    { id: "guess", name: "Hvem er denne person?" },
    { id: "dom", name: "Folkets dom", tagline: "Most Likely To", style: "dom",
      rules: ["Læs spørgsmålet", "Nedtælling", "PEG NU!", "Flest stemmer = −1 point til holdet"] },
    { id: "cosmic", name: "Cosmic Confessions", tagline: "Stjernerne afslører os", style: "cosmic" },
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
    /* Rækkefølgen her er rækkefølgen i quizzen.
       round styrer kun udseendet: "dom" = Folkets dom (bonus), "cosmic" = kærlighedshoroskop, rich: true = Old Money-look */
    {
      round: "stalking", type: "choice", time: 20,
      question: "Hvem har delt dette på sin Facebook?",
      options: ["Oliver", "Mille", "Holger", "Helene"],
      images: ["img/q-mille-facebook.jpg"],
      answer: "Mille"
    },
    {
      round: "stalking", type: "choice",
      question: "Hvem af os har lagt et Instagram-opslag op med denne billedtekst?",
      options: ["Anna", "Mille", "Helene", "Cecilie"],
      answer: "Helene", time: 20,
      images: ["img/q2-billedtekst.jpg"]
    },
    {
      round: "guess", type: "choice",
      question: "Hvis tatovering er dette?",
      options: ["Oliver", "Holger", "Mikkel", "Carl"],
      answer: "Carl", time: 20,
      images: ["img/q4-tatovering.jpg"]
    },
    { round: "dom", type: "vote", target: "person", time: 5, question: "Hvem bliver fuldest i aften?" },
    {
      round: "guess", type: "choice",
      question: "Hvem er det her som baby?",
      options: ["Helene", "Cecilie", "Anna", "Mille"],
      answer: "Anna", time: 20,
      images: ["img/q5-baby.jpg"]
    },
    {
      round: "stalking", type: "choice",
      question: "Hvem af os har ikke et Instagram-opslag med Balto?",
      options: ["Anna", "Helene", "Mille", "Sara"],
      answer: "Sara", time: 30,
      images: ["img/q3-balto-1.jpg", "img/q3-balto-2.jpg", "img/q3-balto-3.jpg"]
    },
    {
      round: "cosmic", type: "choice", time: 30,
      options: ["Holger", "Helene", "Sara", "Oliver"],
      question: "Hvem ville ifølge sit stjernetegn overanalysere et punktum i en sms?",
      answer: "Helene",
      headline: "AFSLØRET!",
      revealText: "Helene er Krebs. Krebsen læser mellem linjerne – også når der ikke står noget mellem dem."
    },
    {
      round: "guess", rich: true, type: "choice", time: 20,
      question: "Hvem er denne charmerende young rich guy?",
      options: ["Carl", "Holger", "Oliver", "Mikkel"],
      images: ["img/r1-skjult.jpg"], revealImages: ["img/r1-original.jpg"],
      answer: "Holger"
    },
    {
      round: "guess", type: "choice", time: 20,
      question: "Hvem er dette?", look: "snap",
      options: ["Anna", "Cecilie", "Mille", "Sara"],
      images: ["img/q-mille-snap.png"], revealImages: ["img/q-mille-snap-original.jpg"],
      answer: "Mille"
    },
    { round: "dom", type: "vote", target: "person", time: 5, question: "Hvem ville blive cancelled efter ét afsnit af sin egen podcast?" },
    {
      round: "cosmic", type: "choice", time: 30,
      question: "Hvis vi byttede rundt på kæresterne og lod stjernetegnene bestemme, hvem ville så være det bedste romantiske match?",
      options: ["Holger og Mille", "Helene og Carl", "Anna og Mikkel", "Sara og Oliver"],
      answer: "Sara og Oliver",
      headline: "CHOK!",
      revealText: "Stjernerne har talt, og det er Sara og Oliver! Ingen så det komme. Er nytårsaftenen ved at blive årets største kærlighedsskandale?"
    },
    {
      round: "guess", type: "choice", time: 20,
      question: "Hvilke andre lande har Carl “boet” i?",
      options: ["Australien", "USA", "Norge", "Spanien"],
      images: ["img/q-carl-boet.jpg"],
      answer: "USA",
      revealText: "Han var på udveksling i USA."
    },
    {
      round: "stalking", type: "choice",
      question: "Hvad hedder Mikkel på Instagram?",
      options: ["vivmik", "plastikbukser", "mikse123", "mikkelvive"],
      answer: "plastikbukser",
      time: 30,
      images: ["img/i1-tegneserie-1.jpg", "img/i1-tegneserie-2.jpg"], comic: true
    },
    {
      round: "stalking", type: "choice", time: 30,
      question: "Om 10 år i 2036 – hvor mange år har efterskolepigerne så kendt hinanden?",
      options: ["19 år", "20 år", "21 år", "22 år"],
      images: ["img/q-pigerne-1.jpg", "img/q-pigerne-2.jpg", "img/q-pigerne-3.jpg"],
      answer: "21 år"
    },
    {
      round: "cosmic", type: "choice", time: 30,
      options: ["Sara og Mikkel", "Anna og Holger", "Cecilie og Oliver", "Helene og Mille"],
      question: "Hvilke to personer glemmer ifølge deres stjernetegn, hvad de spiste i går – men husker præcis, hvad du sagde under et skænderi i 2018?",
      answer: "Anna og Holger",
      headline: "AFSLØRET!",
      revealText: "De er skorpioner, og skorpionen glemmer aldrig noget. Hvert eneste skænderi siden 2018 ligger gemt i deres hemmelige arkiv."
    },
    {
      round: "guess", rich: true, type: "choice", time: 20,
      question: "Hvem er denne charmerende young rich guy?",
      options: ["Mikkel", "Carl", "Holger", "Oliver"],
      images: ["img/r2-skjult.jpg"], revealImages: ["img/r2-original.jpg"],
      answer: "Oliver"
    },
    { round: "dom", type: "vote", target: "person", time: 5, question: "Hvem ville bruge længst tid på at fortælle en historie uden en pointe?" },
    {
      round: "cosmic", type: "choice", time: 30,
      question: "Hvilket af aftenens par behøver ifølge deres stjernetegn mindst hjælp fra en parterapeut?",
      options: ["Sara og Carl", "Anna og Oliver", "Helene og Mikkel", "Cecilie og Holger"],
      answer: "Anna og Oliver",
      headline: "EKSKLUSIVT",
      revealText: "Begge stjernetegn hører til vandelementet. Ifølge stjernerne kan parterapeuten roligt tage fri i 2027."
    },
    {
      round: "stalking", type: "choice", time: 30,
      question: "Hvor mange videregående uddannelser har vi til sammen? (bachelor, kandidat osv.)",
      options: ["2", "3", "4", "5"],
      images: ["img/q-uddannelser-1.jpg", "img/q-uddannelser-2.jpg"],
      answer: "2"
    },
    {
      round: "stalking", type: "choice", time: 20,
      question: "Hvad hedder Cecilie til efternavn?",
      images: ["img/c-kasket.jpg", "img/c-hue.jpg", "img/c-sixpence.jpg", "img/c-hat.jpg"],
      options: ["Kasket", "Hue", "Sixpence", "Hat"],
      answer: "Hat"
    },
    {
      round: "guess", type: "choice", time: 20,
      question: "Hvem er det her?",
      options: ["Helene", "Cecilie", "Anna", "Sara"],
      images: ["img/q-hvem-er-det.jpg"],
      answer: "Sara"
    },
    {
      round: "stalking", type: "choice", time: 20,
      question: "Hvad hed Annas hund?",
      images: ["img/q-anna-hund.jpg"],
      options: ["Tiki", "Cookie", "Walter", "Herman"],
      answer: "Tiki"
    },
    {
      round: "stalking", type: "choice", time: 30, gallery: true,
      question: "Hvem har været kærester i længst tid?",
      options: ["Anna og Oliver", "Helene og Mikkel", "Sara og Carl", "Mille og Oliver", "Cecilie og Holger"],
      images: ["img/q-kaerester-1.jpg", "img/q-kaerester-2.jpg", "img/q-kaerester-3.jpg", "img/q-kaerester-4.jpg", "img/q-kaerester-5.jpg", "img/q-kaerester-6.jpg"],
      answer: "Cecilie og Holger"
    },
    {
      round: "guess", type: "choice", time: 20,
      question: "Hvor mange år er Carl ældre end Holger?",
      options: ["1 år", "2 år", "3 år", "4 år"],
      images: ["img/q-carl-holger.jpg"],
      answer: "3 år"
    },
    {
      round: "cosmic", type: "choice", time: 30,
      options: ["Carl", "Cecilie", "Mikkel", "Helene"],
      question: "Hvem har ifølge sit stjernetegn altid ret – indtil de googler det?",
      answer: "Mikkel",
      headline: "INDRØMMET!",
      revealText: "Vædderen er impulsiv og konkurrenceminded. Han har altid ret – lige indtil nogen finder telefonen frem."
    },
    {
      round: "stalking", type: "choice",
      question: "Hvem af os lagde dette billede på Instagram sommeren 2015?",
      options: ["Cecilie", "Sara", "Anna", "Mille"],
      answer: "Sara", time: 20,
      images: ["img/q1-sushi-2015.jpg"]
    },
    {
      round: "stalking", type: "text", time: 30,
      question: "Hvad studerer Helene lige nu?",
      hint: "Ingen svarmuligheder! Skriv jeres svar ned",
      images: ["img/q-helene-studie.jpg"],
      answer: "Bæredygtigt byggeri",
      revealText: "Hun tager en kandidat og skal være bæredygtighedskonsulent inden for bygning."
    },
    {
      round: "cosmic", type: "choice", time: 30,
      options: ["Holger og Helene", "Carl og Anna", "Mille og Oliver", "Sara og Cecilie"],
      question: "Hvilke to personer er ægte cosmic twins – med samme stjernetegn og fødselsdag?",
      answer: "Mille og Oliver",
      headline: "TILFÆLDE?",
      revealText: "Begge er fisk og har fødselsdag samme dag. Samme kærlighedshoroskop hver eneste dag. Stjernerne siger: Det er skæbnen."
    },
    { round: "dom", type: "vote", target: "person", time: 5, question: "Hvem bliver mest fornærmet over resultatet af quizzen?" },
    {
      round: "bonus", type: "choice", double: true, mystery: true,
      question: "Hvem har tegnet Carls tatovering?",
      options: ["Han fandt den på Pinterest", "Han fandt den bag på en morgenmadspakke", "Han fandt den i en børnebog", "Holger har tegnet den"],
      answer: "Holger har tegnet den", time: 30,
      images: ["img/q4-tatovering.jpg"]
    },
    {
      round: "bonus", type: "choice", double: true, time: 20,
      question: "Hvem af pigerne var roomies på efterskolen?",
      options: ["Anna og Helene", "Mille og Emma", "Johanne og Sara"],
      answer: "Anna og Helene",
      images: ["img/q-roomies-1.jpg", "img/q-roomies-2.jpg"]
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
