---
id: T15
tittel: Aktuatorer og regulering
kort: Servo, DC-motor og H-bro (DRV8871), PWM på SAM3X, kvadraturencoder, solenoid via relé og diskret PI/PID-regulering med fast samplingstid.
del: teori
nr: 15
lab: [L7, L8]
teori: [T08, T09, T02]
kode: [C14, C19, C20, C22]
dokumenter: [motorshield, sam3x, drv8871, labmanual]
kilder:
  - "Labforelesning 3 (s. 27), labforelesning 4 (s. 7–27) – Canvas"
  - "Labmanual v6.1.5 kap. 3.7–3.8"
  - "TTK4155 Motor Shield v26 (itk.ntnu.no): motor driver, quadrature encoder, servo"
  - "TI DRV8871-datablad (SLVSCY9B): H-bridge control, current regulation"
  - "SAM3X-datablad 11057C kap. 36 (TC/QDEC, s. 858–901) og 38 (PWM, s. 973–1048)"
  - "Eksamen H21 oppg. 2d, H22 oppg. 17–18, H24 oppg. 12, H25 oppg. 1 og 10 (Canvas)"
---

> [!MAL] Læringsmål
> - Styre en hobbyservo med riktig PWM og sikre grenser
> - Forklare H-broen, strømveiene og decay-moduser, og hvordan DRV8871 på shieldet styres med PWM + DIR
> - Generere PWM med PWM-periferien på SAM3X
> - Lese en inkrementell kvadraturencoder og forklare hvordan retning bestemmes
> - Implementere en diskret PI(D)-regulator med fast samplingstid og begrunne valgene
> - Drive en solenoid trygt via transistor og relé

## Servo

En hobbyservo har en innebygd posisjonsregulator. Ønsket vinkel kodes i **pulsbredden** til et 50 Hz-signal (LL4 s. 10–11, labmanual 3.7.2):

| Pulsbredde | Posisjon |
|---|---|
| ca. 1,0 ms | 0° |
| **1,5 ms** | **Midt (90°)** |
| ca. 2,0 ms | 180° |
| **Labbens grenser: 0,9–2,1 ms** | Aldri utenfor! |

Periode $T = 1/50\ \text{Hz} = 20$ ms. **Informasjonen ligger i pulsbredden, ikke i duty cycle eller frekvens** (LL4). Det er en kvasistandard fra hobbymiljøet (H25 oppg. 1).

> [!OBS] Sikkerhet først
> Sjekk signalet med oscilloskop (*capture* og *cursors*) **før** servoen kobles til. Driveren skal **aldri** kunne gi pulser utenfor 0,9–2,1 ms (labmanual 3.7.7). Begrens alltid i programvare:
> ```c
> static uint32_t clamp(uint32_t us) { return us < 900 ? 900 : (us > 2100 ? 2100 : us); }
> ```

**Joystick → servo:** avbild joystick-y (−100 … +100 %) lineært til 900–2100 µs: $t = 1500 + 6\cdot y_{\%}$ µs.

## PWM på SAM3X (Node 2)

Labben anbefaler **PWM-periferien** (DS3X kap. 38). Den krever få registre og gir stabil servo. TC-basert PWM ga hakking (labmanual 3.7.6, LL4 s. 12).

| Register | Funksjon |
|---|---|
| `PWM_CLK` | Klokkedelere DIVA/PREA og DIVB/PREB (valgfritt) |
| `PWM_CMRx` | Kanalmodus: `CPRE` (klokke MCK/1 … MCK/1024 eller CLKA/CLKB), `CPOL` (polaritet), `CALG` (venstre/senter) |
| `PWM_CPRDx` | Periode (antall tellinger) |
| `PWM_CDTYx` | Duty (antall tellinger) |
| `PWM_ENA` | Slå på kanal(er) |

> [!FORMEL] Venstrejustert PWM (DS3X 38.6.2.2)
> $$T = \frac{X\cdot\text{CPRD}}{\text{MCK}} \qquad X \in \{1,2,4,\dots,1024\}$$
> Med **CPOL = 1** starter perioden høy, og **høytiden = CDTY tellinger**. Med CPOL = 0 blir høytiden CPRD − CDTY. Verifiser med oscilloskop.

**Servo på shield v26: PB13 = PWMH1 (periferi B), PWM-kanal 1.** Med MCK = 84 MHz og X = 32 blir klokken 2,625 MHz:
- $\text{CPRD} = 2\,625\,000\cdot 0{,}020 = 52\,500$ gir 20 ms
- 1,5 ms gir $\text{CDTY} = 2{,}625\cdot1500 \approx 3938$

```c
PMC->PMC_PCER1 = (1 << (ID_PWM - 32));             // PWM har PID 36
PIOB->PIO_ABSR |= PIO_PB13;                         // periferi B = PWMH1
PIOB->PIO_PDR   = PIO_PB13;
PWM->PWM_CH_NUM[1].PWM_CMR  = PWM_CMR_CPRE_MCK_DIV_32 | PWM_CMR_CPOL;
PWM->PWM_CH_NUM[1].PWM_CPRD = 52500;                // 20 ms
PWM->PWM_CH_NUM[1].PWM_CDTY = 3938;                 // 1,5 ms
PWM->PWM_ENA = PWM_ENA_CHID1;

void servo_set_us(uint32_t us) {
    us = clamp(us);
    PWM->PWM_CH_NUM[1].PWM_CDTYUPD = (us * 2625) / 1000;   // oppdater ved neste periode
}
```

## DC-motor og H-bro

En DC-motor styres i hastighet med **middelspenningen**, altså PWM. Motorens induktans og mekaniske treghet glatter pulsene. Retningen endres ved å snu polariteten. Det krever en **H-bro**: fire brytere (MOSFET-er) rundt motoren.

**Strømveier i en H-bro (Motor Shield, «About motor drivers»):**
1. **Kortslutning (*shoot-through*):** begge transistorene på samme side leder. Dette må aldri skje, og driveren har dødtid som sikrer mot det.
2. **Drivpar (diagonalt):** spenning over motoren. Strømmen øker, motoren akselererer, og mot-EMK begrenser strømmen.
3. **Alt av:** motorstrømmen må et sted. Den går gjennom frihjulsdiodene tilbake til forsyningen (bulk-kondensator). Dette er **fast decay / coast**.
4. **Resirkulering** (begge høye eller begge lave transistorer): motoren kortsluttes. Den virker som generator og **bremser**. Dette er **slow decay / brake**.

```widget
hbro
```

**Grensesnitt:**
- **Phase/enable:** én PWM for hastighet + én retningspinne. Eldre shield-revisjoner med Allegro **A3959** bruker dette.
- **Parallell:** én PWM per side av broen (IN1/IN2). **TI DRV8871** på shield v26 bruker dette.

### DRV8871 på Motor Shield v26
DRV8871-sannhetstabell (TI SLVSCY9B):

| IN1 | IN2 | Utgang | Modus |
|---|---|---|---|
| 0 | 0 | Hi-Z | **Coast** (sleep etter ca. 1 ms) |
| 0 | 1 | OUT1 lav, OUT2 høy | Revers |
| 1 | 0 | OUT1 høy, OUT2 lav | Forover |
| 1 | 1 | Begge lave | **Brems** (slow decay) |

På shieldet gjør en **NOR-port** at du bruker et vanlig **PWM + DIR**-grensesnitt. PWM-signalet rutes til den ene inngangen, og den andre holdes lav. Når PWM er lav, er begge innganger lave, og motoren **coaster (fast decay)** (Motor Shield v26).

| Signal | Arduino | SAM3X | Periferi |
|---|---|---|---|
| **MOTOR PWM** | D20 | **PB12** | PWMH0, periferi B, **PWM-kanal 0** (frekvens < 200 kHz) |
| **MOTOR DIR** | D7 | **PC23** | GPIO |
| Motorforsyning | 4 mm-kontakter | 9–12 V | |

- **Strømbegrensning:** hardkodet til **1,9 A** med en 33 kΩ-motstand på ILIM (Motor Shield 3.2). DRV8871 måler strømmen internt og chopper den selv (*internal control*). Utgangen er derfor ikke bare en funksjon av PWM-inngangen, men også av målt strøm og interne timere.
- **Sleep:** er begge innganger lave i ca. 1 ms (f.eks. ved duty = 0), går driveren i lavstrøms sleep-modus og trenger ca. 50 µs på å våkne (TI SLVSCY9B 7.3.2). [S]
- **Hvorfor fast decay?** Shield-dokumentet sier det rett ut: med slow decay ville PID-regulatoren «ikke hatt bruk for I- og D-leddet». Fast decay gjør at motoren coaster og ikke bremser når PWM er lav. Det gir mindre moment per duty cycle og en mer krevende regulering.

> [!LAB] Motordriver i labben
> Labmanual v6.1.5 og labforelesningene beskriver **A3959** (phase/enable), mens Motor Shield-dokumentasjonen v26 beskriver **DRV8871**. Gruppa brukte **DRV8871**. For programvaren er grensesnittet det samme: PWM for hastighet og en digital pinne for retning. Se [L8](/lab/L8).

## Kvadraturencoder

Encoderen på motoren er **inkrementell**: den gir relativ bevegelse og starter på 0 ved oppstart. **Absolutte** encodere gir vinkelen direkte. Den er en **kvadraturencoder**: to pulstog, A og B, **forskjøvet 90°**. En LED og en fotodetektor leser en slisset kodeskive (labmanual 3.8.1).

- **Retning:** om A leder B eller B leder A.
- **Oppløsning:** antall slisser per omdreining. Med 4× dekoding (alle flanker på A og B) får man fire tellinger per periode.

| Tilstand (A,B) | Neste med klokka | Neste mot klokka |
|---|---|---|
| 00 | 10 | 01 |
| 10 | 11 | 00 |
| 11 | 01 | 10 |
| 01 | 00 | 11 |

```widget
encoder
```

**På SAM3X:** maskinvaredekoderen (QDEC) i TC-blokk 2 kanal 0 (TC6). Encoder A/B går til **PC25/PC26 = TIOA6/TIOB6**, periferi B (Motor Shield v26):
- `TC_BMR`: `QDEN` (aktiver dekoder) og `POSEN` (posisjonsmåling). Dette påvirker hele blokken.
- `TC_CMR` for kanal 0: `TCCLKS` = **XC0**.
- `TC_CCR` = CLKEN | SWTRG. Posisjonen leses fra **`TC_CV`**, som er 32-bit med fortegn.

```c
PMC->PMC_PCER1 = (1 << (ID_TC6 - 32));          // TC6 = blokk 2 kanal 0, PID 33
PIOC->PIO_ABSR |= PIO_PC25 | PIO_PC26;          // periferi B: TIOA6, TIOB6
PIOC->PIO_PDR   = PIO_PC25 | PIO_PC26;
TC2->TC_BMR = TC_BMR_QDEN | TC_BMR_POSEN;
TC2->TC_CHANNEL[0].TC_CMR = TC_CMR_TCCLKS_XC0;
TC2->TC_CHANNEL[0].TC_CCR = TC_CCR_CLKEN | TC_CCR_SWTRG;
int32_t pos = (int32_t)TC2->TC_CHANNEL[0].TC_CV;
```

> [!OBS] Fallgruver
> - Motor Shield-dokumentet påpeker at **D4 er koblet til både PC26 og PA29**. Ikke bruk PA29 til noe annet.
> - Encoderen teller relativt. Kalibrer endepunktene, f.eks. ved å kjøre vognen helt til én side ved oppstart og nullstille. Håndter at verdien kan bli negativ.

## Solenoid via relé

Solenoiden trenger ca. **12 V** (kortvarig opptil 16 V) og mye strøm. MCU-pinnen kan ikke drive releet direkte. Kjeden er derfor (labmanual 3.8.2, LL4 s. 25, fig. 28):

```
SAM3X I/O (3,3 V) → 1 kΩ → PNP-transistor MPSA56 → reléspole → solenoid på 12 V
```

- **Flyback-diode** (snubber) over reléspolen: når strømmen i en spole brytes, gir $v = L\,di/dt$ en høy spenningstopp (*inductive kick*). Dioden lar strømmen sirkulere ufarlig. **Uten den resetter Node 2 seg** (LL4). En kondensator kan også trengs.
- Relé = strømstyrt mekanisk bryter. Spolestrøm trekker kontaktene, og en fjær trekker dem tilbake.
- **Separat forsyning og god avkobling.** Kondensatorer må tåle spenningen.
- **Puls:** solenoiden skal bare gi et kort slag. Hold utgangen aktiv i f.eks. 50–100 ms ved knappetrykk. Bruk timer, ikke `delay` i ISR.

## Regulering: diskret PI/PID

**Mål:** vognens posisjon (fra encoder) skal følge referansen (fra joystick) (LL4 s. 24, labmanual 3.8.3). Feilen er $e = r - y$.

> [!FORMEL] Kontinuerlig og diskret PID (labmanual lign. 1–2)
> $$u(t) = K_p\,e(t) + K_i\int_0^t e\,d\tau + K_d\,\frac{de}{dt}$$
> $$u[n] = K_p\,e[n] + T K_i\sum_{i=0}^{n} e[i] + \frac{K_d}{T}\big(e[n]-e[n-1]\big)$$
> $T$ = samplingsperiode. Både I-leddet ($T\sum e$) og D-leddet ($\Delta e/T$) bruker T direkte.

**Hvorfor timer-interrupt?** Integral- og derivatleddet forutsetter **konstant, kjent tidssteg T**. Det er svaret i H24 («The I-term depends on accurate knowledge of the controller's update rate») og H25 («The Integral and Derivative terms mathematically rely on a constant time step»). En løkke med `delay` gir varierende T.

```c
#define T_S   0.01f          // 100 Hz
static float Kp = 0.8f, Ki = 2.0f;
static float integral = 0.0f;

void controller_step(int32_t ref, int32_t pos) {     // kalles fra hovedløkken når timerflagget er satt
    float e = (float)(ref - pos);
    integral += T_S * e;
    float u = Kp * e + Ki * integral;
    if (u >  100.0f) { u =  100.0f; integral -= T_S * e; }   // metning + enkel anti-windup
    if (u < -100.0f) { u = -100.0f; integral -= T_S * e; }
    motor_set(u);                                    // fortegn → DIR, |u| → duty
}
```

**Praktiske poeng:**
- **PI holder.** D-leddet trengs sjelden (labmanual 3.8.3). Minstekravet er en lukket posisjonssløyfe.
- **Friksjon og dødbånd:** vognen beveger seg ikke ved små pådrag. Integralvirkningen bygger opp pådraget til den overvinnes (labmanual 3.8.5).
- **Anti-windup:** stopp integrasjonen når pådraget er i metning. Ellers bygger integralet seg opp og gir stor oversving.
- Kjør **regulatoren i hovedløkken** når timerflagget er satt, eller i en kort timer-ISR. Unngå flyttall i ISR på AVR.
- H22/H24-oppgavene ber om PI i C eller nedtrekkskode: `error = REF − meas; sum += error; u = Kp*error + T*Ki*sum;`.

> [!LAB] Kobling til labben
> - **Øving 7:** servo med PWM-periferien og sikre grenser. Joystick over CAN gir referansen ([L7](/lab/L7)).
> - **Øving 8:** encoder i TC2 QDEC, motor med PWM + DIR, PI-regulator med timer og solenoid på knapp ([L8](/lab/L8)).

> [!EKSAMEN] Eksamensrelevant oppsummering
> - Servo: 50 Hz. Pulsbredden (1,5 ms midt, 0,9–2,1 ms i labben) bestemmer posisjonen.
> - H-bro: drive, coast (fast decay) og brake (slow decay). DRV8871 IN1/IN2-tabell. Shieldet gir PWM + DIR (NOR) og fast decay.
> - Kvadratur: A/B forskjøvet 90° gir retning. Inkrementell = relativ.
> - Diskret PID: $u = K_p e + T K_i \sum e + \frac{K_d}{T}\Delta e$. Timer, fordi T må være konstant.
> - Induktive laster (relé, solenoid, motor) krever flyback-diode.

```quiz
T15
```
