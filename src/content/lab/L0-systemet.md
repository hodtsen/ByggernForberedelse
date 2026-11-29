---
id: L0
tittel: Systemet som helhet
kort: Byggern-arkitekturen – Node 1, Node 2, User-I/O board og spillbrett, signaltyper mellom blokkene, programvarelag og dataflyt.
del: lab
nr: 0
teori: [T01, T04, T12]
kode: []
dokumenter: [labmanual, ioboard, motorshield]
kilder:
  - "Labmanual v6.1.5 kap. 1.1 (fig. 1–2), 2.1.1, 2.2.1"
  - "Labforelesning 1 (Node Overview)"
  - "Eksamen H23 oppg. 10–11, H24 oppg. 3–4, H25 oppg. 4–5 (Canvas)"
---

> [!MAL] Læringsmål
> - Tegne blokkdiagrammet for Node 1 og Node 2 og plassere alle kretser
> - Angi hvilket signal eller hvilken buss som går mellom blokkene
> - Forklare programvarelagene og dataflyten fra joystick til motor, og fra IR-sensor til poeng
> - Forklare hvorfor oppgavene ble løst slik de ble (kretsvalg og arkitektur)

> [!EKSAMEN] Hvorfor dette kapitlet er viktig
> Blokkdiagrammene for Node 1 og Node 2 har vært en dra-og-slipp-oppgave på **hver** av eksamenene H23, H24 og H25 (5–6 poeng hver, til sammen 10–12 % av eksamen). Forelesning 14: en betydelig del av eksamen er knyttet til labprosjektet.

## Oversikt

```
Bruker ⇄ Node 1 (breadboard + User-I/O board) ⇄ CAN-buss ⇄ Node 2 (Arduino Due + Motor Shield) ⇄ Spillbrett
```

Spillet er ping-pong. Joysticken styrer vognen (motor) og racketvinkelen (servo), en knapp utløser slaget (solenoid), og en IR-stråle oppdager når ballen går i mål. To systemer kan kobles sammen over CAN for tospiller (labmanual 1.1).

```widget
systemdiagram
```

## Node 1 – breadboard med ATmega162

| Blokk | Krets | Oppgave | Øving |
|---|---|---|---|
| Spenningsregulator | **LM7805 / MC7805** | 8–12 V inn → 5 V | 1 |
| MCU | **ATmega162** @ 4,9152 MHz | Hovedprosessor: UART, SPI, ekstern buss | 1 |
| RS-232-driver | **MAX233** | TTL ↔ RS-232-nivåer mot PC | 1 |
| Adresselatch | **74ALS573** | Holder lav adressebyte (ALE) | 2 |
| CS-logikk | **SN74HC00** (NAND) | Adressedekoding → chip select | 2 |
| SRAM | **IDT7164** (8 KiB) | Eksternt dataminne | 2 |
| ADC | **MAX156** | 4-kanals 8-bit parallell ADC på minnebussen | 3 |
| CAN-kontroller | **MCP2515** (egen 16 MHz-krystall) | CAN-protokoll (datalinklag) over SPI | 5 |
| CAN-transceiver | **MCP2551** | Fysisk lag: CANH/CANL | 5 |
| User-I/O board | **AVR128DA64** + **OLED** (SSD1309) | Joystick, touch, knapper og LED-er via SPI. Skjerm via SPI | 3–4 |

## Node 2 – Arduino Due + Motor Shield v26

| Blokk | Krets | Oppgave |
|---|---|---|
| MCU | **ATSAM3X8E** (Cortex-M3, 84 MHz, 3,3 V) | Integrert CAN, PWM, TC, ADC |
| USB-bro | **ATmega16U2** | USB ↔ UART (PA8/PA9) for printf mot PC |
| CAN-transceiver | **MCP2562** (+ CAN_TERM-jumper med 120 Ω) | Fysisk lag. CAN-kontrolleren er **innebygd** i SAM3X |
| Motordriver | **DRV8871** + NOR-port (v26). Eldre: A3959 | H-bro for DC-motoren |
| Encoder-kontakt | 3×2 header | Kvadratursignaler A/B fra motorens encoder |
| Servo-kontakt | 3×1 header + 8,3 V buck | Servo-PWM og egen forsyning |

**Spillbrettet:** DC-motor med vogn og kvadraturencoder, servo, IR-LED + fotodiode (måldeteksjon) og solenoid via relé.

## Signalene mellom blokkene

| Fra → til | Signal |
|---|---|
| ATmega162 ↔ MCP2515 | **SPI** (+ /INT til ekstern interrupt) |
| ATmega162 ↔ AVR128DA64 / OLED | **SPI** (egne CS-linjer, D/C til OLED) |
| ATmega162 ↔ latch, SRAM, ADC | **Parallell buss**: AD0–7, A8–A11, ALE, /RD, /WR + CS fra NAND-logikk |
| Joystick → ADC | **Analoge** spenninger (1–4 V) |
| MCP2515 ↔ MCP2551 | TXCAN / RXCAN (logikknivå) |
| MCP2551 ↔ MCP2562 | **CANH / CANL** (differensielt, terminert 120 Ω i begge ender) |
| MCP2562 ↔ SAM3X | CANTX0 / CANRX0 (PA0/PA1) |
| SAM3X → motordriver | **PWM + DIR** |
| Encoder → SAM3X | **Kvadratursignal** A/B |
| SAM3X → servo | **PWM** (50 Hz) |
| IR-krets → SAM3X | **Analogt** signal (0–3,3 V) til intern ADC |
| SAM3X → solenoid | Digital pinne → transistor → relé |
| Node 1 → PC | **RS-232** (via MAX233) |
| Node 2 → PC | **USB** (via ATmega16U2) |

> [!OBS] Kontroller vs transceiver
> **CAN-kontrolleren** (MCP2515, eller innebygd i SAM3X) håndterer rammer, arbitrering, CRC, ACK og feilhåndtering (datalinklaget). **Transceiveren** (MCP2551/MCP2562) gjør om logikknivå til differensielle bussnivåer (fysisk lag). Node 1 trenger begge fordi ATmega162 ikke har CAN. Node 2 trenger bare transceiver.

## Programvarelag (labmanual 2.2.1 og tabell 6)

| Lag | Node 1 | Node 2 |
|---|---|---|
| Applikasjon | Meny, spilltilstand, poengvisning | Spill-logikk, mål-teller, regulator |
| Høynivå | Joystick-posisjon (%, retning), OLED-tekst, CAN-meldinger | CAN-meldinger, servo- og motor-API |
| Enhetsdrivere | MAX156, IO-board-protokoll, SSD1309, MCP2515 | Servo, motor, encoder, IR, solenoid |
| Busdrivere | UART, XMEM, SPI, timer, ekstern interrupt | UART, CAN (handout), PWM, TC, ADC |
| Maskinvare | ATmega162 | ATSAM3X8E |

Hvert lag bruker bare laget under. CAN-laget kaller MCP2515-driveren, som kaller SPI-driveren. Da kan SPI-driveren gjenbrukes for OLED, IO-board og CAN, og lagene kan testes hver for seg.

## Dataflyt

1. **Joystick → motor/servo:** joystick (analog) → MAX156 (XMEM-lesing) → posisjon i % → CAN-melding (periodisk, raten begrenses med timer) → MCP2515 → buss → SAM3X CAN-interrupt → referanse til PI-regulator (motor, via encoder) og servo-PWM.
2. **Knapp → slag:** knapp på IO-board (SPI) → CAN → SAM3X → GPIO → relé → solenoid (kort puls).
3. **IR → poeng:** IR-stråle brytes → fotodiode-spenning faller → ADC freerun → filter og terskel → mål-teller → CAN → Node 1 → OLED.

## Tidslinje for øvingene (labforelesning 1)
| Øving | Tema | Kapittel |
|---|---|---|
| 1 | Oppstart av MCU og RS-232 | [L1](/lab/L1) |
| 2 | Adressedekoding og ekstern RAM | [L2](/lab/L2) |
| 3 | A/D-konvertering og joystick | [L3](/lab/L3) |
| 4 | OLED, SPI del 1 og IO-knapper | [L4](/lab/L4) |
| 5 | SPI del 2 og CAN-kontroller | [L5](/lab/L5) |
| 6 | Cortex-M3 og kommunikasjon mellom nodene | [L6](/lab/L6) |
| 7 | Servo og IR | [L7](/lab/L7) |
| 8 | Motor, regulator og solenoid | [L8](/lab/L8) |

```quiz
L0
```
