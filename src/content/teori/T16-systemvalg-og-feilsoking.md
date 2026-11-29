---
id: T16
tittel: Systemvalg, industriformater, utvikling og feilsøking
kort: Kjøpe eller bygge, SBC og industrielle bussformater (VME, cPCI, PC/104), programmering og debugging (JTAG/ISP, fuses), samt systematisk feilsøking.
del: teori
nr: 16
lab: [L1, L9]
teori: [T01, T04]
kode: []
dokumenter: [labmanual, atmega162]
kilder:
  - "Forelesning 1 (s. 15–18), forelesning 14 (s. 8–17) – Canvas"
  - "Labmanual v6.1.5 kap. 2.1.8–2.1.12, 2.2.8–2.2.9, øving 1 og 6 (tips)"
  - "ATmega162-datablad (2513L): JTAG-grensesnitt, MCUCSR/JTD"
---

> [!MAL] Læringsmål
> - Argumentere for å bygge egen datamaskin eller kjøpe ferdig (SBC eller modulært industriformat)
> - Kjenne hovedtrekkene ved VMEbus, CompactPCI og PC/104
> - Forklare hvordan en MCU programmeres og debugges (JTAG, ISP, on-chip debug, fuses)
> - Bruke en systematisk feilsøkingsmetode for maskinvare og programvare
> - Bruke oscilloskop og protokolldekoding effektivt

> [!EKSAMEN] Vekting
> Industriformater er ikke testet direkte i 2022–2025. Men designcaset (≈ 51 %) krever at du begrunner valg, og feilsøkingsforståelse fra labben er nyttig i flere oppgaver. Forelesning 14: en betydelig del av eksamen er knyttet direkte eller indirekte til labprosjektet.

## Krav til innbygde systemer

Innbygde datamaskiner har helt andre krav enn PC-er (forelesning 1 s. 15–18):
- Fast funksjon, og datamaskinen er ikke systemets «formål»
- Sanntidskrav og ofte flere samplingsrater
- Krav til sikkerhet (*safety* og *security*)
- Driftsmiljø: temperatur, vibrasjon, fukt og EMC
- Energiforbruk, fysisk størrelse og form, kostnadsfølsomhet
- Små team og stramme frister

Typisk struktur er **sense → process → act**: MCU med sensorer og aktuatorer, kommunikasjon og nettverk, HMI og debug, og strømforsyning.

## Bygge selv eller kjøpe?

«So, you can build your own embedded computer … but is it worth the cost and effort? Why not just buy an existing one?» (forelesning 14 s. 8)

| Bygge eget kort | Kjøpe ferdig (SBC/modul) |
|---|---|
| Optimalt for oppgaven: størrelse, effekt, kostnad i volum | Kort utviklingstid, ferdig programvarestøtte (OS, drivere) |
| Full kontroll over komponenter og leveranse | Høy ytelse per krone (Raspberry Pi, BeagleBoard) |
| Høy utviklingskostnad, krever kompetanse og testing | Robusthet og tilgjengelighet må vurderes nøye for profesjonell bruk |
| Lønner seg ved store volum eller spesielle krav | Lønner seg ved små volum og prototyper |

### Industrielle datamaskinformater
Det finnes **SBC-er** (*single board computers*) og **standardiserte flerkortsystemer** (moderkort med datterkort, bakplan eller stabler).

| Standard | Grunnlag | Egenskaper |
|---|---|---|
| **VMEbus** (VERSAmodule Eurocard) | Motorola 68K-buss (VERSAbus), standard fra 1987 | **Bakplan**, 21 kort per rack, **asynkron, multi-master**, 40–80 Mbit/s, 16 → 32/64 bit. Etterfølgere VME64, VPX, OpenVPX. Dominerende i luftfart, forsvar og industriautomasjon (deterministisk, høy pålitelighet). Eksempel: Mars-roverne Spirit og Opportunity (RAD6000, VxWorks) |
| **CompactPCI** (cPCI) | PC-ens PCI-buss, «industrialisert» i 1994 | **Bakplan**, Eurocard 3U/6U, 220-pinners kontakt, **passiv, synkron, 32 bit, 33 MHz, maks ca. 133 MB/s** (32 bit × 33 MHz. Forelesningen skriver «Mb/s»), 8 kort per segment. Populær i telekom. Etterfølgere CompactPCI Serial, PXI/PXIe |
| **PC/104** | PC-ens ISA-buss (1984) | **Stabel** («self-stacking bus») med 104-pinners kontakter, kompakt (ca. 90 × 96 mm), 8 MHz, 8/16 bit. Varianter: PC/104-Plus (med PCI), PCI/104, PCIe/104. EBX er en SBC-standard med PC/104-plass |

**SBC-er:** stor variasjon i ytelse, minne og I/O, og ofte god programvarestøtte. Eksempel fra forelesningen: kontrollsystemet til NTNU/ITKs «FishOtter» ASV er en Raspberry Pi 4 med Linux og LSTS DUNE, pluss en StratoPi CAN-«hat». Hatten har 9–65 V-forsyning med beskyttelse, CAN 2.0B, opto-isolert RS-485, maskinvare-watchdog, RTC, relé og buzzer.

> [!TIPS] Sammenheng med kurset
> Hatten på FishOtter inneholder nesten alt du har lært: robust forsyning (T03), CAN (T12), RS-485 med isolasjon (T11) og watchdog (T07). Industrielle SBC-er legger altså til de samme robusthetstiltakene som du bygger for hånd i labben.

## Programmering og debugging av MCU-er

| Begrep | Forklaring |
|---|---|
| **JTAG** (IEEE 1149.1) | Seriell test- og debug-port (TCK, TMS, TDI, TDO). Brukes til **on-chip debugging** (stegvis kjøring, breakpoints, lese/skrive registre), programmering og **boundary scan** |
| **ISP** (*In-System Programming*) | Programmering via SPI-pinnene uten debug-mulighet |
| **On-chip debug** (OCD) | Debuggeren kjører på selve silisiumet. Atmel-ICE + Microchip Studio, eller GDB med avarice (AVR) / OpenOCD (ARM) |
| **Fuses** | Ikke-flyktige konfigurasjonsbit: klokkekilde, brown-out, JTAG/OCD på/av, klokkedeling. **Lock bits** beskytter programmet mot utlesing |

**ATmega162 i labben:**
- JTAG-pinnene ligger på **PC4–PC7 (TCK, TMS, TDO, TDI)**. Det er de samme pinnene som de høyeste adresselinjene A12–A15! Med ekstern buss må adresserommet derfor maskes med `XMM2` i `SFIOR`, slik at PC4–PC7 frigis til JTAG (se [T06](/teori/T06) og [L2](/lab/L2)).
- JTAG kan slås av i programvare ved å skrive JTD i `MCUCSR` (to ganger innen fire sykluser), eller ved at JTAGEN-fusen er uprogrammert (DS162 s. 46 og 207).
- Labmanualen angir fuses: brown-out av, OCD på, JTAG på, SPI-programmering på, ekstern krystall 3–8 MHz (oppstart 16K CK + 65 ms) og CKDIV8 av. Med avrdude: `-U lfuse:w:0xFD:m -U hfuse:w:0x19:m -U efuse:w:0xFF:m` (labmanual øving 1, tips).

**SAM3X (Node 2):** programmeres også med JTAG og Atmel-ICE, ikke via Arduino-bootloaderen (labmanual 2.1.8). **Watchdogen er på etter reset**: deaktiver med `WDT->WDT_MR = WDT_MR_WDDIS;`, ellers resettes MCU-en hele tiden (labmanual øving 6, tips).

> [!OBS] Optimalisering og debugging
> Slå av optimalisering (`-O0`) når du stepper gjennom kode. Ellers kan rekkefølgen se feil ut. Men `_delay_ms()` krever optimalisering, så kommenter ut forsinkelser eller bruk `-O1` (labmanual 2.2.8).

**Nyttige GDB-kommandoer** (labmanual tabell 4): `break 6 if i > 10`, `watch i`, `print i`, `step`/`next`, `continue`.

## Systematisk feilsøking

> «Debugging is like being the detective in a crime movie where you are also the murderer» (labforelesning 1).

### Maskinvare (labmanual 2.1.10)
1. **Gå tilbake** til siste steg som fungerte, og test hvert steg.
2. Bruk **multimeter og oscilloskop** ofte.
3. Les databladene nøye.
4. **Kontinuitetstest pinne til pinne**, ikke ledning til ledning, med strømmen av!
5. Polaritet på tantalkondensatorer.
6. VCC og GND til alle IC-er? Feil kan ha ødelagt kretsen.
7. Er forsyningen på?
8. Er alle IC-er presset helt ned?
9. **Avkoblingskondensatorer** nær hver IC.
10. Mål spenningen mellom GND- og VCC-pinnen på IC-en.
11. Kommunikasjon: se etter aktivitet på bussen med oscilloskopet.
12. Lån IC-er fra en annen gruppe for å utelukke kodefeil.

**Ikke la innganger flyte:** en pinne som ikke er koblet til, er ikke det samme som 0. Ubrukte innganger skal til VCC eller GND (labmanual 2.1.12).

### Oscilloskopet
- Vertikal skala, tidsbase (lang tidsbase gir lavere samplingsrate) og trigger (flanke og nivå).
- Triggermodus: **single** (én hendelse), **normal** (oppdaterer ved hver trigger) eller **auto** (tvinger trigger etter en tid).
- **Protokolldekoding:** labskopene dekoder UART, RS-232, CAN, SPI og I²C. Bruk det!

### Programvare
- `printf` over UART med egne feil- og advarselsmakroer
- LED-er som tilstandsindikatorer
- Breakpoints og watch i debuggeren
- Test hver driver isolert, f.eks. SRAM-test, CAN-loopback og ekko på UART, før du integrerer

### Typiske «detektivcase» fra labben
| Symptom | Mulig årsak | Hvor |
|---|---|---|
| Node 2 resetter seg hele tiden | Watchdog ikke deaktivert, eller manglende flyback-diode på reléspole | [L6](/lab/L6), [L8](/lab/L8) |
| UART skriver søppel | Feil UBRR/klokke, CKDIV8-fuse eller feil F_CPU | [L1](/lab/L1) |
| JTAG mister forbindelsen etter `xmem_init` | Ekstern buss tar PC4–PC7, mangler XMM-maskering | [L2](/lab/L2) |
| SRAM-test gir få, tilfeldige feil | Støy eller dårlig avkobling, løse ledninger | [L2](/lab/L2) |
| CAN-melding sendes aldri i normal modus | Ingen node gir ACK, manglende terminering eller ulik bit-timing | [L5](/lab/L5), [L6](/lab/L6) |
| Servoen hakker | Timer-PWM med jitter. Bruk PWM-periferien | [L7](/lab/L7) |

> [!EKSAMEN] Eksamensrelevant oppsummering
> - Bygge vs. kjøpe: kostnad, volum, tid, kompetanse og robusthet.
> - VME: asynkront multi-master-bakplan (militært, luftfart). cPCI: synkron PCI på bakplan (telekom). PC/104: stablet ISA, kompakt.
> - JTAG = debug + programmering + boundary scan. ISP = programmering via SPI. Fuses = klokke, BOD og debug.
> - Systematisk feilsøking: forsyning → klokke → reset → tilkoblinger → busser med skop → programvare.

```quiz
T16
```
