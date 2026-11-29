---
id: T01
tittel: Innbygde datasystemer
kort: Hva et innbygd system er, hvilke krav det møter, og hvordan Byggern-systemet er et typisk eksempel.
del: teori
nr: 1
lab: [L0]
teori: [T04, T16]
kode: []
dokumenter: [labmanual]
kilder:
  - "Forelesning 1 (s. 2–18), forelesning 4 (s. 3), forelesning 14 (s. 2–4) – Canvas"
  - "Labmanual v6.1.5, kap. 1.1"
  - "Eksamen H22 oppg. 1, H23 oppg. 1–2 (Canvas)"
---

> [!MAL] Læringsmål
> Etter dette kapittelet skal du kunne:
> - definere et *embedded system* (innbygd datasystem) og skille det fra et *general-purpose*-system
> - forklare begrepene *open system*, *embedded system* og *deeply embedded system*
> - gjøre rede for typiske krav: sanntid, energi, kostnad, størrelse, pålitelighet og sikkerhet
> - tegne og forklare den typiske arkitekturen til et industrielt innbygd system
> - vurdere påstander om innbygde systemer kritisk (eksamensformatet «kryss av alle sanne»)

## Hva er et innbygd datasystem?

Et **innbygd datasystem** (*embedded computer system*) er en datamaskin som er bygget inn i et større system for å gi det logisk eller «intelligent» oppførsel. Selve datamaskinen er sjelden poenget for brukeren. Poenget er bilen, vaskemaskinen eller ping-pong-spillet.

> [!DEF] Definisjon (forelesning 1)
> Et innbygd system er et datasystem som
> 1. er designet og optimalisert for å utføre en **dedikert oppgave**,
> 2. er **innebygd som del av et større system** som typisk også består av mekaniske og elektriske komponenter,
> 3. der datamaskinen selv **ikke er formålet** med systemet,
> 4. og der **harde eller myke sanntidskrav** ofte er en del av spesifikasjonen.

Kontrasten er en **generell datamaskin** (PC, laptop, server). Den skal kunne kjøre «hva som helst», og den har få harde begrensninger på energi og størrelse.

| | Åpent system (*open/general purpose*) | Innbygd system | Dypt innbygd system (*deeply embedded*) |
|---|---|---|---|
| Funksjon | Fleksibel, vilkårlig programvare | Fast funksjon | Én enkelt oppgave |
| Optimalisering | Ytelse | Kostnad, effekt, størrelse, ytelse | Ekstremt optimalisert |
| Synlighet | Brukeren ser datamaskinen | Del av større system | «Usynlig» |
| Typisk mønster | Interaktiv bruk | Styring og overvåking | *sense → process → act* |
| Eksempel | Laptop | Motorstyring i bil | Temperaturføler med radio |

Mesteparten av alle prosessorer som produseres havner i innbygde systemer, ikke i PC-er. Derfor er påstanden «embedded computers are less common than general purpose computers» **usann** (eksamen H23).

## Typiske krav og avveiinger

Innbygde systemer utvikles under et sett krav som ofte trekker i ulike retninger (forelesning 1, s. 17):

- **Sanntidskrav** (*real-time*). Et svar som kommer for sent, er et feil svar.
  - *Hard* sanntid: en tidsfrist som brytes gir feil eller fare, for eksempel et kollisjonsputesystem.
  - *Myk* sanntid: en brutt tidsfrist gir redusert kvalitet, for eksempel en videostrøm.
- **Multi-rate-systemer**: oppgaver med ulike perioder (f.eks. 50 Hz regulering og 10 Hz display). Se [timere](/teori/T08).
- **Sikkerhet** (*safety*) og **datasikkerhet** (*security*).
- **Miljø**: temperatur, vibrasjon, fukt, EMI.
- **Energiforbruk**: batteridrift, varmeutvikling. Se [strømforsyning](/teori/T03).
- **Fysisk størrelse og form**.
- **Kostnadsfølsomhet**: ved store volum betyr ett øre per enhet mye.
- **Utviklingsforhold**: små team, korte frister, krevende test- og feilsøkingsverktøy.

> [!OBS] Typiske feiltolkninger (fra eksamen H22/H23)
> - *«Embedded computers need an RTOS to satisfy hard real-time constraints»* er **usant**. Et RTOS (sanntidsoperativsystem) kan være nyttig i komplekse systemer, men hard sanntid oppnås ofte med en enkel hovedløkke, timere og interrupts, slik som i Byggern.
> - *«Embedded computer systems can benefit from the services of an RTOS in complex industrial control applications»* er **sant**.
> - *«Deeply embedded computers must be programmed in assembly code»* er **usant**. C er det dominerende språket.
> - *«ECs are always required to satisfy hard real-time constraints»* er **usant**. «Ofte» er ikke det samme som «alltid».
> - *«ECs have no user interface»* er **usant**. Mange har HMI: knapper, display (Byggern har OLED og joystick).
> - *«The microcontroller is the enabling technology of embedded computers»* og *«ECs are typically based on microcontrollers»* er **sanne**.

## Typisk arkitektur

Forelesning 1 og 4 viser den typiske oppbygningen av et industrielt innbygd system med **MCU-en i sentrum**:

```widget
systemdiagram
variant: generisk
```

- **HMI/debug**: knapper, display, seriell debug-port.
- **Kommunikasjon/nettverk**: CAN, RS-485, Ethernet, trådløst.
- **Minne** og ev. **FPGA/ASIC** for spesialfunksjoner.
- **A/D-konvertering** fra sensorer og **D/A-konvertering** til aktuatorer.
- **Elektromekanisk backup og sikkerhet** (f.eks. nødstopp, watchdog).
- **Hjelpesystemer**: strømforsyning og kjøling.
- **Ytre miljø**: systemet påvirker omgivelsene gjennom aktuatorene og måler dem gjennom sensorene. Det er en lukket sløyfe.

## Byggern som eksempel

Ping-pong-maskinen fra labben er et **distribuert innbygd styresystem**:

```
Bruker ⇄ Node 1 (ATmega162 + IO-kort) ⇄ CAN ⇄ Node 2 (ATSAM3X8E) ⇄ Spillbrett (motor, servo, IR, solenoid)
```

| Arkitekturblokk | I Byggern |
|---|---|
| MCU | ATmega162 (Node 1), ATSAM3X8E (Node 2) |
| HMI | Joystick, knapper, touch og OLED på IO-kortet |
| Debug | RS-232 (MAX233) på Node 1, USB-UART (ATmega16U2) på Node 2, JTAG |
| Minne | Ekstern SRAM på parallellbussen |
| A/D | MAX156 (Node 1), intern ADC (Node 2, IR-sensor) |
| Kommunikasjon | CAN-buss mellom nodene, SPI lokalt |
| Aktuatorer | DC-motor (via DRV8871), servo, solenoid |
| Sensorer | Encoder, IR-fotodiode, joystick-potmetere |
| Strøm | 7805-regulator, labforsyning, buck-regulator for servo |

Hele labdelen gjennomgår systemet i detalj. Start med [L0 – Systemet som helhet](/lab/L0).

> [!LAB] Kobling til labben
> Arkitekturen over er grunnlaget for eksamensoppgavene «Lab block diagram node 1/node 2». De har kommet **hvert år 2022–2025**. Du skal kunne plassere komponentene riktig og avvise distraktorer som FLASH, EEPROM, DAC, CAN FILTER og BLUETOOTH.

## Historisk perspektiv (kort)

| År | Milepæl |
|---|---|
| Sent 1940-tall | *Whirlwind* (MIT), laget for å styre en flysimulator |
| 1960-tall | *Apollo Guidance Computer*: ~1 MHz, 2K RAM, 36K ROM, bygget av ca. 4100 NOR-porter. Kanskje den første moderne innbygde datamaskinen |
| 1971 | Intel 4004, den første «single-chip» mikroprosessoren (4-bit, 740 kHz) |
| 1974 | TI TMS1000, den første mikrokontrolleren (MCU) |
| 1970-tallet | Bil- og luftfartsindustrien tar i bruk mikroprosessorer og MCU-er |

> [!EKSAMEN] Eksamensrelevant oppsummering
> - Kjenn definisjonen: **dedikert oppgave, del av større system, datamaskinen er ikke formålet, ofte sanntidskrav**.
> - Kjenn forskjellen på open, embedded og deeply embedded.
> - Vær presis med kvantorer i «kryss av sanne»-oppgaver: *alltid*, *aldri*, *må* og *ingen* gjør påstanden usann i nesten alle tilfeller.
> - Kunne plassere Byggern-komponentene i et blokkdiagram.

```quiz
T01
```
