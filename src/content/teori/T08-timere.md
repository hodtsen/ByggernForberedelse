---
id: T08
tittel: Timere og tellere
kort: Prescaler, normal-, CTC- og PWM-modus, formler, input capture, ekstern klokke, asynkron Timer2 og SAM3X sine TC-er og kvadraturdekoder.
del: teori
nr: 8
lab: [L3, L7, L8]
teori: [T07, T09, T15]
kode: [C05, C06, C07, C12, C14, C15, C20, A03, A04, F01]
dokumenter: [atmega162, sam3x, labmanual]
kilder:
  - "Forelesning 5 (s. 9–15), forelesning 6 (s. 3–10) – Canvas"
  - "Labforelesning 2 (s. 23–24), labforelesning 4 (s. 22–24) – Canvas"
  - "Labmanual v6.1.5 kap. 2.2.5, 3.3.5, 3.7, 3.8"
  - "ATmega162-datablad 2513L: Timer/Counter0 s. 92–103 (Table 51), 16-bit T/C1/T/C3 s. 107–135 (Table 56 s. 130, Table 57/58 s. 132), Timer/Counter2 s. 138–156 (Table 64 s. 151)"
  - "SAM3X-datablad 11057C: Timer Counter kap. 36 (s. 858–901)"
  - "Eksamen H22 oppg. 13, H23 oppg. 12–15, H24 oppg. 10–12, H25 oppg. 9–13 (Canvas)"
---

> [!MAL] Læringsmål
> - Forklare oppbygningen av en timer/teller: klokkekilde, prescaler, tellerregister, sammenligningsregister og flagg
> - Velge modus (normal, CTC, fast PWM, phase correct) og beregne prescaler og OCR/TOP for en gitt frekvens
> - Konfigurere Timer0–3 på ATmega162 med riktige registre og bit
> - Bruke input capture til å måle periode og pulsbredde, inkludert overflow og flankebytte
> - Bruke en timer som ekstern pulsteller og som tidsbase for flere periodiske oppgaver
> - Kjenne SAM3X sine TC-er: capture/waveform og kvadraturdekoder

> [!EKSAMEN] Høy prioritet
> Timerberegninger og -konfigurasjon har kommet **hvert år**: numerisk OCR (H23, H25), valg av prescaler (H24, H25), registerlinjer i nedtrekk (H24) og hele drivere med CTC eller input capture i designcaset (H21–H25).

## Hva er en timer/teller?

En **timer/counter (T/C)** er en maskinvareteller som går **uavhengig av CPU-en**. Den kan:
- gi periodiske interrupts (*system tick*, scheduling av oppgaver),
- telle eksterne pulser,
- måle tid og frekvens (input capture),
- generere firkantbølger og PWM direkte på en pinne (*CPU-independent manipulation of I/O pins*).

Forelesning 5 s. 9.

**Oppbygning:**
- **Klokkekilde:** systemklokken via en **prescaler** som deler frekvensen med $N$, en ekstern pinne (Tn), eller en asynkron 32 kHz-krystall for Timer2.
- **Tellerregister** `TCNTn`, som teller opp (eller opp/ned i phase correct).
- **Sammenligningsregistre** `OCRnA/B`: ved likhet (*compare match*) settes et flagg, og en pinne (`OCnx`) kan settes, nullstilles eller toggles.
- **TOP** er tellerens maksverdi i modusen. **BOTTOM** = 0. **MAX** = $2^n - 1$.
- **Flagg:** `TOVn` (overflow), `OCFnx` (compare match), `ICFn` (input capture). Med enable-bit i `TIMSK`/`ETIMSK` gir de interrupts.

### ATmega162 har fire timere

| Timer | Bredde | Spesielt | Prescalere $N$ (CS-bit) | Utgangspinner |
|---|---|---|---|---|
| **T/C0** | 8 bit | | 1, 8, 64, 256, 1024; ekstern T0 (PB0) | OC0 = PB0 |
| **T/C1** | 16 bit | Input capture (ICP1 = PE0), to compare-kanaler | 1, 8, 64, 256, 1024; ekstern T1 (PB1) | OC1A = PD5, OC1B = PE2 |
| **T/C2** | 8 bit | **Asynkron**: kan klokkes av 32,768 kHz-krystall på TOSC1/2 (real-time clock) | 1, 8, 32, 64, 128, 256, 1024 | OC2 = PB1 |
| **T/C3** | 16 bit | Input capture (ICP3 = PD3) | 1, 8, 64, 256, 1024, **16, 32** (ingen ekstern klokke) | OC3A = PD4, OC3B = PB4 |

Tabell 51, 57, 58 og 64 i DS162. Merk at **Timer3 har prescaler 16 og 32** (CS32:0 = 110 og 111). Det brukes i fasiten til H25 oppg. 12.

> [!FORMEL] Prescaler-koder for T/C0 og T/C1 (DS162 Table 51/57)
> | CS2 CS1 CS0 | Klokke |
> |---|---|
> | 000 | Stoppet |
> | 001 | $f_{clk}/1$ |
> | 010 | $f_{clk}/8$ |
> | 011 | $f_{clk}/64$ |
> | 100 | $f_{clk}/256$ |
> | 101 | $f_{clk}/1024$ |
> | 110 / 111 | Ekstern pinne (Tn), fallende / stigende flanke |
>
> T/C3: 110 = /16, 111 = /32. T/C2: 001 /1, 010 /8, 011 /32, 100 /64, 101 /128, 110 /256, 111 /1024.

## Moduser

Modus velges med **WGM**-bitene (*Waveform Generation Mode*). De ligger i `TCCR0` for Timer0 (`WGM01:00`), og er delt mellom `TCCRnA` (`WGMn1:0`) og `TCCRnB` (`WGMn3:2`) for 16-bit-timerne. Forelesning 5 s. 14:

### Normal mode
Telleren teller fra 0 til MAX og ruller over. `TOVn` settes ved overflow.
- Bruk: periodiske interrupts med grov oppløsning, tidsmåling med input capture, telling av eksterne pulser.

> [!FORMEL] Overflow-frekvens
> $$f_{OVF} = \frac{f_{clk}}{N\cdot 2^{n}}$$
> der $n$ = 8 eller 16 bit og $N$ = prescaler. Tiden per tellersteg er $N/f_{clk}$.

**Eksempel (forelesning 5, eksamen):** $f_{clk} = 2{,}62144$ MHz og Timer0 med $N = 1024$: $f_{OVF} = 2\,621\,440/(1024\cdot 256) = 10$ Hz. Dette brukes til en reguleringssløyfe på 10 Hz (H24 Code 1):
```c
TCCR0 = (1 << CS02) | (1 << CS00);   // normal mode, N = 1024
TIFR  = (1 << TOV0);                 // slett eventuelt ventende flagg (skriv 1)
TIMSK |= (1 << TOIE0);               // overflow-interrupt
sei();
```

### CTC – Clear Timer on Compare Match
Telleren nullstilles når den når **TOP = OCRnA** (eller ICRn i mode 12). Det gir en nøyaktig, valgbar periode.
- Bruk: presise periodiske interrupts, firkantbølge (toggle av OCnx).

> [!FORMEL] CTC
> $$f_{int} = \frac{f_{clk}}{N\,(1 + OCR)} \quad\Longrightarrow\quad OCR = \frac{f_{clk}}{N\,f_{int}} - 1$$
> Firkantbølge ved toggle av pinnen: $f_{OC} = \dfrac{f_{clk}}{2N(1+OCR)}$ (pinnen toggler én gang per periode).
>
> Velg **minste $N$** som gir $OCR \le 2^n - 1$. Det gir best oppløsning. $OCR$ må være et heltall. Er det ikke det, blir frekvensen litt feil. Sjekk feilen.

**Eksempel 1 (H25 oppg. 10):** 8 MHz og 100 Hz på Timer1 (16 bit).
- $N = 1$: $OCR = 80\,000 - 1$, som er > 65 535. **Flyter over.**
- $N = 8$: $OCR = 8\,000\,000/(8\cdot 100) - 1 = 9999$. ✔

**Eksempel 2 (H23 oppg. 12):** 6,5536 MHz, $N = 256$, 50 Hz gir $OCR1A = 6\,553\,600/(256\cdot 50) - 1 = 511$.

**Eksempel 3 (H25 oppg. 13):** 6,5536 MHz, $N = 64$, 10 Hz gir $OCR1A = 102\,400\cdot 0{,}1 - 1 = 10\,239$.

```c
// Timer1 CTC (mode 4, TOP = OCR1A), N = 64, 10 Hz ved 6,5536 MHz
TCCR1A = 0;
TCCR1B = (1 << WGM12) | (1 << CS11) | (1 << CS10);
OCR1A  = 10239;
TIFR   = (1 << OCF1A);
TIMSK |= (1 << OCIE1A);
```

```widget
timer
```

### PWM-moduser
- **Fast PWM** (*single slope*): teller 0 → TOP og starter på nytt. Høyere frekvens. Kan brukes til DAC og motor.
- **Phase correct PWM** (*dual slope*): teller opp til TOP og ned igjen. Symmetrisk puls og halv frekvens. Foretrekkes for motorstyring.
- **Phase and frequency correct PWM** (16-bit): som phase correct, men TOP oppdateres i BOTTOM. Sikker endring av frekvensen.

> [!FORMEL] PWM
> Fast PWM: $f_{PWM} = \dfrac{f_{clk}}{N\,(1+TOP)}$ $\qquad$ Phase correct: $f_{PWM} = \dfrac{f_{clk}}{2N\cdot TOP}$
>
> Non-inverting (`COMnx1:0 = 10`): pinnen settes i BOTTOM og nullstilles ved compare match. Duty $\approx \dfrac{OCRnx+1}{TOP+1}$ (fast PWM).

**16-bit WGM-tabell (DS162 Table 56, s. 130), de viktigste:**

| Mode | WGM13:10 | Modus | TOP |
|---|---|---|---|
| 0 | 0000 | Normal | 0xFFFF |
| 4 | 0100 | CTC | OCRnA |
| 5 / 6 / 7 | 0101 / 0110 / 0111 | Fast PWM 8 / 9 / 10-bit | 0x00FF / 0x01FF / 0x03FF |
| 1 / 2 / 3 | 0001 / 0010 / 0011 | Phase correct 8 / 9 / 10-bit | 0x00FF / 0x01FF / 0x03FF |
| 8 / 9 | 1000 / 1001 | Phase & freq. correct | ICRn / OCRnA |
| 12 | 1100 | CTC | ICRn |
| 14 | 1110 | Fast PWM | ICRn |
| 15 | 1111 | Fast PWM | OCRnA |

**Eksempel – servo-PWM 50 Hz på ATmega162 (H21/H22):** Fast PWM mode 15 (TOP = OCR1A), utgang på OC1B (PE2). Med 8 MHz og $N = 8$: $TOP = 8\,000\,000/(8\cdot 50) - 1 = 19\,999$. Hvert steg er da 1 µs, så `OCR1B = 1500` gir 1,5 ms puls.
```c
DDRE  |= (1 << PE2);                                           // OC1B utgang
TCCR1A = (1 << COM1B1) | (1 << WGM11) | (1 << WGM10);          // non-inverting på B, WGM11:10 = 11
TCCR1B = (1 << WGM13) | (1 << WGM12) | (1 << CS11);            // WGM13:12 = 11 → mode 15, N = 8
OCR1A  = 19999;                                                // TOP → 50 Hz
OCR1B  = 1500;                                                 // 1,5 ms
```

**Eksempel – 40 Hz PWM med 10-bit oppløsning (H24 Code 3):** Timer3 fast PWM 10-bit (mode 7, TOP = 0x3FF) på OC3A = PD4. $f = 2\,621\,440/(64\cdot 1024) = 40$ Hz:
```c
DDRD  |= (1 << DDD4);
TCCR3A = (1 << WGM30) | (1 << WGM31) | (1 << COM3A1);
TCCR3B = (1 << WGM32) | (1 << CS31) | (1 << CS30);             // N = 64
OCR3A  = (uint16_t)(0x03FF * duty_prosent / 100.0f);
```

### Klokkesignal til en ekstern krets (lab)
MAX156-ADC-en trenger en ekstern klokke på 0,5–5 MHz. Labmanualen (3.3.5) foreslår en timer i CTC eller PWM med utgang på **PD4 (OC3A)** eller **PD5 (OC1A)**. Med $f_{clk} = 4{,}9152$ MHz, CTC, $N = 1$, `OCR3A = 0` og toggle blir $f = 4{,}9152/(2\cdot 1) = 2{,}4576$ MHz:
```c
DDRD  |= (1 << PD4);                    // OC3A utgang
TCCR3A = (1 << COM3A0);                 // toggle OC3A ved compare match
TCCR3B = (1 << WGM32) | (1 << CS30);    // CTC (mode 4), N = 1
OCR3A  = 0;
```

## Flere periodiske oppgaver fra én timer (multi-rate)

Forelesning 6 s. 10 viser hvordan **én** timer-tick på 100 Hz kan drive både en 50 Hz- og en 10 Hz-oppgave. ISR-en teller tick og setter flagg. Hovedløkken kjører oppgavene. Dette er en lettvekts *scheduler* uten operativsystem (labmanual 2.2.5):

```c
static volatile bool flag_50hz = false, flag_10hz = false;

ISR(TIMER1_COMPA_vect) {                 // 100 Hz base-tick
    static uint8_t c50 = 0, c10 = 0;
    if (++c50 >= 2)  { c50 = 0; flag_50hz = true; }
    if (++c10 >= 10) { c10 = 0; flag_10hz = true; }
}
// main: if (flag_50hz) { flag_50hz = false; task_50hz(); } … og tilsvarende for 10 Hz
```

## Input capture – måle tid presist

Ved en valgt flanke på **ICPn**-pinnen kopierer maskinvaren **TCNTn til ICRn** og setter `ICFn`. Tidsstempelet blir eksakt, uavhengig av hvor lang tid det tar før ISR-en starter.
- `ICESn` (i `TCCRnB`): 1 = stigende flanke, 0 = fallende.
- `ICNCn`: støyfilter. Krever 4 like sampler og forsinker 4 klokkesykluser.
- `TICIEn` (Timer1: `TIMSK`, Timer3: `ETIMSK`): interrupt enable. Flagget `ICFn` ligger i `TIFR`/`ETIFR`.

**Periode:** to påfølgende stigende flanker. **Pulsbredde:** bytt `ICESn` i ISR-en mellom stigende og fallende. **Etter flankebytte bør `ICFn` slettes**, fordi bytte kan sette flagget (DS162).

$$\Delta t = \frac{(\text{ICR}_{2} - \text{ICR}_{1}) \bmod 2^{16}}{f_{clk}/N}$$
Med `uint16_t`-subtraksjon blir modulo-operasjonen gjort automatisk, så lenge intervallet er kortere enn én tellerperiode [U].

```c
// H25 oppg. 12 (forenklet): MAX6666-PWM på ICP3 (PD3), N = 32
volatile uint16_t t_high, t_low;

ISR(TIMER3_CAPT_vect) {
    static uint16_t last = 0;
    uint16_t now  = ICR3;
    uint16_t diff = now - last;          // modulær aritmetikk tåler én overflow
    if (TCCR3B & (1 << ICES3)) {         // fanget stigende flanke → lav-perioden er slutt
        t_low = diff;
        TCCR3B &= ~(1 << ICES3);         // neste: fallende
    } else {
        t_high = diff;
        TCCR3B |= (1 << ICES3);          // neste: stigende
    }
    last = now;
}
```

**Valg av prescaler for oppløsning (H25 oppg. 12):** 10 ms skal måles med 11-bit oppløsning ($2^{11} = 2048$ steg). Hvert steg blir $10\text{ ms}/2048 = 4{,}88$ µs, så $N = 6\,553\,600\cdot 4{,}88\cdot10^{-6} = 32$. Det er nøyaktig Timer3 sin prescaler /32.

> [!OBS] Overflow under måling
> Hvis pulsen kan være lengre enn én hel tellerperiode ($2^{16}\cdot N/f_{clk}$), må antall overflows telles i en `TOVn`-ISR og legges til (H21/H22-fasiter). Er pulsen garantert kortere, holder usignert differanse.

## Telle eksterne hendelser

Velger man **ekstern klokke** (CS = 110/111) for Timer0/1, teller `TCNTn` pulser på Tn-pinnen. Leser og nullstiller man telleren med fast intervall, får man **gjennomsnittlig frekvens** (H24 Code 2: lys-til-frekvens-sensoren TSL235 på T1 = PB1, avlest hvert 100 ms → $f = \text{count}\cdot 10$ Hz):
```c
DDRB  &= ~(1 << DDB1);                               // T1 inngang
TCCR1A = 0x00;
TCCR1B = (1 << CS12) | (1 << CS11) | (1 << CS10);    // ekstern klokke T1, stigende flanke
// i 10 Hz-ISR: count = TCNT1; TCNT1 = 0;   → light = count * 10 [Hz]
```

**Momentan måling** (perioden til hver puls) gjøres med **input capture på en 16-bit timer**. Det er riktig svar i H24 Code 2. Input capture er mer presist enn en ekstern interrupt som teller i programvare.

## Asynkron Timer2 – real-time clock

Timer2 kan klokkes fra en **32,768 kHz urkrystall** på TOSC1/TOSC2 (`AS2` = 1 i `ASSR`). Med $N = 128$ blir overflow-frekvensen $32\,768/(128\cdot256) = 1$ Hz. H22 oppg. 13 ba om toggle av OC2-pinnen i normal mode med denne frekvensen. Svaret var `TCCR2 = 0b00010101`, som gir `COM20` = 1 (toggle OC2 ved compare match) og `CS22:0` = 101 (/128).

## 16-bit-registre

16-bit-registre (TCNT1, OCR1A, ICR1 …) aksesseres via et midlertidig register (TEMP). **Høy byte skrives først og lav byte leses først.** C-kompilatoren gjør dette riktig når du skriver `OCR1A = 1249;`. Hvis både ISR og hovedprogram aksesserer 16-bit-registre, må tilgangen gjøres atomisk (DS162 s. 108).

## Timere på ATSAM3X8E

SAM3X har **9 TC-kanaler i 3 blokker** (TC0: kanal 0–2, TC1: 3–5, TC2: 6–8), hver med en 32-bit teller (DS3X kap. 36):
- Klokke (`TCCLKS` i `TC_CMR`): `TIMER_CLOCK1` = MCK/2, `2` = MCK/8, `3` = MCK/32, `4` = MCK/128, `5` = SLCK, eller eksterne XC0–XC2.
- **Capture mode:** måling på TIOA/TIOB. **Waveform mode:** PWM/periodisk med `WAVSEL` (f.eks. opp til RC med interrupt på RC compare, `CPCS`).
- Start med `TC_CCR = TC_CCR_CLKEN | TC_CCR_SWTRG`. Telleren leses i `TC_CV`. Flagg nullstilles ved å lese `TC_SR`.
- **Kvadraturdekoder** (QDEC): i blokk TC2 ([L8](/lab/L8)) brukes kanal 0 (= TC6, pinnene TIOA6 = PC25 og TIOB6 = PC26) med `QDEN` og `POSEN` i **`TC_BMR`** og `TCCLKS` = XC0. `TC_CV` gir da posisjonen i encoder-flanker, med retning.

```c
// SAM3X: periodisk interrupt 100 Hz fra TC0 kanal 0, MCK = 84 MHz, MCK/2 = 42 MHz
PMC->PMC_PCER0 = (1 << ID_TC0);
TC0->TC_CHANNEL[0].TC_CMR = TC_CMR_TCCLKS_TIMER_CLOCK1 | TC_CMR_WAVE | TC_CMR_WAVSEL_UP_RC;
TC0->TC_CHANNEL[0].TC_RC  = 420000;                 // 42 MHz / 100 Hz
TC0->TC_CHANNEL[0].TC_IER = TC_IER_CPCS;            // interrupt ved RC compare
NVIC_EnableIRQ(TC0_IRQn);
TC0->TC_CHANNEL[0].TC_CCR = TC_CCR_CLKEN | TC_CCR_SWTRG;

void TC0_Handler(void) { (void)TC0->TC_CHANNEL[0].TC_SR; /* sett flagg */ }
```

For PWM på Node 2 anbefaler labben **PWM-periferien** fremfor TC (TC ga hakkete servo). Se [kapittel 15](/teori/T15).

> [!LAB] Kobling til labben
> - Øving 3: ADC-klokken fra T/C (CTC/PWM) på PD4/PD5 ([L3](/lab/L3)).
> - Hele systemet: periodisk sending av CAN-meldinger og oppdatering av OLED, styrt av timer i stedet for polling (LL2, labmanual 3.5.6).
> - Øving 7–8: PWM til servo og motor, encoder i kvadraturdekodermodus, og fast samplingstid for PI-regulatoren via timer-interrupt ([L7](/lab/L7), [L8](/lab/L8)).

> [!EKSAMEN] Eksamensrelevant oppsummering
> - Normal: $f = f_{clk}/(N\cdot2^n)$. CTC: $OCR = f_{clk}/(N f) - 1$. Fast PWM: $f = f_{clk}/(N(1+TOP))$.
> - Velg minste prescaler som gir OCR/TOP innenfor $2^n-1$.
> - Timer1: CTC = `WGM12`. Prescaler 64 = `CS11|CS10`. Interrupt = `OCIE1A` i `TIMSK`. Flagget `OCF1A` slettes med `TIFR = (1<<OCF1A)`.
> - Timer3: registrene `TCCR3A/B`, `ETIMSK`, `ETIFR` og prescaler /16 og /32.
> - Input capture: `ICRn`, `ICESn` for flankebytte, `TICIEn`, modulær differanse og overflow-telling.
> - Hvorfor timer for PID? **I- og D-leddet forutsetter konstant, kjent tidssteg T** (H24, H25).

```quiz
T08
```
