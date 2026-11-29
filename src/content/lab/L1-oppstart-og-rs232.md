---
id: L1
tittel: "Øving 1: MCU-oppstart og RS-232"
kort: Forsyning med LM7805, reset-krets, 4,9152 MHz-krystall, JTAG og fuses, MAX233 og UART-driver med printf.
del: lab
nr: 1
teori: [T02, T03, T07, T11, T16]
kode: [C02, C03]
dokumenter: [labmanual, atmega162, max233, lm7805]
kilder:
  - "Labmanual v6.1.5 kap. 3.1 (øving 1), 2.1.2 (støy og avkobling), 2.1.9 (Atmel-ICE)"
  - "Labforelesning 1"
  - "ATmega162-datablad (2513L): USART s. 166–196"
---

> [!MAL] Læringsmål
> - Forklare de tre tingene enhver MCU trenger for å starte: **stabil forsyning, klokke og reset**
> - Koble opp og verifisere LM7805, reset-krets (AVR042), krystall og JTAG
> - Forklare forskjellen på UART (protokoll) og RS-232 (elektrisk standard), og hvorfor MAX233 trengs
> - Skrive en UART-driver og koble den til `printf`

## Hva som bygges (labmanual 3.1.4)

| Steg | Komponent | Detalj | Teori |
|---|---|---|---|
| 1 | **LM7805** | 8–12 V inn → 5 V. Kondensatorer etter databladet (1 µF på inngangen er OK). Mål at utgangen er stabil 5 V | [T03](/teori/T03) |
| 2 | ATmega162 | VCC/GND til regulatoren. **Avkoblingskondensator** (10–100 nF) tett ved forsyningspinnene | [T02](/teori/T02) |
| 3 | Reset-krets | Etter **AVR042**: pull-up mot VCC, 0,1 µF RC og trykknapp mot GND (diodene kan sløyfes) | [T07](/teori/T07) |
| 4 | Krystall | **4,9152 MHz** tett ved XTAL1/XTAL2, 22 pF fra hvert bein til GND | [T11](/teori/T11) |
| 5 | JTAG | Atmel-ICE → TCK/TMS/TDO/TDI på PC4–PC7 | [T16](/teori/T16) |
| 6 | Testprogram | Toggle en pinne og se firkantpulsen på oscilloskopet | |
| 7 | **MAX233** | TXD (PD1) → T1IN, RXD (PD0) ← R1OUT. T1OUT/R1IN → DB9 (pinne 2 RX, 3 TX, 5 SGND) | [T11](/teori/T11) |
| 8–11 | UART-driver | Sende og motta. Koble til `printf` med `fdevopen` | [T11](/teori/T11) |

> [!OBS] Hvorfor 4,9152 MHz?
> $4\,915\,200 = 2^{16}\cdot 75$, som er et heltallig multiplum av 16 × standard baudrate. Ved 9600 baud blir $\text{UBRR} = \frac{4\,915\,200}{16\cdot 9600} - 1 = 31$ **eksakt**, altså 0 % baudfeil. Med en 8 MHz-krystall blir feilen 0,2 % ved 9600 og 3,5 % ved 57 600 baud (se [T11](/teori/T11)).

### Fuses (labmanual øving 1, tips)
Kontroller fuse-bitene før første programmering: brown-out av, on-chip debug på, JTAG på, SPI-programmering på, **ekstern krystall 3–8 MHz** (16K CK + 65 ms) og **CKDIV8 av**. Med avrdude: `lfuse 0xFD, hfuse 0x19, efuse 0xFF`.

## UART og RS-232
- **UART** er den asynkrone seriell-protokollen: startbit, 5–9 databit (LSB først), valgfri paritet og 1–2 stoppbit. Den er implementert i USART0 i ATmega162.
- **RS-232** er den elektriske standarden mellom DTE og DCE: invertert logikk med ±3 … ±15 V. MCU-en gir 0/5 V TTL, så **MAX233** omformer nivåene med innebygde ladningspumper.
- MAX233 er en MAX232-variant med **interne kondensatorer** og trenger derfor færre eksterne komponenter.

## Driveren

Krav fra labmanualen:
- (a) Hva skjer hvis applikasjonen sender et nytt tegn mens UART-en er opptatt? **Vent på UDRE0** (busy-wait), eller bruk en sendebuffer med UDRE-interrupt.
- (b) Hvordan varsles applikasjonen om nye tegn? Bruk **RX-interrupt** (RXCIE0) som legger tegnet i en buffer eller setter et flagg.

```c
#define F_CPU 4915200UL
#include <avr/io.h>
#include <avr/interrupt.h>
#include <stdio.h>

#define BAUD 9600
#define UBRR_VAL (F_CPU / 16 / BAUD - 1)          // = 31

static volatile char rx_char;
static volatile uint8_t rx_ready = 0;

int uart_putchar(char c, FILE *f) {
    (void)f;
    while (!(UCSR0A & (1 << UDRE0)));               // (a) vent til senderegisteret er tomt
    UDR0 = c;
    return 0;
}

int uart_getchar(FILE *f) {
    (void)f;
    while (!(UCSR0A & (1 << RXC0)));
    return UDR0;
}

ISR(USART0_RXC_vect) {                              // (b) varsling ved mottak
    rx_char = UDR0;
    rx_ready = 1;
}

void uart_init(void) {
    UBRR0H = (uint8_t)(UBRR_VAL >> 8);              // URSEL0 = 0 → UBRR0H
    UBRR0L = (uint8_t)UBRR_VAL;
    UCSR0B = (1 << RXEN0) | (1 << TXEN0) | (1 << RXCIE0);
    UCSR0C = (1 << URSEL0) | (1 << UCSZ01) | (1 << UCSZ00);   // URSEL0 = 1 → UCSR0C: 8N1
    fdevopen(uart_putchar, uart_getchar);          // stdout/stdin → UART
}
```

> [!OBS] URSEL0
> På ATmega162 deler `UBRR0H` og `UCSR0C` samme I/O-adresse. Bit 7 (**URSEL0**) avgjør hvilket register en skriving går til. Glemmer du URSEL0 = 1 når du skriver rammeformatet, endrer du baudraten i stedet (DS162 s. 184 og 189).

> [!OBS] Interruptdriveren
> Merk at `uart_getchar` over poller. Bruker du RX-interruptet, skal `uart_getchar` lese fra bufferen/flagget og ikke direkte fra UDR0. Ellers konkurrerer ISR og hovedprogram om tegnet. Husk `sei()` etter init.

## Typiske feil
| Symptom | Årsak |
|---|---|
| Ingenting på terminalen | RX-RX/TX-TX feilkoblet (de fleste kabler er krysset), feil COM-port, MAX233 uten forsyning |
| Søppeltegn | Feil baud/F_CPU, **CKDIV8**-fuse programmert, intern RC-oscillator valgt |
| Får ikke programmert | JTAG feilkoblet, JTAG-fuse av, ingen forsyning |
| MCU resetter tilfeldig | Flytende reset-pinne, manglende avkobling eller pull-up |
| LM7805 blir varm | Høy inngangsspenning × strøm, $P = (V_{in} - 5)\cdot I$ |
| printf av float virker ikke | avr-libc sin minimale printf. Link med `-Wl,-u,vfprintf -lprintf_flt`. ATmega162 har ingen FPU (labforelesning 1) |

> [!EKSAMEN] Eksamenskobling
> - H23 oppg. 9: LM7805 med kondensatorer (dra-og-slipp).
> - Forsyningsoppgaver (lineær vs svitsjet) i alle sett.
> - UBRR-beregning er en gjenganger.
> - Spørsmål om hvorfor krystallen er 4,9152 MHz.

```quiz
L1
```
