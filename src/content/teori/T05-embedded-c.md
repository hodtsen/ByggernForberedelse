---
id: T05
tittel: Embedded C for maskinvare
kort: Bitmanipulasjon, registertilgang, volatile/static, heltallstyper og typecast, fastpunkt, struct/union/bitfelt, PROGMEM og lagdelte drivere.
del: teori
nr: 5
lab: [L1, L4, L5, L6]
teori: [T07, T08, T10]
kode: [C01, C02, C13, C16, F01, F02, F03, F05, F06, A01, A02]
dokumenter: [atmega162, labmanual]
kilder:
  - "Labmanual v6.1.5 kap. 2.2.1–2.2.7, 3.1.4, 3.4.4–3.4.5"
  - "Forelesning 5–7 (kodeeksempler) – Canvas"
  - "User IO-board-manual (bitfelt for knapper)"
  - "Eksamen H25 oppg. 1 (C-spørsmål) og 11–13 (fasitkode) – Canvas"
  - "avr-libc: <avr/io.h>, <avr/interrupt.h>, <avr/pgmspace.h>, <util/atomic.h>, <util/delay.h>"
---

> [!MAL] Læringsmål
> - Sette, nullstille, invertere og teste bit i registre uten å ødelegge andre bit
> - Forklare `volatile`, `static` og `const` og vite når de *må* brukes
> - Unngå typiske heltallsfeil: overflyt, signed/unsigned og manglende typecast før skift
> - Bruke fastpunktsaritmetikk i stedet for flyttall på en MCU uten FPU
> - Bruke `struct`, `union` og bitfelt til å pakke og tolke data (CAN-meldinger, knapper)
> - Lese data sikkert fra variabler som deles med en ISR (atomisitet)
> - Strukturere kode i lagdelte drivere (`.h`/`.c`)

> [!EKSAMEN] Eksamensformat
> Designcaset (43–51 % av eksamen) løses i Inspera-kodebokser. Pseudokode godtas hvis programflyten er entydig, men fasitene bruker kompilerbar C med **faktiske registernavn**. Kapittel 5 dekker C-ferdighetene. Registerdetaljene står i kapittel [7](/teori/T07), [8](/teori/T08) og [10](/teori/T10).

## Bitmanipulasjon

Konfigurasjon av en MCU er i praksis å sette og nullstille bit i kontrollregistre. `<avr/io.h>` gir alle register- og bitnavn for riktig MCU. Bitnavnet er **bitposisjonen**, f.eks. `CS02 == 2`, og ikke en maske.

| Operasjon | C-uttrykk | Effekt |
|---|---|---|
| Sett bit n | `REG \|= (1 << n);` | Bit n = 1, de andre uendret |
| Nullstill bit n | `REG &= ~(1 << n);` | Bit n = 0, de andre uendret |
| Inverter bit n | `REG ^= (1 << n);` | Bit n vendes |
| Test bit n | `if (REG & (1 << n))` | Sant hvis bit n = 1 |
| Sett flere bit | `REG \|= (1 << A) \| (1 << B);` | |
| Skriv hele registeret | `REG = (1 << A) \| (1 << B);` | **Alle andre bit blir 0** |
| Hente et felt | `(REG >> pos) & mask` | f.eks. `(x >> 4) & 0x0F` |

```c
TCCR0  = (1 << CS02) | (1 << COM01);   // sett CS02 og COM01, nullstill resten
TCCR0 |= (1 << CS02) | (1 << COM01);   // sett CS02 og COM01, behold resten
TCCR0 &= ~(1 << CS02);                 // nullstill CS02, behold resten
```
(Labmanual fig. 9.)

> [!OBS] Klassiske feil
> - **`=` i stedet for `|=`** overskriver bit du ikke mente å endre.
> - **Presedens:** `if (PINB & 1 << PB0 == 0)` tolkes som `PINB & (1 << (PB0 == 0))`, fordi `==` binder sterkere enn `&`. Bruk alltid parenteser: `if (!(PINB & (1 << PB0)))`.
> - **Flaggregistre på AVR tømmes ved å skrive 1.** `TIFR |= (1 << TOV0)` er en read-modify-write: alle flagg som allerede er satt, leses som 1 og skrives tilbake som 1. Dermed tømmes *alle* ventende flagg. Riktig er `TIFR = (1 << TOV0);` (AVR130). Forelesningseksempelet skriver dessuten `TOV1` der det skal være `TOV0`. Se [F01](/kode/F01).
> - `1 << 15` på AVR: `1` er en `int` på 16 bit, så `1 << 15` blir negativ, og `1 << 16` er udefinert. Bruk `1UL << n` for 32-bit masker.

Makroer gjør koden lesbar (labmanual fig. 11):
```c
#define set_bit(reg, bit)   ((reg) |=  (1 << (bit)))
#define clear_bit(reg, bit) ((reg) &= ~(1 << (bit)))
#define test_bit(reg, bit)  ((reg) &   (1 << (bit)))
```
avr-libc har også `_BV(bit)` (= `1 << bit`) og `loop_until_bit_is_set(reg, bit)`.

**ATSAM3X8E** unngår read-modify-write helt for I/O-pinner. Den har egne *set*- og *clear*-registre, så én skriving påvirker bare bitene som er 1 (labmanual fig. 12):
```c
PIOA->PIO_SODR = PIO_SODR_P1;   // sett PA1 høy (Set Output Data Register)
PIOA->PIO_CODR = PIO_CODR_P1;   // sett PA1 lav (Clear Output Data Register)
uint32_t s = PIOA->PIO_ODSR;    // les tilstand
```
Dette er atomisk og trygt selv om en ISR endrer andre pinner på samme port.

```widget
bitkalk
```

## `volatile`, `static` og `const`

### volatile
`volatile` forteller kompilatoren at **variabelen kan endres utenfor den synlige programflyten**, av maskinvare eller av en ISR. Hver lesing og skriving skal derfor faktisk gjøres mot minnet, og verdien skal aldri caches i et register eller optimaliseres bort.

Bruk `volatile` for:
1. **Variabler som deles mellom ISR og hovedprogram** (flagg, tellere, målinger).
2. **Pekere til minnemappede enheter.** ADC-en på XMEM-bussen svarer forskjellig hver gang den leses. Uten `volatile` kan kompilatoren fjerne en lesing som «ser lik ut» som den forrige (labmanual 3.3.5).

```c
volatile uint8_t flag = 0;                              // delt med ISR
volatile uint8_t *adc = (volatile uint8_t *)0x1400;     // minnemappet ADC
```

> [!OBS] Hva volatile *ikke* betyr (H25 oppg. 1)
> - Riktig: «The variable may be changed outside of the scope in which it is used.»
> - Galt: «lagres i PROGMEM», «lagres i flyktig minne/RAM» og «kompilatoren kan optimalisere den bort».
> - `volatile` gjør **ikke** tilgangen atomisk. Se avsnittet om atomisitet under.

### static
- **Lokal `static`-variabel:** initialiseres én gang og **beholder verdien mellom kall**. Den er ikke synlig utenfor funksjonen.
  ```c
  void tick(void) { static uint8_t n = 0; n++; }   // teller antall kall
  ```
  H25: «The variable will retain its incrementing value, essentially counting the number of times the function has been called.»
- **`static` på filnivå** (global variabel eller funksjon): synlig bare i denne `.c`-filen. Det er en god måte å skjule driverens interne tilstand på.

### const
`const` betyr at verdien ikke kan endres gjennom dette navnet. Sammen med `PROGMEM` legges konstante tabeller i Flash (se under).

## Heltallstyper og typiske feil

Bruk typene fra `<stdint.h>` med kjent bredde: `uint8_t`, `int16_t`, `uint32_t` osv. På AVR er `int` 16 bit og `long` 32 bit. På Cortex-M3 er `int` 32 bit.

### Typecast før skift
```c
uint8_t msb = 0x03, lsb = 0xFF;
uint16_t r = ((uint16_t)msb << 8) | lsb;   // 0x03FF – riktig
```
Uten cast virker det på AVR fordi `msb` forfremmes til `int`. Fasitene (H25 oppg. 11) understreker likevel castingen. Den gjør intensjonen tydelig og er nødvendig når resultatet blir bredere enn `int` (f.eks. `(uint32_t)x << 16`).

### Signed og unsigned
Blir en negativ verdi lagt i en `unsigned`-variabel, tolkes bitmønsteret som et stort positivt tall (toerkomplement). Kompilatoren tillater det, men det gir logiske feil (H25 oppg. 1). Eksempel fra H24 Code 3:
```c
uint32_t error = REFLIGHT - light;   // FEIL hvis light > REFLIGHT: error blir ~4 milliarder
int32_t  error = (int32_t)REFLIGHT - (int32_t)light;   // riktig
```

### Modulær aritmetikk – en fordel ved tidsmåling
Usignert aritmetikk er definert som modulo $2^n$. Differansen mellom to timerverdier blir derfor riktig *selv om telleren har rullet rundt én gang*:
```c
uint16_t diff = now - last;   // korrekt også når now < last (overflow), hvis bare én rundtur
```
Dette utnyttes i H25 oppg. 12 (input capture). Se [kapittel 8](/teori/T08).

## Fastpunktsaritmetikk

ATmega162 har **ingen FPU**. Flyttall emuleres i programvare og er derfor tregt og stort (LL1, H23-fasit). Fastpunkt betyr at man regner i heltall med en kjent skalering.

> [!FORMEL] Prinsipp
> Representer verdien $x$ som heltallet $X = x\cdot S$ (f.eks. $S=100$ for to desimaler). Multipliser **før** du dividerer for å beholde presisjonen, og bruk mellomresultater som er brede nok (`int32_t`/`uint32_t`) så de ikke flyter over.

**Eksempel (H25 oppg. 12):** $T = 235 - 400\cdot\frac{t_1}{t_2}$ skal returneres som $T\cdot 100$:
```c
uint32_t ratio = (40000UL * t1) / t2;           // = 100·400·t1/t2, multiplikasjon først
int32_t  temp  = 23500L - (int32_t)ratio;        // = 100·T
return (int16_t)temp;                            // -4000 … 12000 passer i int16_t
```
Med $t_1$ på opptil 2047 (11 bit) blir $40000\cdot t_1 \approx 8{,}2\cdot 10^7$. Det passer i `uint32_t`, men **ikke** i 16 bit.

## Struct, union og bitfelt

En **struct** grupperer data som én enhet (labmanual 2.2.6):
```c
typedef struct {
    uint16_t id;
    uint8_t  length;
    uint8_t  data[8];
} can_message;
```

En **union** lar samme minne tolkes på flere måter. Det er nyttig for å legge f.eks. to `int32_t` inn i de 8 databytene til en CAN-melding uten manuell skifting:
```c
typedef struct {
    uint16_t id;
    uint8_t  length;
    union {
        uint8_t  data[8];
        int32_t  positions[2];    // samme 8 byte
    };
} can_message;
```
Handout-koden for Node 2 bruker samme idé: `CanMsg` har `byte[8]`, `dword[2]` og `Byte8` i en union (TTK4155/node2 `can.h`).

**Bitfelt** gir navn til enkeltbit. User IO-board-manualen pakker knappebytene slik:
```c
typedef struct __attribute__((packed)) {
    union { uint8_t right; struct { uint8_t R1:1, R2:1, R3:1, R4:1, R5:1, R6:1; }; };
    union { uint8_t left;  struct { uint8_t L1:1, L2:1, L3:1, L4:1, L5:1, L6:1, L7:1; }; };
    union { uint8_t nav;   struct { uint8_t NB:1, NR:1, ND:1, NL:1, NU:1; }; };
} Buttons;
```
Første bitfelt-medlem havner i LSB med avr-gcc. Rekkefølgen av bitfelt er implementasjonsdefinert i C-standarden, så den er ikke portabel.

> [!OBS] Endianness når data sendes
> AVR og Cortex-M3 er begge *little endian*. Bruker du union/`memcpy`, kommer laveste byte først. I fasiten til H25 oppg. 13 splittes verdiene eksplisitt som **MSB først**, slik at mottakeren vet rekkefølgen uansett arkitektur:
> ```c
> msg[0] = (uint8_t)(temp >> 8);  msg[1] = (uint8_t)(temp & 0xFF);
> ```

### Flexible array member (H25 oppg. 1)
En struct kan ha en tabell uten oppgitt størrelse **som siste medlem**:
```c
typedef struct { int length; char payload[]; } Message;
Message *m = malloc(sizeof(Message) + n);
```
Det er lovlig C99, men risikabelt på små MCU-er (dynamisk minne). Svaret på H25 er «Yes, so long as the string is the last member».

## Delte data mellom ISR og hovedprogram – atomisitet

En 16-bit variabel leses på AVR med **to** 8-bit-operasjoner. Kommer et interrupt mellom dem og ISR-en endrer variabelen, får du halvparten gammel og halvparten ny verdi. `volatile` hindrer ikke dette. Løsningen er å lese i en **atomisk blokk**:
```c
uint8_t sreg = SREG;   // lagre I-bitet
cli();                 // slå av interrupts
uint16_t t1 = high_period;
uint16_t t2 = low_period;
SREG = sreg;           // gjenopprett (slår interrupts på igjen bare hvis de var på)
```
avr-libc har en makro for det samme: `ATOMIC_BLOCK(ATOMIC_RESTORESTATE) { ... }` fra `<util/atomic.h>`. På SAM3X brukes `__disable_irq()` og `__enable_irq()`.

8-bit flagg (`volatile uint8_t flag`) leses og skrives i én instruksjon på AVR, så de trenger ikke en atomisk blokk.

## Konstanter i programminnet (PROGMEM)

Fonter til OLED-en er for store for 1 KB SRAM (labmanual 3.4.4). De legges i Flash:
```c
#include <avr/pgmspace.h>
const uint8_t font8[95][8] PROGMEM = { /* ... */ };
uint8_t col = pgm_read_byte(&font8[c - ' '][i]);
```

## F_CPU, delay og printf

- `<util/delay.h>` regner ut ventetiden fra `F_CPU`, som må være definert **før** include i **hver** fil som bruker den. Alternativt settes den som kompilatorflagg (`-DF_CPU=4915200UL`). Delay krever at optimalisering er slått på.
- **printf til UART:** lag en funksjon som sender ett tegn, og koble den til stdio (labmanual 3.1.4):
  ```c
  int uart_putchar(char c, FILE *f) { /* vent på UDRE0, skriv UDR0 */ return 0; }
  fdevopen(uart_putchar, NULL);          // stdout → UART
  ```
  Alternativet er `FDEV_SETUP_STREAM` + `stdout = &stream;`. Husk at `printf` er stor og treg (labmanual 3.1.5).

## Modularisering og lagdelte drivere

Labmanualen (2.2.1, 3.4.3, 3.5.4) krever at koden deles i **drivere** med ett `.h`-grensesnitt og én `.c`-implementasjon hver:

| Lag | Eksempel | Ansvar |
|---|---|---|
| Applikasjon | meny, spill | Bruker høynivå-API |
| Høynivå | `can_send(msg)`, `joystick_get_pos()` | Maskinvareuavhengig grensesnitt |
| Enhetsdriver | `mcp2515_write(addr, data)`, `oled_goto(line, col)` | Kjenner en bestemt brikke |
| Bussdriver | `spi_transfer(byte)`, `xmem_write()` | Kjenner MCU-ens periferi |

Gevinstene er **gjenbruk** (SPI-driveren brukes av både OLED, IO-kort og MCP2515), **testbarhet** og **utbyttbarhet** (CAN-laget kan flyttes til Node 2). Unngå unødvendige avhengigheter og globale variabler. Bruk *include guards* (`#pragma once` eller `#ifndef X_H`).

```c
// spi.h
#pragma once
#include <stdint.h>
void    spi_init(void);
uint8_t spi_transfer(uint8_t data);
void    spi_select(uint8_t slave);
void    spi_deselect(void);
```

> [!LAB] Kobling til labben
> Alle øvingene bygger på disse teknikkene: UART-driver og printf ([L1](/lab/L1)), `volatile`-peker til SRAM og ADC ([L2](/lab/L2), [L3](/lab/L3)), PROGMEM og bitfelt ([L4](/lab/L4)), lagdelt CAN-driver og union for meldinger ([L5](/lab/L5), [L6](/lab/L6)).

> [!EKSAMEN] Eksamensrelevant oppsummering
> - `|=` setter bit, `&= ~` nullstiller, `=` overskriver alt. AVR-flagg tømmes ved å skrive 1.
> - `volatile` for ISR-delte variabler og minnemappet I/O. `static` lokalt beholder verdien mellom kall.
> - Cast før skift. Pass på signed/unsigned. Bruk 32-bit mellomresultater. Multipliser før dividering.
> - Atomisk lesing: lagre `SREG`, `cli()`, les, gjenopprett `SREG`.
> - Struct/union/bitfelt for meldingspakking. En flexible array member må være siste medlem.
> - Skriv antakelser som kommentarer i eksamenskoden.

```quiz
T05
```
