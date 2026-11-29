# PROJECT_STATUS – TTK4155 eksamensforberedelse

*Sist oppdatert: 2026-11-29 (slutten av Fase 2)*

## ⏰ Tidsramme
Eksamen er **lørdag 5. desember 2026 kl. 09:00–13:00** (Inspera, kilde: L1/L14).

## Arbeidsregel fra Petter
**Stopp etter hver fase og vent på godkjenning** før neste fase startes. Petter ser på produktet når nettsiden er ferdig, så det trengs ingen løpende publisering underveis.

## Nåværende fase
- **Fase 1 – Analyse: FERDIG.**
- **Fase 2 – Faglig innhold: FERDIG**, venter på godkjenning.
- Neste: Fase 3 (nettside). Ikke start før Petter har godkjent.

## Fase 2 – leveranser (`src/content/`)
| Leveranse | Omfang | Fil(er) |
|---|---|---|
| Teorikapitler | 16 (T01–T16), alle med læringsmål, eksempler, FORMEL-, OBS-, LAB- og EKSAMEN-bokser og quiz | `teori/*.md` |
| Labkapitler | 10 (L0–L9): oppkobling, kode, valg, feilsøking og eksamenskobling | `lab/*.md` |
| Quiz | **192 spørsmål** (142 teori + 50 lab), 10 typer inkl. dra-og-slipp på figur, kode-luker, felt og generatorer | `quiz/*.yaml` |
| Kodeoppgaver | **39**: C01–C23 (skriv), F01–F10 (finn feilen), A01–A06 (analyser). Alle har startkode, fasit, forklaring, alternativer, rubrikk og dokumentreferanser | `kode/*.yaml` |
| Fasitkontroll | **Alle 39 kompilerer** (avr-gcc -mmcu=atmega162, arm-none-eabi-gcc + SAM3X-headere, gcc). C01, C16, C22 og C23 har kjørbare tester | `scripts/check_solutions.py` |
| Øvingseksamener | **4 sett** i H25-struktur (49 p fast format + designcase 3 × 17 p) | `eksamen/sett-1…4.yaml` |
| Dokumentbibliotek | 31 poster med verifiserte sidetall. Offentlige lenker til kurssiden/produsent, NTNU-materiale merket «Canvas» | `dokumenter.yaml` |
| Formelark | Alle formler med lenke til kapitlet | `formler.md` |
| Innholdsvalidator | Struktur, kryssreferanser, poengsummer og dokument-ID-er | `scripts/validate_content.py` |
| Innholdsformat (spesifikasjon for Fase 3) | Inkl. widgetliste (22), generatorparametre (8) og figurer (7) | `planning/11_innholdsformat.md` |

## Viktige beslutninger
1. **H25 er hovedmal** for eksamensformat og simulator (L14: «last year's exam is representative»). Designcaset utgjør ca. 51 %.
2. **Motordriver: DRV8871** (Petter bekreftet). Den er primær i T15/L8, og A3959 (labmanual) nevnes som eldre revisjon.
3. **Ingen NTNU-PDF-er publiseres** (slides, eksamener). Plattformen henviser til Canvas, og Petter har godtatt det. Datablad og manualer lenkes til kursets offentlige sider eller produsent.
4. **Innholdsformat:** Markdown + YAML i `src/content/`. Det er nettsidens datakilde (se `planning/11`).
5. **Teknologi (Fase 3):** React + Vite (statisk, `base: '/ByggernForberedelse/'`, HashRouter), react-markdown + remark-gfm/math + rehype-katex, CodeMirror 6 (C), `diff`, `yaml`, MiniSearch (søk) og localStorage (progresjon). Publiseres med en gh-pages-gren.
6. **Kildemerking:** kursinnhold er umerket, supplement er merket [S] og utledninger [U]. Avvik er samlet i `planning/10` (A1–A19).

## Kjente usikkerheter (tas i Fase 4)
- Dyplenker `#page=N` forutsetter at PDF-sidetall = trykt sidetall. Det er sannsynlig for ATmega162 (trykte sider 2–318 er sammenhengende), men må stikkprøves.
- Eksterne lenker må sjekkes: TI (`ti.com/lit/...`), NXP og beyondlogic.
- MAX156-referansen (A16) presenteres som usikker: «sjekk gruppens løsning».
- SSD1309-kommandoene er hentet fra IO-manualen, ikke fra SSD1309-databladet.
- DRV8871-sannhetstabellen er fra TI-dokumentasjon via søk (A19).

## Gjenstående arbeid
**Fase 3 – nettside (etter godkjenning):**
1. Vite/React-oppsett, layout (navy/grafitt + cyan/teal + grønn), navigasjon, innholdsfortegnelse per kapittel, forrige/neste, søk.
2. Markdown-rendering med bokser, KaTeX, kodeblokker, quiz- og widget-innbygging.
3. Quizmotor for alle 10 typer, inkl. SVG-figurer for `slots` (buck, boost, lm7805, i2c, node1, node2, hbro).
4. 8 generatorer (spi, canarb, canstuff, minnekart, timer, uart, adc, canbittiming) og 22 widgets (liste i `planning/11`).
5. Kodearena med CodeMirror (startkode, tilbakestill, fasit, diff, forklaring og rubrikk).
6. Eksamenssimulator (4 sett + tilfeldig sett, retting, resultat per tema og repetisjonsråd).
7. Dokumentbibliotek, formelark, progresjon (localStorage) og forside med studieplan.

**Fase 4:** faglig og teknisk QA (stikkprøver mot PDF, lenkesjekk, test av alle quizer og generatorer), bygg, publisering på GitHub Pages og verifisering av live-siden.

## Hvordan fortsette i en ny samtale
1. Les denne filen og `planning/11_innholdsformat.md`. De er nok til å bygge nettsiden.
2. Kjør `python3 scripts/validate_content.py` og `python3 scripts/check_solutions.py` (krever avr-gcc, arm-none-eabi-gcc og SAM3X-headere fra github.com/TTK4155/node2, sti i `SAM_HEADERS`).
3. Faglige detaljer: `planning/04`, `05` og `notes/`. Ikke les PDF-ene på nytt.
