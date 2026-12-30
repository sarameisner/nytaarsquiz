# Nytårsquiz – Y2K editorial

## Filer
- `index.html` – siden
- `css/style.css` – design
- `js/questions.js` – **alt indhold: deltagere, par, hold, runder, spørgsmål og facit**
- `js/app.js` – funktionalitet
- `img/` billeder · `media/` video og lyd · `fonts/` skrifttyper

## GitHub Pages
Upload alt indholdet til et repository. Gå derefter til Settings → Pages, vælg `main` og `/ (root)`.
Siden er offentlig for alle med linket, og facit står i `js/questions.js`.

## Sådan kører du quizzen
1. Åbn siden i Chrome. Cast fanen via ⋮ → Cast, og tryk F for fuld skærm.
2. Tryk **Hold** på startskærmen, hvis I spiller på hold. Ellers spiller alle hver for sig.
3. Ved hvert spørgsmål: **Start tid** → **Afslør svar** → **Giv point** (klik dem, der svarede rigtigt) → **Næste**.
4. Folkets dom: **Start tid** → alle peger → klik dem med flest stemmer → **Giv −1 point**. **Fortryd dom** giver pointene tilbage.
5. **Hitliste** viser den animerede pointtavle. Under "Ret point" kan du justere og nulstille.
6. Finalen: **Afslør vinderen**.

Point og fremskridt gemmes i browseren, så intet går tabt ved genindlæsning.
Point kan ikke gives to gange: et hold er enten valgt eller ikke valgt på hvert spørgsmål.

## Tastatur
| Tast | Handling |
|---|---|
| → / ← | Næste / forrige |
| Home | Til forsiden |
| Mellemrum | Start / pause tid |
| + / − | 5 sekunder mere / mindre |
| R | Afslør svar · vis mystery-spørgsmål · giv minuspoint i Folkets dom |
| G | Giv point |
| S | Hitliste |
| F | Fuld skærm |
| H | Skjul / vis knapperne |
| M | Lyd til / fra |
| Esc | Luk vindue |
