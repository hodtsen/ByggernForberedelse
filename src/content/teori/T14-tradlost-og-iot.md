---
id: T14
tittel: Trådløs kommunikasjon og IoT
kort: Modulasjon, IR og RC-5, ISM-bånd, spread spectrum, Wi-Fi, Bluetooth, ZigBee og LPWAN/IoT.
del: teori
nr: 14
lab: []
teori: [T13, T16]
kode: []
dokumenter: []
kilder:
  - "Forelesning 12 (s. 26–38), forelesning 13 (s. 1–45), forelesning 14 (s. 2–7) – Canvas"
---

> [!MAL] Læringsmål
> - Forklare hvordan digitale data overføres trådløst: bærebølge og modulasjon
> - Beskrive IR-kommunikasjon med RC-5 som eksempel
> - Forklare ISM-båndene og begrensningene der
> - Forklare spread spectrum (DSSS/FHSS) og bruke Shannon-Hartley
> - Sammenligne Wi-Fi, Bluetooth, ZigBee og LPWAN og velge teknologi ut fra krav

> [!EKSAMEN] Vekting
> Ikke testet i 2022–2025-settene, men undervist i tre forelesninger. Forvent eventuelt flervalg om egenskaper og avveiinger.

## Grunnlag: bærebølge og modulasjon

For å sende digitale data trådløst må **basisbåndsignalet** moduleres på en **bærebølge** (radio, lys eller lyd) uten at informasjonen går tapt (forelesning 13 s. 7). Tre egenskaper ved bærebølgen kan bære informasjon:
- **Amplitude** (ASK/OOK)
- **Frekvens** (FSK)
- **Fase** (PSK, f.eks. BPSK/QPSK)

Det finnes mange kombinasjoner, f.eks. QAM. Etter modulasjon ligger signalets effekt rundt bærefrekvensen i stedet for nær 0 Hz.

**Avveiinger (forelesning 13 s. 6):** rekkevidde, effekt, båndbredde og kostnad må balanseres mot kravene. I tillegg kommer sikkerhet, robusthet, interferens og sameksistens.

## Optisk / infrarød (IR)

| Fordeler | Ulemper |
|---|---|
| Lett å generere og motta (IR-LED, fotodiode/-transistor) | Okklusjon: krever fri sikt |
| Billige komponenter | Retningsavhengig |
| Robust mot EMI | Kort rekkevidde |
| Fleksible datarater (kbit/s–Gbit/s) | |
| Sikker (line-of-sight) | |

Typiske bølgelengder er 850 og 940 nm, med dagslysfilter.

**RC-5 (fjernkontroll):**
- 14 bit per pakke, **Manchester-koding**, 1 bit = 1778 µs (≈ 562 bit/s).
- Bitene **modulerer en 36 kHz bærebølge** med 25 % duty cycle. Mottakerens båndpassfilter skiller da signalet fra sollys og lamper.
- En pakke tar 24,9 ms og gjentas hvert 114 ms.

**IR-mottaker (f.eks. Vishay TSOP):** fotodiode → transimpedansforsterker → forsterker med AGC → **båndpassfilter (36 kHz)** → demodulator/integrator → Schmitt-trigger → digital utgang.

**IrDA:** standardisert protokollstakk for IR-dataoverføring. Den kan kobles til en UART, f.eks. MAX3100 (SPI-UART med IrDA-modus).

> [!LAB] Kobling til labben
> IR-målsensoren i labben er ikke datakommunikasjon. Den måler om en IR-stråle brytes. Analogt med filtrering mot fremmedlys bruker man der terskler og digitalt filter (se [T09](/teori/T09) og [L7](/lab/L7)).

## Radio: ISM-bånd

**ISM-båndene** (*Industrial, Scientific, Medical*) er lisensfrie frekvensbånd som er grunnlaget for de fleste trådløse standarder. I Europa er det blant annet **315 MHz, 433 MHz, 868 MHz, 2,4 GHz og 5,8 GHz**. Det er **restriksjoner på sendeeffekt og duty cycle**. Eksempel: 868 MHz-båndet tillater ≤ 14 dBm og ≤ 1 % airtime (forelesning 13 s. 14).

Enkle **radiomodemer** (smalbånd, FSK) brukes som «kabelerstatning»: punkt-til-punkt seriell overføring, fjernkontroll, adgangskontroll og telemetri.

## Spread spectrum

Spread spectrum dominerer i moderne trådløse nett: Wi-Fi, Bluetooth, GPS, 4G/5G, ZigBee og LoRa. Den gir
- robusthet mot multipath fading,
- robusthet mot interferens og jamming,
- robusthet mot avlytting,
- og mulighet for at mange brukere deler samme bånd.

> [!FORMEL] Shannon–Hartley
> $$C = B\cdot\log_2\left(1 + \frac{S}{N}\right)$$
> $C$ = kanalkapasitet [bit/s], $B$ = båndbredde [Hz], $S/N$ = signal-støy-forhold (lineært). For samme kapasitet kan man velge **høy SNR i smalt bånd** *eller* **lav SNR i bredt bånd**. Spread spectrum velger det siste, og signalet kan da ligge under støygulvet.

**Prinsipp (forelesning 13 s. 21):** senderen sprer signalets energi over et mye bredere frekvensbånd enn basisbåndet. Det gjøres med en høyfrekvent **pseudotilfeldig kodesekvens (PRN)** som bare sender og mottaker kjenner. For andre ser signalet ut som hvit støy. Mottakeren korrelerer med den samme PRN-koden og samler signalet igjen.

| Teknikk | Prinsipp |
|---|---|
| **DSSS** (*Direct Sequence*) | PRN-koden XOR-es direkte med databitene (chips). Fasemodulasjon (BPSK/QPSK). Prosesseringsgevinst f.eks. $10\log(7/1) \approx 8$ dB i forelesningens eksempel med 7 chips per bit |
| **FHSS** (*Frequency Hopping*) | PRN-koden bestemmer pseudotilfeldig hopping mellom bærefrekvenser. FSK-modulasjon |
| *Chirp* (CSS) | Frekvenssveip. Brukes i LoRa |

## Standarder

| | **Wi-Fi** (IEEE 802.11) | **Bluetooth** (klassisk) | **ZigBee** (IEEE 802.15.4) |
|---|---|---|---|
| Type | Trådløst LAN | WPAN, kort rekkevidde | Sensornett, hjemmeautomasjon |
| Modulasjon | 802.11b: DSSS | **FHSS**: 79 kanaler à 1 MHz, 1600 hopp/s (625 µs) | DSSS |
| Bånd | 2,4 GHz (og 5/6 GHz for nyere) | 2,4 GHz | 2,4 GHz (250 kbit/s, 16 kanaler), 868 MHz (20 kbit/s, 1 kanal), 915 MHz (40 kbit/s, 10 kanaler) |
| Rate | 802.11b: 1–11 Mbit/s → Wi-Fi 7: 20–40 Gbit/s | 0,7–2,1 Mbit/s (BT 2.1) | 20–250 kbit/s |
| Rekkevidde | ~100 m | ~10–100 m | 70–300 m |
| Topologi | Stjerne med aksesspunkt (≤ 32 klienter), peer-to-peer | Piconet / scatternet | **Mesh**, stjerne, cluster tree. Koordinator, FFD og RFD |
| Strøm / kompleksitet | Høy / svært kompleks | Middels | **Lav / enkel** (stakk ~2 % av BT, ~10 % effekt) |
| Noder | 32 per AP | 7 per master | 64 000 |

Bluetooth Low Energy (BLE) kom med BT 4/5 som en ZigBee-konkurrent. Wi-Fi HaLow (802.11ah, 900 MHz) er en lavenergi Wi-Fi-variant for IoT.

## Internet of Things (IoT)

«Ting» utstyres med **innebygde datamaskiner, sensorer, aktuatorer og kommunikasjon**. De integreres i prosesser, med andre ting og med mennesker for bedre styring, beslutninger, effektivitet og sikkerhet (forelesning 13/14). Det henger sammen med Industry 4.0, IIoT, cyber-physical systems og cloud.

**Muliggjørende teknologier:** lavenergi-MCU-er + trådløs kommunikasjon + Internett-protokoller. Den siste etappen er ofte trådløs.

| Kategori | Teknologier |
|---|---|
| Ultrakort / passiv | RFID, NFC |
| Kort rekkevidde, høy rate | Wi-Fi, Bluetooth/BLE, UWB |
| Lavenergi-mesh | ZigBee, Z-Wave, Thread (Matter) |
| Cellulær IoT | 4G/5G, 5G RedCap. Lavenergi: **NB-IoT, LTE-M** |
| Ikke-cellulær LPWAN | **LoRaWAN**, Sigfox, Wi-SUN, Wi-Fi HaLow, DECT NR+ |
| Global | Satellitt-IoT (NTN) |

**LoRaWAN-arkitektur:** endenoder → (radio, LoRa CSS) → gateways → nettverksserver → applikasjonsserver. Den har lang rekkevidde, svært lav effekt og lav datarate. Begrenset airtime gir få meldinger per døgn.

> [!TIPS] Valg av teknologi
> Kravene avgjør: **rekkevidde, datarate, effekt, sikkerhet, kompleksitet og kostnad/forretningsmodell** (forelesning 14 s. 4).
> - Batterisensor som sender ett tall i timen over 5 km gir LoRaWAN eller NB-IoT.
> - Trådløs headset gir Bluetooth.
> - Videostrøm gir Wi-Fi.

> [!EKSAMEN] Eksamensrelevant oppsummering
> - Modulasjon: amplitude, frekvens og fase. IR: billig og EMI-robust, men krever sikt. RC-5: Manchester og 36 kHz bærer.
> - ISM: lisensfritt, men begrenset effekt og duty cycle.
> - Shannon–Hartley: $C = B\log_2(1+S/N)$. Spread spectrum bytter båndbredde mot SNR. DSSS (XOR med PRN) og FHSS (frekvenshopp).
> - Wi-Fi (rate), Bluetooth (FHSS, piconet), ZigBee (lav effekt, mesh), LPWAN (lang rekkevidde, lav rate).

```quiz
T14
```
