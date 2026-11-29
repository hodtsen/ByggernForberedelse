# 07 – Foreslåtte kapitler: Teori og Lab (Fase 1.5 pkt. 8)

Prinsipper:
- Tematisk og pedagogisk progresjon, ikke forelesningsrekkefølge.
- Formler introduseres der de trengs.
- Hvert kapittel har læringsmål, kobling til lab, typiske misforståelser, quiz og en eksamensrelevant oppsummering.
- Avanserte detaljer legges i valgfrie «Ekstra fordypning»-bokser.
- E-vekt: ★★★ høy, ★★ middels, ★ lav.

## A. TEORI
| Kap. | Tittel | Innhold (seksjoner) | T-ID | Lab-koblinger | Interaktivt | E-vekt |
|---|---|---|---|---|---|---|
| T1 | Innbygde datasystemer | Definisjoner (embedded / open / deeply embedded), krav og avveiinger, sanntid, typisk systemarkitektur, labsystemet som eksempel | T01 | L0 | Klikkbart blokkdiagram av Byggern | ★★ |
| T2 | Elektronikk for innbygde systemer | Jording og jordsløyfer; avkobling; pull-up/-down; open collector/drain og wired-AND; source/sink og LED-motstand (formel R = (Vcc − Vf − VOL)/I); tri-state; nivåkonvertering 5 V ↔ 3.3 V; galvanisk isolasjon | T02 | L1, L7, L8 | LED-motstandskalkulator; wired-AND-simulator | ★★ |
| T3 | Strømforsyning og spenningsregulatorer | Fra nett/batteri til regulert spenning; line/load regulation; shunt; lineær (prinsipp, standard/LDO/quasi-LDO, dropout, effekttap, ground pin current); switching (L·di/dt, buck, boost, buck-boost, flyback, D, ripple/støy, virkningsgrad); ladningspumpe; valg av regulator. *Ekstra:* SOA, ESR-stabilitet | T03 | L1 (7805), L6 (8.3 V buck) | **Dra-og-slipp buck/boost** (Inspera-stil); animert strømløp ON/OFF; effekttap-kalkulator | ★★★ |
| T4 | Prosessor- og mikrokontrollerarkitektur | CPU-oppbygging, registre, ALU, instruksjonssyklus, RISC/CISC, Harvard/von Neumann, pipelining, MCU vs MPU vs SoC vs DSP, AVR-kjernen vs Cortex-M3 | T04 | L0, L6 | Fetch-decode-execute-animasjon | ★★ |
| T5 | Embedded C for maskinvare | Bitoperasjoner og masker; registertilgang via avr/io.h og sam.h; volatile/static/const; heltallstyper, signed/unsigned, typecast før skift; fastpunkt; struct/union/bitfelt; flexible array member; PROGMEM; modularisering og lagdelte drivere; printf-omdirigering | T05 | alle | Bit-kalkulator (Python-lignende); «hva skjer»-kodeanalyse | ★★★ |
| T6 | Minne, busser og adressedekoding | Minnetyper; adresse-/data-/kontrollbuss; multipleksing og latch; ATmega162-minnekart; XMEM (SRE, XMM, wait states); JTAG-maskering; full vs partiell dekoding; CS-logikk og NAND; memory-mapped I/O; volatile-pekere | T06 | L2, L3 | **Minnekart-generator** (CS-uttrykk → tabell); animert XMEM-buss-syklus (ALE, /WR, /RD, latch) | ★★★ |
| T7 | I/O og interrupts | AVR-porter; SAM PIO og PMC; polling vs interrupt; vektortabell og ISR; flagg (skriv 1 for å tømme); global enable; volatile og atomisitet; ISR-design (kort, flagg); eksterne interrupts; NVIC; watchdog | T07 | L1–L8 | Interrupt-tidslinje (hovedløkke ↔ ISR, latens, lagring av tilstand) | ★★★ |
| T8 | Timere og tellere | Teller/prescaler/TOP; normal, CTC, fast/phase-correct PWM; formler; input capture (flanker, overflow, pulsbredde/periode); ekstern klokke; asynkron T/C2; multi-rate scheduler fra én tick; SAM TC og kvadraturdekoder | T08 | L3, L7, L8 | **Timer-kalkulator og visualisering** (TCNT-sagtann, OCR, flagg, utgangspinne); CTC-generator | ★★★ |
| T9 | Analoge grensesnitt: ADC, DAC og PWM | Sampling og kvantisering, SAR, Vref og LSB; single-ended/differensiell; freerun/polled; MAX156 på bussen; SAM ADC; PWM som DAC (RC + buffer); sensorer (potmeter, fotodiode + op-amp, frekvens-/PWM-utgang); digital filtrering og terskler | T09 | L3, L7 | ADC-kvantiseringsvisualisering; PWM → RC-filter-simulator | ★★ |
| T10 | Synkrone seriebusser: SPI, I2C, MicroWire, 1-Wire | SPI (signaler, skiftregister, moduser, flere slaver, ATmega162-registre, driver); I2C (open-drain, START/STOP, adresse, ACK, arbitrering, hastigheter, pull-up); MicroWire; 1-Wire; sammenligning | T10 | L4, L5 | **SPI-bølgeform-leser/-generator** (mode 0–3); skiftregister-animasjon; I2C-transaksjonsbygger | ★★★ |
| T11 | Asynkron seriell: UART og RS-232/422/485 | UART-ramme; oversampling; baud og feil-%; USART-registre; RS-232 (nivåer, MAX233, DB9); RS-422; RS-485 (differensiell, terminering, failsafe, topologi, lengde vs rate) | T11 | L1, L6 | UART-rammebygger; UBRR/feil-kalkulator | ★★ |
| T12 | CAN – Controller Area Network | Egenskaper; fysisk lag; rammeformater og -typer; arbitrering; bit stuffing; feildeteksjon og fault confinement; bit timing; kontroller vs transceiver; MCP2515; SAM CAN; ID-design, mask/filter; CAN FD/XL/TTCAN/LIN; høyere lag | T12 | L5, L6 | **Arbitreringssimulator**; **ramme-bygger med stuffing**; bit-timing-kalkulator (MCP2515 ↔ SAM3X); feiltilstandsmaskin | ★★★ |
| T13 | USB og Ethernet | USB (hastigheter, topologi, endepunkter, overføringstyper, pakker, enumerering, bro-kretser); Ethernet (802.3, CSMA/CD vs CAN, svitsjing) | T13 | L6 (16U2) | Pakkesekvens-animasjon | ★ |
| T14 | Trådløs kommunikasjon og IoT | Modulasjon; IR (RC-5); ISM; spread spectrum (DSSS/FHSS, Shannon-Hartley); Wi-Fi, BT, ZigBee; IoT/LPWAN; avveiinger | T14 | – | Shannon-Hartley-kalkulator; teknologivelger | ★ |
| T15 | Aktuatorer og regulering | Servo; DC-motor og H-bro (phase/enable vs parallell, decay-moduser); encoder; solenoid/relé/flyback; diskret PID og samplingstid; anti-windup | T15 | L7, L8 | H-bro-strømløp; kvadratur-dekoder-demo; PI-sløyfe-simulator | ★★ |
| T16 | Systemvalg, utvikling og feilsøking | SBC og industriformater (VME, cPCI, PC/104); buy vs build; JTAG/ISP, fuses, debugger, oscilloskop; feilsøkingsmetodikk | T16 | L9 | Feilsøkings-«detektivcase» | ★ |

Formelark (repetisjon) samles i tillegg på én side, med lenker tilbake til der formelen innføres.

## B. LAB
| Kap. | Tittel | Innhold | Teori-koblinger |
|---|---|---|---|
| L0 | Systemet som helhet | Arkitektur, Node 1/2-komponenter, signaltyper, programvarelag, dataflyt (joystick → CAN → servo/motor; IR → score → OLED), tidslinje for øvingene | T1, T4 |
| L1 | Ø1: MCU-oppstart og RS-232 | Forsyning (7805), krystall 4.9152 MHz, reset (AVR042), JTAG/fuses, MAX233, UART-driver (busy/varsling), printf via fdevopen | T2, T3, T7, T11 |
| L2 | Ø2: Ekstern buss, SRAM og adressedekoding | XMEM-signaler, latch, JTAG-maskering, anbefalt og 3 KiB-minnekart, NAND-dekoder, SRAM-test, støyfeil | T6 |
| L3 | Ø3: A/D-konvertering og joystick | MAX156 på bussen, klokkegenerering med T/C (CTC), MODE/RD-sekvens, Vref, kalibrering, posisjon/retning | T8, T9 |
| L4 | Ø4: SPI, OLED og IO-board | SPI-driver (flere slaver), IO-board-protokoll + timing, SSD1309 (sider, kommandoer), PROGMEM-fonter, meny, knapper (bitfelt) | T5, T10 |
| L5 | Ø5: MCP2515 CAN-kontroller | Lagdeling (CAN / MCP2515 / SPI), instruksjonssett, moduser, loopback-test, INT-håndtering | T10, T12 |
| L6 | Ø6: Node 2 og CAN mellom nodene | SAM3X-oppstart (WDT, PMC, PIO), UART, CAN-transceivere og terminering, bit-timing-matching (CNFx ↔ CAN_BR), handout-API, joystick over CAN | T7, T12 |
| L7 | Ø7: Servo og IR | PWM-periferi (CPRD/CDTY), sikre grenser, nivåkonvertering, IR-krets (op-amp), ADC freerun, filtrering, poengtelling | T8, T9, T15 |
| L8 | Ø8: Motor, encoder, regulator og solenoid | Motordriver (DRV8871 v26 / A3959), PWM+DIR, TC2-kvadraturdekoder, PI-regulator med timer, solenoid via relé + diode | T8, T15 |
| L9 | Helhet, valg og feilsøking | Programvarearkitektur, tidsplanlegging, typiske feil per øving, «forklar valget»-spørsmål (muntlig/eksamen) | T16 |

## C. Egen seksjon: C-programmering og maskinnær programvare («Kodearena»)
Arenaen er koblet til T5. Den har egne oppgavesett for:
- Bitoperasjoner og registerkonfigurasjon
- Drivere (UART, SPI, timer, input capture, XMEM, CAN-pakking)
- Kodeanalyse og feilsøking
- Fullstendige designcase i eksamensformat

Detaljert liste: `08_oppgaver_og_interaktivitet.md`.
