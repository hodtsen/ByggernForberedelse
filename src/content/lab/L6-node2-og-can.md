---
id: L6
tittel: "Øving 6: Node 2 og CAN mellom nodene"
kort: Oppstart av SAM3X (WDT, PMC, PIO), UART via ATmega16U2, CAN-transceivere og terminering, felles bit-timing (CNFx ↔ CAN_BR), handout-API og joystick over CAN.
del: lab
nr: 6
teori: [T12, T07, T04, T11]
kode: [C18, C23, C16]
dokumenter: [labmanual, sam3x, mcp2515, mcp2551, motorshield, an228]
kilder:
  - "Labmanual v6.1.5 kap. 3.6 (fig. 24)"
  - "Labforelesning 3 (s. 25–40)"
  - "SAM3X-datablad 11057C: PMC tabell 9-1 s. 38–39, PIO kap. 31, CAN_BR s. 1223–1224"
  - "Handout-kode node2 (can.c/can.h, github.com/TTK4155)"
---

> [!MAL] Læringsmål
> - Starte opp SAM3X: watchdog, periferiklokker (PMC) og pinnemultipleksing (PIO)
> - Koble CAN-bussen fysisk riktig (transceivere og 120 Ω i begge ender)
> - Beregne og matche bit-timingen på MCP2515 (CNF1–3) og SAM3X (CAN_BR)
> - Sende joystick-posisjonen fra Node 1 og motta den på Node 2

## Oppstart av Node 2
1. `SystemInit()` (CMSIS) setter opp klokken (MCK = 84 MHz).
2. **Watchdog av:** `WDT->WDT_MR = WDT_MR_WDDIS;`. Den er på etter reset, og ellers resetter MCU-en hele tiden.
3. **Periferiklokke i PMC:** PID < 32 skrives til `PMC_PCER0` og PID ≥ 32 til `PMC_PCER1` (`1 << (ID − 32)`).
4. **Pinner:** `PIO_PDR` gir pinnen til en periferi, og `PIO_ABSR` velger periferi A (bit = 0) eller B (bit = 1). For GPIO brukes `PIO_PER` + `PIO_OER` og deretter `PIO_SODR`/`PIO_CODR`.

| Periferi | PID (DS3X tabell 9-1) | Pinner |
|---|---|---|
| UART | 8 | PA8 URXD, PA9 UTXD (periferi A) |
| PIOA/B/C | 11/12/13 | |
| TC6 (TC2 kanal 0) | 33 | PC25/PC26 (TIOA6/TIOB6, periferi B) |
| PWM | 36 | PB12 PWMH0, PB13 PWMH1 (periferi B) |
| ADC | 37 | |
| CAN0 | 43 | PA0 CANTX0, PA1 CANRX0 (periferi A) |

**«Hello world»** (labmanual 3.6.5 pkt. 1): sett servo-pinnen PB13 høy og mål med oscilloskopet.

```c
PMC->PMC_PCER0 = (1 << ID_PIOB);
PIOB->PIO_PER  = PIO_PB13;      // PIO styrer pinnen
PIOB->PIO_OER  = PIO_PB13;      // utgang
PIOB->PIO_SODR = PIO_PB13;      // sett høy
```

> [!OBS] 3,3 V
> SAM3X er **ikke 5 V-tolerant**. Ingen 5 V-signaler må gå rett inn på Due-pinnene. CAN-transceiveren på shieldet gjør nivåtilpasningen for CAN (labforelesning 3).

**UART:** handout `uart.c` gir printf over UART → ATmega16U2 → USB. Sett baudraten i `uart.c` (UART_BRGR = MCK/(16·baud)). Bruk USB-porten nærmest strømkontakten. DTR resetter SAM3X når COM-porten åpnes.

## Det fysiske laget
- **Node 1:** MCP2515 TXCAN/RXCAN → **MCP2551** TXD/RXD. Rs-pinnen kobles til GND via **22 kΩ** for slew-rate-begrensning (mindre EMI).
- **Node 2:** **MCP2562** på shieldet, CANH/CANL på 2×1-headeren.
- **Terminering:** 120 Ω i **begge** ender. På shieldet er det **CAN_TERM-jumperen (JP1)**. På Node 1 settes en 120 Ω-motstand mellom CANH og CANL (AN228).
- Kontroller: målt mellom CANH og CANL med strømmen av skal du få ca. 60 Ω (to 120 Ω i parallell) [U].

## Bit-timing: begge noder må være like
«A lot of students get this wrong» (labforelesning 3). Alle noder må ha **samme bitlengde og samme samplingspunkt**.

```widget
canbittiming
```

**Eksempel – 125 kbit/s, 16 TQ, samplingspunkt 87,5 %** (utledet i [T12](/teori/T12)):

| Segment | TQ | MCP2515 (F_OSC = 16 MHz) | SAM3X (MCK = 84 MHz) |
|---|---|---|---|
| TQ-lengde | 0,5 µs | BRP = 3: $2(3+1)/16\text{ MHz}$ | BRP = 41: $(41+1)/84\text{ MHz}$ |
| Sync | 1 | fast | fast |
| Prop | 7 | PRSEG = 6 | PROPAG = 6 |
| PS1 | 6 | PHSEG1 = 5 | PHASE1 = 5 |
| PS2 | 2 | PHSEG2 = 1 (BTLMODE = 1) | PHASE2 = 1 |
| SJW | 1 | SJW = 0 | SJW = 0 |
| **Register** | | **CNF1 = 0x03, CNF2 = 0xAE, CNF3 = 0x01** | **CAN_BR = 0x00290651** |

> [!OBS] Handout-strukturen `CanInit`
> I `can.h` er bitfeltene `propag` (bit 7:4) og `phase1` (bit 11:8) plassert omvendt i forhold til CAN_BR i databladet, der PHASE1 er bit 6:4 og PROPAG er bit 10:8. Skriver du `.propag = 6, .phase1 = 5`, havner verdiene altså byttet i registeret (PHASE1 = 6, PROPAG = 5). Bitlengden og samplingspunktet blir det samme fordi begge ligger før samplingspunktet. Men regn i databladets termer. Se avviksregisteret.

> [!OBS] Standard eller utvidet ramme?
> Handout-`can_tx()` setter `CAN_MID_MIDE`, og kommentaren sier «use CAN 2.0B protocol». Node 2 sender altså **utvidede rammer** med ID-en i MIDvA-feltet (de 11 øverste bitene av 29-bit-ID-en). Sørg for at nodene er enige: sett EXIDE i TXBnSIDL på MCP2515 og les utvidede rammer på Node 1, eller endre handout-koden til standardrammer. [U]

> [!OBS] Rekkefølge for CNF-skriving
> Labmanualen (3.6.6) påpeker at rekkefølgen for skriving til CNFx har betydning. Les alle tre tilbake etter skriving og kontroller dem. Husk at MCP2515 må være i configuration-modus.

## Handout CAN-API på Node 2
| Funksjon | Oppførsel |
|---|---|
| `can_init(CanInit init, uint8_t rxInterrupt)` | Setter CAN_BR, mailbox 0 = TX og mailbox 1 = RX (CAN_MAM = 0 aksepterer alt) og eventuelt RX-interrupt |
| `can_tx(CanMsg m)` | **Blokkerer** til TX-mailboxen er klar |
| `can_rx(CanMsg *m)` | Ikke-blokkerende. Returnerer 1 hvis det kom en melding |
| `CanMsg` | `uint8_t id`, `uint8_t length`, union `byte[8]` / `dword[2]` |

## Joystick over CAN
- **Meldingsdesign:** én ID for joystick (x, y, knapp) og én for knappetrykk/slag. Lav ID gir høy prioritet, så gi sikkerhetskritiske meldinger lav ID.
- **Rate:** send periodisk med timer, f.eks. 20–50 Hz, eller ved endring. Uten begrensning fyller Node 1 bussen.
- **Pakking:** `int8_t` i prosent passer i én byte per akse. Knapper som bitfelt. Maks 8 byte per melding.
- **Mottak på Node 2:** i `CAN0_Handler` eller i polling-løkken. Oppdater referansen til servo og motor.

## Typiske feil
| Symptom | Årsak |
|---|---|
| Node 2 resetter | WDT ikke av |
| Periferi gjør ingenting | Klokke ikke aktivert i PMC, eller pinnen ikke gitt til periferien (PDR/ABSR) |
| `can_tx` henger | Ingen ACK: Node 1 ikke i normal modus, ulik bit-timing eller ingen terminering |
| Node 1 sender aldri i normal modus | Ingen annen node ACK-er («never succeed before there is at least one node that can acknowledge») |
| Meldinger med feil ID | Standard vs utvidet format, eller SIDH/SIDL-skift |
| Tilfeldige feilrammer | Manglende eller feil terminering, ulik samplingspunkt eller feil krystall på MCP2515 |

> [!EKSAMEN] Eksamenskobling
> - H25 oppg. 9 (6 p): rammelengde, maks meldinger/s, løkkefrekvens og CTC-verdi.
> - Bit-timing-spørsmål og «hvorfor må nodene ha samme bit-timing».
> - Blokkdiagram for Node 2 (CAN TRANSCEIVER, ATSAM3X8E, ATMEGA16U2).

```quiz
L6
```
