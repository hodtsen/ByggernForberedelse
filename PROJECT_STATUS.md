# PROJECT_STATUS – TTK4155 eksamensforberedelse

*Sist oppdatert: 2026-11-29 (slutten av Fase 4)*

## ⏰ Tidsramme
Eksamen er **lørdag 5. desember 2026 kl. 09:00–13:00** (Inspera, kilde: L1/L14).

## Arbeidsregel fra Petter
**Stopp etter hver fase og vent på godkjenning** før neste fase startes. Petter ser på produktet når nettsiden er ferdig, så det trengs ingen løpende publisering underveis.

## Nåværende fase
- **Fase 1 – Analyse: FERDIG.**
- **Fase 2 – Faglig innhold: FERDIG** (godkjent).
- **Fase 3 – Nettside: FERDIG** (godkjent).
- **Fase 4 – QA, forbedringer og publisering: FERDIG.** Bygget nettside ligger på grenen `gh-pages`. Petter slår på Pages selv (Settings → Pages → «Deploy from a branch» → `gh-pages` / root). Adresse: https://hodtsen.github.io/ByggernForberedelse/
- Videre oppdateringer: endre innhold i `src/content/`, kjør testene og `scripts/deploy.sh`.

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
| Retting | Se over |
| Kontrast | Alle tekstfarger i begge temaer ≥ 4,5:1 | `node scripts/contrast.mjs` |
| Lengdeskjevhet | Riktig svar lengst i 9 av 76 flervalg | `node scripts/bias.mjs` |
| Interaksjon | 19 sjekker: flervalg, figur-luker, generator, autosave, fasit/diff/rubrikk/tilbakestill, eksamen levert og lagret, tilfeldig sett stabilt, søk, fremdrift, dokumentlenker, mobilmeny | `python3 scripts/e2e.py` |
| Mobil | Ingen horisontal overflyt ved 360 px på hovedsidene | (del av QA-runden) |

## Viktige beslutninger
1. **H25 er hovedmal** for eksamensformat og simulator (L14: «last year's exam is representative»). Designcaset utgjør ca. 51 %.
2. **Motordriver: DRV8871** (Petter bekreftet). Den er primær i T15/L8, og A3959 (labmanual) nevnes som eldre revisjon.
3. **Ingen NTNU-PDF-er publiseres** (slides, eksamener). Plattformen henviser til Canvas, og Petter har godtatt det. Datablad og manualer lenkes til kursets offentlige sider eller produsent.
4. **Innholdsformat:** Markdown + YAML i `src/content/` (se `planning/11`).
5. **Kildemerking:** kursinnhold er umerket, supplement er merket [S] og utledninger [U]. Avvik er samlet i `planning/10` (A1–A19).
6. **Ingen nettleserdialoger:** bekreftelser (lever eksamen, tilbakestill kode, slett fremdrift) skjer i siden.

## Fase 4 – leveranser
| Del | Hva | Filer |
|---|---|---|
| Svaralternativer | Alle 101 flervalg- og fleresvarspørsmål er gjennomgått. Før: riktig svar var lengst i 67 av 76 flervalg (snitt 2,5× lengre). Etter: lengst i 9 av 76, snitt 0,99×. Nye distraktorer er vanlige misforståelser. **Alle 279 alternativer og alle 61 sant/usant-påstander har nå forklaring**, og etter «Sjekk svar» vises forklaringen på hvert alternativ | `planning/quiz_revisjon_*.yaml`, `scripts/apply_revisjon.mjs`, `scripts/bias.mjs` |
| Lys og mørk modus | Lyst tema (kald, lys «labbark») og mørkt tema (instrumentpanel). Følger systemet, kan byttes i toppfeltet og huskes. Logikkanalysatoren på forsiden er mørk i begge. Alle tekstfarger ≥ 4,5:1 (WCAG AA) | `src/styles/app.css`, `src/lib/theme.js`, `scripts/contrast.mjs` |
| Læringsflyt | Status under kapitteltittel (quiz, kode, lest). «Neste steg» nederst i hvert kapittel: kodeoppgaver, generatorer, feilene dine, labkobling, merk som lest og gå videre. Sidemeny gruppert i Øv og Slå opp. «Repeter feil» på forsiden. Fremdrift viser svakeste kapitler med lenker til øving. Lenke fra spørsmål til kapittel i øvingsarena og eksamensretting | `ChapterPage.jsx`, `Layout.jsx`, `Home.jsx`, `ProgressPage.jsx`, `Feedback.jsx` |
| Feilrettinger | Filtrert spørsmålsliste fryses mens du svarer (spørsmål forsvant fra «Feil sist» før man rakk å lese forklaringen). Mobil: ingen horisontal overflyt (fremdriftstabellen), snarvei skjult i søkeknappen | `Practice.jsx`, `app.css` |
| Sidetall | 33 dyplenker kontrollert mot de publiserte PDF-ene på kurssiden (PDF-side = trykt side). Rettet: SAM3X PMC_PCER0 s. 537 → 542 (PCER1 s. 563). T02-05 presisert mot DS162 s. 264 | `dokumenter.yaml` |
| Lenker | Alle 21 lenker til ttk4155.github.io finnes i kursets repo. itk.ntnu.no (IO-kort, Motor Shield), NXP UM10204, beyondlogic og TI DRV8871 svarer. TI slla272 og snva558 ble ikke kontrollert (tilgang til nettstedet ble ikke godkjent) | – |
| Publisering | `base: './'` (relative stier, robust mot store/små bokstaver i adressen). `scripts/deploy.sh` bygger og pusher `dist/` til `gh-pages`. Testet med simulert Pages-understi: 82 ruter, 0 feil, 0 manglende ressurser | `vite.config.js`, `scripts/deploy.sh` |

## Kjente usikkerheter
- MAX156-referansen (A16) presenteres som usikker: «sjekk gruppens løsning».
- SSD1309-kommandoene er hentet fra IO-manualen, ikke fra SSD1309-databladet.
- DRV8871-sannhetstabellen er fra TI-dokumentasjon via søk (A19).
- TI slla272 og snva558 er ikke kontrollert i Fase 4.
- Hoved-JS-pakken er ca. 330 kB gzip fordi alt innhold er bakt inn. Det er greit for en statisk side, men kan deles opp om lastetiden blir et problem.

## Hvordan fortsette i en ny samtale
1. Les denne filen og `planning/11_innholdsformat.md`.
2. `npm ci && npx vite build && npx vite preview --port 4173` (med `BASE=http://localhost:4173/` for testskriptene), deretter `python3 scripts/smoke.py` og `python3 scripts/e2e.py` (Chrome på `/usr/bin/google-chrome`, Python Playwright).
3. Faglige detaljer: `planning/04`, `05` og `notes/`. Ikke les PDF-ene på nytt.
