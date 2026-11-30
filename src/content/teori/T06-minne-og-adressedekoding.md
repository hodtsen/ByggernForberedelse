---
id: T06
tittel: Minne, busser og adressedekoding
kort: Minnetyper, adresse-/data-/kontrollbuss, multiplekset buss med latch, ATmega162-minnekart, XMEM og adressedekoding.
del: teori
nr: 6
lab: [L2, L3]
teori: [T02, T04, T05]
kode: [C04]
dokumenter: [atmega162, labmanual, latch, sram, nand]
kilder:
  - "Labforelesning 2 (s. 9–18) – Canvas"
  - "Labmanual v6.1.5 kap. 2.2.3, 3.2 (s. 29–33 trykt)"
  - "ATmega162-datablad 2513L: External Memory Interface s. 27–33 (fig. 13 s. 28, Table 4 s. 32), Register Summary s. 304–306"
  - "Eksamen H22 oppg. 4–5, H23 oppg. 2–3, H24 oppg. 1, H25 oppg. 2 (Canvas)"
---

> [!MAL] Læringsmål
> - Klassifisere minnetyper (flyktig/ikke-flyktig, lesing/skriving) og vite hvor de brukes
> - Forklare adresse-, data- og kontrollbuss og sammenhengen mellom adressebredde og adresserom
> - Forklare hvorfor ATmega162 multiplekser adresse og data, og hvordan ALE og en latch løser det
> - Kjenne ATmega162-minnekartet og hvordan XMEM aktiveres og maskeres (JTAG)
> - **Utlede minnekart fra chip select-logikk og omvendt**, med full og partiell dekoding
> - Implementere dekoderen med NAND-porter og få tilgang til enhetene fra C med `volatile`-pekere

> [!EKSAMEN] Høyest prioritet
> Minnekart og adressedekoding har kommet på **alle eksamener 2022–2025** (6 poeng hver gang). Oppgaven er alltid den samme: CS-uttrykk → start, slutt og størrelse i hex. Øv til du gjør det feilfritt. Off-by-one gir 0 poeng (sensorforord H24).

## Minnetyper

| Type | Flyktig? | Les/skriv | Typisk bruk |
|---|---|---|---|
| **SRAM** (statisk RAM) | Ja | Raskt, symmetrisk | Dataminne: intern 1 KB i ATmega162, ekstern IDT7164 i labben |
| **DRAM** (dynamisk RAM) | Ja | Må friskes opp | Store minner (PC, SBC) |
| **ROM / mask-ROM** | Nei | Bare les | Fast program i masseproduksjon |
| **EPROM** | Nei | Slettes med UV | Historisk |
| **EEPROM** | Nei | Byte-vis skriving, treg, begrenset antall sykluser (ATmega162: 100 000) | Konfigurasjon, kalibrering (512 B i ATmega162) |
| **Flash** | Nei | Rask lesing, **treg blokk-/sidevis skriving og sletting** (asymmetrisk), begrenset antall sykluser (ATmega162: 10 000) | Programminne |
| **FRAM** (ferroelektrisk) | Nei | Rask, symmetrisk, mange sykluser | Datalogging, lavt strømforbruk |

> [!OBS] Fra eksamen H22
> - «FRAM, SRAM and Flash are non-volatile memory types» er **usant**. SRAM er flyktig.
> - «Flash memory is symmetric and can be read and written at the same speed» er **usant**. Skriving og sletting er mye tregere enn lesing.

## Busser

Et datasystem kobles sammen med tre busser:
- **Adressebussen** angir *hvilken* minnelokasjon eller enhet som aksesseres. Med $n$ adresselinjer får man et adresserom på $2^n$ lokasjoner. «The width of the address bus reflects the size of the address space of MCUs with linear addressing» er **sant** (H22).
- **Databussen** overfører selve dataene (8 bit på ATmega162).
- **Kontrollbussen** gir signaler for *når* og *hva*. På ATmega162 er det **/RD** (lesestrobe), **/WR** (skrivestrobe) og **ALE** (*address latch enable*). Påstanden «The control bus of the AVR ATmega external bus interface consists of the RD, WR and ALE signals» er **sant** (H22).

**Wait states** forlenger busssyklusen med ekstra klokkesykluser slik at **trege minner og I/O-enheter** rekker å svare. Påstanden «Microcontrollers use wait-states to interface with slower memories and I/O devices» er **sant** (H23).

### Multiplekset adresse-/databuss og latch

For å spare pinner bruker ATmega162 **de samme åtte pinnene (PA0–PA7) både for de laveste 8 adressebitene og for de 8 databitene**. Det kalles *bus multiplexing*. Siden adressen må være stabil mens dataene ligger på de samme pinnene, brukes en **8-bit D-latch (74ALS573)** som «husker» den lave adressebyten:

| Signal | Pinne | Funksjon (labmanual 3.2.1) |
|---|---|---|
| AD0–AD7 | PA0–PA7 | Multiplekset: først adresse (lav byte), så data |
| A8–A15 | PC0–PC7 | Høy adressebyte |
| /WR | PD6 | Fallende flanke: data er gyldig fra prosessoren. Stigende flanke: enheten låser inn data |
| /RD | PD7 | Fallende flanke: enheten skal legge data på bussen. Stigende flanke: prosessoren leser inn |
| ALE | PE1 | Høy: latchen er transparent mens lav adressebyte ligger på bussen. **Fallende flanke låser adressen** |

```widget
xmem
```

**Skrivesekvens (labmanual 3.2.5, fritt gjengitt):** Skriv 0x51 til adresse 0x183E med JTAG-maskering (4 øverste bit maskert):
1. AVR ser at adressen er ekstern og legger **0x83E** ut på bussen (A11–A8 på PC3–PC0, 0x3E på PA). **ALE går høy.**
2. Adressedekoderen ser A11 = 1 og aktiverer chip select for SRAM, mens de andre enhetene deaktiveres.
3. **ALE går lav.** Latchen holder 0x3E på SRAM-ens A0–A7.
4. 0x51 legges på PA0–PA7, og **/WR går lav**.
5. **/WR går høy**, og SRAM låser inn dataene. Skrivingen er ferdig.

En lesing foregår tilsvarende med /RD. AVR leser dataene på stigende flanke av /RD. Tidsforløpet er vist i DS162 fig. 13 (s. 28).

> [!TIPS] Praktisk (labmanual 3.2.8)
> - Støy på ALE kan gi feil adresse. Et lite lavpassfilter på ALE kan hjelpe (se STK501-skjemaet).
> - Adressebitene trenger ikke kobles til «samme» pinne på SRAM-en. Rekkefølgen bestemmer bare den fysiske plasseringen i SRAM, så velg ryddig kabling.
> - SRAM-en har **to chip enable-innganger**. Bruk den ene til dekoderen, og ikke la den andre flyte.

## ATmega162-minnekartet

| Adresse | Innhold |
|---|---|
| 0x0000–0x001F | 32 generelle registre (R0–R31) |
| 0x0020–0x005F | 64 I/O-registre |
| 0x0060–0x00FF | 160 utvidede I/O-registre (f.eks. TCCR3A, ETIMSK) |
| 0x0100–0x04FF | Intern SRAM (1024 × 8) |
| **0x0500–0xFFFF** | **Eksternt minne (XMEM)**, inntil ~60 KB |

(LL2 s. 10, labmanual fig. 19, DS162 s. 27–28.) De laveste 0x0500 adressene er interne og kan **ikke** nås eksternt.

### Aktivere og konfigurere XMEM
- **`SRE`** (bit 7 i `MCUCR`) aktiverer *External SRAM/XMEM Enable*. PORTA, PORTC og PD6/PD7 og PE1 overtas da av bussen.
- **Wait states:** `SRW10` (i `MCUCR`) og `SRW11`, `SRW01`, `SRW00` og sektorgrensen `SRL2:0` (i `EMCUCR`) gir ulike wait states for øvre og nedre sektor.
- **`XMBK`** (i `SFIOR`) er *bus keeper*: AD7:0 beholder siste verdi når bussen er ledig.
- **`XMM2:0`** (i `SFIOR`) maskerer de høyeste adressebitene slik at pinnene på PORTC frigjøres (DS162 Table 4, s. 32):

| XMM2 | XMM1 | XMM0 | Adressebit for ekstern buss | Frigjorte pinner |
|---|---|---|---|---|
| 0 | 0 | 0 | 8 (hele 60 KB) | ingen |
| 0 | 0 | 1 | 7 | PC7 |
| 0 | 1 | 0 | 6 | PC7–PC6 |
| 0 | 1 | 1 | 5 | PC7–PC5 |
| **1** | **0** | **0** | **4** | **PC7–PC4** |
| 1 | 0 | 1 | 3 | PC7–PC3 |
| 1 | 1 | 0 | 2 | PC7–PC2 |
| 1 | 1 | 1 | 0 | hele PORTC |

*(Kolonnen «adressebit» viser antall høye adressebit, A8 og oppover, som fortsatt brukes.)*

**JTAG ligger på PC4–PC7** (TCK, TMS, TDO, TDI). Med `XMM2 = 1` (100) brukes bare A8–A11 av den høye byten, og den eksterne adressebussen blir **12 bit = 4 KB**. Adressene er fortsatt gyldige for CPU-en, men pinnene A12–A15 reagerer ikke. Derfor «speiles» f.eks. 0x1800 og 0x0800 + 0x1000·k til samme fysiske adresse 0x800 på bussen.

```c
void xmem_init(void) {
    MCUCR |= (1 << SRE);    // aktiver XMEM
    SFIOR |= (1 << XMM2);   // XMM2:0 = 100 → frigjør PC7–PC4 (JTAG)
}
```

> [!OBS] Rettelse til labforelesningen
> LL2 s. 13 viser `SFIOR |= (1 << XMMO);`. Bitnavnet er `XMM0` med null, og for å frigjøre **PC4–PC7** må det være `XMM2` som settes (100), ikke XMM0 (som bare frigjør PC7).

### Hvorfor starte på 0x1000?
Med 12 aktive adressebit tilsvarer CPU-adressene **0x1000–0x1FFF** busadressene **0x000–0xFFF**. Hele det 12-bit rommet kan da brukes sammenhengende. Ved start på 0x0500 ville busadressene 0x500–0xFFF bli brukt først, og deretter ville det fortsette med speilbilder fra 0x1000. Det er vanskeligere å dekode (labmanual 3.2.5).

## Memory-mapped I/O

Ved **memory-mapped I/O** ligger I/O-enheter i samme adresserom som minnet. Fra CPU-ens side er en ADC bare «en minnelokasjon» som leses og skrives med vanlige instruksjoner. Det krever en **adressedekoder** som sørger for at bare én enhet er aktiv om gangen (LL2 s. 9, 14).

```c
#define ADC_BASE  0x1000
#define SRAM_BASE 0x1800
volatile uint8_t *const adc  = (volatile uint8_t *)ADC_BASE;
volatile uint8_t *const sram = (volatile uint8_t *)SRAM_BASE;

sram[0x10] = 0x51;          // skriv til SRAM
uint8_t v = adc[0];         // les fra ADC (volatile: lesingen kan ikke optimaliseres bort)
```

## Adressedekoding

**Adressedekoderen** genererer *chip select* (/CS, aktiv lav) for hver enhet ut fra adressebitene.
- **Full dekoding:** alle adressebit brukes. Hver adresse tilhører nøyaktig én enhet, og det finnes ingen speilbilder.
- **Partiell dekoding:** bare noen av de **mest signifikante adressebitene** brukes. Logikken blir enkel, men enhetene får større adresseområder enn de trenger (de «speiles»), og adresserom kastes bort. Påstanden «An address decoder implementing partial decoding takes the most significant bits of the **address** bus as input» er **sant** (H23). Varianten med «**data** bus» (H22) er **usann**.

### Metode: fra CS-uttrykk til minnekart

> [!FORMEL] Oppskrift
> 1. Skriv adressen binært med $n$ bit ($A_{n-1}\ldots A_0$).
> 2. Bitene som inngår i CS-uttrykket er **faste**. De andre er **frie** («don't care» innenfor blokken).
> 3. **Størrelse** $= 2^{\text{antall frie bit}}$ byte.
> 4. **Start** = faste bit satt etter uttrykket, alle frie bit = 0.
> 5. **Slutt** = start + størrelse − 1 (alle frie bit = 1).
> 6. Kontroller **overlapp** og **hull** (adresser der ingen CS er aktiv).

**Eksempel 1 – H25 (12-bit buss, JTAG aktiv):** $CS_{IO} = \overline{A_{11}}\cdot A_{10}\cdot A_9$ og $CS_{RAM} = A_{11}$.

| Enhet | Faste bit | Frie bit | Størrelse | Start | Slutt |
|---|---|---|---|---|---|
| I/O | A11=0, A10=1, A9=1 | 9 | $2^9 = 512$ B | 0b0110 0000 0000 = **0x600** | 0x7FF |
| SRAM | A11=1 | 11 | $2^{11} = 2048$ B | 0b1000 0000 0000 = **0x800** | 0xFFF |

Internt område 0x000–0x4FF. **Hull:** 0x500–0x5FF, altså 0x600 − 0x500 = 0x100 = **256 byte** uten CS. Det er ingen glippe mellom I/O og SRAM.

**Eksempel 2 – H24 (16-bit):** $CS_{SRAM} = A_{15}$, $CS_{CAN} = \overline{A_{15}}A_{14}A_{13}$, $CS_{IMU} = \overline{A_{15}}A_{14}\overline{A_{13}}$.

| Enhet | Start | Slutt | Størrelse |
|---|---|---|---|
| Reservert/ledig | 0x0000 | 0x3FFF | 16 kB (0x0000–0x04FF er det egentlig reserverte) |
| IMU | 0x4000 | 0x5FFF | 8 kB |
| CAN | 0x6000 | 0x7FFF | 8 kB |
| SRAM | 0x8000 | 0xFFFF | 32 kB |

**Eksempel 3 – H23:** $CS_{SRAM}=A_{15}$, $CS_{ADC}=\overline{A_{15}}\,\overline{A_{14}}A_{13}$, $CS_{LCD}=\overline{A_{15}}A_{14}$ gir AVR 0x0000–0x1FFF (8 kB), ADC 0x2000–0x3FFF (8 kB), LCD 0x4000–0x7FFF (16 kB) og SRAM 0x8000–0xFFFF (32 kB).

```widget
minnekart
```

### Labbens dekoder

**Anbefalt (labmanual fig. 20):** ADC 0x1000–0x17FF og SRAM 0x1800–0x1FFF. Inne i 0x1000–0x1FFF er det bare **A11** som skiller dem:

| Område | A11 | Enhet |
|---|---|---|
| 0x1000–0x17FF | 0 | ADC |
| 0x1800–0x1FFF | 1 | SRAM (2 KiB brukt av 8 KiB) |

Dette er **partiell dekoding** med én bit. Det er svært enkel logikk, men det sløser adresserom: ADC-en (som ikke bruker adresselinjer i det hele tatt) får 2 KiB.

> [!SUPPLEMENT] Uten logikkporter
> IDT7164 har to chip enable-innganger: $\overline{CS_1}$ (aktiv lav) og $CS_2$ (aktiv høy). Med anbefalt kart kan A11 kobles **direkte** til SRAM-ens $CS_2$ (med $\overline{CS_1}$ til GND) og til ADC-ens aktiv-lave $\overline{CS}$. ADC-en velges da når A11 = 0 og SRAM-en når A11 = 1. Kontroller polaritetene i databladene for SRAM og MAX156. Labmanualen ber deg uansett implementere dekoderen med NAND-portene (SN74HC00).

**Utfordring – 3 KiB SRAM (labmanual 3.2.7):** ADC 0x1000–0x13FF (A11 = 0 og A10 = 0) og SRAM 0x1400–0x1FFF (A11 = 1 **eller** A10 = 1). Begge chip select-signalene blir funksjonen $A_{11} + A_{10}$:
- SRAM aktiv høy: $CS_{SRAM} = A_{11} + A_{10}$
- ADC aktiv lav: $\overline{CS_{ADC}} = A_{11} + A_{10}$ (lav bare når begge er 0)

Med NAND-porter (De Morgan): $A_{11}+A_{10} = \overline{\overline{A_{11}}\cdot\overline{A_{10}}} = \text{NAND}(\text{NAND}(A_{11},A_{11}),\ \text{NAND}(A_{10},A_{10}))$. Det krever tre NAND-porter.

> [!FORMEL] NAND er universell
> $\overline{A} = \text{NAND}(A,A)$, $\quad A\cdot B = \text{NAND}(\text{NAND}(A,B),\text{NAND}(A,B))$, $\quad A+B = \text{NAND}(\overline{A},\overline{B})$.

## Test av SRAM

Labmanualen (fig. 21) gir en test som skriver pseudo-tilfeldige verdier til hele SRAM-området (2 KB fra 0x1800) og leser dem tilbake to ganger. Feil i skrivefasen tyder på feil kobling eller timing. Feil som oppstår *etter* skrivefasen tyder på at noe annet skriver til samme lokasjon, for eksempel speiling eller feil dekoding. Noen få feil kan skyldes støy på breadboardet. Mange feil ved bestemte adresse/data-kombinasjoner, f.eks. 0x00 skrevet til adresser som slutter på 0xFF, tyder på **forsyningsproblemer**. Sjekk avkobling og stjernejording (labmanual 3.2.8).

> [!LAB] Kobling til labben
> Øving 2 ([L2](/lab/L2)) bygger hele denne kjeden: latch, SRAM, dekoder og test. Øving 3 ([L3](/lab/L3)) kobler MAX156-ADC-en til samme buss.

> [!EKSAMEN] Eksamensrelevant oppsummering
> - Størrelse $= 2^{\#\text{frie bit}}$. Start = faste bit, resten 0. Slutt = start + størrelse − 1.
> - Husk å sjekke hull (særlig 0x0500–… mot første eksterne enhet) og overlapp.
> - 12-bit-varianten (JTAG aktivert, XMM2 = 1) gir adresserom 0x000–0xFFF.
> - Kontrollbuss = /RD, /WR, ALE. Latchen holder lav adressebyte. ALE ↓ låser.
> - Partiell dekoding bruker MSB av **adressebussen** og gir speiling.
> - `volatile`-peker for minnemappede enheter.

```quiz
T06
```
