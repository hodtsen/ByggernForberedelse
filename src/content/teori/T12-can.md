---
id: T12
tittel: CAN – Controller Area Network
kort: Egenskaper, fysisk lag, rammeformater, arbitrering, bit stuffing, feildeteksjon og feilinndeling, bit timing, MCP2515 og CAN på SAM3X.
del: teori
nr: 12
lab: [L5, L6]
teori: [T10, T02, T13]
kode: [C10, C16, C17, C23]
dokumenter: [can20b, mcp2515, mcp2551, sam3x, an228, an713, labmanual]
kilder:
  - "Forelesning 7 (s. 20–33), 8 (s. 1–24), 9 (s. 1–17), 12 (s. 21) – Canvas"
  - "Labforelesning 3 (s. 6–33) – Canvas"
  - "Labmanual v6.1.5 kap. 3.5–3.6"
  - "Bosch CAN Specification 2.0 Part B (reading material): message transfer, bit stuffing, error handling, fault confinement, bit timing"
  - "MCP2515-datablad DS21801G (ttk4155.github.io): kap. 3–5, 7, 10, 12"
  - "SAM3X-datablad 11057C kap. 40 (s. 1192–1240); handout-kode TTK4155/node2 can.c/can.h; TTK4155/lab-tools mcp2515.h"
  - "Eksamen H22 oppg. 14–16, H23 oppg. 10–11, H24 oppg. 7–8, H25 oppg. 8–9 (Canvas)"
---

> [!MAL] Læringsmål
> - Forklare hvorfor CAN er robust og egnet for distribuert sanntidsstyring
> - Forklare det fysiske laget: CANH/CANL, dominant og recessiv, terminering, transceiver og kontroller
> - Kjenne feltene i en CAN-ramme (standard og utvidet) og **beregne rammelengder og meldingsrater**
> - Bestemme **rekkefølgen i arbitrering** ut fra meldings-ID-er
> - **Plassere stuff-bit** i en bitstrøm og forklare hvorfor de finnes
> - Forklare feildeteksjon, error frames og tilstandene error active, error passive og bus-off
> - Sette opp **bit timing** som matcher mellom MCP2515 (Node 1) og SAM3X (Node 2)
> - Bruke MCP2515 over SPI og CAN-kontrolleren i SAM3X

> [!EKSAMEN] Høyest prioritet
> CAN har kommet på **alle eksamener 2022–2025**: arbitreringsrekkefølge hvert år, rammedekoding med stuff-bit (H23, H24), sant/usant om egenskaper (H22) og beregninger med spesifikasjonen som vedlegg (H25). LL3 kaller CAN «hardest part of the project».

## Hva er CAN?

CAN (*Controller Area Network*) er utviklet av **Bosch** for kjøretøy. I dag brukes protokollen i alle slags distribuerte styresystemer, og det selges i størrelsesorden $10^9$ CAN-noder hvert år. Den definerer deler av **det fysiske laget og datalinklaget** i OSI-modellen (forelesning 8 s. 3–4).

| Egenskap | Betydning |
|---|---|
| **Multi-master** | Alle noder kan starte en sending når bussen er ledig |
| **Broadcast, innholdsadressert** | Meldinger har en **identifikator (ID)** som sier *hva* meldingen inneholder. **Noder har ingen adresse.** Alle noder mottar alle meldinger og filtrerer selv |
| **ID = prioritet** | Lavest ID vinner arbitreringen |
| **Ikke-destruktiv arbitrering** | Kollisjoner løses bit for bit uten tidstap for vinneren |
| **Datakonsistens** | En melding mottas av **alle eller ingen**. Error frames sørger for dette |
| **Robusthet** | Omfattende feildeteksjon (5 mekanismer) og automatisk ny sending |
| **Feilinndeling** (*fault confinement*) | En feilende node kobler seg til slutt fra bussen (bus-off) |
| **Sanntidsvennlig** | Korte meldinger (≤ 8 byte), prioritet og forutsigbar latens for høy prioritet |
| **Hastighet/avstand** | 1 Mbit/s ved ca. 40 m og 40 kbit/s ved ca. 1000 m |

**OSI-kartlegging (forelesning 8 s. 4):**
- **LLC:** akseptfiltrering, overload-varsling, gjenoppretting.
- **MAC:** innkapsling, koding (stuffing), arbitrering, feildeteksjon og -signalering, ACK, serialisering.
- **Fysisk lag:** bitkoding, bit timing, synkronisering.
- En **supervisor** sørger for feilinndeling og håndtering av bussfeil.

## Det fysiske laget

**Topologi (ISO 11898-2, high-speed CAN):** en lineær buss med to ledninger, **CANH og CANL** (tvunnet par), og **120 Ω terminering i hver ende**. Til sammen gir det 60 Ω mellom linjene (forelesning 8 s. 5).

| Busstilstand | Logisk verdi | CANH | CANL | Differanse |
|---|---|---|---|---|
| **Recessiv** | **1** | ≈ 2,5 V | ≈ 2,5 V | ≈ 0 V |
| **Dominant** | **0** | ≈ 3,5 V | ≈ 1,5 V | ≈ 2 V |

(LL3 s. 8.) Hvis én node sender dominant, blir bussen dominant uansett hva de andre sender. Det er en **wired-AND**-oppførsel, med 0 som «vinner». Det er grunnlaget for både arbitrering og ACK.

**Hver node har:**
- en **CAN-kontroller**, som implementerer protokollen: rammer, arbitrering, CRC, stuffing, feil og buffere. I labben er det **MCP2515** på Node 1 (standalone med SPI) og den **integrerte CAN0** i SAM3X på Node 2. Andre MCU-er med innebygd CAN er AT90CAN128 og STM32.
- en **CAN-transceiver**, som omformer mellom kontrollerens logiske TX/RX og de differensielle bussnivåene. Den detekterer linjefeil og beskytter mot transienter. I labben er det **MCP2551** på Node 1 og **MCP2562** på shieldet (drop-in-erstatning).

> [!LAB] Kobling i labben
> Node 1: ATmega162 ↔ (SPI) ↔ MCP2515 ↔ (TXCAN/RXCAN) ↔ MCP2551 ↔ CANH/CANL. Node 2: CANH/CANL ↔ MCP2562 ↔ CANTX0/CANRX0 (PA0/PA1) ↔ SAM3X.
> - **Terminer begge ender:** CAN_TERM-jumperen på shieldet og 120 Ω på breadboardet.
> - Bruk **22 kΩ fra Rs til GND** på MCP2551 for å begrense slew rate.
> - Les **AN228** («A CAN Physical Layer Discussion»).

## Rammeformater og -typer

To **formater** (forelesning 8 s. 6):
- **Standard:** 11-bit identifikator (CAN 2.0A).
- **Utvidet** (*extended*): 29-bit identifikator (CAN 2.0B).

Fire **rammetyper**:
- **DATA FRAME:** sender data.
- **REMOTE FRAME:** ber om data med en bestemt ID (RTR recessiv, ingen data).
- **ERROR FRAME:** signaliserer en bussfeil.
- **OVERLOAD FRAME:** gir ekstra tid mellom rammer.

### Feltene i en standard dataramme

| Felt | Bit | Innhold |
|---|---|---|
| **SOF** | 1 | Start of frame, alltid dominant. Gir hard synkronisering |
| **Arbitreringsfelt** | 12 | 11-bit ID (ID10 først) + **RTR** (dominant i dataramme, recessiv i remote frame) |
| **Kontrollfelt** | 6 | **IDE** (dominant = standard), r0, **DLC** (4 bit, 0–8 databyte) |
| **Datafelt** | 0–64 | 0–8 byte |
| **CRC-felt** | 16 | 15-bit CRC + CRC delimiter (recessiv) |
| **ACK-felt** | 2 | ACK slot + ACK delimiter |
| **EOF** | 7 | End of frame, 7 recessive |
| *(Intermission)* | 3 | Interframe space før neste ramme |

**Utvidet format:** arbitreringsfeltet er 11-bit base-ID, **SRR** (recessiv), **IDE** (recessiv), 18-bit utvidet ID og RTR, til sammen **32 bit**. Kontrollfeltet er r1, r0 og DLC.

> [!FORMEL] Rammelengde (uten stuff-bit)
> $$L_{std} = 1 + 12 + 6 + 8N + 16 + 2 + 7 = 44 + 8N \qquad L_{ext} = 64 + 8N$$
> $N$ = antall databyte (0–8). Maks standard dataramme = **108 bit**. Med 3 bit intermission blir det 111 bit per melding.
>
> DLC kan ha **9 gyldige lengder** (0–8 byte) i CAN 2.0B. Påstanden «CAN message payloads can have one of nine different lengths» er **sann** (H22).

**Eksempel (H25 oppg. 9):**
- Maks meldinger per sekund ved 1 Mbit/s: $10^6/(108+3) = 9009$ meldinger/s.
- En reguleringssløyfe som bruker 350 µs på beregning og sender en melding på 112 bit ved 125 kbit/s, trenger $112/125\,000 = 896$ µs til sendingen. Total sløyfetid er $896 + 350 = 1246$ µs, som gir maks **802 Hz**.

```widget
canframe
```

### RTR, IDE og SRR i arbitreringen
- **RTR er dominant i dataramme.** En dataramme vinner derfor over en remote frame med samme ID.
- **IDE er dominant for standard.** En standardramme vinner over en utvidet ramme med samme 11 første bit.
- **SRR er alltid recessiv.** Den står på RTR-plassen i utvidede rammer.

## Arbitrering

Når bussen er ledig, kan flere noder starte samtidig. Alle sender ID-en sin **bit for bit (MSB først)** og **leser samtidig bussen**. Dominant (0) overstyrer recessiv (1). En node som sender **recessiv, men leser dominant, har tapt**. Den slutter å sende og blir mottaker. Vinneren merker ingenting og fortsetter uten forsinkelse (**ikke-destruktiv bitvis arbitrering**). Taperne prøver automatisk på nytt når bussen blir ledig.

> [!FORMEL] Regel
> **Lavest numerisk ID vinner** («most dominant»). Ved flere samtidige meldinger sendes de i **stigende ID-rekkefølge**, så lenge hver node prøver på nytt etterpå.
>
> **Ingen preemption:** en ramme som allerede er i gang (etter arbitreringsfeltet), avbrytes aldri. En node som starter etter at en annen har begynt, må vente selv om ID-en er lavere.

**Eksempler fra eksamen:**

| År | ID-er | Rekkefølge |
|---|---|---|
| H25 | A 0x0AB, B 0x1CD, C 0x0FE, D 0x1BD | **A C D B** |
| H24 | A 0x0DA, B 0x1BA, C 0x1DA, D 0x0CE, E 0x0AF | **E D A B C** |
| H23 | A 0x0AB, B 0x0BC, C 0x0CD, D 0x0AF | **A D B C** |
| H22 | A 0x1F1 (har allerede sendt 5 bit), B 0x10E, C 0x10F, D 0x0FF | **A D B C** (A er i gang og fullfører) |

Ingen meldinger går tapt på grunn av kollisjon. Svaralternativer som «bare A blir sendt» eller «bufferdybden avgjør» er feil.

```widget
canarb
```

> [!OBS] Sammenligning med Ethernet (CSMA/CD)
> I klassisk Ethernet (forelesning 12) er kollisjoner **destruktive**: begge sendere avbryter, venter tilfeldig tid (binær eksponentiell backoff) og prøver igjen. Latensen er derfor ikke-deterministisk. CAN sin bitvise arbitrering gir forutsigbar latens for høyprioritetsmeldinger. Det er en viktig grunn til at CAN brukes i sanntidsstyring.

> [!OBS] Fra eksamen H22 (CAN properties)
> - «A CAN node with low numerical address will always send messages with higher priority» er **usant**. Noder har ingen adresse. Det er **meldings-ID-en** som gir prioritet.
> - «At least one CAN node (the network coordinator) will keep track of the addresses of all nodes» er **usant**. Det finnes ingen koordinator.
> - «A CAN node uses the clock signal of the bus line to synchronise communication» er **usant**. CAN har ingen klokkelinje. Nodene synkroniserer på flanker i datastrømmen.
> - «The concept of recessive and dominant bus states make CAN bus able to resolve bus conflicts without delaying transmissions» er **sant**.
> - «A corrupted CAN node may block communication, but will eventually disconnect itself» er **sant** (bus-off).
> - «A CAN node entering the error active state must immediately terminate sending» er **usant**. Error active er normaltilstanden.
> - «A CAN message is either accepted or rejected by all nodes» er **sant** (konsistens).

## Bit stuffing

CAN bruker **NRZ-koding**, der en lang rekke like bit ikke gir noen flanker. Mottakerne trenger flanker for å resynkronisere klokkene sine. Derfor gjelder denne regelen: **etter 5 påfølgende like bit setter senderen inn ett bit med motsatt verdi** (*stuff bit*), og mottakeren fjerner det (destuffing).

- Gjelder fra **SOF til og med CRC-sekvensen**.
- **CRC delimiter, ACK-felt og EOF stuffes ikke** (fast form).
- Stuff-bitet teller med i neste rekke. Etter `00000` kommer stuff-bit `1`, og hvis de neste fire bitene er `1111`, blir det fem enere på rad (inkludert stuff-bitet) og et nytt stuff-bit `0`.
- **6 like bit på rad** i et stuffet felt er en **stuff error**. Det utnyttes bevisst av error flag (6 dominante bit).

> [!FORMEL] Slik finner du stuff-bit (eksamensformat)
> 1. Start på SOF (posisjon 0) og tell like bit på rad.
> 2. Når du har talt **5 like**, settes et stuff-bit inn **etter** det 5. bitet. Gjelder oppgaven den *ustuffede* strømmen, oppgis posisjonen til det 5. bitet (H24-formulering: «positions AFTER which»).
> 3. Start ny telling. **Stuff-bitet er første bit i neste rekke.**
> 4. Stopp etter CRC-sekvensen.
>
> Vanlige feil (H24-sensur): å glemme å telle med SOF, og å oppgi posisjonen +1.

```widget
canstuff
```

## Feildeteksjon og error frames

Alle noder overvåker bussen kontinuerlig for **fem feiltyper** (forelesning 8 s. 12, CAN 2.0B):

| Feil | Oppdages av | Når |
|---|---|---|
| **Bit error** | Senderen | Leser en annen verdi enn den sendte, utenom arbitrering og ACK-slot |
| **Stuff error** | Mottakere | 6 like bit i et stuffet felt |
| **CRC error** | Mottakere | Beregnet CRC ≠ mottatt CRC |
| **Form error** | Alle | Et felt med fast form (delimiter, EOF) har ulovlig verdi |
| **ACK error** | Senderen | Ingen node satte ACK-slot dominant |

**ACK:** senderen sender ACK-slot recessiv. **Alle** mottakere som har mottatt rammen korrekt, overskriver den med dominant. ACK betyr altså «minst én node mottok riktig». Feil hos andre noder signaliseres med error frame.

> [!LAB] I labben
> I normal modus lykkes en sending **aldri** uten at minst én annen node kan kvittere (labmanual 3.6.6). En enslig MCP2515 får ACK error og prøver på nytt i det uendelige. Bruk derfor **loopback-modus** for å teste alene (øving 5).

**Error frame:**
- **Error flag:** 6 dominante bit fra en error active node. Det bryter stuffing-regelen med vilje, så alle andre noder også oppdager feil og sender sine flagg (*echo*).
- **Error delimiter:** 8 recessive bit.
- Alle noder **forkaster** den pågående meldingen, og senderen **sender automatisk på nytt**.

Sannsynligheten for en uoppdaget feilmelding er ca. *feilrate × 4,7·10⁻¹¹* (forelesning 8 s. 12).

## Feilinndeling (fault confinement)

Hver node har en **TEC** (*Transmit Error Counter*) og en **REC** (*Receive Error Counter*). Feil øker tellerne mest for senderen, med typisk +8, og vellykkede overføringer teller dem ned (CAN 2.0B kap. 8).

| Tilstand | Betingelse | Oppførsel |
|---|---|---|
| **Error active** | TEC < 128 og REC < 128 | Normal drift. Sender aktive error flags (dominante) |
| **Error passive** | TEC > 127 eller REC > 127 | Sender bare passive error flags (recessive) og må vente ekstra før ny sending |
| **Bus-off** | TEC > 255 | Deltar ikke på bussen. Tilbake til error active etter **128 forekomster av 11 påfølgende recessive bit** (og reset/forespørsel) |

En node med feil (f.eks. ødelagt transceiver) kan altså forstyrre bussen en stund, men kobler seg til slutt fra.

```widget
canfeil
```

## Bit timing

CAN er asynkron. Hver node har sin egen oscillator og må synkronisere seg på flankene i datastrømmen. **Én bit-tid** deles i segmenter av **tidskvanta (TQ)** (labmanual 3.6.4, LL3 s. 11, CAN 2.0B kap. 10):

| Segment | Lengde | Funksjon |
|---|---|---|
| **SYNC_SEG** | 1 TQ | Flanken forventes her |
| **PROP_SEG** | 1–8 TQ | Kompenserer for fysisk forsinkelse på bussen (2 × kabel + transceivere) |
| **PHASE_SEG1** | 1–8 TQ | Kan forlenges ved resynkronisering |
| *Samplingspunkt* | | **Mellom PHASE_SEG1 og PHASE_SEG2** |
| **PHASE_SEG2** | max(PS1, IPT) | Kan forkortes ved resynkronisering. IPT = 2 TQ på MCP2515 |

- Totalt 8–25 TQ per bit.
- **SJW** (*Synchronization Jump Width*) er hvor mye PS1/PS2 kan justeres ved resynkronisering, 1–4 TQ.
- **Hard synkronisering** skjer på SOF-flanken. **Resynkronisering** skjer på recessiv → dominant-flanker underveis.

> [!FORMEL] Bitrate
> $$t_{bit} = (1 + \text{PROP} + \text{PS1} + \text{PS2})\cdot T_Q \qquad \text{bitrate} = 1/t_{bit}$$
> $$\text{Samplingspunkt} = \frac{1 + \text{PROP} + \text{PS1}}{1 + \text{PROP} + \text{PS1} + \text{PS2}}$$

> [!OBS] «A lot of students get this wrong» (LL3)
> **Alle noder må ha samme TQ-lengde og samme antall TQ i hvert segment.** Bitraten alene er ikke nok. Ulikt samplingspunkt kan gi feil som bare dukker opp av og til.

### MCP2515 (Node 1)
- $T_Q = 2\cdot(\text{BRP}+1)/F_{OSC}$. **$F_{OSC}$ = 16 MHz-krystall** på MCP2515 (labmanual 3.6.6).
- **CNF1** (0x2A): SJW[7:6], BRP[5:0].
- **CNF2** (0x29): BTLMODE[7], SAM[6], PHSEG1[5:3], PRSEG[2:0].
- **CNF3** (0x28): SOF[7], WAKFIL[6], PHSEG2[2:0].
- Feltverdi = antall TQ − 1. Med BTLMODE = 1 bestemmes PS2 av PHSEG2.
- Krav: PROP + PS1 ≥ PS2, PS2 > SJW og PS2 ≥ 2 TQ.
- **CNF-registrene kan bare skrives i konfigurasjonsmodus**, og rekkefølgen kan ha betydning (labmanual-tips).

### SAM3X CAN_BR (Node 2)
**CAN_BR**: PHASE2[2:0], PHASE1[6:4], PROPAG[10:8], SJW[13:12], BRP[22:16], SMP[24]. $t_{CSC} = (\text{BRP}+1)/\text{MCK}$ og segment = $t_{CSC}\cdot(\text{felt}+1)$. PHASE2 ≠ 0 og BRP ≠ 0 (DS3X s. 1223–1224).

### Eksempel – 125 kbit/s med 16 TQ og samplingspunkt 87,5 %
| | TQ | MCP2515 (16 MHz) | SAM3X (84 MHz) |
|---|---|---|---|
| TQ = 0,5 µs | | BRP = 3 ($2\cdot4/16$ MHz) | BRP = 41 ($42/84$ MHz) |
| SYNC | 1 | – | – |
| PROP | 7 | PRSEG = 6 | PROPAG = 6 |
| PS1 | 6 | PHSEG1 = 5 | PHASE1 = 5 |
| PS2 | 2 | PHSEG2 = 1 (BTLMODE = 1) | PHASE2 = 1 |
| SJW | 1 | SJW = 0 | SJW = 0 |
| **Register** | | CNF1 = 0x03, CNF2 = 0xAE, CNF3 = 0x01 | CAN_BR = 0x00290651 |

$t_{bit} = 16\cdot0{,}5\ \mu s = 8\ \mu s$ gir **125 kbit/s**.

> [!OBS] Handout-koden for Node 2
> `struct CanInit` i handout-filen `can.h` har bitfeltene i rekkefølgen `phase2:4, propag:4, phase1:4`. Det betyr at **`propag` havner i PHASE1-feltet og `phase1` i PROPAG-feltet** i CAN_BR. Siden både PROPAG og PHASE1 ligger *før* samplingspunktet, blir bitlengden og samplingspunktet likevel riktige. Det er verdt å vite hvis du blir spurt om registerverdiene.

```widget
canbittiming
```

## MCP2515 – CAN-kontroller med SPI

En **frittstående CAN-kontroller** som i praksis er en egen liten MCU. Den trenger **klokke (egen krystall), reset og forsyning** (labmanual 3.5.2). Den implementerer datalinklaget og har 3 sendebuffere, 2 mottaksbuffere, filtre og masker, og en INT-utgang.

### SPI-instruksjoner (DS21801G tabell 12-1)
| Instruksjon | Byte | Format |
|---|---|---|
| RESET | 0xC0 | Setter konfigurasjonsmodus |
| READ | 0x03 | + adresse → data ut (fortsetter sekvensielt så lenge /CS er lav) |
| READ RX BUFFER | 0x90 / 0x92 / 0x94 / 0x96 | Les RXB0/RXB1 fra SIDH eller D0. Flagget RXnIF slettes når /CS går høy |
| WRITE | 0x02 | + adresse + data |
| LOAD TX BUFFER | 0x40–0x45 | Skriv TXB0–2 fra SIDH eller D0 |
| RTS | 0x80 \| nnn | Request to send for TXB0 (0x81), TXB1 (0x82), TXB2 (0x84), alle (0x87) |
| READ STATUS | 0xA0 | Rask status: RXnIF, TXnIF og TXREQ-bit |
| RX STATUS | 0xB0 | Mottaksstatus og filtertreff |
| BIT MODIFY | 0x05 | + adresse + maske + data. Endrer bare bitene i masken (ikke tilgjengelig for alle registre) |

```c
uint8_t mcp2515_read(uint8_t address) {          // LL3 s. 21
    PORTB &= ~(1 << CAN_CS);                     // velg MCP2515
    SPI_Transfer(MCP_READ);                      // 0x03
    SPI_Transfer(address);
    uint8_t result = SPI_Transfer(0x00);         // dummy byte for å lese
    PORTB |= (1 << CAN_CS);
    return result;
}

void mcp2515_bit_modify(uint8_t addr, uint8_t mask, uint8_t data) {
    PORTB &= ~(1 << CAN_CS);
    SPI_Transfer(MCP_BITMOD);                    // 0x05
    SPI_Transfer(addr);
    SPI_Transfer(mask);
    SPI_Transfer(data);
    PORTB |= (1 << CAN_CS);
}
```

### Moduser (CANCTRL.REQOP[7:5], status i CANSTAT.OPMOD[7:5])
| REQOP | Modus |
|---|---|
| 000 | **Normal** |
| 001 | Sleep |
| 010 | **Loopback**: sender internt til seg selv, ingenting på bussen. Brukes til test i øving 5 |
| 011 | Listen-only |
| 100 | **Configuration**. Settes automatisk etter reset. Påkrevd for å skrive CNF, filtre og masker |

«CAN controller mode ≠ SPI mode» (LL3).

### Sende og motta (LL3 s. 18)
**Sending:**
1. Skriv ID: `TXBnSIDH` = ID[10:3] og `TXBnSIDL` bit 7:5 = ID[2:0] (EXIDE = 0 for standard).
2. Skriv lengde: `TXBnDLC`.
3. Skriv data: `TXBnD0`–`D7`.
4. **Request to send:** RTS-instruksjon, eller sett `TXREQ` i `TXBnCTRL`.

**Mottak:**
1. Vent på INT-pinnen (`CANINTE.RX0IE`) eller poll `CANINTF.RX0IF`.
2. Les `RXBnSIDH/SIDL`, `RXBnDLC` og data.
3. Slett `RX0IF` med BIT MODIFY slik at bufferen frigjøres.

**Registeradresser:** CANSTAT 0x0E, CANCTRL 0x0F, CNF3/2/1 0x28/0x29/0x2A, CANINTE 0x2B, CANINTF 0x2C, TXB0CTRL 0x30 (SIDH 0x31, SIDL 0x32, DLC 0x35, D0 0x36), RXB0CTRL 0x60 (SIDH 0x61, SIDL 0x62, DLC 0x65, D0 0x66). Kilde: lab-tools `mcp2515.h` og DS21801G.

**CANINTE/CANINTF** (bit 7 → 0): MERR · WAK · ERR · TX2 · TX1 · TX0 · RX1 · RX0.

### Masker og filtre
Siden alle meldinger kringkastes, avgjør hver node selv hva den tar imot. **Masken** sier hvilke ID-bit som skal sammenlignes (1 = sammenlign, 0 = don't care). **Filteret** sier hvilken verdi de bitene må ha (LL3 s. 12, MCP2515 tabell 4-2). Med maske 0 aksepteres alt. Handout-koden på SAM3X setter `CAN_MAM = 0`.

### Selvtest ved init (LL3 s. 22)
```c
mcp2515_reset();
uint8_t v = mcp2515_read(MCP_CANSTAT);
if ((v & MODE_MASK) != MODE_CONFIG) { printf("MCP2515 not in config mode!\n"); }
```

## CAN på SAM3X (Node 2)

SAM3X har to integrerte CAN-kontrollere (CAN0/CAN1) med **8 mailboxer** hver (DS3X kap. 40). Handout-koden (`can.c`) gjør dette:
1. Velger periferi A for PA0/PA1 og frigjør pinnene fra PIO (`PIO_ABSR`, `PIO_PDR`).
2. Slår på klokken i PMC (PID 43 → `PMC_PCER1`).
3. Skriver bit timing: `CAN0->CAN_BR = init.reg`.
4. Mailbox 0 = sending (`CAN_MMR = MOT_MB_TX`) og mailbox 1 = mottak (`MOT_MB_RX`, `CAN_MAM = 0` aksepterer alt).
5. Valgfritt: interrupt ved mottak (`CAN_IER`, `NVIC_EnableIRQ(ID_CAN0)`, `CAN0_Handler`).
6. Slår på kontrolleren: `CAN_MR |= CAN_MR_CANEN`.

**Sending:** vent på `CAN_MSR.MRDY`, skriv `CAN_MID` (ID), `CAN_MDL`/`CAN_MDH` (data) og `CAN_MCR` (DLC + `MTCR`). **Mottak:** sjekk `MRDY`, les ID, DLC og data, og arm mailboxen på nytt.

## Meldingsdesign

- **ID = prioritet:** gi de mest tidskritiske meldingene lavest ID, f.eks. etter tidsfrist (forelesning 8 s. 6). Eksempler er nødstopp og regulatordata.
- To noder må **aldri** sende datarammer med **samme ID** samtidig. Det gir feil når arbitreringen ikke skiller dem.
- Maks 8 byte per melding. Store data deles på flere ID-er (H25 oppg. 13: temperatur og trykk på hver sin ID).
- **Begrens senderaten med en timer** (LL3), f.eks. joystick-posisjon med 20–50 Hz. Ellers kan bussen eller mottakerbufferne oversvømmes.

## Videreutviklinger og høyere protokoller

| Protokoll | Egenskap |
|---|---|
| **CAN FD** | Inntil 64 byte data og høyere bitrate i datafasen. Kan sameksistere med vanlige noder |
| **CAN XL** | ISO 2024, inntil 2 kB data, 20 Mbit/s |
| **TTCAN** | Tidsstyrt: global synkronisering (tidsmaster) og deterministisk tildeling |
| **LIN** | Enkel «lav-CAN»: én tråd, master/slave (1+15), UART-basert, 20 kbit/s |
| Høyere lag | CANopen, DeviceNet, SAE J1939 (kjøretøy), NMEA 2000 (maritimt), CANaerospace, MilCAN |

**CANaerospace** (forelesning 8 s. 17–21) deler ID-rommet i kanaler med ulik prioritet: nødmeldinger 0–127 med høyest prioritet, deretter node service, brukerdefinerte og normale meldinger. Den definerer et eget meldingsformat med node-ID, datatype, servicekode og meldingskode i databytene.

> [!EKSAMEN] Eksamensrelevant oppsummering
> - Dominant = 0 vinner over recessiv = 1. Lavest ID vinner. Ingen preemption. Ingen nodeadresser.
> - Standard dataramme $44 + 8N$ bit (maks 108). Utvidet $64 + 8N$. + 3 bit intermission.
> - Stuffing: etter 5 like bit kommer et motsatt bit. Gjelder SOF–CRC. Stuff-bitet teller med i neste rekke.
> - 5 feiltyper → error frame → ny sending. TEC/REC: error active, error passive (> 127), bus-off (TEC > 255).
> - Bit timing: Sync + Prop + PS1 + PS2. Samme TQ og samme segmenter i alle noder. MCP2515: $T_Q = 2(\text{BRP}+1)/F_{OSC}$.
> - Kontroller = protokoll. Transceiver = fysisk lag. 120 Ω i begge ender.

```quiz
T12
```
