# 02 – Eksamensanalyse (Fase 1.2)

Kilder: H21, H22, H23, H24 og H25 (se `notes/04_exam_2025.md` og `notes/05_exams_2021_2024.md`). L14 sier uttrykkelig at **fjorårets format (H25) er representativt** for eksamen lør. 5. des 2026, 09:00–13:00.

> Avgrensning: Analysen beskriver hvordan kunnskap testes, ikke hvilke temaer som kommer. Pensum styres av forelesninger, labforelesninger og labmanual.

## 1. Rammer
- **Form:** Digital Inspera-eksamen i Safe Exam Browser. Hjelpemiddel C: bare enkel kalkulator. **Relevante datablad og dokumenter legges ved digitalt.** I H25 var det ATmega162, MCP3004 og MAX6667, og i H25 oppg. 9 også CAN 2.0B-spesifikasjonen. Det betyr at studenten må kunne *finne fram* i en 300-siders PDF under tidspress.
- **To deler (L14):**
  1. Fast format: flervalg, listevalg, merking av figur (dra-og-slipp), valgmatriser og numeriske felt.
  2. Embedded design case: maskinvareinnsikt og C-kode i Inspera-kodebokser. Pseudokode godtas hvis den er entydig. Blanding av C og pseudokode er OK.
- **Designcasens vekt:** 51 % (H25), 46 % (H24), 43 % (H23). Den er økende.
- **Negative poeng:** Brukt i H22/H23 (flervalg med flere riktige), ikke i H24/H25.
- **«A significant part of the exam … related directly or indirectly to topics touched in the lab project»** (L14, LL1).

## 2. Inspera-oppgavetyper og hva de krever
| Type | Eksempler | Ferdighet | Plattformkomponent |
|---|---|---|---|
| Multiple Choice (ett svar) | Servo/PWM, volatile/static, CAN-arbitreringsrekkefølge | Begrepsforståelse, regel-anvendelse | Quiz-MC |
| Multiple Response / «tick off all true» | Embedded-, MCU-, minne-, power-, interrupt-utsagn | Presis kunnskap; feller i formuleringer | Quiz-flervalg med delpoeng |
| Sant/usant-sett | CAN properties 1/2 (H22) | Protokollforståelse | Quiz-sant/usant |
| Text Entry | Minnekart (hex/størrelser), SPI-bølgeform → binær | Beregning og tolking av diagram | Fritekst med normalisert kontroll (0x-prefiks, store/små bokstaver) |
| Numeric Entry | CAN-meldinger/s, sløyfefrekvens, CC-verdi | Kjede av beregninger | Numerisk felt med toleranse |
| Inline Choice (nedtrekk i tekst/kode) | SPI-egenskaper, I2C-egenskaper, timer-PID, **hele kodeprogrammer med nedtrekk** (H24) | Velge riktig registerlinje blant nesten-like alternativer | «Fyll inn kode»-komponent med nedtrekk |
| Graphic Gap Match | Lab-blokkdiagram Node 1/2, buck/boost-regulator, I2C-buss | Arkitektur- og topologiforståelse | Dra-og-slipp på SVG |
| Tabellutfylling | Minnekart (start/slutt/størrelse) | Adressedekoding | Tabell-input |
| Programming (C-kodeboks, 17 p. hver i H25) | MCP3004-driver, MAX6666 input capture, sensornode med CAN | Driverskriving fra datablad | Kodeeditor + fasit + diff + vurderingsrubrikk |

## 3. Tematisk frekvens i eksamenssettene (H22–H25)
| Tema | H22 | H23 | H24 | H25 | Typisk form |
|---|---|---|---|---|---|
| Minnekart/adressedekoding (ATmega162) | ✔ | ✔ | ✔ | ✔ | Boolsk CS-logikk → tabell med hex-start/slutt/størrelse; 12-bit-variant med JTAG-maskering (H25) |
| Lab-blokkdiagram Node 1 og Node 2 | ✔ | ✔ | ✔ | ✔ | Dra-og-slipp med mange distraktorer |
| Spenningsregulatorer (MC og/eller dra-og-slipp) | ✔✔ | ✔✔ | ✔ | ✔ | Buck/boost-topologi, LM7805-krets, LDO/støy/virkningsgrad |
| SPI-bølgeform (mode 0/1) → bitverdier | ✔ | ✔ | ✔ | ✔ | Text Entry |
| SPI/I2C-egenskaper | – | ✔ (I2C) | ✔ (I2C) | ✔ (SPI) | Inline Choice / dra-og-slipp |
| CAN-arbitrering (rekkefølge på ID-er) | ✔ | ✔ | ✔ | ✔ | MC, med vri (node har startet, H22) |
| CAN-ramme-dekoding (dominant, stuff-bits, ID/data) | – | ✔ | ✔ | – | Inline Choice |
| CAN-egenskaper/beregninger (bitlengde, meldingsrate) | ✔ | – | – | ✔ | Sant/usant, numerisk |
| Timer/counter-konfigurasjon (CTC/normal/PWM, prescaler, OCR) | ✔ | ✔ | ✔ | ✔✔ | Numerisk / nedtrekk / kode |
| Interrupts, ISR, polling | ✔ | (✔) | ✔ | ✔ | MC + kodepraksis (volatile flagg) |
| PWM (servo, analog emulering, middelverdi) | ✔ | – | ✔ | ✔ | MC + kode (fast PWM) |
| ADC (single-ended, Vref, freerun vs polled) | – | – | ✔ (strømmåling) | ✔ | MC / beregning |
| Input capture / pulsmåling | ✔ | ✔ | ✔ | ✔ | Designcase-kode |
| C-språk (volatile, static, flexible array, signed/unsigned) | – | – | – | ✔ | MC |
| PI/PID i fast samplingstid | ✔ | – | ✔ | ✔ | Kode + begrunnelse («I-ledd krever kjent T») |
| Embedded-definisjoner, MCU/prosessorbegreper | ✔✔ | ✔✔ | – | – | Multiple response |
| Motor driver / strømføling | – | – | ✔ | – | Beregning |
| USB, Ethernet, trådløst, IoT, industriformater | – | – | – | – | Ikke testet H22–H25. Undervist og kan komme i MC |

## 4. Forventet detaljnivå
- **Registernavn:** Fasitkoden bruker konsekvent faktiske ATmega162-navn: SPCR, SPE, MSTR, SPSR, SPIF, SPI2X, SPDR, DDRB, PORTB, TCCR1A/B, WGM12, CS1x, OCR1A, TIMSK, OCIE1A, TIFR, OCF1A, TCCR3A/B, ICES3, CS3x, ETIMSK, TICIE3, ETIFR, ICF3, ICR3, TCCR0, CS02, TOIE0, SREG. I inline-choice-oppgaver må man skille mellom nesten-like linjer, f.eks. `TCCR0 = (1<<CS02)|(1<<CS00)` mot `(1<<CS01)|(1<<CS00)`. **Registerkunnskap og databladoppslag må derfor trenes eksplisitt.**
- **Beregninger** må være eksakte, siden off-by-one gir 0 poeng (H24-forordet). De viktigste:
  - CTC: OCR = F_CPU/(N·f) − 1
  - Normal mode: f_ovf = F_CPU/(N·2^n)
  - Fast PWM: TOP = F_CPU/(N·f) − 1
  - UBRR
  - CAN-rammelengde
  - Adresseområder
  - Vavg = V·D
  - Kjedeberegninger, f.eks. kodetid + CAN-tid → maks frekvens
- **Kodeoppgaver** krever:
  - Init-funksjoner med korrekte registre
  - ISR med `volatile`-flagg og kort kjøretid
  - Hovedløkke med flagg
  - Atomisk lesing (cli/SREG)
  - Fastpunktsaritmetikk uten float
  - Rett datatype og typecast før skift
  - Pakking av data i CAN-meldinger (≤ 8 byte)
  - Antakelser skrevet som kommentarer
- **Lab-arkitektur:** Komponentene i begge noder og signaltypene mellom dem (SPI, PWM+DIR, QUAD, analog).
- **Datablad-oppslag** under eksamen er forventet. Eksempler: «See ATmega162 datasheet Figure 74», «Consult datasheet Table 5-1, Figure 6-1», «CAN specification … Part B from page 34».

## 5. Kjente fallgruver og feil i fasiter (må håndteres i plattformen)
- L5/L6-eksempel og H24 Code 1: `TIFR |= (1<<TOV1)` brukes for T/C0, men det skal være TOV0. Dessuten tømmer `|=` på et flaggregister *alle* satte flagg. Anbefalt er `TIFR = (1<<TOV0)` (AVR130).
- H23-fasit: bruker `TIFR1` (ATmega328-navn), har `TIMSK | =` og har `sei()` utenfor funksjonen. Må rettes før gjenbruk.
- H22/H21-fasit: har syntaksfeil og udefinerte variabler (servoangle, risingEdge, setMotorSpeed).
- H24 Code 3: `uint32_t error = REFLIGHT − light` blir feil når light > REFLIGHT. Fin «finn feilen»-oppgave.
- H25-teksten blander MAX6666 og MAX6667.
- LL2 XMEM-eksempel: `XMMO`. Riktig er XMM-bitene, og XMM2 (100) frigjør PC7–PC4.

## 6. Konsekvenser for plattformen
1. **Eksamenssimulatoren** bygges etter H25-strukturen: ca. 10 «fast format»-oppgaver (≈ 49 %) og et designcase med 3 sammenhengende kodeoppgaver (≈ 51 %). Den skal støtte alle oppgavetypene i tabell 2.
2. **Oppgavebanken** skal ha minst én generator- eller variantfamilie for hvert tema i tabell 3 som går igjen hvert år:
   - Minnekart
   - SPI-bølgeform
   - CAN-arbitrering
   - CAN-stuffing
   - CTC-beregning
   - Lab-blokkdiagram
   - Regulator-topologi

   Varianter med nye tall og bitmønstre gir ubegrenset trening.
3. **Kodeoppgaver** skal trene driverskriving med faktiske ATmega162-registre (SPI, T/C0–3, input capture, UART, XMEM, eksterne interrupts). Hver oppgave skal ha en vurderingsrubrikk som speiler poenggivning, ikke bare en diff.
4. **Datablad-oppslagstrening:** Oppgaver av typen «finn bitnavn/tabell/side» med lenke til riktig manual.
5. Temaer som ikke er testet (USB, trådløst, industriformater) dekkes i teori og quiz, men med lavere vekt i simulatoren.
