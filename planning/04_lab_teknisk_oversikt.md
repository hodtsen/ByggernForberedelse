# 04 – Teknisk oversikt over laboratorieprosjektet (Fase 1.4)

Kilder: LM v6.1.5, LL1–LL4, IO, MS v26, DS162, DS3X, handout-kode (`TTK4155/node2`, `TTK4155/lab-tools`) og E23–E25 (blokkdiagram-oppgavene).

Kildekategorier: **[K]** = direkte kursinnhold, **[U]** = faglig utledning, **[S]** = supplement. Alt merket ⚠ må verifiseres i Fase 2.

## 1. Systemarkitektur
```
User ⇄ Node 1 (breadboard + User-I/O board) ⇄ CAN-buss ⇄ Node 2 (Arduino Due + motor shield) ⇄ Game board (ping-pong)
```
- **Node 1** [K]: ATmega162 @ 4.9152 MHz-krystall (22 pF), LM7805/MC7805-regulator (8–12 V inn), reset-krets (AVR042, 0.1 µF RC + knapp) og JTAG (Atmel-ICE). Den har også:
  - MAX233 (RS-232) til PC-terminal
  - Parallell minnebuss: 74ALS573 latch, NAND-dekoder (SN74HC00), IDT7164 SRAM og MAX156 ADC
  - SPI-buss til User-I/O board (AVR128DA64 + OLED/SSD1309) og MCP2515 CAN-kontroller (egen 16 MHz-krystall)
  - MCP2551 CAN-transceiver
- **User-I/O board** [K]: AVR128DA64 (SPI-slave, ferdig firmware), OLED 128×64, joystick (analog 1–4 V + knapp), touch pad/slider (analog 0–5 V via lavpassfiltrert PWM), 11 knapper, 5-veis navigasjon og 6 LED-er.
- **Node 2** [K]: Arduino Due med ATSAM3X8E (Cortex-M3, 84 MHz, 3.3 V, ikke 5 V-tolerant) og ATmega16U2 (USB-UART-bro på PA8/PA9). Shieldet har CAN-transceiver MCP2562 + CAN_TERM-jumper, motordriver, encoder-header, servo-header og 8.3 V buck for servo (v26).
- **Game board** [K]: DC-motor med vogn/racket og kvadraturencoder (RE30E), servo (racketvinkel), IR-LED (TSHA5200) + fotodiode (PD202B) for måldeteksjon, og solenoid (slag).

**Signaler mellom blokkene** (fra blokkdiagrammet i LM fig. 2 og eksamen H25):
| Fra → til | Signal |
|---|---|
| ATmega162 ↔ MCP2515 | SPI |
| MCP2515 ↔ MCP2551 | TXCAN/RXCAN |
| MCP2551 ↔ MCP2562 | CANH/CANL |
| MCP2562 ↔ SAM3X | CANTX0/CANRX0 |
| SAM3X → motordriver | PWM + DIR |
| Encoder → SAM3X | QUAD A/B |
| SAM3X → servo | PWM |
| IR-krets → SAM3X | analogt signal til ADC |
| SAM3X → solenoid | digital pinne → transistor → relé |
| Node 1 → PC | RS-232 |
| Node 2 → PC | USB |

## 2. Node 1 – ATmega162-pinnebruk [K]/[U]
| Funksjon | Pinner | Kilde/merknad |
|---|---|---|
| Multiplekset adresse/data AD0–AD7 | PA0–PA7 | LM 3.2.1 |
| Høy adressebyte A8–A11 | PC0–PC3 | PC4–PC7 = JTAG (TCK/TMS/TDO/TDI) → maskeres med XMM2:0 = 100 (SFIOR), Table 4 s32 |
| /WR, /RD | PD6, PD7 | LM 3.2.1 |
| ALE | PE1 | Lavpass på ALE kan være nødvendig (LM tips) |
| UART0 RXD0/TXD0 → MAX233 R1OUT/T1IN | PD0, PD1 | LM 3.1.4 |
| ADC-klokke (T/C i CTC/PWM) | PD4 (OC3A) eller PD5 (OC1A) | LM 3.3.5 anbefaler PD4/PD5 |
| SPI SS/MOSI/MISO/SCK | PB4/PB5/PB6/PB7 | DS162. SS-pinner til hver slave velges fritt (ofte PB4 + andre B-pinner) [U] |
| MCP2515 /INT → ekstern interrupt | INT0 (PD2), INT1 (PD3) eller INT2 (PE0) | LM 3.5.5 «one of its interrupt pins» [U] |
| Joystick-knapp | Valgfri GPIO med pull-up | IO: GND ved trykk |

**Minnekart** (anbefalt, LM 3.2.5): ADC 0x1000–0x17FF og SRAM 0x1800–0x1FFF. Dekoding på A11 gir partiell dekoding og 2 KiB SRAM. Utfordringsvarianten er ADC 0x1000–0x13FF og SRAM 0x1400–0x1FFF, med 3 KiB og NAND-logikk.
- **Hvorfor start på 0x1000?** Med 12 aktive adressebit gir 0x1000–0x1FFF eksterne adresser 0x000–0xFFF, slik at hele det maskerte 12-bit-rommet kan brukes. 0x0500 ville gitt et brudd i binærmønsteret.

**Bussekvens** (LM 3.2.5-eksempel, skriv 0x51 til 0x183E):
1. AVR legger 0x83E på bussen (de 4 MSB er maskert) og ALE går høy.
2. Dekoderen velger SRAM.
3. ALE går lav, og latchen holder lav byte.
4. Data 0x51 legges ut og /WR pulser.

**SPI-slaver:** IO-board-AVR (IO_CS), OLED (DISP_CS + D/C), MCP2515 (CS). Kun én aktiv om gangen, ellers oppstår MISO-konflikt.
- IO-board krever ≥ 40 µs fra kommando til første databyte og ≥ 2 µs mellom databyter ved lesing.
- Maks SCK fra ATmega162 er F_CPU/2 ≈ 2.46 MHz (E25-kommentar).

**Programvarelag** (LM 2.2.1, 3.4.3, tabell 6):

| Lag | Moduler |
|---|---|
| Applikasjon | meny, spilltilstand, poeng |
| Høynivå | joystick/slider-posisjon (kalibrering, %, retning-enum), OLED-tekst/grafikk, CAN-meldinger |
| Enhetsdrivere | MAX156 via XMEM, IO-board-protokoll, SSD1309, MCP2515-instruksjoner |
| Busdrivere | UART (+ printf via `fdevopen`), XMEM, SPI, timer, ekstern interrupt |
| Maskinvare | |

## 3. Node 2 – ATSAM3X8E-pinnebruk (Motor Shield v26) [K]
| Funksjon | Arduino-pinne | SAM3X-pinne | Periferi | Kilde |
|---|---|---|---|---|
| CAN TX/RX | D69/D68 | PA0/PA1 | CAN0 (periferi A) | MS, DS3X Table 9-2, handout can.c |
| UART til USB-bro | – | PA8/PA9 | UART (URXD/UTXD) | LM 3.6.1 |
| MOTOR PWM | D20 | PB12 | PWMH0, periferi B, PWM kanal 0 | MS. Verifisert i DS3X pin-tabell (PB12: periferi B = PWMH0) |
| MOTOR DIR | D7 | PC23 | GPIO | MS |
| Encoder A/B | D5/D4 | PC25/PC26 | TIOA6/TIOB6 = TC2-blokk kanal 0, periferi B | MS, DS3X s859. NB: D4 er også koblet til PA29 |
| Servo PWM | D21 | PB13 | PWMH1, periferi B, PWM kanal 1 | MS, DS3X |
| IR (analog) | valgfri ADC-pinne | f.eks. AD-kanaler i Table 9-2 | ADC (ekstra funksjon) | LL4, LM 3.7.4 |
| Solenoid | valgfri GPIO | – | PIO-utgang → MPSA56 → relé | LM 3.8.2 |

**PMC peripheral identifiers** (verifisert i DS3X Table 9-1, s38–39): PMC 5, UART 8, PIOA 11, PIOB 12, PIOC 13, TC0–TC8 27–35 (TC2-blokk kanal 0 = TC6 = PID 33), PWM 36, ADC 37, CAN0 43, CAN1 44.
- PID ≥ 32 aktiveres i PMC_PCER1 (handout: `PMC->PMC_PCER1 |= 1 << (ID_CAN0 − 32)`).

**Oppstart:** `SystemInit()`. Deretter WDT av (`WDT->WDT_MR = WDT_MR_WDDIS`), periferiklokker i PMC, PIO_PDR og PIO_ABSR for periferi-pinner. UART_BRGR = MCK/(16·baud).

## 4. Nodekommunikasjon og CAN-oppsett
- Begge noder må ha **identisk bit-tid**, dvs. samme antall TQ per segment og samme TQ-lengde (LM 3.6.4, LL3: «A lot of students get this wrong»). Begge ender termineres med 120 Ω (CAN_TERM / JP1 på shield + 120 Ω på breadboard).
- **MCP2515** [K/⚠]:
  - SPI-instruksjoner: RESET 0xC0, READ 0x03, WRITE 0x02, BIT MODIFY 0x05, LOAD TX 0x40/0x42/0x44, RTS 0x81/0x82/0x84 (0x87 alle), READ RX 0x90/0x94, READ STATUS 0xA0, RX STATUS 0xB0. Kilde: lab-tools/mcp2515.h.
  - Registre: CANSTAT 0x0E, CANCTRL 0x0F, CNF3 0x28, CNF2 0x29, CNF1 0x2A, CANINTE 0x2B, CANINTF 0x2C, TXB0CTRL 0x30, RXB0CTRL 0x60.
  - Moduser: configuration (etter reset), normal, sleep, listen-only, loopback.
  - Normal-modus krever minst én annen node som ACK-er.
  - Rekkefølgen for skriving til CNFx har betydning (LM-tips).
- **SAM3X CAN_BR** [K] (DS3X s1223–1224): PHASE2[2:0], PHASE1[6:4], PROPAG[10:8], SJW[13:12], BRP[22:16], SMP[24]. tCSC = (BRP+1)/MCK, og hvert segment = tCSC·(felt+1). PHASE2 ≠ 0 og BRP ≠ 0.
  - Handout-eksempel [U]: MCK 84 MHz, BRP = 41 → TQ = 0.5 µs. Sync 1 + 7 + 6 + PS2 2 = 16 TQ = 8 µs → **125 kbit/s**, med samplingspunkt 87.5 %.
  - ⚠ Handout-`CanInit` har bitfeltene `propag` og `phase1` i byttet rekkefølge i forhold til databladet. Det er funksjonelt uten betydning for bitlengde og samplingspunkt, men forvirrende. Bør forklares i plattformen.
- **Tilsvarende MCP2515-oppsett** [U/⚠, verifiseres mot MCP2515-datablad kap. 5]: Fosc 16 MHz, TQ = 2·(BRP+1)/Fosc → BRP = 3 gir 0.5 µs. Deretter PRSEG, PHSEG1 og PHSEG2 i CNF2/CNF3 slik at segmentene matcher Node 2.
- **Handout CAN-API Node 2** [K]:
  - `can_init(CanInit, rxInterrupt)`, `can_tx(CanMsg)` (blokkerer til mailbox er klar), `can_rx(CanMsg*)` (ikke-blokkerende).
  - Mailbox 0 er TX og mailbox 1 er RX (CAN_MAM = 0 aksepterer alt). Data ligger i CAN_MDL/CAN_MDH.
  - `CanMsg.id` er bare 8 bit.
  - Eksempel på `CAN0_Handler`.
- **Meldingsdesign** [U]: lav ID = høy prioritet, så sikkerhetskritiske meldinger får lav ID. Joystick-posisjon sendes periodisk, og raten begrenses med timer (LL3). Maks 8 byte per melding.

## 5. Aktuatorer og sensorer (øving 7–8)
- **Servo** [K]: 50 Hz (20 ms), 1.5 ms midt, **aldri utenfor 0.9–2.1 ms**. Bruk PWM-periferien, ikke TC (TC ga hakking). Programvaresperre på grensene, og verifiser med oscilloskop før tilkobling.
  - Registre: PWM_CLK, PWM_CMRx, PWM_CPRDx, PWM_CDTYx, PWM_ENA.
  - [U] Eksempel: MCK/32 = 2.625 MHz → CPRD = 52 500 for 20 ms, og CDTY = 3937.5 for 1.5 ms. Avrunding og polaritet (CPOL) må verifiseres i Fase 2 ⚠.
- **IR-målsensor** [K]: IR-LED + fotodiode, motstand R (velges fra databladet), op-amp-spenningsfølger og [0, 3.3] V til intern ADC (freerun single-ended). Deretter digitalt filter, terskel og forsinkelse mot falske mål. Sjekk IR-LED med mobilkamera.
- **Motor** [K]: Shield v26 bruker DRV8871 med NOR-port. MOTOR PWM (PB12) gir hastighet og MOTOR DIR (PC23) gir retning. Strømgrense 1.9 A, fast decay («coasting»), forsyning 9–12 V på 4 mm-kontaktene.
  - ⚠ **Avvik:** LM v6.1.5, LL3 og LL4 beskriver Allegro **A3959** (phase/enable). LL4 nevner «old motor driver … ask for updated board». Begge revisjonene forklares. Petter bør bekrefte hvilken shield-revisjon gruppen brukte.
  - H24-eksamen nevner også DRV8251A.
- **Encoder** [K]: inkrementell kvadratur (2 kanaler, 90°). TC2 kanal 0 i kvadraturdekodermodus: TC_BMR (QDEN, POSEN …) og XC0 som klokke. TC_CV gir posisjon (32-bit). Må håndtere overflow og fysiske endepunkter.
- **Regulator** [K]: diskret PI(D) u[n] = Kp·e[n] + T·Ki·Σe + Kd/T·(e[n] − e[n−1]). Fast T via timer-interrupt. PI holder. Integralledd fjerner dødbånd/friksjon. Minimumskrav er lukket posisjonssløyfe.
- **Solenoid** [K]: 12 V (opptil 16 V korte pulser) via relé. Releet styres av PNP-transistor MPSA56 med 1 kΩ basemotstand fra 3.3 V-pinne. Flyback-diode over spolen er påkrevd («inductive kick»), ellers resetter Node 2. Separat forsyning og avkobling anbefales.

## 6. Tekniske valg og begrunnelser (eksamens-/muntlig-relevant)
| Valg | Begrunnelse |
|---|---|
| Multiplekset buss + latch | Sparer pinner (bus multiplexing). ALE + latch demultiplekser |
| Partiell adressedekoding på én bit | Enkel logikk, men kaster bort adresserom |
| JTAG-maskering | Debug og minnebuss deler PORTC |
| Stjernejording + avkobling | Støy gir SRAM-feil, og solenoid gir transienter |
| Krystall 4.9152 MHz | Gir 0 % baudfeil for standard baudrater (L11) |
| SPI med flere slaver og lagdelt driver | Gjenbruk for OLED, IO og CAN |
| Separat CAN-kontroller (MCP2515) på Node 1 | ATmega162 har ikke CAN. SAM3X har integrert CAN |
| Transceiver vs kontroller | Kontroller = datalinklag (rammer, arbitrering, CRC). Transceiver = fysisk lag (differensielle nivåer) |
| PWM-periferi for servo | Stabil, lite kode |
| Nivåkonvertering | SAM3X er 3.3 V og ikke 5 V-tolerant. Op-amp/spenningsdeler for IR |
| Fast decay på motordriver | Gir behov for I-ledd (MS) |
| Timer-drevet regulator | Kjent T er nødvendig for I- og D-ledd (E24/E25) |

## 7. Typiske feil og feilsøking (LM 2.1.10, 3.x-tips, LL1–LL4)
- JTAG feilkoblet. RX-RX/TX-TX (de fleste kabler er krysset). Fuses: CLKDIV8, ekstern krystall.
- Manglende avkobling eller stjernejord. SRAM-feil ved bestemte adresse/data-kombinasjoner.
- Den andre chip-enable på SRAM er latt flyte. ALE-støy.
- Kompilatoren optimaliserer bort lesinger, så `volatile` trengs. F_CPU må være definert før util/delay.
- To SPI-slaver aktive samtidig. Brudd på IO-board-timing.
- CAN-bit-timing ulik på nodene. Terminering mangler. Normal-modus uten ACK-node. Feil CNF-rekkefølge. Feil krystall på MCP2515.
- WDT ikke deaktivert (Node 2 resetter). Periferiklokke ikke aktivert i PMC. PIO ikke frigjort (PDR/ABSR). 5 V på SAM-pinner. DTR resetter SAM ved COM-tilkobling.
- Servo-puls utenfor område. Manglende flyback-diode. Overoppheting (gammel motordriver, servo-regulator).
