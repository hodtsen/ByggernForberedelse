---
id: L9
tittel: Helhet, designvalg og feilsøking
kort: Programvarearkitektur og tidsplanlegging for hele spillet, designvalg du må kunne begrunne, en feilsøkingsmatrise for alle øvingene og øvingsspørsmål til muntlig og eksamen.
del: lab
nr: 9
teori: [T16, T07, T08, T12]
kode: [F01, F02, F03, F04, F05, F06, F07, F08, F09, F10]
dokumenter: [labmanual]
kilder:
  - "Labmanual v6.1.5 kap. 2.1.10, 2.2.1, 3.1–3.9"
  - "Labforelesning 1–4"
  - "Forelesning 14 (eksamensinfo)"
---

> [!MAL] Læringsmål
> - Beskrive hele systemets programvarearkitektur og tidsoppførsel
> - Begrunne de viktigste design- og komponentvalgene
> - Diagnostisere typiske feil systematisk ut fra symptomer

## Arkitektur for hele spillet

### Node 1 – tilstandsmaskin
```
        ┌──────────┐  velg «Spill»  ┌──────────┐  mål mottatt   ┌───────────┐
oppstart│  MENY    │ ─────────────▶ │  SPILL   │ ─────────────▶ │ GAME OVER │
───────▶│ (OLED)   │ ◀───────────── │ (CAN tx) │                │ (score)   │
        └──────────┘   tilbake      └──────────┘                └─────┬─────┘
              ▲                                                       │ knapp
              └───────────────────────────────────────────────────────┘
```
- **Hovedløkke med flagg:** timer-ISR-er setter flagg (`volatile`). Hovedløkken utfører arbeidet: les joystick → send CAN (f.eks. 50 Hz), og oppdater OLED (f.eks. 30 Hz).
- **CAN-mottak:** MCP2515 /INT setter et flagg, og hovedløkken leser bufferen. Det unngår SPI-konflikt med OLED/IO i ISR.

### Node 2 – flerrate-system
| Oppgave | Rate | Utløser |
|---|---|---|
| PI-regulator | 100 Hz (fast T) | TC0 RC-interrupt → flagg |
| Servo-oppdatering | Ved ny CAN-melding | CAN0-interrupt / `can_rx` |
| IR-filter og målteller | 1 kHz eller freerun + periodisk lesing | Timer |
| Solenoid-puls | Hendelse + tidsavbrudd | Knappemelding + tidsstempel |
| Statusmelding (mål) | Ved hendelse | CAN-tx til Node 1 |

> [!TIPS] Regel for ISR-er
> Korte ISR-er som bare setter flagg eller kopierer data, og arbeid i hovedløkken. Data som deles mellom ISR og hovedløkke skal være `volatile`, og variabler over 8 bit (på AVR) må leses atomisk. Se [T07](/teori/T07).

## Designvalg du må kunne begrunne
| Valg | Begrunnelse |
|---|---|
| Krystall 4,9152 MHz | 0 % baudfeil ved standard baudrater (heltallig UBRR) |
| Multiplekset buss + latch | Sparer pinner. ALE og latch demultiplekser AD0–7 |
| Partiell dekoding på A11 | Enkel logikk (ingen eller få porter), men adresserom går tapt |
| JTAG-maskering (XMM2) | Debug-porten og høye adresselinjer deler PORTC |
| `volatile` på XMEM-pekere | Hindrer at kompilatoren optimaliserer bort bussaksesser |
| Lagdelte drivere | Gjenbruk av SPI. Testbarhet. CAN-laget kan flyttes til Node 2 |
| MCP2515 + MCP2551 på Node 1 | ATmega162 mangler CAN. Kontroller = protokoll, transceiver = fysisk lag |
| Samme bit-timing | Ellers sampler nodene på ulike steder og får feilrammer |
| 120 Ω i begge ender | Linjeimpedans, hindrer refleksjoner |
| PWM-periferien for servo | Jevnt signal, lite oppsett. TC ga hakking |
| Programvaregrenser 0,9–2,1 ms | Beskytter servoen mot feil i input |
| Op-amp på IR | Skalerer til 0–3,3 V. Lav kildeimpedans mot ADC |
| Filter + hysterese + dødtid | Robust måldeteksjon på støyende signal |
| Maskinvare-QDEC (TC2) | Ingen tapte pulser og ingen CPU-last |
| Timer-drevet PI | Konstant T er nødvendig for I- (og D-) leddet |
| Fast decay på motordriveren | Gjør I-leddet nødvendig (bevisst valgt i shieldet) |
| Relé + transistor + diode | MCU-pinnen kan ikke drive spolen. Dioden tar induktiv spenningstopp |

## Feilsøkingsmatrise
| Øving | Symptom | Sjekk først |
|---|---|---|
| 1 | Ingen kontakt med MCU | Forsyning 5 V, krystall på XTAL2 (skop), JTAG-kobling, fuses |
| 1 | Søppel på terminalen | F_CPU, UBRR, CKDIV8, RX/TX-krysning |
| 2 | JTAG faller ut etter `xmem_init` | XMM2 i SFIOR |
| 2 | SRAM-feil | Feilmønsteret: alle (CS), systematisk (adresselinje), tilfeldig (støy, avkobling, ALE) |
| 3 | ADC gir konstant verdi | `volatile`, CLK fra timer, MODE, antall RD-pulser |
| 4 | OLED svart | AF, DISP_RES, D/C, CS |
| 4 | IO-board gir tull | 40 µs/2 µs, IO_CS, SPI-modus |
| 5 | MCP2515-selvtest feiler | SPI-modus, CS, 16 MHz-krystall |
| 6 | `can_tx` henger | ACK (normal modus på begge), terminering, bit-timing |
| 6 | Node 2 resetter | WDT |
| 7 | Servo summer i endestopp | Pulsbredde og polaritet (skop!) |
| 7 | Falske mål | Hysterese, dødtid, fremmedlys |
| 8 | Regulator svinger | Fortegn, $K_p$, windup |
| 8 | Reset ved slag | Flyback-diode, forsyning, avkobling |

Den generelle rekkefølgen er **forsyning → klokke → reset → koblinger → buss med skop → programvare** (labmanual 2.1.10).

## Muntlig evaluering og eksamen
Labevalueringen (uke 47) er muntlig, rundt 20 minutter (labforelesning 1). Forelesning 14 sier at en betydelig del av den skriftlige eksamenen er knyttet direkte eller indirekte til labprosjektet. Øv på å forklare:
1. Hva skjer på bussen når du leser 0x1800?
2. Hvorfor bruker dere 4,9152 MHz?
3. Hvordan sikrer dere at servoen aldri får en ugyldig puls?
4. Hvordan matchet dere bit-timingen? Hva skjer hvis den er ulik?
5. Hvorfor kjøres regulatoren i en timer-interrupt?
6. Hva gjør dioden over releet?
7. Hvordan unngår dere at IR-sensoren teller samme mål flere ganger?
8. Hva er forskjellen på CAN-kontrolleren og transceiveren?

> [!EKSAMEN] Øv i Kodearenaen
> «Finn feilen»-oppgavene F01–F10 er laget fra reelle feil i løsningsforslag og typiske labfeil.

```quiz
L9
```
