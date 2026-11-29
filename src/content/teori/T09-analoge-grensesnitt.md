---
id: T09
tittel: Analoge grensesnitt – ADC, DAC, PWM og sensorer
kort: Sampling og kvantisering, Vref og oppløsning, ADC-moduser, MAX156 og SAM3X-ADC, PWM som DAC og typiske sensorer i labben.
del: teori
nr: 9
lab: [L3, L7]
teori: [T08, T02, T15]
kode: [C05, C11, C21]
dokumenter: [atmega162, sam3x, max156, labmanual, ioboard]
kilder:
  - "Forelesning 1 (temaliste), forelesning 7 (s. 17–19, MCP3004) – Canvas"
  - "Labforelesning 2 (s. 20–25), labforelesning 4 (s. 8, 15–19) – Canvas"
  - "Labmanual v6.1.5 kap. 3.3, 3.7"
  - "MAX155/MAX156-datablad (19-2949 rev. 2), via ttk4155.github.io"
  - "SAM3X-datablad 11057C kap. 43 (s. 1319–1353)"
  - "User IO-board-manual (analoge utganger)"
  - "Eksamen H21 oppg. 1a, H24 oppg. 9, H25 oppg. 1 og 11 (Canvas)"
---

> [!MAL] Læringsmål
> - Forklare sampling, kvantisering og oppløsning, og beregne digital kode og LSB-størrelse
> - Forklare referansespenning, single-ended og differensielle målinger, og unipolar og bipolar inngang
> - Sammenligne ADC-moduser: freerun/kontinuerlig og polled/single conversion
> - Beskrive hvordan MAX156 (Node 1) og den interne ADC-en i SAM3X (Node 2) brukes i labben
> - Lage en analog spenning med PWM og RC-filter, og vurdere avveiningene
> - Kondisjonere sensorsignaler: spenningsdeler, fotodiode med op-amp, digital filtrering

## Fra analogt til digitalt

En **ADC** (*analog-to-digital converter*) gjør om en spenning til et tall. To ting skjer:
1. **Sampling:** signalet måles ved bestemte tidspunkter, ofte med en *sample-and-hold*-krets (S/H) som holder spenningen konstant under konverteringen.
2. **Kvantisering:** spenningen avrundes til ett av $2^n$ nivåer.

> [!FORMEL] Oppløsning og kode
> $$\text{LSB} = \frac{V_{REF}}{2^n} \qquad D = \left\lfloor \frac{V_{in}}{V_{REF}}\cdot 2^n \right\rfloor \quad (0 \le D \le 2^n - 1)$$
> Kvantiseringsfeilen er inntil ±½ LSB med avrunding, eller inntil 1 LSB med trunkering. Maksimal målbar spenning er gitt av **referansespenningen** $V_{REF}$ (H25 oppg. 1). Høyeste kode $2^n-1$ svarer til $V_{in}\approx V_{REF}$. Referansen kan være lik forsyningsspenningen, men trenger ikke være det.

**Eksempel:** MCP3004 er 10-bit med $V_{REF} = 5$ V (H25 oppg. 11). Da er LSB $= 5/1024 = 4{,}88$ mV, og 2,0 V gir $D = \lfloor 2{,}0/5\cdot1024\rfloor = 409$.

```widget
adc
```

> [!SUPPLEMENT] Samplingsteoremet
> For å representere et signal uten aliasing må samplingsfrekvensen være mer enn dobbelt så høy som den høyeste frekvensen i signalet ($f_s > 2f_{max}$, Nyquist). I praksis brukes et analogt lavpassfilter (anti-aliasing) foran ADC-en. Dette er standard signalbehandling og ikke eget forelesningsstoff her.

### ADC-typer (kort)
- **SAR** (*successive approximation register*): binærsøk med en intern DAC og komparator, ett bit per steg. Middels hastighet og god oppløsning. MAX156, MCP3004 og SAM3X sin ADC er SAR-omformere.
- **Flash:** én komparator per nivå. Ekstremt rask, men mange komparatorer.
- **Sigma-delta:** oversampling og filtrering. Høy oppløsning og lav hastighet (lyd, vekter). Dette er supplement.

### Målemoduser
| Begrep | Betydning |
|---|---|
| **Single-ended** | Spenningen måles **relativt til jord** (H25 oppg. 1) |
| **Differensiell** | Forskjellen mellom to innganger måles. Undertrykker felles støy |
| **Unipolar** | Område 0 … $V_{REF}$ |
| **Bipolar** | Område $-V_{REF}$ … $+V_{REF}$ |
| **Freerun / kontinuerlig** | ADC-en konverterer hele tiden og siste resultat ligger klart. **Ferskeste data, men høyere strømforbruk** (H25) |
| **Polled / single** | Konvertering startes ved behov. Sparer strøm, men gir ventetid |

## MAX156 på Node 1

MAX156 (Maxim, datablad 19-2949) er en **4-kanals, 8-bit SAR-ADC med parallelt grensesnitt**. Den kan kobles rett på ATmega162-ens minnebuss, akkurat som SRAM-en (labmanual 3.3.3, LL2 s. 21–22):

| Egenskap | Verdi |
|---|---|
| Kanaler / oppløsning | 4 (AIN0–AIN3), 8 bit |
| Konverteringstid | 3,6 µs per kanal ved 5 MHz klokke. Generelt $t_{CONV} = \frac{9\cdot N\cdot 2}{f_{CLK}}$ for $N$ kanaler |
| Klokke | **Ekstern**, 0,5–5 MHz på CLK-pinnen. Lages med en timer (se [kapittel 8](/teori/T08)) |
| Referanse | Intern 2,5 V (REFOUT) eller ekstern på REFIN |
| Grensesnitt | $\overline{CS}$, $\overline{WR}$, $\overline{RD}$, BUSY, databuss D0–D7 |
| Adresselinjer | **Ingen.** Den trenger bare chip select fra dekoderen (labmanual 3.3.3) |

**Konfigurasjonsregister** (skrives over databussen i I/O-modus, Table 1): `D7/ALL` (0 = konverter alle konfigurerte kanaler, 1 = bare valgt kanal), `D6/DIFF`, `D5/BIP`, `D4/INH` (1 = ingen start), `D3/PD` (power-down), `A1:A0` = kanalvalg.

**MODE-pinnen** (Table 4): åpen = I/O-modus, der konfigurasjonsregisteret bestemmer. Fast koblet bestemmer pinnen konverteringstypen, og mange av registerinnstillingene ignoreres (labmanual 3.3.5).

**Forløp:**
1. Skriv til ADC-adressen. $\overline{CS}$ og $\overline{WR}$ går lave. Fallende flanke på $\overline{WR}$ sampler inngangene, og stigende flanke starter konverteringen.
2. **BUSY** går lav under konverteringen og høy når resultatene ligger i det interne RAM-et. Vent på BUSY, eller vent minst $t_{CONV}$.
3. Påfølgende **$\overline{RD}$-pulser** (påfølgende lesinger fra ADC-adressen) leser resultatene sekvensielt, fra kanal 0 og oppover.

```c
#define ADC ((volatile uint8_t *)0x1000)
uint8_t ch[4];
void adc_read_all(void) {
    ADC[0] = 0;                    // WR-puls: start konvertering
    _delay_us(40);                 // eller vent på BUSY (alle 4 kanaler ≈ 29 µs ved 2,46 MHz)
    for (uint8_t i = 0; i < 4; i++)
        ch[i] = ADC[0];            // fire RD-pulser → kanal 0..3
}
```
`volatile` er avgjørende. Uten det kan kompilatoren slå sammen de fire lesingene til én (labmanual 3.3.5).

> [!OBS] Referansespenning i labben
> Den interne referansen er 2,5 V, men joysticken gir 1–4 V og touch 0–5 V (IO-manualen). Signaler over $V_{REF}$ gir kode 255 (metning). Labmanualen (3.3.5) ber deg derfor se på *External reference* i databladet. Merk at databladet (rev. 2) oppgir REFIN-område 2,375–2,625 V. Sjekk hvilken løsning gruppen din valgte, enten å skalere signalet ned eller å endre referansen, og vær klar til å begrunne den.

### Joystick og touch
- **Joysticken** har to potensiometre, ett per akse, koblet som **spenningsdelere**. Utgangen er proporsjonal med vinkelen. Labmanualen ber deg finne uttrykket for spenning som funksjon av vinkel. Knappen kobler til GND.
- **Touch pad og slider** leses av AVR128DA64 på IO-kortet (QTouch) og gis ut som lavpassfiltrert PWM (0–5 V). Det kan gi litt støy.
- **Kalibrering:** les verdien i nøytral stilling ved oppstart og regn om til prosent (−100 … +100). Lag også en retnings-enum (LEFT, RIGHT, UP, DOWN, NEUTRAL) med terskler (labmanual 3.3.5).

$$x_{\%} = 100\cdot\frac{D - D_{0}}{D_{max} - D_{0}} \quad\text{(for } D \ge D_0\text{, tilsvarende med } D_{min}\text{ under)}$$

## Den interne ADC-en i ATSAM3X8E (Node 2)

SAM3X har en **12-bit ADC** med 16 kanaler. Inngangsområdet er 0 til ADVREF (3,3 V på Due). **Inngangen tåler maks 3,3 V.** ADC-funksjonen er en *ekstra funksjon* på pinnen, ikke periferi A/B. Pinnen tas over når kanalen aktiveres (DS3X 43.5.3, LL4 s. 18).

| Register | Funksjon |
|---|---|
| `ADC_MR` | Modus: `FREERUN`, `PRESCAL` (ADC-klokke), oppstartstid, oppløsning |
| `ADC_CHER` | Aktiver kanal(er) |
| `ADC_CR` | `START` en konvertering (når ikke freerun) |
| `ADC_ISR` | Status (EOCx, DRDY) |
| `ADC_CDR[x]` | Resultat for kanal x |
| `ADC_LCDR` | Siste konverterte resultat |

```c
PMC->PMC_PCER1 = (1 << (ID_ADC - 32));   // ADC har PID 37
ADC->ADC_MR    = ADC_MR_FREERUN_ON;      // + prescaler/oppstart etter behov
ADC->ADC_CHER  = ADC_CHER_CH7;           // f.eks. kanal 7 (Arduino A0, PA16 – sjekk Due-pinout)
ADC->ADC_CR    = ADC_CR_START;
uint16_t v = ADC->ADC_CDR[7];            // 0..4095
```

## PWM som DAC

En **DAC** gjør tall om til spenning. En enkel og billig variant er **PWM + lavpassfilter** (H21 oppg. 1a, LL4 s. 8):

> [!FORMEL] Middelverdi av PWM
> $$\bar V = V_{høy}\cdot D = V_{høy}\cdot\frac{t_{on}}{t_{on}+t_{off}}$$
> Eksempel (H25): 6 V med $t_{on} = 2$ ms og $t_{off} = 10$ ms gir $\bar V = 6\cdot 2/12 = 1$ V.
> Med fast PWM på AVR: $\bar V \approx \frac{OCR}{TOP}\cdot 5$ V.

**Krav:** PWM-frekvensen må være **mye høyere** enn båndbredden til det som skal glatte signalet. Det kan være et RC-filter eller den mekaniske tregheten til en motor (H25 oppg. 1: «significantly higher than the time constant of the consumer of the signal»). Et RC-lavpass har knekkfrekvens $f_c = \frac{1}{2\pi RC}$ [S], og den skal ligge godt under $f_{PWM}$. RC-filteret er en avveining:
- for stor tidskonstant gir treg respons,
- for liten gir mye rippel ved $f_{PWM}$.

En **spenningsfølger** (op-amp) etter filteret gir høy inngangsimpedans for filteret og lav utgangsimpedans for lasten (H21 1a).

```widget
pwmrc
```

> [!OBS] Servoen er et unntak
> Servoen tolker **pulsbredden** (aktiv tid), ikke middelverdien. 1,5 ms gir midtstilling, selv om 50 Hz-frekvensen ikke er helt nøyaktig (H25 oppg. 1). Se [kapittel 15](/teori/T15).

## Sensorer og signalkondisjonering i labben

### IR-målsensor (fotodiode)
Strømmen gjennom fotodioden avhenger av lyset den mottar. En **motstand** gjør strømmen om til en spenning ($V = R\cdot I$). R velges ut fra fotodiodens datablad, slik at spenningen havner i et nyttig område. En **op-amp som spenningsfølger** (eller forsterker) gir lav utgangsimpedans og bedre støyimmunitet. Plasser den nær dioden. Utgangen må ligge i **0–3,3 V** før den kobles til SAM3X (LL4 s. 15–17, labmanual 3.7.4).

### Digital filtrering og hendelsesdeteksjon
IR-signalet er støyende og ustabilt (labmanual 3.7.7):
- **Glidende middelverdi** av de siste $k$ samplene.
- **Eksponentielt filter (IIR):** $y_n = y_{n-1} + \alpha\,(x_n - y_{n-1})$. Med $\alpha = 1/2^m$ kan det regnes med skift.
- **Terskel med hysterese:** to terskler hindrer flimring rundt grensen.
- **Debounce/dødtid:** etter et registrert mål ignoreres nye i f.eks. 500 ms (ballen kan sprette).

```c
static uint16_t y = 0;              // filtrert verdi (×16)
uint16_t x = ADC->ADC_CDR[7];
y += x - (y >> 4);                  // y/16 ≈ glidende snitt, α = 1/16
```

### Sensorer med digital utgang (eksamen)
- **Frekvensutgang** (TSL235, H24): tell pulser eller mål periode med input capture.
- **PWM-utgang** (MAX6666, H25): temperatur fra forholdet mellom høy- og lavtid. Mål med input capture og flankebytte.
- **Strømspeil** (DRV8251A, H24): en liten strøm $I_{PROPI}$ proporsjonal med motorstrømmen gir en spenning over en motstand. Velg $R$ slik at maks strøm gir maks ADC-spenning: $R = \frac{3{,}3\text{ V}}{4{,}1\text{ A}\cdot1575\,\mu\text{A/A}} = 511\ \Omega$. Med 12 bit blir oppløsningen $4{,}1\text{ A}/4096 \approx 1{,}0$ mA per kode.

> [!LAB] Kobling til labben
> - Øving 3: MAX156 på minnebussen, ADC-klokke fra timer, joystick og slider med kalibrering ([L3](/lab/L3)).
> - Øving 7: IR-krets med op-amp, intern ADC i freerun, filtrering og poengtelling ([L7](/lab/L7)).

> [!EKSAMEN] Eksamensrelevant oppsummering
> - LSB $= V_{REF}/2^n$. Maks målbar spenning = $V_{REF}$. Single-ended = relativt til jord.
> - Freerun gir ferskere data og mer strømforbruk. Polled sparer strøm, men gir ventetid.
> - PWM-DAC: $\bar V = V\cdot D$. $f_{PWM}$ må være mye høyere enn forbrukerens båndbredde.
> - Servo: pulsbredden teller, ikke duty cycle.
> - Kunne regne om fra sensorstrøm/-spenning til ADC-kode og motsatt.

```quiz
T09
```
