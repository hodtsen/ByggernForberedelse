---
id: T11
tittel: Asynkron seriell kommunikasjon – UART, RS-232, RS-422 og RS-485
kort: UART-rammen, oversampling og baudrate, USART på ATmega162, og de elektriske standardene RS-232, RS-422 og RS-485.
del: teori
nr: 11
lab: [L1, L6]
teori: [T05, T07, T12]
kode: [C03]
dokumenter: [atmega162, sam3x, rs485, max233, labmanual]
kilder:
  - "Forelesning 10 (s. 18–31), forelesning 11 (s. 3–17) – Canvas"
  - "Labforelesning 1 (s. 29–31) – Canvas"
  - "Labmanual v6.1.5 kap. 3.1, 3.6.1"
  - "ATmega162-datablad 2513L: USART s. 166–196 (baudformler s. 169, Table 82 s. 196), Register Summary"
  - "TI SLLA272D: The RS-485 Design Guide"
  - "Eksamen H23 oppg. 2 (Canvas)"
---

> [!MAL] Læringsmål
> - Forklare hvordan en UART overfører data asynkront: rammeformat, avtalte parametere og sampling
> - Beregne UBRR og baudratefeil, og forklare hvorfor krystaller har «rare» frekvenser
> - Konfigurere USART0 på ATmega162 og skrive send- og mottaksfunksjoner
> - Skille mellom UART (grensesnitt/protokoll) og RS-232/422/485 (elektriske standarder)
> - Forklare RS-485: differensielle signaler, multipoint, terminering, failsafe og kabellengde mot datarate

## UART – Universal Asynchronous Receiver Transmitter

UART er «arbeidshesten» innen seriell kommunikasjon og finnes i nesten alle MCU-er. Den er grunnlaget for RS-232, RS-422, RS-485 og LIN (forelesning 10/11). En UART er i bunn og grunn en **parallell-til-seriell-omformer for sending og seriell-til-parallell for mottak**, med egne buffere for sending og mottak.

**Asynkron** betyr at **ingen klokke sendes med**. Sender og mottaker har hver sin lokale klokke. Riktig tolkning forutsetter **avtalte parametere** (bitrate, antall databit, paritet og stoppbit) og at mottakeren synkroniserer seg på **startbitet** i hver ramme.

### Rammen
```
Idle (høy) | St | D0 D1 D2 D3 D4 [D5 D6 D7 D8] | [P] | Sp1 [Sp2] | Idle/neste St
```
| Felt | Beskrivelse |
|---|---|
| **Idle** | Linjen er høy når ingenting sendes |
| **Startbit (St)** | Alltid **lav**. Den fallende flanken synkroniserer mottakeren |
| **Data** | 5–9 bit, **LSB først** |
| **Paritet (P)** | Valgfri, like (*even*) eller odde (*odd*) |
| **Stoppbit (Sp)** | 1 eller 2, alltid **høy** |

Notasjonen **9600 8N1** betyr 9600 baud, 8 databit, ingen paritet og 1 stoppbit. En byte tar da 10 bitperioder: $10/9600 \approx 1{,}04$ ms.

```widget
uart
```

> [!FORMEL] Paritet
> Med **like paritet** settes P slik at antall enere i data + P blir et partall. Med **odde paritet** blir antallet oddetall. Paritet oppdager enkeltbitfeil, men retter dem ikke.

### Sampling og oversampling
Mottakeren kjører på 16 × baudraten (normal modus, `U2X = 0`) eller 8 × (dobbel hastighet, `U2X = 1`). Når den oppdager den fallende flanken på startbitet, sampler den hvert bit midt i bitperioden. AVR tar tre sampler (nr. 8, 9 og 10 av 16) og bruker **flertallsavgjørelse** (L11 s. 6). Fordi rammen synkroniseres på nytt for hver byte, tåler UART små klokkeavvik, typisk inntil ca. 2 % total feil.

> [!FORMEL] Baudrate på ATmega162 (DS162 s. 169)
> | Modus | Baudrate | UBRR |
> |---|---|---|
> | Normal (U2X = 0) | $\text{BAUD} = \dfrac{f_{osc}}{16(\text{UBRR}+1)}$ | $\text{UBRR} = \dfrac{f_{osc}}{16\,\text{BAUD}} - 1$ |
> | Dobbel hastighet (U2X = 1) | $\text{BAUD} = \dfrac{f_{osc}}{8(\text{UBRR}+1)}$ | $\text{UBRR} = \dfrac{f_{osc}}{8\,\text{BAUD}} - 1$ |
>
> UBRR må være et heltall. Feilen er $\text{Feil}[\%] = \left(\dfrac{\text{BAUD}_{faktisk}}{\text{BAUD}_{ønsket}} - 1\right)\cdot 100$.

**Eksempel (labben):** $f_{osc} = 4{,}9152$ MHz og 9600 baud gir $\text{UBRR} = 4\,915\,200/(16\cdot9600) - 1 = 31$, nøyaktig. **0 % feil.**

**Hvorfor «rare» krystallverdier?** Frekvenser som 1,8432, 3,6864, 4,9152 og 7,3728 MHz er heltallsmultipler av $16\times$ standard baudrater ($4\,915\,200 = 16\cdot 9600\cdot 32$). Derfor går divisjonen opp uten rest. Med 4,0 MHz blir f.eks. 14,4k feil med 2,1 %, og 57,6k feil med 8,5 % (L11 s. 7, DS162 Table 82).

### USART0 på ATmega162
ATmega162 har **to USART-er**. USART0 bruker **RXD0 = PD0 og TXD0 = PD1**. Registre (DS162 s. 186–190):

| Register | Bit (7 → 0) | Funksjon |
|---|---|---|
| `UDR0` | data | Skriv for å sende, les for å motta |
| `UCSR0A` | RXC0 TXC0 **UDRE0** FE0 DOR0 UPE0 U2X0 MPCM0 | Status: mottatt (RXC0), sendebuffer tom (UDRE0), feil (FE ramme, DOR overløp, UPE paritet), dobbel hastighet |
| `UCSR0B` | RXCIE0 TXCIE0 UDRIE0 **RXEN0 TXEN0** UCSZ02 RXB80 TXB80 | Interrupt enable, slå på mottaker og sender |
| `UCSR0C` | **URSEL0** UMSEL0 UPM01 UPM00 USBS0 UCSZ01 UCSZ00 UCPOL0 | Rammeformat: paritet, stoppbit, tegnstørrelse |
| `UBRR0H:L` | URSEL0 – – – UBRR[11:8] / UBRR[7:0] | Baudrate |

> [!OBS] URSEL – en ATmega162-felle
> `UCSR0C` og `UBRR0H` deler **samme I/O-adresse**. Bit 7 (`URSEL`) bestemmer hvilket register som skrives: **URSEL = 1 → UCSR0C** og URSEL = 0 → UBRR0H. Skriver du rammeformatet uten URSEL, havner verdien i UBRR0H og baudraten blir feil.

```c
#define F_CPU 4915200UL
#define BAUD 9600
#define MYUBRR (F_CPU / 16 / BAUD - 1)      // = 31

void uart_init(void) {
    UBRR0H = (uint8_t)(MYUBRR >> 8);
    UBRR0L = (uint8_t)MYUBRR;
    UCSR0B = (1 << RXEN0) | (1 << TXEN0);                       // slå på RX og TX
    UCSR0C = (1 << URSEL0) | (1 << UCSZ01) | (1 << UCSZ00);     // 8N1 (URSEL!)
}

void uart_putc(uint8_t c) {
    while (!(UCSR0A & (1 << UDRE0)));     // vent til sendebufferen er ledig
    UDR0 = c;
}

uint8_t uart_getc(void) {
    while (!(UCSR0A & (1 << RXC0)));      // vent på mottatt byte
    return UDR0;
}
```
Labmanualen (3.1.4) spør hvordan driveren skal håndtere at applikasjonen sender mens UART-en er opptatt (vent på `UDRE0`, eller bruk en ringbuffer med `UDRIE`-interrupt), og hvordan applikasjonen varsles om mottatte tegn (`RXCIE0`-interrupt `USART0_RXC_vect` eller polling av `RXC0`). Kobling til `printf`: se [kapittel 5](/teori/T05).

### Flytkontroll
- **Maskinvare:** RTS/CTS. Mottakeren sier fra når den ikke kan ta imot mer.
- **Programvare:** XON/XOFF, spesialtegn i datastrømmen.
- **Ingen:** stol på at mottakeren henger med.

## Elektriske standarder

UART definerer **rammeformatet og logikken**. RS-232/422/485 definerer det **elektriske**: spenningsnivåer, signalering og kabler. LL1 sier det slik: «UART ⇒ interface used for asynchronous communication. RS-232 ⇒ standard, defines electrical aspects.»

### RS-232C («old faithful», 1969)
- **Ubalansert (single-ended):** signalet refereres til felles jord.
- **Nivåer:** logisk 1 er −3 … −15 V, logisk 0 er +3 … +15 V (**invertert** i forhold til TTL). Forelesningen bytter om navnene *mark* og *space*. Det viktige er at **1 = negativ spenning**.
- Datarate opprinnelig ≤ 38,4 kbit/s (moderne drivere klarer mer). Kabellengde ≤ ~25 m.
- Punkt-til-punkt (1:1). Flytkontroll RTS/CTS eller XON/XOFF.
- En **nivåomformer** (MAX233 i labben) lager ±-spenningene fra 5 V med en intern ladningspumpe og inverterer nivåene. Koble TXD → T1IN og RXD ← R1OUT. T1OUT og R1IN går til DB9-kontakten.

> [!OBS] Fra eksamen og lab
> - «RS232 and RS422 are both serial communication interfaces using balanced signals» er **usant** (H23). RS-232 er ubalansert.
> - De fleste seriekablene i labben er **krysset** (TX ↔ RX). Typisk feil: RX koblet til RX og TX til TX (LL2).

### RS-422
**Differensielt (balansert)** signal over et tvunnet par (A/B). Den er robust mot støy og tåler lange kabler. Brukes **punkt-til-punkt** eller **multi-drop med én driver og opptil 10 mottakere**. Linjen termineres med $Z_T$ i enden.

### RS-485 – multipoint-nettverk
RS-485 er en **ren elektrisk standard** og definerer ingen protokoll. Høyere standarder som Modbus RTU og Profibus bygger på den (TI SLLA272D).

| Egenskap | RS-485 |
|---|---|
| Signal | **Balansert/differensielt** over tvunnet par (A/B) |
| Topologi | **Multipoint (N:N)**: flere drivere og mottakere på samme buss |
| Belastning | Inntil **32 unit loads** (flere med 1/8-UL-transceivere) |
| Common mode | −7 V … +12 V |
| Datarate/lengde | Opptil **10 Mbit/s på ~12 m** og **~1200 m ved 100 kbit/s** |
| Mottaker-terskel | ±200 mV differensielt |
| Dupleks | **2-tråd = halv dupleks** (én sender om gangen), **4-tråd = full dupleks** |

**Transceiver:** en driver (D, styrt av DE) og en mottaker (R, styrt av /RE) i samme brikke, f.eks. TI SN65HVD178x. I halv dupleks styrer MCU-en DE og /RE for å bytte mellom sending og mottak.

**God praksis:**
- **Terminering:** 120 Ω (= kabelens karakteristiske impedans) **i begge ender** av bussen hindrer refleksjoner.
- **Bus med korte stubber** (daisy-chain). Unngå stjerne og lange avgreininger.
- **Failsafe:** når ingen driver bussen, må mottakerne få et definert nivå. Det gjøres med bias-motstander eller transceivere med innebygd failsafe.
- **Beskyttelse:** TVS-dioder (*transient voltage suppressor*) mot transienter.
- **Jording og isolasjon:** isolerte transceivere ved store jordpotensialforskjeller.

**Kabellengde mot datarate (L10 s. 31):** jo lengre kabel, desto lavere maks bitrate. RS-485 og RS-422 dekker området fra ~10 Mbit/s på korte kabler til ~100 kbit/s ved 1200 m. RS-232 ligger langt under.

### Sammenligning
| | RS-232 | RS-422 | RS-485 |
|---|---|---|---|
| Signal | Ubalansert | Differensielt | Differensielt |
| Topologi | 1:1 | 1 driver : ≤ 10 mottakere | Multipoint, ≤ 32 UL |
| Lengde | ~15–25 m | ~1200 m | ~1200 m |
| Maks rate | ~20 kbit/s – 1 Mbit/s (moderne) | 10 Mbit/s | 10 Mbit/s |
| Dupleks | Full | Full | Halv (2-tråd) / full (4-tråd) |

### USART på SAM3X (Node 2)
ATSAM3X8E har én UART og fire USART-er med bl.a. RS-485-, IrDA-, LIN-, SPI- og Manchester-støtte (L10 s. 20). Labben bruker **UART** på PA8/PA9 mot ATmega16U2-USB-broen. Baudraten settes med `UART_BRGR` = MCK/(16·baud) (handout `uart.c`, DS3X s. 768). Ved 84 MHz og 115 200 baud blir CD = 45 (heltallsdivisjon), som gir ca. 1,3 % feil.

> [!LAB] Kobling til labben
> - **Øving 1:** MAX233 + USART0 på ATmega162 → PC-terminal (PuTTY, minicom). Bruk printf til debugging ([L1](/lab/L1)).
> - **Øving 6:** UART på Node 2 via USB. DTR-linjen resetter SAM3X når COM-porten åpnes ([L6](/lab/L6)).
> - Oscilloskopet i labben kan dekode UART og RS-232.

> [!EKSAMEN] Eksamensrelevant oppsummering
> - UART: asynkron, startbit lav, LSB først, stoppbit høy, idle høy. Avtalte parametere (f.eks. 9600 8N1).
> - UBRR $= f_{osc}/(16\cdot\text{BAUD}) - 1$. Krystaller som 4,9152 MHz gir 0 % feil.
> - URSEL-fella på ATmega162.
> - RS-232 = ubalansert punkt-til-punkt. RS-422 = differensielt, 1 driver og ≤ 10 mottakere. RS-485 = differensielt multipoint, 32 UL, 120 Ω i begge ender, halv dupleks på 2 tråder.

```quiz
T11
```
