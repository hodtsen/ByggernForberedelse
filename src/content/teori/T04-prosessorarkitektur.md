---
id: T04
tittel: Prosessor- og mikrokontrollerarkitektur
kort: CPU-oppbygging, instruksjonssyklus, RISC/CISC, Harvard/von Neumann, MCU vs SoC vs DSP – og AVR mot Cortex-M3.
del: teori
nr: 4
lab: [L0, L1, L6]
teori: [T05, T06, T07]
kode: []
dokumenter: [atmega162, sam3x, labmanual]
kilder:
  - "Forelesning 5 (s. 3–8) – Canvas"
  - "Labmanual v6.1.5 kap. 2.1.5–2.1.6"
  - "ATmega162-datablad 2513L: Features s. 1, AVR CPU Core"
  - "SAM3X-datablad 11057C: Description/Features s. 1–2"
  - "Eksamen H22 oppg. 2–4, H23 oppg. 2 (Canvas)"
---

> [!MAL] Læringsmål
> - Beskrive hovedkomponentene i en CPU og hva som skjer i en instruksjonssyklus
> - Forklare RISC vs CISC og Harvard vs von Neumann, med AVR og Cortex-M3 som eksempler
> - Skille mellom mikroprosessor, mikrokontroller (MCU), System-on-Chip (SoC) og DSP
> - Kjenne de viktigste egenskapene til ATmega162 og ATSAM3X8E
> - Vurdere typiske «kryss av sanne»-påstander om prosessorer og MCU-er

> [!SUPPLEMENT] Om kildene
> Forelesningene om *computer & processor concepts* i uke 38 ble gitt som video på Canvas og finnes ikke i materialet her. Kapittelet bygger på forelesning 5, labmanualen, databladene og eksamensoppgavene, og standard datamaskinarkitektur er brukt som supplement der det trengs.

## Prosessor, mikroprosessor, mikrokontroller, SoC og DSP

**Prosessor** er synonymt med **CPU** (*Central Processing Unit*). Forelesning 5 skiller mellom:

| Type | Hva er integrert | Bruk | Eksempler |
|---|---|---|---|
| **Mikroprosessor** | Hovedkomponentene i CPU-en på én VLSI-brikke. Minne og I/O er eksterne | Generell databehandling, servere, PC | Intel x86, Motorola 68000, PowerPC, Apple M1 |
| **Mikrokontroller (MCU)** | CPU + minne + I/O-enheter + busser + periferi på **én brikke** | Innbygde systemer | Atmel AVR, ARM Cortex-M, PIC, MSP430, 68HC11 |
| **System-on-Chip (SoC)** | Svært høyt integrert «MCU» for krevende systemer (flere kjerner, GPU, minnekontroller, USB, HDMI …) | Smarttelefoner, nettbrett | Qualcomm Snapdragon, Samsung Exynos |
| **DSP** | MCU-lignende, optimalisert for sanntids signalbehandling (MAC, parallelle databusser) | Lyd, radio, regulering | TI TMS320, AD SHARC/Blackfin |

> [!OBS] Typiske påstander (H22, H23)
> - «A microcontroller integrates CPU, bus, memory and I/O on the same chip» er **sant**.
> - «MCUs have internal program memory, but need external data memory (SRAM)» er **usant**. MCU-er har intern SRAM. ATmega162 har 1 KB og *kan* utvides eksternt.
> - «MCUs usually integrate Flash memory as program memory» er **sant**.
> - «MCUs are RISC processors by definition» er **usant**. Arkitektur og integrasjonsgrad er uavhengige egenskaper.
> - «8-bit MCUs are recognised by having an 8-bit address bus» er **usant**. «8-bit» viser til **dataord og registerbredde**. ATmega162 har 16-bit adresser (64K adresserom).
> - «MCUs are generally not suited for floating point math operations» ble regnet som **usant** i H22. Mange MCU-er (f.eks. Cortex-M4F) har FPU. ATmega162 mangler FPU, så flyttall blir dyrt der (LL1).

## CPU-ens oppbygging

En CPU kan deles i en **dataprosesseringsenhet** og en **programkontrollenhet** (forelesning 5 s. 7):

- **Registre** er svært raskt internt minne i kjernen.
  - *Programteller* (PC) peker på neste instruksjon.
  - *Instruksjonsregister* holder instruksjonen som dekodes.
  - *Stakkpeker* (SP) peker på toppen av stakken: returadresser, lagret kontekst ved interrupt, lokale variabler.
  - *Statusregister* holder flagg som Z, C, N, V. I AVR heter det **SREG**, og bit 7 (`I`) er global interrupt enable.
  - Generelle registre er samlet i en **register file**. AVR har 32 × 8-bit (R0–R31). R26–R31 utgjør pekerregistrene X, Y og Z.
- **ALU** (*Arithmetic Logic Unit*) utfører heltallsaritmetikk (ADD, SUB, MUL …) og logikk (AND, OR, XOR, NOT, skift). Inndata kommer fra registre, og resultatet skrives tilbake til register file.

### Instruksjonssyklusen

Prosessoren utfører instruksjoner fra programminnet i **instruksjonssykluser** (forelesning 5 s. 6):

1. **Fetch:** hent instruksjonen fra programminnet (adresse i PC), og øk PC.
2. **Decode:** tolk opkoden og bestem operander.
3. **Execute (og store):** ALU-operasjon og skriving av resultat til register eller minne.

Hver syklus består av flere mindre operasjoner som hver tar tiden $t$, der klokkefrekvensen er $1/t$. Prosessoren styrer også seg selv og andre komponenter (interrupts, periferi og I/O).

```widget
instruksjonssyklus
```

### Pipelining

**Pipelining** overlapper fasene: mens én instruksjon utføres, hentes den neste. Hver instruksjon tar like lang tid som før, eller litt mer, men det fullføres flere instruksjoner per tidsenhet. **Gjennomstrømningen øker, mens latensen per instruksjon ikke reduseres.** Påstanden «pipelining is a technique employed to decrease execution time of instructions» ble derfor regnet som usann (H22). AVR har en enkel, ett-nivås pipeline (fetch av neste instruksjon mens den nåværende utføres), og derfor tar de fleste instruksjoner én klokkesyklus.

## Hvordan prosessorer karakteriseres

- **Instruksjonssett**: RISC eller CISC.
- **Ordbredde**: register og dataord på 4, 8, 16, 32 eller 64 bit.
- **Ytelse**: klokkefrekvens (MHz/GHz), MIPS, MFLOPS.
- **Arkitektur**: hvordan minnene er organisert og aksessert (Harvard eller von Neumann).

### RISC vs CISC

| | RISC (*Reduced Instruction Set Computer*) | CISC (*Complex Instruction Set Computer*) |
|---|---|---|
| Instruksjoner | Få, enkle, fast lengde | Mange, komplekse, variabel lengde |
| Utførelse | Typisk én syklus per instruksjon | Flere sykluser per instruksjon |
| Minnetilgang | **Load/store**: operasjoner bare på registre | Operasjoner direkte på minne |
| Programstørrelse | Flere instruksjoner per oppgave | Færre instruksjoner per oppgave |
| Kompilator | **Svært viktig** for god kode | Mindre avgjørende |
| Eksempler | AVR, ARM, RISC-V | x86, 68000 |

> [!OBS] Fra H22
> Sensorkommentaren presiserer at én CISC-instruksjon typisk tilsvarer flere RISC-instruksjoner. Påstanden «CISC computers generally need more memory to store programs» er derfor **usann**: CISC-programmer er typisk *mindre*. «Compilers are of less importance for RISC processors» er også **usann**, fordi RISC er avhengig av en god kompilator.

### Harvard vs von Neumann

| | Von Neumann | Harvard | Modifisert Harvard |
|---|---|---|---|
| Minne | Felles minne og buss for instruksjoner og data | **Separate** minner og busser for program og data | Separate busser, men data kan også leses fra programminnet (f.eks. konstanter) |
| Konsekvens | Instruksjoner og data behandles likt. Flaskehals på bussen | Samtidig henting av instruksjon og data | Kombinerer fordelene |
| Eksempler | Klassisk PC-modell, Cortex-M0/M0+ | | **AVR**, Cortex-M3/M4/M7 |

> [!OBS] Fra H22/H23
> - «There is no distinction between data and program memory in a Harvard architecture» er **usant**. Det er motsatt.
> - «Instructions and data are considered as principally different in a Von Neumann architecture» er **usant**. Von Neumann behandler dem likt.

> [!EKSTRA] Hvorfor PROGMEM finnes på AVR
> Fordi AVR er (modifisert) Harvard, ligger konstanter i C som standard i SRAM, ved at de kopieres fra Flash ved oppstart. Store tabeller, som fonter til OLED-en, legges derfor eksplisitt i programminnet med `PROGMEM` og leses med `pgm_read_byte()` (labmanual 3.4.4). Se [kapittel 5](/teori/T05).

## ATmega162 og ATSAM3X8E

| | ATmega162 (Node 1) | ATSAM3X8E (Node 2) |
|---|---|---|
| Kjerne | AVR 8-bit RISC, modifisert Harvard | ARM Cortex-M3, 32-bit RISC, Thumb-1/Thumb-2 |
| Klokke i labben | 4,9152 MHz krystall (maks 16 MHz) | 84 MHz |
| Programminne | 16 KB Flash | 512 KB Flash |
| Dataminne | 1 KB intern SRAM + inntil 64 KB eksternt via XMEM | 96 KB SRAM |
| EEPROM | 512 B | – |
| Spenning | 5 V | **3,3 V, ikke 5 V-tolerant** |
| Periferi brukt i labben | USART, SPI, T/C0–3, XMEM, eksterne interrupts | PIO, PMC, UART, CAN, PWM, TC (kvadraturdekoder), ADC, WDT |
| Interrupts | Vektortabell med 28 kilder, fast prioritet | NVIC med programmerbar prioritet |
| Debug | JTAG (deler pinner med PORTC) | JTAG/SWD |

AVR-arkitekturen ble opprinnelig utviklet av to NTNU-studenter, og de første AVR-ene kom fra Atmel i 1997 (labmanual 2.1.5). ARM selger kjernedesign som IP (*intellectual property*). Chipprodusenter som Microchip/Atmel bygger sine egne MCU-er rundt kjernen (labmanual 2.1.6).

### Byggeklosser i en MCU (ATmega162, forelesning 5 s. 8)
AVR CPU · minner (Flash, SRAM, EEPROM) · buss · **klokkesystem** · **interruptsystem** · **periferifunksjoner** (timere, USART, SPI, komparator, watchdog) · **I/O-porter**.

### Klokke, reset og fuses (praktisk i labben)
- **Klokkekilde** velges med *fuses*. Labben bruker ekstern krystall 3–8 MHz med lang oppstartstid, og `CLKDIV8` må være **av**. Ellers kjører MCU-en på 1/8 av krystallfrekvensen, og alle baudrater og timere blir feil (labmanual 3.1.5).
- **Reset** gjøres med en RC-krets og trykknapp på RESET-pinnen (AVR042). Andre reset-kilder er power-on, brown-out, watchdog og JTAG. Årsaken kan leses i `MCUCSR`.
- **JTAG** brukes til programmering og on-chip debugging (Atmel-ICE). ISP (programmering via SPI) er et alternativ. JTAG kan slås av med fuse eller med `JTD`-bitet.

> [!LAB] Kobling til labben
> Node 1 trenger bare tre ting for å starte: **stabil forsyning, klokke og reset**, pluss JTAG for programmering (labmanual 3.1). På Node 2 må du huske at nesten alle periferienheter er **avslått ved oppstart**. Du må aktivere klokken i **PMC** og slå av eller mate **watchdogen**. Se [L1](/lab/L1) og [L6](/lab/L6).

> [!EKSAMEN] Eksamensrelevant oppsummering
> - MCU = CPU + minne + I/O + buss på én brikke. SoC = høyintegrert for avanserte systemer. DSP = signalbehandling.
> - «8-bit» = data/registerbredde, ikke adressebuss.
> - RISC: enkle instruksjoner, load/store, kompilatoren er viktig. CISC-programmer er typisk mindre.
> - Harvard: separate program- og dataminner. Von Neumann: felles.
> - Pipelining øker gjennomstrømning, ikke hastigheten til hver instruksjon.
> - Bussmultipleksing sparer pinner (se [kapittel 6](/teori/T06)). Wait states brukes mot trege minner, ikke til å «tune» krystaller.

```quiz
T04
```
