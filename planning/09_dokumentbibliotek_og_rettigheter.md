# 09 – Dokumentbibliotek: hvilke PDF-er skal være tilgjengelige, og hvordan (Fase 1.5 pkt. 10)

## Viktig forutsetning: GitHub Pages er offentlig
Et nettsted på GitHub Pages fra et offentlig repo er åpent for alle. Pages fra et privat repo krever betalt GitHub-plan, og nettstedet blir likevel offentlig med mindre man har Enterprise. Alt som legges i `public/documents/` blir altså **offentlig distribuert**.

## Vurdering per dokumentgruppe
| Gruppe | Opphav / status | Anbefaling |
|---|---|---|
| Datablad (ATmega162, SAM3X, MCP2515, MAX156, SSD1309 m.fl.) og appnotes (AN228, AN713, AVR042) | Produsentdokumenter som kurset selv publiserer offentlig på ttk4155.github.io | **Lenke** til kursets offentlige kopi. «Åpne» = innebygd visning av den eksterne URL-en, «Last ned» = direkte lenke. Kopiering til repoet er unødvendig og gir dobbel distribusjon |
| Labmanual v6.1.5 | Offentlig release på github.com/TTK4155/lab_manual | **Lenke** til release-siden. Seksjonshenvisninger brukes i plattformen |
| IO-board- og Motor Shield-manual | Offentlige nettsider på itk.ntnu.no (PDF-utskriftene i prosjektet har kuttede skjemaer) | **Lenke** til nettsidene. Utskriftene publiseres ikke |
| Reading material: CAN 2.0B (Bosch), I2C UM10204 (NXP), TI SLLA272D, USB in a Nutshell, National Semi-papiret | Opphavsrettsbeskyttede produsent-/forfatterdokumenter som er fritt tilgjengelige fra utgiver | **Lenke** til utgiverens offisielle kilde (finnes i Fase 2). Ikke publiser kopi i repoet |
| Forelesningsslides (L1–L14) og labslides (LL1–LL4) | NTNU-kursmateriale distribuert via Canvas (lukket) | ⚠ **Ikke publiser.** Plattformen henviser til «Forelesning X, slide Y (Canvas)» |
| Tidligere eksamener og løsningsforslag (H21–H25) | NTNU-materiale fra Canvas | ⚠ **Ikke publiser originalene.** Plattformen lager egne oppgaver i samme format og viser til «Eksamen H25 oppg. 9 (Canvas)». Korte faktaangivelser som tall og regler er greit. Hele oppgavetekster og fasiter gjengis ikke |

## Funksjonalitet i dokumentbiblioteket (Fase 3)
Biblioteket bygges ut fra en datafil (`documents.json`), slik at innholdet kan oppdateres uten kodeendring. Hver post har:
- Navn, type, kategori og kort beskrivelse
- Relevante temaer (T-ID) og kapitler, f.eks. «ATmega162: SPI s157–165 → Teori kap. 10, Lab L4»
- Knappene «Åpne» og «Last ned», som peker til ekstern offisiell URL
- Verifiserte sidehenvisninger med dyplenke (`#page=N` fungerer i de fleste nettlesernes PDF-visning)

Fallback: Hvis en ekstern PDF ikke kan bygges inn (CORS / X-Frame-Options), åpnes den i ny fane. Dette testes i Fase 4.

## Beslutning som trengs fra Petter (påvirker Fase 3, ikke Fase 2)
1. Er det greit at forelesnings- og eksamens-PDF-ene **ikke** publiseres, og at plattformen henviser til Canvas i stedet? *(Anbefalt.)*
2. Alternativt kan de ligge i et privat, lokalt-kun bibliotek (f.eks. `local-documents/` i `.gitignore`) som bare fungerer når nettstedet kjøres lokalt.
