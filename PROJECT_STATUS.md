# PROJECT_STATUS – TTK4155 eksamensforberedelse

*Sist oppdatert: 2026-11-29 (slutten av Fase 1)*

## ⏰ Tidsramme
Eksamen er **lørdag 5. desember 2026 kl. 09:00–13:00** (Inspera, kilde: L1/L14). Det gir **6 dager**. Planen under er derfor prioritert etter eksamensvekt. De mest eksamensrelevante delene bygges og publiseres først, og plattformen utvides deretter fortløpende.

## Nåværende fase
**Fase 1 – Analyse og kartlegging: FERDIG.**
Neste er Fase 2 (faglig innholdsproduksjon).

## Fullførte oppgaver (Fase 1)
| Leveranse | Fil |
|---|---|
| 1. Dokumentoversikt (alle 35 dokumenter) | `planning/01_dokumentoversikt.md` |
| 2. Eksamensanalyse (H21–H25) | `planning/02_eksamensanalyse.md` |
| 3–4. Pensumkart + dekningsmatrise (T01–T16) | `planning/03_pensumkart_og_dekningsmatrise.md` |
| 5. Teknisk oversikt over labben (Node 1/2, pinner, CAN-oppsett, valg, feil) | `planning/04_lab_teknisk_oversikt.md` |
| 6. Register- og maskinvareoversikt | `planning/05_register_og_maskinvare.md` (+ `planning/data/atmega162_register_summary.txt`) |
| 7. Tekniske manualer (inkl. offentlige kurs-PDF-er funnet på ttk4155.github.io) | `planning/06_tekniske_manualer.md` |
| 8. Kapittelplan (16 teorikapitler, 10 labkapitler, kodearena) | `planning/07_kapittelplan.md` |
| 9. Kodeoppgaver, quiz, generatorer, visualiseringer, simulator | `planning/08_oppgaver_og_interaktivitet.md` |
| 10. Dokumentbibliotek og rettigheter | `planning/09_dokumentbibliotek_og_rettigheter.md` |
| Kildepolicy og avviksregister (13 avvik) | `planning/10_kildeoversikt_og_avvik.md` |
| Detaljnotater per dokumentgruppe | `planning/notes/01–06` |

## Viktige beslutninger
1. **H25 er hovedmal** for eksamensformat og simulator (L14: «last year's exam is representative»). Designcaset utgjør ca. 51 %.
2. **Innholdsformat:** Fase 2-innholdet skrives direkte som Markdown/MDX per kapittel i `content/` og som JSON for oppgaver i `content/exercises/`. Da blir Fase 2-leveransen samtidig nettstedets datakilde. Det er ingen frontend-design i Fase 2.
3. **Teknologivalg (forslag til Fase 3):** React + Vite (statisk, `base: '/ByggernForberedelse/'`), CodeMirror 6 med C-syntaks, `diff` for fasitsammenligning, KaTeX for formler, SVG for diagrammer og localStorage for progresjon.
4. **Ingen publisering av NTNU-PDF-er** (slides, eksamener) på offentlige GitHub Pages. Datablad, appnotes, labmanual og maskinvaremanualer lenkes fra kursets egne offentlige sider. Se `planning/09`. ⚠ Venter på bekreftelse fra Petter.
5. **Motordriver-avvik** (A3959 i labmanual vs DRV8871 i Motor Shield v26) forklares begge veier.

## Identifiserte problemer og usikkerheter
- Uke 38-videoene (prosessorbegreper, minne og minnearkitektur, databusser) finnes ikke i prosjektet. T04 og T06 bygges på labmanual, labslides, datablad og eksamener, med supplement merket [S].
- ATmega162- og SAM3X-databladene finnes bare som tekst i prosjektet. Sidetall er hentet fra tekstens sidemarkører og må stikkprøves mot PDF.
- MCP2515-, MAX156- og SSD1309-databladene er ikke lest ennå. De ligger offentlig på kurssiden og leses i Fase 2 for kapitlene T12/L5/L6, T9/L3 og L4.
- H23-designcaset mangler oppgavetekst (bare fasitkode). H21 mangler oppgavetekst.
- Flere fasiter i eksamensmaterialet inneholder kodefeil. Se avviksregisteret.

## Gjenstående arbeid – prioritert plan
**Fase 2 (innhold, høyest eksamensvekt først)**
1. Eksamensnære byggesteiner: generatorer G1–G5 (minnekart, SPI-bølgeform, CAN-arbitrering/-stuffing, timer), lab-blokkdiagram-oppgaver og regulator-dra-og-slipp.
2. Teori T6 (minne/adressedekoding), T8 (timere), T10 (SPI/I2C), T12 (CAN), T7 (interrupts), T5 (embedded C), T3 (regulatorer).
3. Lab L0–L8 (labben er grunnlag for en stor del av eksamen).
4. Kodearena C03–C17 og F01–F10 (ATmega162-fokus, eksamensformat).
5. Øvrige teorikapitler (T1, T2, T4, T9, T11, T13–T16), SAM3X-oppgaver C18–C23 og formelark.

**Fase 3:** nettside (React/Vite), komponenter, simulator, progresjon, dokumentbibliotek.
**Fase 4:** faglig og teknisk kvalitetssikring, bygg, test og publisering på GitHub Pages.

## Hvordan fortsette i en ny samtale
1. Les denne filen og `planning/02`, `03`, `07` og `08`. De er nok til å starte Fase 2 uten å analysere dokumentene på nytt.
2. Detaljer om et tema slås opp i `planning/notes/` (sidetall og kilder er oppgitt der) i stedet for å lese PDF-ene på nytt.
3. Oppdater dekningsmatrisen i `planning/03` og denne filen etter hvert kapittel.
