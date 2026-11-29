---
id: L8
tittel: "Øving 8: Motor, encoder, regulator og solenoid"
kort: DRV8871 med PWM + DIR, kvadraturdekoder i TC2, PI-posisjonsregulator med fast samplingstid, kalibrering, solenoid via relé med flyback-diode.
del: lab
nr: 8
teori: [T15, T08, T03, T02]
kode: [C20, C22]
dokumenter: [labmanual, motorshield, sam3x, drv8871]
kilder:
  - "Labmanual v6.1.5 kap. 3.8 (lign. 1–2, fig. 28–29)"
  - "Labforelesning 4 (s. 19–27)"
  - "Motor Shield v26 kap. 3–4 og «About motor drivers»"
  - "SAM3X-datablad 11057C kap. 36 (TC, QDEC s. 871, TC_BMR s. 901)"
---

> [!MAL] Læringsmål
> - Styre DC-motoren i hastighet og retning gjennom motordriveren
> - Lese posisjonen med maskinvare-kvadraturdekoderen
> - Implementere og tune en PI-posisjonsregulator med fast samplingstid
> - Trigge solenoiden trygt med en kort puls

## Motordriver
**Gruppen bruker Motor Shield v26 med TI DRV8871** + NOR-port. Labmanual v6.1.5 og labforelesningene beskriver det eldre shieldet med Allegro A3959 i phase/enable-modus. Programvaregrensesnittet er det samme: **PWM for hastighet og en digital pinne for retning**.

| Signal | Pinne | Oppsett |
|---|---|---|
| MOTOR PWM | PB12 (D20) | PWMH0, periferi B, **PWM-kanal 0**, f < 200 kHz (f.eks. 20 kHz, over hørbart område) |
| MOTOR DIR | PC23 (D7) | GPIO-utgang |
| Motorforsyning | 4 mm-kontakter | 12 V (9–12 V). Motoren på 2 mm-kontaktene |

- **Fast decay (coast)** når PWM er lav, og strømgrensen er 1,9 A (se [T15](/teori/T15)).
- **Pådrag → driver:** fortegn gir DIR, og $|u|$ gir duty. Klem til 0–100 %, og vurder en minste duty som overvinner friksjon.

```c
void motor_set(float u) {                 // u i [−100, 100] %
    if (u >= 0) PIOC->PIO_SODR = PIO_PC23; else { PIOC->PIO_CODR = PIO_PC23; u = -u; }
    if (u > 100) u = 100;
    PWM->PWM_CH_NUM[0].PWM_CDTYUPD = (uint32_t)(u * MOTOR_CPRD / 100.0f);
}
```
Hvilken DIR-verdi som er «høyre», må testes. Bytt fortegn i programvaren hvis encoderen teller motsatt vei.

## Encoder (TC2 kanal 0 i QDEC-modus)
- Encoderkontakten (QUAD_A, QUAD_B, 3V3, GND) går til **PC25/PC26 = TIOA6/TIOB6**, periferi B.
- `TC_BMR` = QDEN | POSEN, og kanal 0 klokkes av XC0. Posisjonen leses i `TC2->TC_CHANNEL[0].TC_CV` (32 bit, med fortegn).
- **D4 = PC26 og PA29 samtidig!** PA29 skal ikke brukes (Motor Shield v26).

**Kalibrering:** encoderen er inkrementell. Ved oppstart kjøres vognen mot den ene enden med fast pådrag til posisjonen slutter å endre seg. Der nullstilles telleren (`TC_CCR = SWTRG`). Deretter kjøres den til den andre enden for å finne $x_{max}$. Joystick-referansen −100 … +100 % avbildes så til 0 … $x_{max}$.

## PI-regulator (labmanual 3.8.3–3.8.4)
**Krav:** en lukket posisjonssløyfe med tilbakekobling fra encoderen er **minstekravet** for godkjenning. Det holder med PI. Eksakt tuning er ikke viktig, men spillet må være spillbart.

$$u[n] = K_p\,e[n] + T K_i\sum_{i=0}^{n} e[i], \qquad e[n] = r[n] - y[n]$$

- **Fast T:** kjør regulatoren fra en timer-interrupt, f.eks. TC0 med RC-compare på 100 Hz, eller sett et flagg i ISR og kjør beregningen i hovedløkken. I-leddet forutsetter kjent, konstant T.
- **Dødbånd/friksjon:** ved små feil står vognen stille («stick effect»). I-leddet bygger opp pådraget til friksjonen overvinnes (labmanual 3.8.5).
- **Anti-windup:** stopp integrasjonen når pådraget er i metning.
- **Tuning:** start med bare $K_p$ (øk til lett oversving), og legg deretter til $K_i$ til stasjonæravviket forsvinner innen rimelig tid.

```c
volatile uint8_t ctrl_tick = 0;
void TC0_Handler(void) {
    (void)TC0->TC_CHANNEL[0].TC_SR;      // les SR for å kvittere
    ctrl_tick = 1;
}

int main(void) {
    /* init: WDT av, PWM ch0 (motor), ch1 (servo), TC2 QDEC, TC0 100 Hz, CAN */
    while (1) {
        if (ctrl_tick) {
            ctrl_tick = 0;
            int32_t pos = (int32_t)TC2->TC_CHANNEL[0].TC_CV;
            controller_step(ref_from_joystick(), pos);   // se T15
        }
        /* CAN-mottak, solenoid, IR … */
    }
}
```

## Solenoid
- **Krets (labmanual fig. 28):** SAM3X-pinne → 1 kΩ → **MPSA56** (PNP) → reléspole. Releet bryter **12 V** til solenoiden.
- **Flyback-diode over reléspolen:** uten den gir *inductive kick* spenningstopper som **resetter Node 2**.
- **Puls:** bare lang nok til å treffe ballen, f.eks. 50–100 ms. Bruk en timer eller tidsstempel, ikke `delay` i ISR. Debounce knappen, slik at ett trykk gir ett slag.
- **Forsyning:** solenoid og relé trekker mye strøm. Bruk god avkobling, gjerne en egen forsyning, og kondensatorer med riktig spenningsklasse («otherwise it may catch fire»). Når slaget fungerer, kan spenningen økes til 16 V for kraftigere slag (kort puls).

> [!OBS] PNP-transistoren
> Med en PNP-transistor er emitteren mot den positive forsyningen. Transistoren leder når basen trekkes **lavere** enn emitteren. Sjekk i labmanualens fig. 28 hvordan gruppen koblet den, og hvilken logisk verdi som aktiverer releet. Det avgjør om utgangen er aktiv høy eller aktiv lav.

## Typiske feil
| Symptom | Årsak |
|---|---|
| Motoren går bare én vei | DIR-pinnen ikke konfigurert som utgang (PER/OER) |
| Motoren rykker eller piper | For lav PWM-frekvens (hørbar), eller duty oppdateres midt i perioden |
| Regulatoren svinger | $K_p$ for stor, eller feil fortegn (positiv tilbakekobling!) |
| Vognen stopper rett før målet | Bare P-ledd. Friksjonsdødbånd. Legg til I |
| Stor oversving etter metning | Integrator-windup |
| Node 2 resetter ved slag | Manglende flyback-diode, felles forsyning eller dårlig avkobling |
| Posisjonen driver over tid | Encoder-signal med støy. Sjekk kabel og 3V3-forsyning |

> [!EKSAMEN] Eksamenskobling
> - H25 oppg. 10 og H24: timer for regulator og hvorfor timer.
> - H22 oppg. 17–18: servo-driver og PI-regulator i C.
> - H21: PID/servo.
> - Spørsmål om H-bro og decay, og kvadraturretning.

```quiz
L8
```
