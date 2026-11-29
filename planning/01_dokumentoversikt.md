# 01 – Dokumentoversikt (Fase 1.1)

Alle 35 dokumenter i Claude-prosjektet «Byggern» er gjennomgått. Detaljnotater per dokumentgruppe ligger i `planning/notes/`.

**Gjennomgangsdybde:**
- **Full:** All tekst er lest, og alle figur- og tekstfattige sider er sett visuelt. Gjelder forelesninger, labforelesninger, labmanual, IO-board, Motor Shield og eksamener.
- **Struktur + nøkkelseksjoner:** Tittel, opphav, innholdsfortegnelse, nøkkelseksjoner med sidetall og formler. Gjelder reading material.
- **Målrettet:** Hele registeroversikten, i tillegg til seksjonene og sidetallene for alle periferienheter som labben bruker. Gjelder databladene.

Prioritet: **A** = kjerne for eksamen, **B** = viktig støtte, **C** = utdyping/supplement.

## Kursmateriale – forelesninger (Jo Arve Alfredsen, H26)
| Dokument | Type | Temaer | Konsepter/komponenter | Koblinger | Pri | Bruk i plattformen |
|---|---|---|---|---|---|---|
| Lecture_1_Aug19 (18 s) | Slides | Intro, definisjoner, krav, historikk, kursinfo | Embedded vs open vs deeply embedded; systemskisse Node 1/2 | Labmanual 1.1 | B | Teori kap. 1; eksamensinfo |
| Lecture_2_Aug21 (7 s) | Slides | Kretsgrunnlag (delmengde av L3) | Avkobling, pull-up | L3 | C | Erstattet av L3 |
| Lecture_3_Aug26 (8 s) | Slides | Grounding, decoupling, pull-up, open collector, wired-AND, source/sink, tri-state, galvanisk isolasjon | AVR-portpinne, LED-driving (eksamensoppg.) | Labmanual 2.1.2–2.1.4 | A | Teori kap. 2 |
| Lecture_4_Sep02 (23 s) | Slides | Strømforsyning: shunt, lineær (std/LDO/quasi), switching (buck/boost), ladningspumpe | LM7805, line/load regulation, dropout | Linear_Reg, Switching_Reg, Ø1 | A | Teori kap. 3 |
| Lecture_5_Sep11 (15 s) | Slides | Prosessorbegreper, MCU/SoC/DSP, ATmega162 T/C, interrupts | Vektortabell, T/C-moduser, eksempelkode T/C0 10 Hz | ATmega162-datablad, Ø3 | A | Teori kap. 4–5 |
| Lecture_6_Sep23 (38 s) | Slides | T/C + interrupts (rep.), Timer1 CTC multi-rate, SPI, industriformater | OCR1A = F_CPU/(N·f) − 1; SPI-moduser; DS1305, DataFlash | Ø4–5 | A | Teori kap. 5, 7, 12 |
| Lecture_7_Sep25 (33 s) | Slides | SPI (forts.), MCP3004-driver (eksamen H25), CAN-intro | SPCR/SPSR/SPDR, CPOL/CPHA, CAN-rammer, feiltilstander | Ø4–6, CAN_20B | A | Teori kap. 7–8 |
| Lecture_8_Oct9 (24 s) | Slides | CAN (full) + CAN FD/TTCAN/LIN, høyere lag | CANaerospace, AWD-eksempel | CAN_20B | A | Teori kap. 8 |
| Lecture_9_Oct16 (31 s) | Slides | CAN (rep.), I2C, MicroWire, 1-Wire | Wired-AND, START/STOP, ACK, arbitrering | I2C-spes. | A | Teori kap. 7–8 |
| Lecture_10_Oct21 (31 s) | Slides | I2C-oppsummering, sammenligning SPI/I2C/1-Wire, UART, RS-232/422/485 | USART på SAM3X, RS-485-kabling | RS485-guide | A | Teori kap. 7, 9 |
| Lecture_11_Oct28 (32 s) | Slides | UART-ramme, sampling, baudrate, RS-422/485, USB-intro | UBRR-formler, krystallverdier | ATmega162 USART, USB_Nutshell | A | Teori kap. 9–10 |
| Lecture_12_Nov06 (38 s) | Slides | USB (full), Ethernet (CSMA/CD), trådløst intro, IR | Pakker, overføringstyper, MAX3420E, FTDI | USB_Nutshell | B | Teori kap. 10–11 |
| Lecture_13_Nov13 (45 s) | Slides | Trådløst: IR/RC-5, ISM, spread spectrum, Wi-Fi, BT, ZigBee, IoT/LoRaWAN | Shannon-Hartley, DSSS/FHSS | – | B | Teori kap. 11 |
| Lecture_14_Nov20 (19 s) | Slides | IoT, industriformater (VME, cPCI, PC/104, SBC), **eksamensformat** | Del 1 fast format + del 2 designcase | Alle eksamener | A | Teori kap. 12; eksamensstrategi |

## Labforelesninger (Tord Natlandsmyr, H26)
| Dokument | Temaer | Pri | Bruk |
|---|---|---|---|
| TTK4155 Lab Lecture 1 (34 s) | Prosjekt, nodeoversikt, komponentliste Node 1, verktøy, evaluering, Ø1 (strøm, klokke, JTAG, RS-232) | A | Lab kap. L0–L1 |
| TTK4155 Lab Lecture 2 (48 s) | Memory-mapped I/O, minnekart, XMEM (SRE, XMM), adressedekoding, latch-timing, MAX156, SPI-animasjon, OLED/SSD1309, meny, IO-knapper | A | Lab L2–L4, teori kap. 6–7 |
| TTK4155 Lab Lecture 3 (35 s) | CAN fysisk lag, arbitrering, bit timing, mask/filter, MCP2515 (SPI-instruksjoner, moduser, registre), Node 2 intro (PMC, WDT, 3.3 V), shield, transceivere | A | Lab L5–L6, teori kap. 8 |
| TTK4155 Lab Lecture 4 (30 s) | SAM3X PIO/PMC, PWM, servo, IR + ADC, encoder (TC2), A3959, PID, solenoid/relé, evaluering | A | Lab L7–L8, teori kap. 5, 13 |

## Labmanual og Byggern-spesifikk maskinvare
| Dokument | Type | Innhold | Pri | Bruk |
|---|---|---|---|---|
| lab-manual-6.1.5 9.pdf (57 s, v6.1.5 okt 2026) | Labmanual | Systemoversikt, HW/SW-bakgrunn (støy, jording, porter, bitmanipulasjon, polling/interrupt, struct/union, debug), øving 1–8 med tips | **A** (autoritativ for labben) | Hele labdelen, mange teorikapitler |
| TTK4155 User IO-board.pdf (18 s) | Nettsideutskrift av itk.ntnu.no | Header-pinout, knapper, SPI-kommandoer (0x01–0x07), timing (40 µs/2 µs), display-init, bitfelt. Skjemaet er kuttet i PDF-en | A | Lab L4, register-/protokolloppgaver |
| TTK4155 Motor Shield.pdf (22 s) | Nettsideutskrift av itk.ntnu.no, v26 | DRV8871 + NOR, MOTOR PWM PB12 / DIR PC23, encoder PC25/PC26 (TC2 kanal 0), servo PB13 (PWM kanal 1, 8.3 V buck), CAN (MCP2562, CAN_TERM), motordriverteori. Skjemaet er kuttet | A | Lab L6–L8 |

## Tidligere eksamener
| Dokument | Innhold | Pri | Bruk |
|---|---|---|---|
| TTK4155_Exam_Dec2025_Solution_comments.pdf (29 s) | H25 Inspera-eksamen med fasit/kommentarer og full C-kode for designcase. **Representativ for 2026** (L14) | **A** | Eksamensmal, simulator-format, kodeoppgaver |
| LF_byggern_h24.pdf (24 s) | H24 med sensorforord og fasit (avkrysninger i grønt) | A | Inline-choice-kodeoppgaver, CAN-frame-dekoding |
| TTK4155-suggested-solution-autumn2023.pdf (21 s) | H23 med fasit; designcase har kun kode (oppgavetekst mangler) | A | MC, minnekart, CAN |
| TTK4155-suggested_solution-2022_comment.pdf (21 s) | H22 med fasit og sensurkommentar | B | MC-/sant-usant-bank, servo-driver |
| TTK4155-exam2021-suggested-solution.pdf (7 s) | H21: kun løsning (eldre skriftlig format) | B | PWM-DAC, input capture, adressedekoding |

## Reading material
| Dokument | Opphav | Pri | Integreres i |
|---|---|---|---|
| CAN_20B 1.pdf | Bosch CAN 2.0 Part B (spes.-s. 32–72) | A | Teori kap. 8 (rammer, stuffing, feil, bit timing) |
| Switching_Reg.pdf | National Semiconductor-papir (switching-del) | A | Teori kap. 3 |
| Linear_Reg.pdf | National Semiconductor-papir (lineær-del) | A | Teori kap. 3 |
| I2C_Spec_Rev4_Feb_2012.pdf | NXP UM10204 rev. 4 | B | Teori kap. 7 (kun relevante deler) |
| RS485_Design_Guide_TI.pdf | TI SLLA272D | B | Teori kap. 9 |
| USB_Nutshell.pdf | beyondlogic.org | C | Teori kap. 10 |

## Mikrokontrollermanualer (kun som tekst i prosjektet)
| Dokument | Versjon | Pri | Bruk |
|---|---|---|---|
| Atmel-2513-…-ATmega162_Datasheet | 2513L–AVR–03/2013 | **A** (vedlagt på eksamen) | Registerreferanse Node 1, kodeoppgaver, oppslagstrening |
| Atmel-11057-…-SAM3X-SAM3A_Datasheet 1–700 og 700–1459 | 11057C, 23. mar. 2015 | A | Registerreferanse Node 2 (PMC, PIO, PWM, TC, CAN, ADC, UART, WDT) |

**Merk:** Databladene ligger bare som uttrukket tekst i prosjektet. Original-PDF-er finnes offentlig på kursets nettside (se `06_tekniske_manualer.md`).

## Kontroll: er alle dokumenter gjennomgått?
Ja, alle 35 (32 filer og 3 dokumenter). Forelesningsslidene er i stor grad figurbaserte (2–10 kB tekst per forelesning). Derfor er alle tekstfattige sider vurdert visuelt via kontaktark. Repeterte slides er vurdert én gang, i siste versjon. Unntak med lav verdi som ble skummet:
- Fotosider (L1 s10–11, L12/L13 trådløs-bilder)
- L13 s20–24 (spread spectrum-figurer, dekket av tekst)
- Labmanual 1.4 (AI-bruk, ikke faglig)
