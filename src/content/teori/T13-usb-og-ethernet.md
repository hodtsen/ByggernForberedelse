---
id: T13
tittel: USB og Ethernet
kort: USB-topologi, endepunkter og overføringstyper, pakker og transaksjoner, broer, samt Ethernet med CSMA/CD og svitsjing.
del: teori
nr: 13
lab: [L6]
teori: [T11, T12]
kode: []
dokumenter: [usb]
kilder:
  - "Forelesning 11 (s. 18–32), forelesning 12 (s. 3–25) – Canvas"
  - "USB in a Nutshell (C. Peacock, beyondlogic.org) – reading material"
  - "Labmanual v6.1.5 kap. 3.6.1, 3.6.6"
---

> [!MAL] Læringsmål
> - Beskrive USB-topologien, signalene og hastighetsklassene
> - Forklare endepunkter og de fire overføringstypene, og velge riktig type for en anvendelse
> - Beskrive en USB-transaksjon (token, data, handshake) og hvorfor USB er host-sentrisk
> - Forklare hvordan en MCU uten USB kan få USB (brokrets eller SPI-USB-kontroller)
> - Forklare CSMA/CD i Ethernet og sammenligne med CAN-arbitrering

> [!EKSAMEN] Vekting
> USB og Ethernet er ikke testet i 2022–2025-settene, men er pensum i forelesningene. Forvent eventuelt flervalg eller sant/usant.

## USB – Universal Serial Bus

### Utvikling, hastigheter og signaler
| Versjon | Hastighet |
|---|---|
| USB 1.x | Low Speed 1,5 Mbit/s, Full Speed 12 Mbit/s |
| USB 2.0 | High Speed 480 Mbit/s |
| USB 3.x | 5 / 10 / 20 Gbit/s |
| USB4 | 40 / 80 Gbit/s |

USB 2.0-kabelen har fire ledere: **VBUS** (5 V forsyning), **D+** og **D−** (differensielt data-par, halv dupleks) og **GND**. Enheten signaliserer hastigheten med en **pull-up på D+** (full/high speed) eller **D−** (low speed) (USB in a Nutshell). Kontaktene finnes som type A (mot host), type B (mot enhet), mini/micro og USB-C.

### Topologi: tiered star
- Én **host** i sentrum, med **huber** som forgreningspunkter i inntil 7 nivåer (*tiers*) og inntil 127 enheter (7-bit adresse).
- **USB er host-sentrisk:** *alle* transaksjoner startes av hosten med en **token-pakke**. En enhet kan aldri sende på eget initiativ. Det de kaller «interrupt»-overføringer er egentlig hyppig polling fra hosten.

### Kommunikasjonsmodell
Hver enhet har en **adresse** og et sett **endepunkter** (*endpoints*), som er buffere i enheten. Et endepunkt har nummer og retning (IN = til host, OUT = fra host). **Endepunkt 0** finnes alltid og brukes til kontroll og konfigurasjon. En logisk forbindelse mellom host og endepunkt kalles en *pipe*.

### De fire overføringstypene
| Type | Bruk | Garantier |
|---|---|---|
| **Control** | Enumerering, konfigurasjon, status (alltid EP0) | Feildeteksjon og ny sending |
| **Interrupt** | Små, enhetsinitierte meldinger (tastatur, mus) | **Garantert latens** (hosten poller med fast intervall) |
| **Bulk** | Store, sporadiske datamengder (filer, skrivere) | **Garantert levering**, men ingen båndbreddegaranti (bruker ledig kapasitet) |
| **Isochronous** | Tidskritisk strømming (lyd, video) | **Garantert båndbredde**, feildeteksjon, men **ingen ny sending** |

### Transaksjoner og pakker
En transaksjon består av: **Token-pakke** → (valgfri) **datapakke** → (valgfri) **handshake-pakke**.

| Pakke | Innhold | Sendes av |
|---|---|---|
| **Token:** IN, OUT, SETUP | SYNC, PID, ADDR (7 bit), ENDP (4 bit), CRC5 | Bare host |
| **SOF** (Start of Frame) | SYNC, PID, 11-bit rammenummer, CRC5 (hvert 1 ms ved full speed) | Host |
| **Data:** DATA0/DATA1 | SYNC, PID, 0–1023 byte, CRC16 (veksling DATA0/1 oppdager duplikater) | Host og enhet |
| **Handshake:** ACK, NAK, STALL | SYNC, PID | Host og enhet |

**Bulk-eksempel:** host sender IN-token → enheten svarer med DATA eller NAK (ingen data klare) eller STALL (feil) → host svarer ACK.

**Enumerering:** når en enhet kobles til, leser hosten **deskriptorene** via kontrolloverføringer på EP0 (device, configuration, interface, endpoint, string). Den tildeler så en adresse og velger konfigurasjon. Klassedrivere (HID, CDC, MSC) gjør at mange enheter fungerer uten egen driver.

### USB i innbygde systemer
- **MCU med innebygd USB** (SAM3X har USB 2.0 device/host, AT90USB1287).
- **Bro-kretser:** FTDI (FT232R: USB ↔ UART/RS-232/422/485) og **ATmega16U2 på Arduino Due**, som er en USB-til-UART-bro mot SAM3X sin UART på PA8/PA9 (labmanual 3.6.1). Den dukker opp som en virtuell COM-port.
- **SPI-USB-kontroller:** MAX3420E (USB 2.0 full speed device med EP0 control, EP1 OUT og EP2/EP3 IN bulk/interrupt) gir USB til en MCU som bare har SPI.

> [!LAB] I labben
> Node 2 sin printf går gjennom ATmega16U2 som USB-seriell bro. Bruk USB-porten **nærmest strømkontakten**. **DTR**-linjen er koblet til reset på SAM3X, så MCU-en resettes hver gang COM-porten åpnes i Windows (labmanual 3.6.6).

## Ethernet (LAN)

**IEEE 802-modellen:** datalinklaget deles i **LLC** (802.2) og **MAC**, og under ligger det fysiske laget. Varianter er 802.3 (CSMA/CD, «Ethernet»), 802.4 (token bus) og 802.5 (token ring).

### Klassisk Ethernet og CSMA/CD
Det opprinnelige Ethernet (Xerox/Intel/DEC, 1980) var en **delt koaksialbuss** med terminering (10BASE5 «thick», 10BASE2 «thin»). Tilgangen styres med **CSMA/CD** (*Carrier Sense Multiple Access with Collision Detection*):
1. Lytt om mediet er ledig (*carrier sense*). Vent hvis det er opptatt.
2. Send. Lytt samtidig etter kollisjon.
3. Ved kollisjon sendes et 48-bit **jam**-signal. Begge sendere avbryter.
4. Vent en tilfeldig tid. Med **binær eksponentiell backoff** velges R i 0 … 2^K − 1 (K = min(N, 10)) ganger 51,2 µs.
5. Prøv igjen, opptil 16 forsøk, ellers gis det opp.

**Konsekvens:** ved høy last blir det mange kollisjoner og **ikke-deterministiske forsinkelser**, som er problematisk for sikkerhetskritiske sanntidssystemer (forelesning 12 s. 22).

> [!OBS] CAN vs Ethernet (forelesning 12 s. 21: «How does this compare to CAN arbitration?»)
> CSMA/CD oppdager kollisjoner **destruktivt**: begge meldingene ødelegges og tid går tapt. CAN bruker bitvis **ikke-destruktiv** arbitrering. Vinneren fortsetter uten tap, og den høyest prioriterte meldingen får deterministisk latens.

### Svitsjet Ethernet
Moderne Ethernet bruker **svitsjer** i stjerne-av-stjerner-topologi. Hver port er sitt eget kollisjonsdomene, så det er **ingen delt medium og ingen kollisjoner** i full dupleks. Svitsjen lærer hvilke MAC-adresser som sitter på hvilke porter og sender rammen bare dit den skal. Varianter: 10BASE-T, Fast Ethernet (100 Mbit/s), Gigabit, 10 Gigabit … Industrielle varianter med sanntidsgarantier er EtherCAT, PROFINET og TSN.

**Ethernet i innbygde systemer:** frittstående kontrollere med MAC og PHY og SPI- eller buss-grensesnitt, f.eks. Microchip **LAN9250**, eller MCU-er med innebygd MAC (SAM3X har en EMAC).

> [!EKSAMEN] Eksamensrelevant oppsummering
> - USB: tiered star, host-sentrisk (all trafikk startes av host), endepunkter (EP0 = control).
> - Control, interrupt (garantert latens), bulk (garantert levering, ikke båndbredde) og isochronous (garantert båndbredde, ingen retransmisjon).
> - Transaksjon: token → data → handshake (ACK/NAK/STALL).
> - Ethernet CSMA/CD: destruktive kollisjoner og tilfeldig backoff gir ikke-deterministisk latens. CAN-arbitrering er ikke-destruktiv.

```quiz
T13
```
