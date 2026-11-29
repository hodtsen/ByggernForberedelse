---
id: L3
tittel: "Øving 3: A/D-konvertering og joystick"
kort: MAX156 på minnebussen, ADC-klokke fra Timer3, lesesekvens, referansespenning, kalibrering og retning for joystick og touch.
del: lab
nr: 3
teori: [T09, T08, T06]
kode: [C05]
dokumenter: [labmanual, max156, ioboard, atmega162]
kilder:
  - "Labmanual v6.1.5 kap. 3.3"
  - "Labforelesning 2 (s. 18–25)"
  - "MAX155/MAX156-datablad (19-2949 rev. 2), User-I/O board-manual"
---

> [!MAL] Læringsmål
> - Koble MAX156 til minnebussen og generere klokken med en timer
> - Lese alle fire kanaler med én konvertering
> - Gjøre om råverdier til kalibrert posisjon (%) og retning
> - Begrunne valg av referansespenning og målemodus

## Oppkobling
| MAX156 | Kobles til |
|---|---|
| D0–D7 | AD0–AD7 (PORTA), **direkte**, ikke via latchen |
| $\overline{CS}$ | Adressedekoderen (aktiv når A11 = 0 i anbefalt kart) |
| $\overline{RD}$ / $\overline{WR}$ | PD7 / PD6 |
| CLK | **OC3A (PD4)** eller OC1A (PD5) fra timer (labmanual 3.3.5) |
| BUSY | Valgfri inngang, f.eks. med pin change- eller ekstern interrupt. Ellers vent fast tid |
| AIN0–AIN3 | JOY_X, JOY_Y, PAD_X, PAD_Y fra IO-kortet |
| MODE | Avgjør konverteringstype (se databladet tabell 4) |

**User-I/O board (analoge utganger):**
- Joystick: JOY_X og JOY_Y gir 1–4 V (beskyttet med motstander). JOY_B gir GND ved trykk, så den trenger pull-up.
- Touch: PAD_X og PAD_Y gir 0–5 V som lavpassfiltrert PWM fra AVR128DA64.

## ADC-klokken
MAX156 har ingen intern oscillator. Lag en firkantpuls med **Timer3 i CTC og toggle av OC3A**:

$$f_{OC3A} = \frac{f_{clk\_I/O}}{2\cdot N\cdot(1+\text{OCR3A})}$$

Med $N = 1$ og OCR3A = 0 blir $f = 4{,}9152/2 = 2{,}4576$ MHz, innenfor 0,5–5 MHz.

```c
void adc_clock_init(void) {
    DDRD  |= (1 << PD4);                       // OC3A som utgang
    TCCR3A = (1 << COM3A0);                    // toggle OC3A ved compare match
    TCCR3B = (1 << WGM32) | (1 << CS30);       // CTC (TOP = OCR3A), ingen prescaler
    OCR3A  = 0;                                // 2,4576 MHz
}
```

## Lesing
Se forløpet i [T09](/teori/T09): skriv til ADC-adressen for å starte, vent til BUSY er høy (eller $t_{CONV}$ = 18·N/f ≈ 29 µs for N = 4), og les så fire ganger på rad for kanal 0–3. `volatile` på pekeren er avgjørende.

## Kalibrering og posisjon (labmanual 3.3.4)
- **Auto-kalibrering:** les verdien i nøytral stilling ved oppstart ($D_0$). Bruk også kjente eller målte ytterverdier ($D_{min}$, $D_{max}$).
- **Posisjon i %:** avbild lineært til −100 … +100 med ulik skala på hver side av $D_0$.
- **Retning:** `typedef enum { LEFT, RIGHT, UP, DOWN, NEUTRAL } joy_dir_t;`. Bruk en terskel, f.eks. |x| > 50 %, og velg aksen med størst utslag.
- **Støy:** touch-signalet er filtrert PWM og har ripple. Et enkelt glidende middel eller hysterese hjelper.

```c
typedef struct { int8_t x, y; } pos_t;

static int8_t to_percent(uint8_t d, uint8_t d0, uint8_t dmin, uint8_t dmax) {
    if (d >= d0) return (int8_t)(((int16_t)(d - d0) * 100) / (dmax - d0 ? dmax - d0 : 1));
    else         return (int8_t)(((int16_t)(d - d0) * 100) / (d0 - dmin ? d0 - dmin : 1));
}
```

> [!OBS] Referansespenningen
> Med intern 2,5 V-referanse metter alt over 2,5 V til 255. Joysticken (1–4 V) og touch (0–5 V) går høyere. Labmanualen viser til *External reference* i databladet. Vurder REFIN-området i databladet opp mot signalnivåene, og vit hvilken løsning gruppen din valgte (skalering av signalet eller annen referanse).

## Typiske feil
- Alle lesinger gir samme verdi: manglende `volatile`, ingen klokke på CLK, eller MODE feil koblet.
- Kanalene «bytter plass»: feil antall RD-pulser per konvertering, eller ny konvertering startet før forrige var lest ut.
- Konflikt på databussen: ADC og SRAM er aktive samtidig (dekoderfeil).
- Joystick-knappen leses feil: intern pull-up mangler (`PORTx |= (1<<n)` på en inngang).

> [!EKSAMEN] Eksamenskobling
> - H25 oppg. 1: freerun vs polled, single-ended, maks målbar spenning = Vref.
> - H25 oppg. 11: SPI-ADC MCP3004 (samme tankegang med ADC-driver og kanalvalg).
> - Timerformelen for klokkegenerering (CTC) går igjen i timeroppgavene.

```quiz
L3
```
