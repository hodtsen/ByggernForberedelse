# PROJECT_STATUS – TTK4155 eksamensforberedelse

*Sist oppdatert: 2026-11-29 (slutten av Fase 3)*

## ⏰ Tidsramme
Eksamen er **lørdag 5. desember 2026 kl. 09:00–13:00** (Inspera, kilde: L1/L14).

## Arbeidsregel fra Petter
**Stopp etter hver fase og vent på godkjenning** før neste fase startes. Petter ser på produktet når nettsiden er ferdig, så det trengs ingen løpende publisering underveis.

## Nåværende fase
- **Fase 1 – Analyse: FERDIG.**
- **Fase 2 – Faglig innhold: FERDIG** (godkjent).
- **Fase 3 – Nettside: FERDIG**, venter på godkjenning. Kildekoden er på `main`, men nettsiden er **ikke publisert** ennå.
- Neste: Fase 4 (QA og publisering på GitHub Pages). Ikke start før Petter har godkjent.

## Fase 3 – leveranser
| Del | Innhold | Filer |
|---|---|---|
| Oppsett | Vite 5 + React 18, HashRouter, `base: '/ByggernForberedelse/'`. Innholdet parses ved bygging til modulen `virtual:content` (YAML, frontmatter, TOC, søkeseksjoner) | `vite.config.js`, `src/main.jsx`, `src/App.jsx` |
| Design | Navy/grafitt, cyan for signal, teal for struktur, grønn for riktig/ferdig, amber for eksamen. IBM Plex Sans, Plex Sans Condensed (overskrifter, ID-er) og Plex Mono (kode). Det ene «store» elementet er logikkanalysator-heroen som dekoder SPI-ordet «BYGGERN». Responsiv ned til 360 px, synlig tastaturfokus, `prefers-reduced-motion` respekteres | `src/styles/app.css`, `src/components/AnalyzerHero.jsx` |
| Sider | Forside (studieplan etter eksamensvekt, fremdrift, eksamensfakta), teori- og labkapitler (TOC med aktiv seksjon, relaterte kapitler/kode/dokumenter, merk som lest, forrige/neste), øvingsarena (spørsmålsbank med filtre + 8 generatorer), kodearena, eksamenssimulator, formelark, dokumentbibliotek, fremdrift (eksport/import/slett), søk (Ctrl+K eller `/`) | `src/pages/*` |
| Quizmotor | 10 typer, delpoeng, normalisering (tall, hex, bin, liste, sekvens, tekst), deterministisk stokking av alternativer, dra-og-slipp + klikk + nedtrekk på SVG-figurer | `src/components/quiz/*`, `src/lib/answers.js` |
| Figurer | buck, boost, lm7805, i2c, node1, node2 | `src/components/figures/SlotFigures.jsx` |
| Widgets | 22 interaktive (systemdiagram, LED, wired-AND, bitkalkulator, instruksjonssyklus, regulatorer, XMEM, minnekart, interrupt, timer, ADC, PWM/RC, enkoder, H-bro DRV8871, SPI, I2C, UART, CAN-ramme, arbitrering, stuffing, feiltilstander, bit-timing). Lastes ved behov | `src/components/widgets/*` |
| Generatorer | spi, canarb, canstuff, minnekart, timer, uart, adc, canbittiming | `src/generators/*` |
| Kodearena | CodeMirror 6 (C), autosave, startkode/tilbakestill, fasit, diff mot fasit, forklaring, rubrikk med egenvurdering | `src/pages/CodeTask.jsx`, `src/components/code/*` |
| Eksamenssimulator | 4 sett + tilfeldig sett (deterministisk fra frø), ingen tidsgrense, automatisk retting av fast format, egenvurdering av kodeoppgaver, resultat per oppgave og per kapittel, repetisjonsråd under 60 % | `src/pages/ExamRun.jsx`, `src/lib/exam.js` |
| Fremdrift | localStorage `byggern.fremdrift.v1` (kapitler, quiz, kode, eksamen, sist besøkt) | `src/lib/progress.js` |

## Testing (alle grønne 2026-11-29)
| Test | Hva den sjekker | Kommando |
|---|---|---|
| Innhold | Struktur, kryssreferanser, poengsum 100 per sett | `python3 scripts/validate_content.py` |
| Fasiter | 39 kodefasiter kompilerer | `python3 scripts/check_solutions.py` |
| Generatorer | 1600 genererte oppgaver godtar sin egen fasit | `node scripts/gentest.mjs` |
| Retting | Alle 192 spørsmål gir 1 med fasit og 0 med tomt svar | `node scripts/gradetest.mjs` |
| Røyktest | 82 ruter i Chrome: ingen JS-feil, ingen KaTeX-feil, ingen tomme sider eller ødelagte widgets | `python3 scripts/smoke.py` (krever `npx vite preview --port 4173`) |
| Interaksjon | 19 sjekker: flervalg, figur-luker, generator, autosave, fasit/diff/rubrikk/tilbakestill, eksamen levert og lagret, tilfeldig sett stabilt, søk, fremdrift, dokumentlenker, mobilmeny | `python3 scripts/e2e.py` |
| Mobil | Ingen horisontal overflyt ved 360 px på hovedsidene | (del av QA-runden) |

## Viktige beslutninger
1. **H25 er hovedmal** for eksamensformat og simulator (L14: «last year's exam is representative»). Designcaset utgjør ca. 51 %.
2. **Motordriver: DRV8871** (Petter bekreftet). Den er primær i T15/L8, og A3959 (labmanual) nevnes som eldre revisjon.
3. **Ingen NTNU-PDF-er publiseres** (slides, eksamener). Plattformen henviser til Canvas, og Petter har godtatt det. Datablad og manualer lenkes til kursets offentlige sider eller produsent.
4. **Innholdsformat:** Markdown + YAML i `src/content/` (se `planning/11`).
5. **Kildemerking:** kursinnhold er umerket, supplement er merket [S] og utledninger [U]. Avvik er samlet i `planning/10` (A1–A19).
6. **Ingen nettleserdialoger:** bekreftelser (lever eksamen, tilbakestill kode, slett fremdrift) skjer i siden.

## Fase 4 – plan
1. Faglig QA: stikkprøver av sidetall og dyplenker `#page=N` mot PDF-ene, gjennomlesing av kapitler i nettleseren.
2. Lenkesjekk for eksterne lenker (TI, NXP, Microchip, beyondlogic, kursets GitHub-sider).
3. Publisering: bygg `dist/` og push til grenen `gh-pages` (git-push fungerer fra dette miljøet; GitHub-API-et for Pages-innstillinger er blokkert). **Petter må kanskje slå på Pages selv:** Settings → Pages → «Deploy from a branch» → `gh-pages` / root.
4. Verifisering av live-siden (alle ruter, mobil, ingen 404 på ressurser).

## Kjente usikkerheter (tas i Fase 4)
- Dyplenker `#page=N` forutsetter at PDF-sidetall = trykt sidetall. Det er sannsynlig for ATmega162, men må stikkprøves.
- Eksterne lenker må sjekkes: TI (`ti.com/lit/...`), NXP og beyondlogic.
- MAX156-referansen (A16) presenteres som usikker: «sjekk gruppens løsning».
- SSD1309-kommandoene er hentet fra IO-manualen, ikke fra SSD1309-databladet.
- DRV8871-sannhetstabellen er fra TI-dokumentasjon via søk (A19).
- Hoved-JS-pakken er ca. 330 kB gzip fordi alt innhold er bakt inn. Det er greit for en statisk side, men kan deles opp om lastetiden blir et problem.

## Hvordan fortsette i en ny samtale
1. Les denne filen og `planning/11_innholdsformat.md`.
2. `npm ci && npx vite build && npx vite preview --port 4173`, deretter `python3 scripts/smoke.py` og `python3 scripts/e2e.py` (Chrome på `/usr/bin/google-chrome`, Python Playwright).
3. Faglige detaljer: `planning/04`, `05` og `notes/`. Ikke les PDF-ene på nytt.
