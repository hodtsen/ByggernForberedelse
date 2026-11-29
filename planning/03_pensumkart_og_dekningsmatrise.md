# 03 – Pensumkart og dekningsmatrise (Fase 1.3)

Kildeforkortelser:
- **L1–L14:** forelesninger
- **LL1–LL4:** labforelesninger
- **LM:** labmanual v6.1.5, seksjonsnr.
- **IO:** User IO-board-manual
- **MS:** Motor Shield v26
- **DS162:** ATmega162-datablad (2513L)
- **DS3X:** SAM3X-datablad (11057C)
- **RM:** reading material
- **E:** eksamener (år)

Lab-relevans: ●●● = sentralt i labben, ●● = brukt, ● = indirekte, – = ikke i labben. Eksamensvekt (E-vekt) er vurdert ut fra eksamensanalysen og L14.

## Pensumkart
| ID | Tema | Kilder | Konsepter studenten må forstå | Lab | E-vekt | Typisk eksamensform | Forkunnskap | Manual-referanse |
|---|---|---|---|---|---|---|---|---|
| T01 | Innbygde systemer: definisjon, krav, arkitektur | L1, L5, L14, LM 1.1 | Embedded vs open vs deeply embedded; sanntid (hard/myk); krav (kost, energi, størrelse, sikkerhet); typiske komponenter (MCU, HMI, comm, A/D, D/A, sensorer, aktuatorer) | ● | Middels | Multiple response | – | – |
| T02 | Elektronikk-grunnlag | L2/L3, LM 2.1.2–2.1.4, 3.7.3, IO | Jording (stjerne vs sløyfe), avkobling (verdier, plassering, 1/jωC), pull-up/-down, open collector/drain, wired-AND/OR, source vs sink (LED aktiv lav), tri-state, galvanisk isolasjon, nivåkonvertering 5 V↔3.3 V (spenningsdeler, VIH = 0.6·Vcc) | ●●● | Middels | MC, LED-motstand (beregning) | Ohms lov | DS162 DC-karakteristikk, port-pinne |
| T03 | Strømforsyning og regulatorer | L4, Linear_Reg, Switching_Reg, LM 3.1 | Trafo/likeretter/glatting; shunt (Zener); lineær (pass element, error amp, Vref); dropout: standard/LDO/quasi-LDO; ground pin current; effekt P = (Vin−Vout)·I; line/load regulation; buck/boost/buck-boost/flyback (prinsipp, D, strømløp ON/OFF); ladningspumpe; støy/ripple; virkningsgrad; batteri | ●● (LM7805, 8.3 V buck på shield) | **Høy** | Dra-og-slipp buck/boost, MC sant/usant, LM7805-krets | Spole/kondensator | MC7805-datablad |
| T04 | Prosessor- og MCU-arkitektur | L5, LM 2.1.5–2.1.6, LL1 | CPU (dataprosessering + programkontroll), registre (PC, SP, SREG, register file), ALU, instruksjonssyklus, RISC/CISC, Harvard/modifisert Harvard/von Neumann, pipelining, ordbredde, MCU vs mikroprosessor vs SoC vs DSP, AVR 8-bit vs Cortex-M3 32-bit, Thumb-2 | ●● | Middels | Multiple response | – | DS162 kap. AVR CPU Core |
| T05 | Embedded C og bitmanipulasjon | LM 2.2.1–2.2.7, LL2–LL3, E25 oppg. 1, alle kodeoppgaver | `\|=`, `&= ~`, `^=`, `(1<<BIT)`, masker/test; volatile, static, const; struct/union/bitfelt (IO-knapper, CAN-melding); typer/stdint; signed/unsigned og typecast før skift; fastpunkt; flexible array member; PROGMEM; F_CPU/util/delay; printf via fdevopen; modularisering .h/.c og lagdeling | ●●● | **Høy** | MC (C-semantikk), hele designcaset | Grunnleggende C | avr-libc, sam.h |
| T06 | Minne, busser og adressedekoding | LL2, LM 3.2, L1 (temaliste), E22–E25, DS162 External Memory Interface | Minnetyper (SRAM, Flash, EEPROM, FRAM; flyktig/ikke-flyktig; asymmetrisk Flash); adresse-/data-/kontrollbuss (ALE, /RD, /WR); multiplekset buss + latch (74ALS573); minnekart ATmega162 (0x0000–0x04FF internt); XMEM (SRE, XMM, SRL/SRW wait states); JTAG-maskering → 12-bit; full vs partiell dekoding; CS-logikk med NAND; memory-mapped I/O; volatile-peker | ●●● | **Svært høy** (hvert år) | Tabell-/hex-utregning, MC | Binær/hex, boolsk algebra | DS162 s27–33, Table 4 s32, Fig. 13 s28 |
| T07 | GPIO og interrupts | L5–L6, LM 2.2.3, 2.2.5, LL4, DS162, DS3X kap. 31 | AVR: DDRx/PORTx/PINx, intern pull-up (PUD); SAM PIO: PER/PDR/PSR, OER/ODR, SODR/CODR/ODSR, PDSR, PUER/PUDR, ABSR; PMC-klokker (PCER0/1, PID); polling vs interrupt; vektortabell; ISR(…_vect); sei/cli; flaggtømming (skriv 1); volatile; atomisk tilgang (SREG); kort ISR + flagg i main; eksterne interrupts (INT0/1/2, ISC, GICR, EMCUCR); NVIC; WDT | ●●● | **Høy** | MC + kode | T05 | DS162 s57–59, 65–88; DS3X s38–43, 537, 621–656, 265 |
| T08 | Timer/counter | L5–L6, LL2, LL4, LM 3.3/3.7/3.8, alle eksamener | Teller/prescaler/TOP/BOTTOM/MAX; moduser normal, CTC, fast PWM, phase-correct PWM; OCRnx, ICRn, TCNTn; flagg TOV/OCF/ICF; input capture (flankevalg ICES, noise canceler, overflow-håndtering); ekstern klokke (Tn); async T/C2 med 32 kHz-krystall; formler for f_ovf, f_CTC, f_PWM, oppløsning; multi-rate scheduling fra én tick; SAM TC (capture/waveform, TC_CMR, TC_BMR, kvadraturdekoder, TC_CV) | ●●● (ADC-klokke, scheduler, encoder) | **Svært høy** | Numerisk, inline choice, kode | T05, T07 | DS162 s92–156 (Table 56 s130); DS3X kap. 36 (s858–901) |
| T09 | Analoge grensesnitt: ADC/DAC, PWM, sensorer | LL2, LL4, LM 3.3, 3.7, E21, E24, E25 | ADC-prinsipp (SAR, S/H, oppløsning, LSB = Vref/2^n, kvantisering), Vref, single-ended vs differensiell, freerun vs polled, konverteringstid/klokke; MAX156 på minnebussen (CS, /RD, BUSY, MODE); SAM ADC (MR, CHER, CR, CDR, LCDR); DAC via PWM + RC + buffer; Vavg = V·D; joystick (spenningsdeler), fotodiode + motstand + op-amp-følger, digital filtrering/terskel/debounce; sensorer med frekvens- og PWM-utgang | ●●● | Høy | MC, beregning, kode | T08 | MAX156-datablad; DS3X kap. 43 |
| T10 | Synkrone seriebusser: SPI, I2C, MicroWire, 1-Wire | L6–L7, L9–L10, LL2, LM 3.4–3.5, I2C-spes., E22–E25 | SPI: MOSI/MISO/SCK/SS, master/slave, skiftregister-sirkel, full dupleks, mode 0–3 (CPOL/CPHA, sample/setup), SCK-deling, flere slaver, bus contention, ATmega162 SPCR/SPSR/SPDR, transfer-funksjon; I2C: SDA/SCL, open-drain + pull-up, START/STOP, 7-bit adresse + R/W, ACK/NACK, arbitrering, klokkestrekking, hastigheter; MicroWire; 1-Wire; sammenligning | ●●● (SPI) | **Svært høy** | Bølgeform → bits, inline choice, kode | T05, T07 | DS162 SPI s157–165 (Fig. 73/74 s163); I2C-spes. s9–13 |
| T11 | Asynkron seriell: UART/USART, RS-232/422/485 | L10–L11, LL1, LM 3.1, RS485-guide | UART-ramme (start, data, paritet, stopp, idle), 8N1, oversampling 16×/8× (U2X), baud-formler og feil %, «rare» krystaller (4.9152, 7.3728 MHz); USART-registre (UBRR, UCSRnA/B/C, UDR, URSEL); RS-232 (ubalansert, ±3–15 V, MAX233, DB9, Tx/Rx-kryss); RS-422; RS-485 (differensiell, multipoint, 32 UL, terminering, failsafe, halv/full dupleks, DE/RE, data rate vs lengde) | ●● (Ø1, Node 2 UART) | Middels | MC, beregning | T07 | DS162 USART s166–196; DS3X UART s760–768 |
| T12 | CAN | L7–L9, LL3, LM 3.5–3.6, CAN_20B, E22–E25 | Egenskaper (multi-master, innholdsadressert, ingen nodeadresser, broadcast, konsistens); fysisk lag (CANH/CANL, dominant 0/recessiv 1, 120 Ω × 2, transceiver vs kontroller); rammer (std/ext, data/remote/error/overload, felter, DLC 0–8); bitvis ikke-destruktiv arbitrering; bit stuffing (5 like → invers, felt som stuffes); feildeteksjon (5 typer), error frame, TEC/REC, error active/passive/bus-off; bit timing (TQ, sync/prop/PS1/PS2, SJW, sample point, BRP), MCP2515 (SPI-instruksjoner, moduser, CNF1–3, TXB/RXB, CANINTE/F, mask/filter), SAM CAN (CAN_BR, mailboxer); CAN FD/XL/TTCAN/LIN, høyere lag | ●●● | **Svært høy** | Arbitrering-MC, ramme-dekoding, beregning, sant/usant | T10 | CAN_20B (PDF s2–36); MCP2515-datablad; DS3X kap. 40 (s1192–1240) |
| T13 | USB og Ethernet | L11–L12, USB_Nutshell | USB: versjoner/hastigheter, VBUS/D+/D−, tiered star (127 enheter, 7 tier), host-sentrisk, endepunkter/pipes, 4 overføringstyper, token/data/handshake/SOF-pakker, enumerering; ATmega16U2-bro på Due; MAX3420E, FTDI; Ethernet: 802.3, CSMA/CD vs CAN-arbitrering, svitsjet Ethernet, varianter, LAN9250 | ● | Lav–middels | MC | T10–T12 | USB_Nutshell s3–30 |
| T14 | Trådløst og IoT | L12–L14 | Modulasjon (AM/FM/PM), bærebølge; IR (RC-5, Manchester, 36 kHz, IrDA, mottaker), ISM-bånd og restriksjoner, radiomodem/FSK, Shannon-Hartley, spread spectrum (DSSS/FHSS, PRN), Wi-Fi, Bluetooth, ZigBee/802.15.4 (topologier, rater), IoT/IIoT, LPWAN (LoRaWAN, NB-IoT, LTE-M), avveiinger | – (extras: BLE) | Lav–middels | MC | – | – |
| T15 | Aktuatorer og regulering | LL4, LM 3.7–3.8, MS, E22, E24, E25 | Servo (50 Hz, 0.9–2.1 ms, pulsbredde ≠ duty), DC-motor + H-bro (phase/enable vs parallell PWM; A3959 vs DRV8871; fast/slow decay), kvadraturencoder (inkrementell, 90°, retning, TC-dekoder), solenoid via relé + transistor + flyback-diode, PID kontinuerlig → diskret (u[n] = Kp e + T Ki Σe + Kd/T Δe), fast samplingstid via timer, integratorvirkning mot dødbånd, anti-windup, strømføling | ●●● | Høy | Kode (PI), MC, beregning | T08, T09 | MS v26; A3959-/DRV8871-datablad; DS3X PWM s973–1048 |
| T16 | Systemformater, design og feilsøking | L6, L14, LM 2.1.10–2.3, LL1 | SBC, VMEbus, cPCI, PC/104, COM+carrier, buy vs build; utviklingsverktøy (JTAG/ISP, Atmel-ICE, fuses, GDB, oscilloskop/trigger, protokolldekoding); HW-/SW-feilsøkingsmetodikk; typiske labfeil | ●● | Lav–middels | MC | – | Atmel-ICE guide |

## Dekningsmatrise (tema × planlagt plattformkapittel)
`T` = teorikapittel (07_kapittelplan), `L` = labkapittel, `Q` = quiz, `C` = kodeoppgave, `X` = i eksamenssimulator. **Status etter Fase 2 (29.11.2026):** alt innhold er produsert (✅). Tallene er antall quizspørsmål, kodeoppgaver og øvingseksamener (av 4) der temaet inngår. Labkapitlene L0–L9 har i tillegg 50 quizspørsmål.

| ID | Teori | Lab | Quiz | Kode | Simulator | Status |
|---|---|---|---|---|---|---|
| T01 | T1 | L0 | ✓ | – | ✓ | ✅ Q 5, C 0, X 1/4 |
| T02 | T2 | L1, L7, L8 | ✓ | – | ✓ | ✅ Q 7, C 1, X 1/4 |
| T03 | T3 | L1 | ✓ | – | ✓ (dra-og-slipp) | ✅ Q 11, C 0, X 4/4 |
| T04 | T4 | L0, L6 | ✓ | – | ✓ | ✅ Q 7, C 0, X 1/4 |
| T05 | T5 + C-arena | alle | ✓ | ✓✓ | ✓ | ✅ Q 11, C 6, X 4/4 |
| T06 | T6 | L2, L3 | ✓ | ✓ | ✓ (minnekart-generator) | ✅ Q 10, C 2, X 4/4 |
| T07 | T7 | L1–L8 | ✓ | ✓ | ✓ | ✅ Q 9, C 10, X 3/4 |
| T08 | T8 | L3, L7, L8 | ✓ | ✓✓ | ✓ (CTC-generator) | ✅ Q 12, C 14, X 4/4 |
| T09 | T9 | L3, L7 | ✓ | ✓ | ✓ | ✅ Q 10, C 4, X 3/4 |
| T10 | T10 | L4, L5 | ✓ | ✓✓ | ✓ (SPI-bølgeform-generator) | ✅ Q 13, C 6, X 4/4 |
| T11 | T11 | L1, L6 | ✓ | ✓ | ✓ | ✅ Q 8, C 2, X 1/4 |
| T12 | T12 | L5, L6 | ✓ | ✓ | ✓ (arbitrering + stuffing-generator) | ✅ Q 15, C 6, X 4/4 |
| T13 | T13 | L6 (16U2) | ✓ | – | ✓ (lav vekt) | ✅ Q 4, C 0, X 1/4 |
| T14 | T14 | – | ✓ | – | ✓ (lav vekt) | ✅ Q 5, C 0, X 1/4 |
| T15 | T15 | L7, L8 | ✓ | ✓ | ✓ | ✅ Q 9, C 4, X 3/4 |
| T16 | T16 | L9 | ✓ | – | ✓ (lav vekt) | ✅ Q 6, C 0, X 1/4 |

## Hull og risiko
- **Uke 38-videoene** (prosessor- og datamaskinbegreper, minne og minnearkitekturer, databusser) finnes ikke i prosjektet. T04 og T06 bygges derfor fra labmanualen, LL2, DS162, eksamensspørsmål og supplerende kunnskap. Den supplerende kunnskapen merkes som kategori B.
- **AD/DA-konvertering, signalkondisjonering, sensorer og lavstrøm** står på temalisten i L1 uten egne slides. De dekkes via lab, eksamen og supplement, med moderat dybde.
- **Lærebok** (Catsoulis) er ikke tilgjengelig. Den brukes ikke som kilde.
