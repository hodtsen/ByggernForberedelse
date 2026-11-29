---
id: L7
tittel: "Øving 7: Servo og IR-måldeteksjon"
kort: PWM-periferien på SAM3X for servo med sikre grenser, joystick-styring, IR-krets med fotodiode og op-amp, ADC freerun, digitalt filter og poengtelling.
del: lab
nr: 7
teori: [T15, T09, T08, T02]
kode: [C19, C21]
dokumenter: [labmanual, sam3x, motorshield]
kilder:
  - "Labmanual v6.1.5 kap. 3.7 (fig. 26, tabell 7)"
  - "Labforelesning 4 (s. 2–18)"
  - "SAM3X-datablad 11057C kap. 38 (PWM) og 43 (ADC)"
  - "Motor Shield v26 kap. 5 (Servo)"
---

> [!MAL] Læringsmål
> - Generere et sikkert servosignal med PWM-periferien og verifisere det med oscilloskop
> - Styre servoen med joystick-posisjonen fra Node 1
> - Dimensjonere IR-kretsen og tilpasse spenningen til ADC-en (0–3,3 V)
> - Filtrere IR-signalet og telle mål robust

## Servo
- **Signal:** 50 Hz, pulsbredde 0,9–2,1 ms (1,5 ms midt). Se [T15](/teori/T15).
- **Pinne:** PB13 = PWMH1 (periferi B), PWM-kanal 1. Arduino D21 (Motor Shield v26).
- **Forsyning:** servoen får 8,3 V fra buck-omformeren på shieldet, ikke fra Arduinoen (spiky strømtrekk).
- **PWM-periferien, ikke TC:** tidligere erfaring med TC ga hakking i servoen, og PWM-modulen krever lite oppsett (labmanual 3.7.6).

**Driverkrav (labmanual 3.7.7):**
1. Servo-driveren tar inn ønsket posisjon (f.eks. −100 … +100 %) og regner ut pulsbredden.
2. **Sikkerhetsgrense i programvare:** utgangen skal aldri kunne gå utenfor 0,9–2,1 ms, uansett input.
3. Verifiser med oscilloskop (cursors på høytiden) **før** servoen kobles til.

```c
#define SERVO_MIN_US 900
#define SERVO_MAX_US 2100

void servo_set_percent(int8_t p) {                 // −100 … +100
    if (p > 100) p = 100;
    if (p < -100) p = -100;
    int32_t us = 1500 + 6 * (int32_t)p;            // 900 … 2100
    if (us < SERVO_MIN_US) us = SERVO_MIN_US;      // dobbel sikring
    if (us > SERVO_MAX_US) us = SERVO_MAX_US;
    PWM->PWM_CH_NUM[1].PWM_CDTYUPD = (uint32_t)us * 2625 / 1000;   // MCK/32 = 2,625 MHz
}
```

> [!OBS] Polariteten
> Med `CPOL = 1` er høytiden = CDTY tellinger. Med CPOL = 0 blir høytiden CPRD − CDTY. Sjekk på skopet. En invertert puls på 18,5 ms kan ødelegge servoen.

## IR-målsensor
**Komponenter:** IR-LED (sender) og IR-fotodiode (mottaker) i hullene på sideveggene. Pinnene ligger på IO-headeren på spillbrettet (labmanual tabell 7: photo±, IR±).

**Krets (labmanual fig. 26):**
- **IR-LED:** 5 V → seriemotstand → LED. Strømmen begrenses etter databladet. Sjekk at den lyser med et mobilkamera (IR er synlig på de fleste kamera).
- **Fotodiode:** 5 V → fotodiode → **R** → GND. Lysstrømmen gir spenningen $V = R\cdot I_{photo}$. Velg R fra databladet slik at spenningen spenner godt mellom stråle og brudd.
- **Op-amp** (spenningsfølger, forsterker eller deler) tilpasser signalet til **0–3,3 V**, som er ADC-ens område. Den gir også lav kildeimpedans.
- Et enkelt RC-lavpassfilter før ADC-en kan dempe støy.

> [!OBS] Ikke over 3,3 V
> SAM3X-pinnene er ikke 5 V-tolerante. Mål signalet med multimeter eller skop **før** det kobles til Arduinoen (labmanual 3.7.7 pkt. 7).

## ADC og filtrering
- ADC i **freerun**, single-ended, én kanal (f.eks. kanal 7 = Arduino A0). Se [T09](/teori/T09) for registrene (ADC_MR, ADC_CHER, ADC_CR, ADC_CDR).
- **Digitalt filter:** glidende middel eller IIR ($\alpha = 1/16$ med skift).
- **Terskel med hysterese:** «brudd» når verdien går under $V_L$, og «stråle» igjen først over $V_H$.
- **Dødtid:** når et mål er registrert, ignoreres nye i ca. 0,5–1 s.
- **Poengteller:** én funksjon som returnerer antall mål. Den brukes av spill-logikken (labmanual 3.7.7 pkt. 10).

```c
typedef enum { BEAM_OK, BEAM_BROKEN } beam_t;

uint8_t ir_update(uint16_t raw, uint32_t now_ms) {   // kalles periodisk, returnerer 1 ved nytt mål
    static uint16_t y = 0;
    static beam_t state = BEAM_OK;
    static uint32_t last_goal = 0;
    y += raw - (y >> 4);                              // IIR, y ≈ 16·snitt
    uint16_t v = y >> 4;
    if (state == BEAM_OK && v < IR_LOW) {
        state = BEAM_BROKEN;
        if (now_ms - last_goal > 1000) { last_goal = now_ms; return 1; }
    } else if (state == BEAM_BROKEN && v > IR_HIGH) {
        state = BEAM_OK;
    }
    return 0;
}
```

## Typiske feil
- Servoen går til endestopp og summer: pulsen er utenfor området, polariteten er feil, eller CPRD/CDTY er byttet.
- Servoen hakker: TC-basert PWM eller duty oppdatert midt i perioden. Bruk `PWM_CDTYUPD`.
- IR gir alltid samme verdi: LED-en lyser ikke, R er for liten eller stor, eller kanalen er ikke aktivert.
- Mange falske mål: ingen hysterese eller dødtid, eller fremmedlys.

> [!EKSAMEN] Eksamenskobling
> - H25 oppg. 1: servoens pulsbredde.
> - H21/H22: servo-PWM med Timer1 (fast PWM mode 14/15) på ATmega162. Se kodeoppgave C14.
> - PWM → analog (RC-filter), freerun ADC og Vref.

```quiz
L7
```
