---
id: T10
tittel: Synkrone seriebusser – SPI, I2C, MicroWire og 1-Wire
kort: Signaler, moduser og timing for SPI, ATmega162 sin SPI-enhet, avlesing av SPI-bølgeformer, I2C-protokollen med arbitrering, og sammenligning av busser på kortnivå.
del: teori
nr: 10
lab: [L4, L5]
teori: [T02, T05, T12]
kode: [C08, C09, C10, C11, F07]
dokumenter: [atmega162, i2c, labmanual, ioboard, mcp2515, ssd1309]
kilder:
  - "Forelesning 6 (s. 11–30), 7 (s. 2–19), 9 (s. 18–31), 10 (s. 2–17) – Canvas"
  - "Labforelesning 2 (s. 26–43), 3 (s. 14–22) – Canvas"
  - "Labmanual v6.1.5 kap. 3.4–3.5"
  - "ATmega162-datablad 2513L: SPI s. 157–165 (SPCR s. 162, Table 68 og fig. 73/74 s. 163, SPSR/SPDR s. 164)"
  - "I2C-spesifikasjon UM10204 rev. 4 (NXP): kap. 3.1 (s. 9–13), 5, 7.1"
  - "User IO-board-manual (SPI-kommandoer og timing); MCP2515-datablad DS21801G; SSD1309-datablad rev. 1.1"
  - "Eksamen H22 oppg. 12, H23 oppg. 8–9, H24 oppg. 5–6, H25 oppg. 6–7 og 11 (Canvas)"
---

> [!MAL] Læringsmål
> - Forklare hvordan SPI fungerer som et distribuert skiftregister, inkludert signaler, master/slave og full dupleks
> - Forklare de fire SPI-modusene og **lese ut bitene fra et SPI-tidsdiagram** for en gitt modus
> - Konfigurere og bruke SPI-enheten i ATmega162 med SPCR, SPSR og SPDR, og skrive en SPI-driver for flere slaver
> - Forklare I2C: open drain, START/STOP, adressering, ACK, arbitrering og hastigheter
> - Sammenligne SPI, I2C, MicroWire og 1-Wire

## Seriell synkron kommunikasjon på kortnivå

En **synkron** seriebuss har en egen **klokkelinje**, slik at mottakeren vet nøyaktig når hver bit er gyldig. Lokale seriebusser kobler MCU-en til periferibrikker på samme kretskort: Flash, EEPROM, ADC/DAC, RTC, kommunikasjonskontrollere, display og sensorer. De har lav kompleksitet, få pinner, lav kostnad og korte avstander (forelesning 6 s. 12). Kjente standarder er **SPI** (Motorola), **I2C** (Philips/NXP), **MicroWire** (National) og **USART i synkron modus**. Etterfølgerne heter I3C, QSPI og eSPI.

## SPI – Serial Peripheral Interface

### Signaler og topologi
| Signal | Retning | Funksjon |
|---|---|---|
| **SCLK / SCK** | Master → slave | Klokke. **Bare masteren genererer klokken** |
| **MOSI** | Master → slave | Master Out, Slave In |
| **MISO** | Slave → master | Master In, Slave Out |
| **/SS** (/CS) | Master → én slave | Slave Select, aktiv lav. **Én per slave** |

Med $N$ slaver har standard-SPI **3 delte linjer + $N$ chip select-linjer** (H25 oppg. 6). SPI er en **single-master, synkron, full dupleks** buss. Maks overføringshastighet er **ikke standardisert**. Den begrenses i praksis av **masterens klokke**, siden slaven ikke har noen egen SPI-klokke. Eksempel fra H25: MCP2515 tåler 10 MHz, men ATmega162 på 4,9152 MHz kan maks gi $f_{osc}/2 \approx 2{,}46$ MHz.

### SPI som distribuert skiftregister
Master og slave har hvert sitt 8-bit skiftregister, koblet i ring via MOSI og MISO. For hver klokkeperiode skiftes én bit fra master til slave og én fra slave til master. **Etter 8 klokker har innholdet byttet plass** (forelesning 7 s. 3, LL2 s. 29–33). Derfor finnes det ikke rene lese- eller skriveoperasjoner:
- **For å lese** må masteren sende noe, en *dummy byte*.
- **Hver sending gir en mottatt byte**, som kan ignoreres.

```widget
spi
modus: skiftregister
```

### De fire SPI-modusene
Klokkens hviletilstand (**CPOL**) og hvilken flanke data samples på (**CPHA**) gir fire moduser. Begge parter må bruke samme modus:

| Modus | CPOL | CPHA | Hvilenivå SCK | Ledende flanke | Etterfølgende flanke |
|---|---|---|---|---|---|
| **0** | 0 | 0 | Lav | **Sample** (stigende) | Setup (fallende) |
| **1** | 0 | 1 | Lav | Setup (stigende) | **Sample** (fallende) |
| **2** | 1 | 0 | Høy | **Sample** (fallende) | Setup (stigende) |
| **3** | 1 | 1 | Høy | Setup (fallende) | **Sample** (stigende) |

(DS162 Table 66/67 og fig. 73/74 på s. 163. Tabellen ble også gitt i oppgaveteksten på H24/H25.)

- **CPHA = 0:** første bit må ligge klar *før* første klokkeflanke, altså når /SS går lav. Data samples på første (ledende) flanke.
- **CPHA = 1:** data settes ut på første flanke og samples på den andre.

> [!FORMEL] Slik leser du en SPI-bølgeform (eksamensoppgave hvert år)
> 1. Finn ut hvilken flanke som er **sample-flanken** for modusen: mode 0 og 3 → **stigende**, mode 1 og 2 → **fallende**.
> 2. Tegn en loddrett linje ved hver av de 8 sample-flankene.
> 3. Les nivået på MOSI (masterens bit) og MISO (slavens bit) ved hver linje.
> 4. Første bit er **MSB** (`DORD = 0`, standard). Skriv bitene i rekkefølge.
>
> H25 (mode 1): master 0100 1101, slave 0100 0010. H24 (mode 0): master 1101 1110, slave 1010 1101. H23 (mode 0): master 0101 0111, slave 1100 1101.

```widget
spi
modus: bolgeform
```

### SPI på ATmega162
Pinner: **PB4 = /SS, PB5 = MOSI, PB6 = MISO, PB7 = SCK** (DS162 s. 2). Registre (DS162 s. 162–164):

**SPCR** – SPI Control Register
| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|---|
| Navn | SPIE | SPE | DORD | MSTR | CPOL | CPHA | SPR1 | SPR0 |

- `SPIE`: SPI-interrupt (når SPIF settes og I-bitet er på)
- `SPE`: **aktiver SPI**
- `DORD`: 1 = LSB først, 0 = MSB først
- `MSTR`: 1 = master
- `CPOL`, `CPHA`: modus
- `SPR1:0`: klokkedeling (sammen med `SPI2X`)

**SPSR** – SPI Status Register: `SPIF` (bit 7, overføring ferdig), `WCOL` (bit 6, skrivekollisjon), `SPI2X` (bit 0, dobbel hastighet).

**SPDR** – SPI Data Register: **å skrive til SPDR starter overføringen.** Etter 8 klokker ligger den mottatte byten i SPDR.

> [!FORMEL] SCK-frekvens (DS162 Table 68, s. 163)
> | SPI2X | SPR1 | SPR0 | SCK |
> |---|---|---|---|
> | 0 | 0 | 0 | $f_{osc}/4$ |
> | 0 | 0 | 1 | $f_{osc}/16$ |
> | 0 | 1 | 0 | $f_{osc}/64$ |
> | 0 | 1 | 1 | $f_{osc}/128$ |
> | 1 | 0 | 0 | $f_{osc}/2$ |
> | 1 | 0 | 1 | $f_{osc}/8$ |
> | 1 | 1 | 0 | $f_{osc}/32$ |
> | 1 | 1 | 1 | $f_{osc}/64$ |
>
> Eksempel (H25): $6{,}5536\text{ MHz}/4 = 1{,}6384$ MHz gir SPR1:0 = 00 og SPI2X = 0.

> [!OBS] /SS-pinnen i master-modus
> Hvis PB4 (/SS) er konfigurert som **inngang** og trekkes lav mens enheten er master, tror AVR-en at en annen master tar bussen. `MSTR` nullstilles da automatisk, og SPI-en blir slave. Sett derfor PB4 som **utgang** (eller sørg for at den holdes høy), selv om du bruker andre pinner som chip select.

**Driver (H25 oppg. 11, forelesning 7 s. 19):**
```c
#define SPI_SS   PB4
#define SPI_MOSI PB5
#define SPI_MISO PB6
#define SPI_SCK  PB7

void SPI_Init(void) {
    DDRB |= (1 << SPI_MOSI) | (1 << SPI_SCK) | (1 << SPI_SS);   // MISO forblir inngang
    PORTB |= (1 << SPI_SS);                                     // ingen slave valgt
    SPCR = (1 << SPE) | (1 << MSTR);                            // mode 0, f_osc/4
    SPSR &= ~(1 << SPI2X);
}

uint8_t SPI_Transfer(uint8_t byte) {
    SPDR = byte;                         // start overføring
    while (!(SPSR & (1 << SPIF)));       // vent til ferdig
    return SPDR;                         // les mottatt byte (sletter også SPIF)
}
```
`SPIF` slettes ved å lese SPSR (med SPIF satt) og deretter aksessere SPDR. Det skjer automatisk i mønsteret over.

### Flere slaver og bussdeling
- **Én /SS per slave**, styrt av GPIO-pinner. Bare én slave får være valgt om gangen. Ellers driver flere slaver MISO samtidig (kortslutning, labmanual 3.5.6).
- En driver bør derfor ha `spi_select(n)` og `spi_deselect()`.
- **Båndbredde:** ved 1,2 MHz SCK tar én byte ca. 6,7 µs pluss programvareoverhead. Labmanualen ber deg regne på hvor ofte OLED, knapper og CAN kan oppdateres, og bruke timere for å fordele trafikken.

```c
void spi_select(uint8_t pin)   { PORTB &= ~(1 << pin); }
void spi_deselect(uint8_t pin) { PORTB |=  (1 << pin); }
```

### Eksempler på SPI-enheter
- **MCP3004** (4-kanals 10-bit ADC, H25 oppg. 11): send `0x01` (startbit), deretter `(1<<7)|(ch<<4)` (single-ended og kanal), og motta B9:B8 i laveste bit. Send så `0x00` og motta B7:B0. Masker med `0x03`, skift og kombiner. Valider kanalnummeret.
- **DS1305** (RTC, forelesning 6/7): leseadresser 0x00–0x7F, skriveadresser 0x80–0xFF (bit 7 = skriv).
- **AD5203** (digitalt potensiometer), **DataFlash**, **LoRa-radio**.
- **MCP2515 CAN-kontroller** (Node 1): SPI mode 0,0 eller 1,1, inntil 10 MHz. Instruksjon først, deretter adresse og data (se [kapittel 12](/teori/T12)).
- **User IO-board** (AVR128DA64): kommando + databyter. **Minst 40 µs fra kommando til første databyte og 2 µs mellom databyter ved lesing**. Bruk `_delay_us()` eller lavere SCK.
- **OLED (SSD1309)**: bare skriving, ingen MISO. Den ekstra linjen **D/C** sier om byten er kommando (lav) eller pikseldata (høy). Dataene skiftes inn MSB først på stigende flanke.

> [!LAB] Kobling til labben
> SPI-driveren fra øving 4 ([L4](/lab/L4)) brukes til OLED, IO-kort og, i øving 5, MCP2515 ([L5](/lab/L5)). Driveren må derfor være generell og støtte minst tre slaver. Labben bruker **mode 0** (LL2 s. 36).

## I2C – Inter-Integrated Circuit

### Egenskaper (forelesning 10 s. 4)
| Egenskap | I2C |
|---|---|
| Linjer | **2**: SDA (data) og SCL (klokke), pluss pull-up-motstander |
| Arkitektur | **Multi-master** master/slave med kollisjonsdeteksjon og **arbitrering** (ofte bare én master i praksis) |
| Fysisk lag | **Open drain/collector + pull-up → wired-AND** |
| Dataformat | 8-bit bidireksjonale datapakker fulgt av en 9. ACK/NACK-bit |
| Adressering | Hver slave har en unik 7- eller 10-bit adresse |
| Hastigheter | Standard 100 kbit/s · Fast 400 kbit/s · Fast-mode Plus 1 Mbit/s · High-speed 3,4 Mbit/s · Ultra Fast 5 Mbit/s (enveis) |

### Terminologi (UM10204 tabell 1)
**Transmitter** sender, **receiver** mottar. **Master** starter en overføring, genererer klokken og avslutter. **Slave** er den som blir adressert. **Arbitrering** sikrer at bare én master vinner uten at meldingen ødelegges. **Synkronisering** samordner klokkene til flere mastere.

### Bitnivå
- **Gyldig data:** SDA skal være stabil mens SCL er **høy**, og kan bare endres mens SCL er **lav** (UM10204 3.1.3).
- **START (S):** SDA går **høy → lav mens SCL er høy**. **STOP (P):** SDA går **lav → høy mens SCL er høy**. Disse bryter med vilje regelen over, og derfor kan de aldri forveksles med data (3.1.4).
- **Repeated START (Sr):** ny START uten STOP mellom.

### Byte og ACK
Hver byte er **8 bit, MSB først**, etterfulgt av en **9. klokke for ACK**. Mottakeren trekker SDA lav (ACK). Hvis SDA blir høy, er det NACK, som betyr at mottakeren ikke svarer eller ikke vil ha mer data (UM10204 3.1.6).

### En typisk overføring
`S | 7-bit adresse | R/W | ACK | data | ACK | data | ACK | … | P`
- R/W = 0 betyr skriv (master → slave), R/W = 1 betyr les.
- Eksempel PCF8583 (RTC, forelesning 10 s. 13): adressen er `1010 00A0` + R/W, der A0 velges med en pinne.

### Arbitrering og klokkesynkronisering
To mastere kan starte samtidig. Begge sender og leser samtidig tilbake SDA. På grunn av wired-AND vinner en 0 over en 1. **En master som sender 1, men leser 0, har tapt.** Den trekker seg uten å ødelegge overføringen til vinneren (UM10204 3.1.8). Arbitreringen er altså **ikke-destruktiv**, som i [CAN](/teori/T12).

**Clock stretching:** en treg slave kan holde SCL lav for å be masteren vente (3.1.9).

```widget
i2c
```

> [!SUPPLEMENT] Pull-up-dimensjonering (UM10204 7.1)
> $R_p$ må være stor nok til at en utgang kan trekke linjen under $V_{OL}$ med maks sink-strøm: $R_{p,min} = \frac{V_{DD}-V_{OL,max}}{I_{OL}}$. Den må være liten nok til at stigetiden overholdes med busskapasitansen $C_b$: $R_{p,max} = \frac{t_r}{0{,}8473\cdot C_b}$. Typisk brukes 2–10 kΩ.

### I2C i AVR
Mange AVR-er har en I2C-enhet kalt **TWI** (*Two-Wire Interface*), med registrene `TWBR`, `TWCR`, `TWSR`, `TWDR` og `TWAR` (forelesning 10 s. 12, ATmega128). **ATmega162 har ikke TWI.** I2C må da implementeres i programvare («bit-banging») eller med en ekstern kontroller. I2C brukes ikke i labben.

## MicroWire og 1-Wire

- **MicroWire (µWire):** forgjenger og delmengde av SPI, tilsvarende **mode 0 (CPOL = 0, CPHA = 0)**. Den brukes ofte i halv dupleks med **én felles toveis datalinje (SIO)** og bare tre ledninger: SIO, SCLK og CS. Typisk i RTC-er og serielle EEPROM-er.
- **1-Wire (Dallas/Maxim):** **én datalinje + jord**. Den har lav bitrate (~16 kbit/s), lang rekkevidde (~100 m) og kan levere **parasittisk strøm** via datalinjen. Hver enhet har en unik 64-bit ROM-ID.

### Sammenligning (forelesning 10 s. 17)
| | 1-Wire | I2C | SPI |
|---|---|---|---|
| Datalinjer | 1 (+ GND) | 2 (+ GND) | 3+ (+ GND) |
| Avstand | Lang (100 m+) | Kort (noen meter) | Veldig kort (på kortet) |
| Hastighet | ~16 kbit/s | 100 kbit/s – 3,4 Mbit/s | > 10 Mbit/s |
| Adressering | Unik 64-bit ROM-ID | 7/10-bit adresse | Chip select per enhet |
| Strøm | Kan være parasittisk | Egen forsyning | Egen forsyning |
| Dupleks | Halv | Halv | **Full** |
| Mastere | Én | **Flere** | Én |

> [!EKSAMEN] Eksamensrelevant oppsummering
> - SPI: SCK/MOSI/MISO + én /SS per slave, altså 3 + N linjer. Single-master, synkron, full dupleks. Hastigheten er ikke standardisert, men begrenses av masterklokken.
> - Sample-flanke: mode 0/3 stigende, mode 1/2 fallende. MSB først. Øv på bølgeformene.
> - ATmega162: `SPCR = (1<<SPE)|(1<<MSTR)` (mode 0, /4). Skriv SPDR og vent på SPIF. /SS-pinnen må være utgang.
> - I2C: SDA/SCL, open drain + pull-up (wired-AND), START/STOP, 7-bit adresse + R/W, ACK, ikke-destruktiv arbitrering, 100/400 kbit/s. Toveis (halv dupleks).
> - MicroWire ≈ SPI mode 0 med 3 ledninger. 1-Wire: én ledning, parasittisk strøm og 64-bit ID.

```quiz
T10
```
