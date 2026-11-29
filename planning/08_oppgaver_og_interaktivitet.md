# 08 – Kodeoppgaver, quiz, generatorer og interaktive verktøy (Fase 1.5 pkt. 9)

Alle fasiter kvalitetssikres mot datablad. Der mulig kompileres de med `avr-gcc -mmcu=atmega162` og `arm-none-eabi-gcc`. Tekstlig diff presenteres aldri som vurdering av om koden fungerer.

## 1. Kodeoppgaver (C-editor med startkode, fasit, diff, forklaring og rubrikk)
| ID | Oppgave | MCU | Registre/teknikker | Nivå | Inspirert av |
|---|---|---|---|---|---|
| C01 | Sett, nullstill, toggle og test bit; makroer | generisk | `\|= &= ~ ^= &`, `(1<<n)` | 1 | LM 2.2.4 |
| C02 | Konfigurer porter: LED aktiv lav på PB0, knapp med pull-up på PE0 | ATmega162 | DDRx, PORTx, PINx | 1 | L3, LM 2.2.3 |
| C03 | UART0-driver 9600 8N1 @ 4.9152 MHz + `uart_putchar`/`fdevopen` | ATmega162 | UBRR0, UCSR0A/B/C (URSEL0), UDRE0, RXC0 | 2 | LM 3.1 |
| C04 | XMEM-init og SRAM-les/skriv på 0x1800 | ATmega162 | MCUCR.SRE, SFIOR.XMM2, volatile-peker | 2 | LL2, LM 3.2 |
| C05 | Generer ADC-klokke på PD4 med T/C3 i CTC | ATmega162 | TCCR3A/B, COM3A0, WGM32, OCR3A | 2 | LM 3.3.5 |
| C06 | 10 Hz-scheduler med T/C0 overflow (prescaler-valg) | ATmega162 | TCCR0, TIMSK.TOIE0, TIFR | 2 | L5, E24 |
| C07 | Multi-rate (50 Hz og 10 Hz) fra Timer1 CTC 100 Hz | ATmega162 | WGM12, OCR1A, OCIE1A | 2 | L6 |
| C08 | SPI-master init + transfer + slave select n | ATmega162 | SPCR, SPSR.SPIF, SPDR | 2 | LM 3.4, E25 |
| C09 | IO-board: les joystick (kommando 0x03) med timingkrav | ATmega162 | SPI + `_delay_us` | 3 | IO-manual |
| C10 | MCP2515: read/write/bit modify/reset/RTS | ATmega162 | SPI-instruksjoner, CANSTAT/CANCTRL | 3 | LL3, LM 3.5 |
| C11 | MCP3004-driver (eksamensformat) | ATmega162 | SPI, protokoll med 3 byte | 3 | E25 oppg. 11 |
| C12 | Pulsbredde/periode med input capture + flankebytte (T/C3) | ATmega162 | TCCR3B.ICES3, ICR3, ETIMSK.TICIE3, ETIFR | 3 | E25 oppg. 12, E21 |
| C13 | Atomisk lesing av 16-bit delt variabel + fastpunktsformel | ATmega162 | SREG, cli | 3 | E25 |
| C14 | Fast PWM mode 14/15 for servo 50 Hz (OC1B) | ATmega162 | TCCR1A/B, ICR1/OCR1A som TOP, OCR1B | 3 | E21, E22 |
| C15 | Ekstern pulstelling: sensor som T1-klokke, sample hver 100 ms | ATmega162 | TCCR1B = CS12\|CS11\|CS10, TCNT1 | 3 | E24 |
| C16 | Pakking av måledata i CAN-meldinger (≤ 8 byte, endianness) | generisk | skift, maske, struct/union | 2 | E25 oppg. 13 |
| C17 | Sensornode-hovedprogram (flagg, init-rekkefølge, sei) | ATmega162 | samlet | 3 | E25 oppg. 13 |
| C18 | SAM3X: aktiver PIO og PMC, sett/nullstill pinne | SAM3X | PMC_PCER0, PIO_PER/OER/SODR/CODR | 2 | LM 2.2.3–2.2.4 |
| C19 | SAM3X: servo-PWM på kanal 1 (PB13) med grenser | SAM3X | PWM_CLK, PWM_CMR1, CPRD1, CDTY1, PWM_ENA, PIO_ABSR/PDR | 3 | LL4, MS |
| C20 | SAM3X: kvadraturdekoder TC2 kanal 0 | SAM3X | TC_BMR (QDEN, POSEN), TC_CMR (XC0), TC_CCR, TC_CV | 3 | MS, LL4 |
| C21 | SAM3X: ADC freerun og terskel/debounce for IR | SAM3X | ADC_MR, ADC_CHER, ADC_CR, ADC_LCDR | 3 | LL4 |
| C22 | Diskret PI-regulator i timer-ISR med anti-windup | generisk | heltall/float, T | 3 | LM 3.8.3, E22, E24 |
| C23 | CAN_BR ↔ CNF1–3: beregn og skriv bit timing | begge | CAN_BR-felt, CNF | 3 | LM 3.6.4, LL3 |
| F01–F10 | **Finn feilen** (fra reelle fasitfeil): TOV1 vs TOV0, `\|=` på flaggregister, TIFR1, uint32 error, manglende volatile, typecast før skift, to SPI-slaver aktive, PHASE2 = 0, blokkerende ISR, `sei()` utenfor funksjon | | | 2–3 | Eksamensfasiter, LL3 |
| A01–A06 | **Analyser koden** (hva gjør den / hvilken frekvens blir resultatet) | | | 1–3 | L5–L7, E24 |

Registerbaserte oppslagsoppgaver lages i alle nivåer. Eksempel: «Finn i DS162 hvilken bit i TCCR3B som velger flanke for input capture, og på hvilken side tabellen står». Hver oppgave har lenke til riktig manual og side.

## 2. Quiz-typer (integrert i hvert kapittel)
- **Flervalg og flere riktige** med delpoeng og forklaring per alternativ. Distraktorer bygges på kjente misforståelser, f.eks. «duty cycle styrer servoen», «CAN-noder har adresser», «partiell dekoding bruker databussen», «Harvard har felles minne», «LDO har lav ground pin current».
- **Sant/usant-sett** i CAN-properties-stil.
- **Kortsvar, numerisk og hex**: OCR-verdier, UBRR, minnegrenser, CAN-bitlengde. Normalisert kontroll (0x/store bokstaver/toleranse).
- **Matching**: register ↔ funksjon, signal ↔ blokk, overføringstype ↔ egenskap.
- **Inline choice i kode**: H24-stil, nedtrekk per kodelinje.
- **Dra-og-slipp på figur**: lab-blokkdiagram Node 1/2, buck/boost, I2C-buss, LM7805-krets.

## 3. Parametriserte generatorer (gir ubegrenset trening i tilbakevendende eksamenstyper)
| Generator | Input → oppgave | Fasit beregnes av |
|---|---|---|
| G1 Minnekart | Tilfeldige CS-uttrykk (16- eller 12-bit) | Start/slutt/størrelse/hull |
| G2 SPI-bølgeform | Tilfeldige byte + modus 0–3 → SVG | Binærstreng for master/slave |
| G3 CAN-arbitrering | 3–5 ID-er (std/ext), ev. «node har startet» | Rekkefølge |
| G4 CAN-stuffing | Tilfeldig ID/DLC/data → bitstrøm | Posisjoner for stuff-bit, dominant nivå |
| G5 Timer | F_CPU, ønsket f, modus, timerbredde | Gyldig prescaler + OCR/TOP + faktisk f og feil |
| G6 UART | F_CPU, baud, U2X | UBRR + feil % |
| G7 Kjedeberegning | CAN-rate + kodetid | Maks sløyfefrekvens, CC-verdi |
| G8 ADC | n bit, Vref, Vin | Kode, LSB, kvantiseringsfeil |

## 4. Interaktive visualiseringer (bare der de øker forståelsen)
1. XMEM-buss-syklus (ALE/latch/RD/WR, trinnvis)
2. Timer-visualisering (TCNT, OCR, TOP, flagg, utgangspinne i normal/CTC/PWM)
3. Interrupt-tidslinje
4. SPI-skiftregister og modusvelger
5. CAN-arbitrering bit for bit og ramme-bygger med stuffing
6. CAN-feiltilstandsmaskin (TEC/REC)
7. Buck/boost strømløp ON/OFF
8. PWM → RC-filter
9. Kvadraturencoder
10. H-bro-strømløp
11. Klikkbart systemdiagram (Byggern)

## 5. Eksamenssimulator
- **Struktur som H25**:
  - Del 1: ca. 10 oppgaver i fast format, ≈ 49 %.
  - Del 2: et designcase med 3 kodeoppgaver à 17 %, ≈ 51 %.
- **Flere ferdige sett** (minst 4), satt sammen fra banken + generatorene, og et «tilfeldig sett»-valg.
- **Uten tidsbegrensning.** Fasit vises etter innlevering. Automatisk retting av objektive deler.
- **Kodeoppgaver** vurderes med en egenvurderingsrubrikk: sjekkliste over poenggivende elementer (riktig register, flagg, volatile, kanal-validering, kommentarer med antakelser).
- **Resultatside:** poeng per tema (T-ID) og anbefalt repetisjon. Bygger på faktiske svar, ikke på åpnede kapitler.
