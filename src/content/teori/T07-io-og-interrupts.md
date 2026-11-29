---
id: T07
tittel: I/O og interrupts
kort: GPIO på AVR og SAM3X, periferiklokker, polling vs interrupts, vektortabell, ISR-design, eksterne interrupts og watchdog.
del: teori
nr: 7
lab: [L1, L5, L6, L8]
teori: [T05, T08]
kode: [C02, C18, F01, F04, F09, F10]
dokumenter: [atmega162, sam3x, labmanual]
kilder:
  - "Forelesning 5 (s. 10–11), forelesning 6 (s. 4–5) – Canvas"
  - "Labmanual v6.1.5 kap. 2.2.3, 2.2.5, 3.5.2, 3.6.6"
  - "Labforelesning 3 (s. 26), 4 (s. 7) – Canvas"
  - "ATmega162-datablad 2513L: Reset and Interrupt Vectors s. 57–59, External Interrupts s. 84–87, I/O-porter s. 65–83, Register Summary s. 304–306"
  - "SAM3X-datablad 11057C: Table 9-1 s. 38–39, PMC s. 537–561, PIO kap. 31 (fig. 31-3 s. 621), WDT s. 265, NVIC s. 153–155"
  - "Eksamen H22 oppg. 6 (Canvas)"
---

> [!MAL] Læringsmål
> - Konfigurere digitale inn- og utganger på ATmega162 (DDRx/PORTx/PINx) og ATSAM3X8E (PMC + PIO)
> - Forklare forskjellen på polling og interrupts, og når hver passer
> - Forklare hva som skjer fra en hendelse inntreffer til ISR-en kjører og programmet fortsetter
> - Konfigurere eksterne interrupts og periferi-interrupts på ATmega162
> - Skrive korrekte ISR-er: korte, med `volatile`-flagg og trygg datadeling

## Digitale I/O-porter

### ATmega162
ATmega162 har portene A, B, C og D (8 pinner hver) og E (3 pinner). Hver port styres av tre registre (labmanual 2.2.3):

| Register | Funksjon |
|---|---|
| `DDRx` | Retning: 1 = utgang, 0 = inngang. `DDRA = 0x51` gjør PA0, PA4 og PA6 til utganger |
| `PORTx` | Utgang: verdien som drives ut. Inngang: 1 = aktiver intern pull-up |
| `PINx` | Leser den faktiske pinnetilstanden (bare lesing) |

Mange pinner er **multipleksede**: når en periferienhet er aktiv (XMEM, USART, SPI, timer-utganger), overstyrer den portfunksjonen. XMEM tar f.eks. PORTA, PORTC (delvis) og PD6/PD7. Pinnekartet er i DS162 s. 2 og i [L0](/lab/L0).

```c
DDRB |= (1 << PB0);                 // PB0 utgang (LED)
DDRE &= ~(1 << PE0);                // PE0 inngang (knapp)
PORTE |= (1 << PE0);                // pull-up på
if (!(PINE & (1 << PE0))) { PORTB ^= (1 << PB0); }   // toggle LED ved trykk
```

### ATSAM3X8E: PMC og PIO
På Node 2 er nesten alle periferienheter **avslått ved oppstart for å spare strøm**. Klokken må slås på i **PMC** (*Power Management Controller*) med enhetens **peripheral identifier** (PID) fra Table 9-1 (DS3X s. 38–39):

| Enhet | PID | Register |
|---|---|---|
| UART | 8 | `PMC_PCER0` |
| PIOA / PIOB / PIOC | 11 / 12 / 13 | `PMC_PCER0` |
| TC0–TC8 | 27–35 | `PMC_PCER0` (27–31), `PMC_PCER1` (32–35) |
| PWM | 36 | `PMC_PCER1` |
| ADC | 37 | `PMC_PCER1` |
| CAN0 / CAN1 | 43 / 44 | `PMC_PCER1` |

```c
PMC->PMC_PCER0 = (1 << ID_PIOC);            // PID 13 < 32
PMC->PMC_PCER1 = (1 << (ID_PWM - 32));      // PID 36 ≥ 32
```

**PIO-kontrolleren** (kap. 31, fig. 31-3) bestemmer om en pinne styres av PIO (vanlig GPIO) eller av en periferienhet:

| Register | Funksjon |
|---|---|
| `PIO_PER` / `PIO_PDR` / `PIO_PSR` | Enable PIO-kontroll / Disable (gi pinnen til periferi) / Status |
| `PIO_ABSR` | Velg periferi A (bit = 0) eller B (bit = 1) |
| `PIO_OER` / `PIO_ODR` / `PIO_OSR` | Utgang enable / disable / status |
| `PIO_SODR` / `PIO_CODR` / `PIO_ODSR` | Sett utgang / nullstill utgang / utgangsstatus |
| `PIO_PDSR` | Pinnetilstand (lesing av inngang) |
| `PIO_PUER` / `PIO_PUDR` | Pull-up enable / disable |
| `PIO_MDER` | Multi-drive (open drain) |

Offset-adressene står i labmanualens tabell 2 (PER 0x00, PDR 0x04, PSR 0x08, OER 0x10, ODR 0x14, OSR 0x18, SODR 0x30, CODR 0x34, ODSR 0x38, PDSR 0x3C).

```c
// GPIO-utgang: PC23 (MOTOR DIR på shieldet)
PMC->PMC_PCER0 = (1 << ID_PIOC);
PIOC->PIO_PER  = PIO_PC23;     // PIO styrer pinnen
PIOC->PIO_OER  = PIO_PC23;     // utgang
PIOC->PIO_SODR = PIO_PC23;     // høy

// Periferi: PB13 = PWMH1 er periferi B
PIOB->PIO_ABSR |= PIO_PB13;    // velg B
PIOB->PIO_PDR   = PIO_PB13;    // gi pinnen til PWM-periferien
```

> [!OBS] Fallgruve (labmanual 2.2.3)
> «Remember to enable PIOA in PMC.» Glemmer du periferiklokken, skjer ingenting når du skriver til registrene. Det gir ingen feilmelding.

## Polling eller interrupts?

Et innbygd system må reagere på hendelser i omgivelsene. Det finnes to grunnleggende teknikker (labmanual 2.2.5):

**Polling** (*busy waiting*): prosessoren sjekker gang på gang om hendelsen har skjedd, typisk ved å teste et statusbit.
- ✅ Enkelt og forutsigbart.
- ❌ Bruker prosessortid og energi. Andre oppgaver kan sultes, og responstiden avhenger av hvor ofte man sjekker.

**Interrupt**: maskinvaren avbryter programmet når hendelsen inntreffer.
- ✅ Rask respons, effektiv CPU-bruk (prosessoren kan sove), naturlig prioritering, hendelsesdrevet.
- ❌ Mer kompleks. Delte data og reentrans må håndteres, og det er en liten kostnad ved å lagre og gjenopprette tilstand.

> [!DEF] Interrupt (forelesning 5 s. 10)
> Et signal til prosessoren om at en hendelse med høyere prioritet har skjedd og krever umiddelbar oppmerksomhet. Programmet stoppes midlertidig, tilstanden lagres, og prosessoren hopper til den tilhørende **Interrupt Service Routine (ISR)**. Når ISR-en er ferdig, gjenopprettes tilstanden og programmet fortsetter.

Fordeler (forelesning 5): sanntidsrespons, effektiv håndtering av asynkrone hendelser, energisparing og prioritering av oppgaver.

> [!OBS] Fra eksamen H22 «Polling and interrupts»
> - «Polling is the same as busy waiting and should be used with care in real-time systems» er **sant**.
> - «Execution time is an important consideration when writing ISRs» er **sant**.
> - «Polling is important to use when the MCU needs to save power» er **usant**. Interrupts lar CPU-en sove.
> - «A vectored interrupt has zero latency» er **usant**. Det tar alltid noen sykluser å lagre tilstand og hoppe.
> - «Using interrupts to handle I/O service requests is not recommended due to their unpredictable nature» er **usant**.
> - «No interrupts have higher priority than the external interrupts in the AVR ATmega162» var tvetydig (avhenger av om RESET regnes som interrupt) og ble kompensert ved sensur.

### Polled og vektoriserte interrupts
Når et interrupt kommer, må prosessoren finne ut hvem som ba om det (labmanual 2.2.5):
- **Polled interrupts:** én felles ISR som spør alle kilder.
- **Vektoriserte interrupts:** hver kilde har sin egen adresse i **interruptvektortabellen**, og prosessoren hopper direkte dit. AVR og ARM bruker dette.

## Interruptsystemet på ATmega162

### Vektortabellen
ATmega162 har 28 vektorer (forelesning 5 s. 11, DS162 s. 57–59). **Lavere vektornummer betyr høyere prioritet** når flere er ventende samtidig. RESET (vektor 1) er høyest. avr-libc-navnene brukes i `ISR(...)`:

| Nr | Kilde | `ISR`-navn | Nr | Kilde | `ISR`-navn |
|---|---|---|---|---|---|
| 1 | RESET | – | 15 | Timer1 COMPB | `TIMER1_COMPB_vect` |
| 2–4 | INT0, INT1, INT2 | `INT0_vect` … | 16 | Timer1 OVF | `TIMER1_OVF_vect` |
| 5–6 | Pin change 0/1 | `PCINT0_vect`, `PCINT1_vect` | 17 | Timer0 COMP | `TIMER0_COMP_vect` |
| 7 | Timer3 CAPT | `TIMER3_CAPT_vect` | 18 | Timer0 OVF | `TIMER0_OVF_vect` |
| 8–9 | Timer3 COMPA/B | `TIMER3_COMPA_vect` … | 19 | SPI ferdig | `SPI_STC_vect` |
| 10 | Timer3 OVF | `TIMER3_OVF_vect` | 20–21 | USART0/1 RX | `USART0_RXC_vect` … |
| 11–12 | Timer2 COMP/OVF | `TIMER2_COMP_vect` … | 22–25 | USART UDRE/TX | |
| 13 | Timer1 CAPT | `TIMER1_CAPT_vect` | 26–28 | EEPROM, komparator, SPM | `ANA_COMP_vect` … |
| 14 | Timer1 COMPA | `TIMER1_COMPA_vect` | | | |

12 av de 28 interruptkildene kommer fra timerne (forelesning 5 s. 9).

### Hva skjer når et interrupt inntreffer?
1. Hendelsen setter et **flagg** (f.eks. `TOV0` i `TIFR`).
2. Hvis **lokal enable** (f.eks. `TOIE0` i `TIMSK`) og **global enable** (`I` i `SREG`, satt med `sei()`) begge er 1, ventes det til gjeldende instruksjon er ferdig.
3. Returadressen (PC) legges på stakken, `I` nullstilles (ingen nøsting som standard), og flagget nullstilles av maskinvaren for de fleste kilder. CPU-en hopper til vektoren.
4. ISR-en kjører. Kompilatoren lagrer og gjenoppretter registrene den bruker, inkludert `SREG`.
5. `RETI` henter PC fra stakken og setter `I` igjen. Hovedprogrammet fortsetter der det slapp.

```widget
interrupt
```

> [!OBS] Flagg nullstilles ved å skrive **1**
> Vil du slette et ventende flagg manuelt før du slår på et interrupt, skriver du `1` til bitet: `TIFR = (1 << TOV0);`. `TIFR |= (1 << TOV0)` sletter *alle* satte flagg i registeret (read-modify-write). Forelesningseksempelet har i tillegg `TOV1` der det skal være `TOV0`. Se [F01](/kode/F01).

### Skjelett (forelesning 5 s. 11)
```c
#include <avr/io.h>
#include <avr/interrupt.h>

volatile uint8_t flag = 0;

ISR(TIMER0_OVF_vect) {        // kort og rask!
    flag = 1;
}

int main(void) {
    // ... oppsett av periferi og lokale enable-bit ...
    sei();                     // global interrupt enable
    while (1) {
        if (flag) { flag = 0; /* gjør jobben her */ }
    }
}
```

### Eksterne interrupts (INT0, INT1, INT2)
| Kilde | Pinne | Flankevalg | Enable | Flagg |
|---|---|---|---|---|
| INT0 | PD2 | `ISC01:ISC00` i `MCUCR` | `INT0` i `GICR` | `INTF0` i `GIFR` |
| INT1 | PD3 | `ISC11:ISC10` i `MCUCR` | `INT1` i `GICR` | `INTF1` |
| INT2 | PE0 | `ISC2` i `EMCUCR` (0 = fallende, 1 = stigende) | `INT2` i `GICR` | `INTF2` |

For INT0/INT1: `ISCn1:ISCn0` = 00 lavt nivå, 01 enhver endring, **10 fallende flanke**, 11 stigende flanke (DS162 s. 84–85).

```c
// MCP2515 sin aktiv-lave /INT koblet til PD2 (INT0): interrupt på fallende flanke
MCUCR |= (1 << ISC01);
MCUCR &= ~(1 << ISC00);
GICR  |= (1 << INT0);
```

Labmanualens eksempel (fig. 14) bruker INT2 på PE0 med stigende flanke og sovemodus. CPU-en sover til knappen trykkes, og ISR-en vekker den.

## God ISR-design

> [!TIPS] Regler
> 1. **Kort og rask:** sett et flagg eller kopier en verdi, og gjør resten i hovedløkken. Lange ISR-er blokkerer andre interrupts og gir jitter (H25 oppg. 13: «The ISR must be non-blocking and execute as quickly as possible»).
> 2. **Aldri** `printf`, lange løkker eller `_delay_ms()` i en ISR.
> 3. Delte variabler skal være **`volatile`**. Er de mer enn 8 bit på AVR, må de leses **atomisk** (se [kapittel 5](/teori/T05)).
> 4. Husk lokal enable **og** global `sei()`. Slett gamle flagg før du aktiverer.
> 5. Flyttallsberegninger hører hjemme i hovedløkken, ikke i ISR-en (H23-fasit).

## Interrupts på ATSAM3X8E (Cortex-M3)

Cortex-M3 bruker **NVIC** (*Nested Vectored Interrupt Controller*) med programmerbare prioriteter og ekte nøsting. Hver periferienhet har en handler med fast navn i oppstartsfilen, f.eks. `CAN0_Handler`, `TC0_Handler` og `UART_Handler`. Slik aktiveres et interrupt:
1. Aktiver kilden i periferienheten (f.eks. `CAN0->CAN_IER = CAN_IER_MB1;`).
2. Aktiver linjen i NVIC: `NVIC_EnableIRQ(CAN0_IRQn);` (handout-koden bruker `ID_CAN0`).
3. Globalt: `__enable_irq()` / `__disable_irq()` (labmanual 2.2.5).

Statusflagg nullstilles typisk ved å **lese statusregisteret** (f.eks. `TC_SR`). Det er ikke det samme som AVR-metoden med å skrive 1.

## Watchdog

En **watchdog timer** resetter MCU-en hvis programmet ikke «mater» den innen en viss tid. Det er en sikkerhetsmekanisme mot programmer som henger.
- **ATSAM3X8E:** watchdogen er **på** etter reset. Den må mates eller slås av, ellers resetter Node 2 seg hele tiden (labmanual 3.6.6): `WDT->WDT_MR = WDT_MR_WDDIS;`. `WDT_MR` kan bare skrives én gang etter reset.
- **ATmega162:** styres med `WDTCR` (WDE, WDP2:0). Den er av som standard med labbens fuses.

> [!LAB] Kobling til labben
> - MCP2515 signaliserer mottatt melding på en aktiv-lav INT-pinne koblet til en ekstern interrupt på ATmega162. ISR-en setter et flagg, og hovedløkken leser `CANINTF` over SPI ([L5](/lab/L5)).
> - Node 2 bruker `CAN0_Handler` ([L6](/lab/L6)) og en timer-interrupt for regulatoren ([L8](/lab/L8)).
> - LL2 anbefaler å bruke timere som *event scheduler* i stedet for polling i én stor løkke.

> [!EKSAMEN] Eksamensrelevant oppsummering
> - Polling = busy waiting. Interrupt = hendelsesdrevet, kortere responstid, sparer energi.
> - Interrupt krever **flagg + lokal enable + global enable**. Lavere vektornummer = høyere prioritet på AVR.
> - ISR: kort, `volatile`-flagg, ingen blokkering, atomisk deling av data større enn 8 bit.
> - AVR-flagg slettes ved å skrive 1 (`=`, ikke `|=`). SAM-flagg slettes typisk ved å lese statusregisteret.
> - SAM3X: PMC-klokke + PIO_PDR/ABSR for periferi + NVIC_EnableIRQ. Watchdogen er på fra reset.

```quiz
T07
```
