# 11 – Innholdsformat (Fase 2 → Fase 3)

Alt faglig innhold ligger i `src/content/` og leses av nettsiden i Fase 3. Innholdet kan leses direkte på GitHub.
**Validering:** `python3 scripts/validate_content.py` (struktur og kryssreferanser) og `python3 scripts/check_solutions.py` (kompilerer alle fasiter og kjører testene). Begge skal gi 0 feil før publisering.

## Filoversikt
| Mappe/fil | Innhold |
|---|---|
| `teori/T01–T16-*.md` | 16 teorikapitler |
| `lab/L0–L9-*.md` | 10 labkapitler |
| `quiz/<kapittel-ID>.yaml` | Quiz per kapittel (192 spørsmål) |
| `kode/*.yaml` | 39 kodeoppgaver: C01–C23 (skriv), F01–F10 (finn feilen), A01–A06 (analyser) |
| `eksamen/sett-1…4.yaml` | 4 øvingseksamener i H25-struktur |
| `dokumenter.yaml` | Dokumentbiblioteket (31 poster) |
| `formler.md` | Formelark |

## Kapitler (`teori/*.md`, `lab/*.md`)
Frontmatter (YAML): `id`, `tittel`, `kort`, `del` (teori|lab), `nr`, `lab` (lab-IDer, bare i teori), `teori` (teori-IDer), `kode` (kodeoppgave-IDer), `dokumenter` (dokument-IDer fra `dokumenter.yaml`), `kilder` (liste med tekst).

Konvensjoner i brødtekst:
- Matematikk: `$...$` og `$$...$$` (KaTeX).
- Bokser: `> [!TYPE] Tittel` der TYPE ∈ MAL (læringsmål), LAB (kobling til labben), EKSAMEN, OBS (typiske misforståelser), FORMEL, DEF, TIPS, EKSTRA (valgfri fordypning, sammenleggbar), SUPPLEMENT (stoff utenfor kursdokumentene), KILDE.
- Kildemerking: `[K]` kursinnhold (standard, umerket), `[S]` supplement, `[U]` utledning.
- Interne lenker: `/teori/T08`, `/lab/L5`, `/kode/C08`, `/oppgaver`, `/eksamen`.
- Interaktive komponenter: kodeblokk med språk `widget`, første linje = komponentnavn, deretter valgfri YAML-konfigurasjon.
- Quiz: kodeblokk med språk `quiz` og innhold `T08` (hele settet) eller `T08: 1,3` (utvalg).

### Widgets som brukes (må implementeres i Fase 3)
| Navn | Kapittel | Funksjon |
|---|---|---|
| `systemdiagram` | T01, L0 | Klikkbart Byggern-diagram (blokk → forklaring + lenke) |
| `instruksjonssyklus` | T04 | Fetch–decode–execute trinnvis |
| `bitkalk` | T05 | Bitkalkulator: hex/bin/des, sett/nullstill/toggle med C-uttrykk |
| `ledkalk` | T02 | LED-motstand fra VCC, VF, IF og VOL |
| `wiredand` | T02 | Open drain / wired-AND-sannhetstabell |
| `regulator` (×3, config) | T03 | Buck/boost/lineær: strømløp ON/OFF, D → Vout |
| `xmem` | T06, L2 | Busssyklus ALE/latch/RD/WR trinnvis |
| `minnekart` | T06 | CS-uttrykk → start/slutt/størrelse (bruker generatoren G1) |
| `interrupt` | T07 | Interrupt-tidslinje (flagg, I-bit, vektor, RETI) |
| `timer` | T08 | TCNT/OCR/TOP/flagg og utgangspinne i normal/CTC/PWM |
| `adc` | T09 | Vin, Vref og n → kode og kvantisering |
| `pwmrc` | T09 | PWM → RC-filter (rippel og respons) |
| `spi` (×2) | T10 | Skiftregister og modusvelger med bølgeform |
| `i2c` | T10 | Start/adresse/ACK/stopp trinnvis |
| `uart` | T11 | Rammebygger: tegn → bølgeform (paritet, stoppbit) |
| `canframe` | T12 | Rammebygger med stuffing |
| `canarb` | T12 | Arbitrering bit for bit |
| `canstuff` | T12 | Stuff-bit-trener |
| `canfeil` | T12 | Feiltilstandsmaskin (TEC/REC) |
| `canbittiming` | T12, L6 | TQ/segmenter → CNF1–3 og CAN_BR, samplingspunkt |
| `encoder` | T15 | Kvadratursignaler og retning |
| `hbro` | T15 | H-bro-strømløp: drive/coast/brake (DRV8871-tabell) |

## Quiz (`quiz/<kapittel>.yaml`)
Felles felter: `id`, `type`, `niva` (1–3), `sporsmal` (markdown), `forklaring` (markdown, valgfri), `kilde`.

| Type | Spesifikke felter | Retting |
|---|---|---|
| `mc` | `alternativer: [{tekst, riktig: bool, hvorfor?}]`, nøyaktig én riktig | Alt eller ingenting. `hvorfor` vises for valgt feil alternativ |
| `multi` | Som `mc`, ≥ 1 riktig | Delpoeng: (riktige valgt − gale valgt)/antall riktige, min 0 |
| `tf` | `pastander: [{tekst, svar: bool}]` | Delpoeng per påstand |
| `num` | `svar` (tall), `toleranse` (absolutt), `enhet?` | Godta komma eller punktum |
| `text` | `svar: [..]`, `normaliser` | Se normalisering |
| `match` | `par: [{venstre, hoyre}]` (høyresider stokkes) | Delpoeng per par |
| `code` | `kode` med `{{1}}…{{n}}`, `luker: [{valg: [..], riktig: indeks}]` | Delpoeng per luke |
| `slots` | `figur` (buck, boost, lm7805, i2c, node1, node2, hbro), `luker: [{id, beskrivelse, riktig}]`, `etiketter: [{id, tekst}]`, `gjenbruk?: true` | Delpoeng per luke. Med `gjenbruk` kan samme etikett brukes flere ganger (f.eks. to kondensatorer) |
| `fields` | `felter: [{etikett, svar: [..], normaliser, toleranse?}]` | Delpoeng per felt |
| `gen` | `generator`, `params` | Generatoren lager oppgavetekst, figur og fasit |

**Normalisering:** `hex` (godtar `0x` og store/små bokstaver, sammenligner tallverdi), `bin` (godtar `0b`, mellomrom), `tall` (komma/punktum, sammenligner med `toleranse`), `liste` (kommaseparert, rekkefølge ignoreres), `tekst` (trim, små bokstaver, uten skråstrek/punktum).

### Generatorer (`gen`) og parametre
| Navn | Parametre | Oppgave og fasit |
|---|---|---|
| `spi` | `modus` (0–3), `master`/`slave` (8-bit streng) eller `seed` | SVG-bølgeform (SCK, MOSI, MISO, /SS) → to binærstrenger |
| `canarb` | `ider: [hex]` eller `seed` + `noder` (3–5), ev. `startet` (node som allerede sender) | Rekkefølge |
| `canstuff` | `id`, `data`, `rtr` eller `seed` | Ustuffet bitstrøm → dominant nivå + posisjoner for stuff-bit |
| `minnekart` | `seed`, `bits` (12 eller 16) | 2–3 CS-uttrykk → start, slutt, størrelse og hull (hex) |
| `timer` | `seed` eller `fclk`, `f`, `modus`, `bredde` | Prescaler + OCR/TOP, faktisk f og feil |
| `uart` | `seed` eller `fosc`, `baud`, `u2x` | UBRR + feil % |
| `adc` | `seed` eller `n`, `vref`, `vin` | Kode, LSB og feil |
| `canbittiming` | `seed` eller `mck`/`fosc`, `bitrate`, segmenter | BRP, felt og registerverdier (CAN_BR / CNF1–3) |

Alle generatorer er deterministiske for gitt `seed`. Fasiten beregnes, og den lagres aldri som tekst.

## Kodeoppgaver (`kode/*.yaml`)
Felles: `id`, `type` (`skriv` standard | `finnfeil` | `analyse`), `tittel`, `niva`, `mcu` (`atmega162` | `sam3x` | `generisk`), `tema`, `teori`, `lab`, `oppgave` (md), `forklaring` (md), `dokumenter: [{dok, side?|kap?|oppg?}]`.
- `skriv` / `finnfeil`: `startkode`, `fasit`, `alternativer` (md), `rubrikk: [{punkt, poeng}]`, valgfritt `hint`, `test` (C-kode med `main()` og `assert`, bare for `generisk`; kjøres sammen med fasiten), `startkode_kompilerer: false` når feilen er en kompileringsfeil.
- `analyse`: `kode` (skrivebeskyttet) og `felter` (som quiz-typen `fields`).
- I editoren: syntaksutheving, tilbakestill, vis fasit, tekstlig diff mot fasit (**ikke** en vurdering av om koden virker) og egenvurdering med rubrikken.

## Eksamenssett (`eksamen/*.yaml`)
`id`, `tittel`, `inspirert_av`, `beskrivelse`, `designcase` (md) og `oppgaver: [{nr, tittel, del?: design, deler: [{ref, poeng}], params?}]`.
`ref` er `quiz:ID`, `kode:ID` eller `gen:NAVN` (med `params` på oppgaven). Poengsum = 100 (del 1 ≈ 49, designcase 3 × 17 = 51). Kodeoppgaver rettes med egenvurdering (rubrikk), objektive deler automatisk. Resultatsiden grupperer poeng per kapittel (prefikset i ID-en) og anbefaler repetisjon.

## Dokumenter (`dokumenter.yaml`)
`id`, `navn`, `type`, `kategori`, `versjon?`, `beskrivelse`, `url` (null for Canvas), `kilde`, `tilgang` (`offentlig` | `canvas`), `kapitler`, `sider: [{side, til?, tema, kapittel}]`, `seksjoner: [{kap, tema}]`, `alias?`, `merknad?`.
- «Åpne» = innebygd visning eller ny fane. «Last ned» = direkte lenke. Dyplenke `url#page=side`.
- `canvas`-dokumenter vises med teksten «Tilgjengelig i Canvas» og uten lenke.
