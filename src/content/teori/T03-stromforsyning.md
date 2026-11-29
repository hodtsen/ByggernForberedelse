---
id: T03
tittel: Strømforsyning og spenningsregulatorer
kort: Fra nett eller batteri til stabil forsyningsspenning – shunt-, lineære og svitsjede regulatorer.
del: teori
nr: 3
lab: [L1, L8]
teori: [T02]
kode: []
dokumenter: [linreg, swreg, mc7805, labmanual]
kilder:
  - "Forelesning 4 (s. 1–23) og 5 (s. 1) – Canvas"
  - "Reading material: Linear_Reg.pdf og Switching_Reg.pdf (National Semiconductor, C. Simpson)"
  - "Labmanual v6.1.5 kap. 3.1.4; Motor Shield v26 (buck-regulator for servo)"
  - "Eksamen H22 oppg. 7–9, H23 oppg. 4–5, H24 oppg. 2, H25 oppg. 3 (Canvas)"
---

> [!MAL] Læringsmål
> - Forklare kjeden fra nettspenning eller batteri til regulert forsyning
> - Definere og beregne *line regulation* og *load regulation*
> - Forklare shunt-regulator, lineær regulator (standard, LDO, quasi-LDO) og dropout-spenning
> - Beregne effekttap og virkningsgrad for en lineær regulator
> - Forklare buck- og boost-regulatoren, inkludert strømløp med bryteren PÅ/AV, og plassere komponentene riktig i et skjema
> - Sammenligne lineære og svitsjede regulatorer (støy, virkningsgrad, kompleksitet)

> [!EKSAMEN] Hvorfor dette kapittelet er viktig
> Regulatorer har kommet **hvert år**. Det har vært både «kryss av sanne»-oppgaver (H22, H23) og dra-og-slipp der du bygger en buck- eller boost-regulator (H23 buck, H24 og H25 boost). Spesielt skjemaene må sitte.

## Fra energikilde til regulert spenning

Kildene er typisk **nett** (230 V AC, 50 Hz), **batterier** eller **sol/brenselceller** (forelesning 4 s. 3). For nettdrift består kjeden av:

1. **Transformator** som transformerer ned spenningen ($N_1:N_2$).
2. **Helbro-likeretter** som gjør AC om til pulserende DC.
3. **Glattekondensator** som reduserer rippel.
4. **Spenningsregulator** som gir en stabil og støyfri spenning med riktig nivå og nok effekt, uavhengig av variasjoner i inngangsspenning og laststrøm.

### Ytelsesparametere

> [!FORMEL] Line og load regulation (forelesning 4 s. 5)
> $$\text{Line regulation} = 100\cdot\frac{\Delta V_{out}}{\Delta V_{in}}\ [\%]$$
> $$\text{Load regulation} = 100\cdot\frac{V_{out,\,maxload} - V_{out,\,minload}}{V_{out,\,nomload}}\ [\%]$$
> **Line regulation** måler hvor mye utgangen endrer seg når *inngangsspenningen* endrer seg. **Load regulation** måler hvor godt regulatoren holder utgangen når *laststrømmen* endrer seg. Begge bør være små.

**Eksempel:** Utgangen faller fra 5,02 V (ubelastet) til 4,98 V ved full last, og nominell utgang er 5,00 V. Da er load regulation $= 100\cdot(4{,}98-5{,}02)/5{,}00 = -0{,}8\ \%$. I praksis oppgis tallverdien, 0,8 %.

> [!OBS] Typisk feil
> «Load and line regulation parameters only apply for linear regulators» er **usant** (H22). Parameterne beskriver *alle* regulatorer.

## Shunt-regulator

Den enkleste regulatoren er en **Zener-diode** i parallell (shunt) med lasten, med en seriemotstand fra inngangen. Zener-dioden holder spenningen tilnærmet konstant ved å lede den strømmen som lasten ikke trenger. Den er enkel, men ineffektiv: det går alltid strøm gjennom shunten og seriemotstanden. «Simple shunt regulators can be based on a Zener diode» er **sant** (H23). «Shunt regulators are based on a Schottky diode» er **usant** (H22).

## Lineær regulator

### Prinsipp

En lineær regulator er en **spenningsstyrt strømkilde** som tvinger frem en fast spenning på utgangen (Linear_Reg fig. 1). Strukturen er:
- et **pass-element** (transistor) i serie mellom inngang og utgang,
- en **error amplifier** som sammenligner en nedskalert utgangsspenning (spenningsdeler $R_1/R_2$) med en **referansespenning** $V_{REF}$,
- tilbakekobling som justerer pass-elementet slik at $V_{out}$ holdes konstant.

Pass-elementet tar opp spenningsforskjellen $V_{in} - V_{out}$ som **varme**.

```widget
regulator
type: lineaer
```

### Dropout-spenning

**Dropout-spenningen** er den minste spenningsforskjellen $V_{in} - V_{out}$ som trengs for at regulatoren skal holde utgangen. Under denne regulerer den ikke lenger, og utgangen følger inngangen. Forelesning 4 s. 9 viser en 3,3 V-regulator med *off region*, *dropout region* og *regulation region*.

| Type | Pass-element | Dropout | Ground pin current | Kommentar |
|---|---|---|---|---|
| **Standard** | NPN Darlington | $V_D = 2V_{BE} + V_{CE(sat)}$, typisk 1,5–2,5 V | Lavest | Klassisk 78xx. LM7805 har ca. 2 V |
| **LDO** (*low dropout*) | Én PNP-transistor | $V_D = V_{CE(sat)}$, typisk 0,6–0,8 V maks, ned mot 50 mV ved lav last | **Høyest** (≈ laststrøm/β) | Dominerer i batteridrevne systemer |
| **Quasi-LDO** | NPN drevet av PNP | $V_D = V_{BE} + V_{CE(sat)}$, ca. 1,5 V | Lav | Mellomting |

*Ground pin current* er strøm som går fra inngangen til jord uten å nå lasten. Den er «sløst» strøm.

> [!OBS] Typiske feil (H22/H23)
> - «Low drop out voltage prevents the use of LDO regulators in battery powered systems» er **usant**. Lav dropout er nettopp grunnen til at LDO-er passer for batteri: man kan bruke mer av batteriets spenning.
> - «LDO regulators are known for their low drop out voltage **and good efficiency at high load currents**» er **usant**. LDO-en har høyest ground pin current, og som alle lineære regulatorer brenner den $(V_{in}-V_{out})I$ som varme.
> - «Linear voltage regulators use PWM to regulate linear transistors» er **usant**. PWM brukes i svitsjede regulatorer.
> - «Linear regulators are simple, inexpensive and low noise» og «Linear regulators generate less noise than switching regulators» er **sanne**.

### Effekttap og virkningsgrad

> [!FORMEL] Lineær regulator
> $$P_{tap} = (V_{in} - V_{out})\,I_L + V_{in}\, I_{GND} \qquad \eta = \frac{P_{out}}{P_{in}} = \frac{V_{out}I_L}{V_{in}(I_L + I_{GND})} \approx \frac{V_{out}}{V_{in}}$$

**Eksempel – 7805 i labben:** $V_{in} = 12$ V, $V_{out} = 5$ V og $I_L = 200$ mA gir
$P_{tap} \approx 7\cdot 0{,}2 = 1{,}4$ W og $\eta \approx 5/12 \approx 42\ \%$.
Derfor advarer LL1: *«the LM7805 voltage regulator may get hot»*. Med 8 V inn blir tapet bare 0,6 W.

### LM7805 i praksis

Labmanual 3.1.4: koble 7805 med kondensatorer på inn- og utgang som i databladet. Du kan bruke 1 µF på inngangen i stedet for anbefalte 0,33 µF. Bruk 8–12 V inn og kontroller med multimeter at utgangen er 5 V. Inngangskondensatoren stabiliserer når regulatoren står langt fra forsyningen. Utgangskondensatoren forbedrer transientrespons og stabilitet. H22 hadde en dra-og-slipp-oppgave med akkurat denne kretsen: **LM7805 med kondensator fra inngang til jord og fra utgang til jord**.

## Svitsjede regulatorer

### Grunnlag: induktansloven

> [!FORMEL] Induktans (Switching_Reg)
> $$v = L\,\frac{di}{dt}$$
> - Spenning over en spole oppstår bare når strømmen endres.
> - **Strømmen i en spole kan ikke endre seg momentant.** Det ville krevd uendelig spenning. Spenningen kan derimot endre seg momentant.

En svitsjet regulator bruker en transistor som **bryter** (helt på eller helt av, ingen lineær drift). Energi lagres midlertidig i en spole (og kondensator). Bryteren styres med **PWM** med duty cycle $D = t_{on}/T$. En tilbakekoblingskrets justerer $D$ for å holde $V_{out}$ konstant.

### Buck (step-down)

```widget
regulator
type: buck
```

**Topologi:** bryter i serie fra $V_{in}$ → **svitsjnode** → spole i serie til utgangen. En **diode** går fra svitsjnoden til jord (katode mot svitsjnoden, anode mot jord). En **kondensator** ligger over lasten.

- **Bryter PÅ:** strøm går fra $V_{in}$ gjennom bryteren og spolen til lasten. Spolestrømmen øker, energi lagres i spolen, og dioden sperrer.
- **Bryter AV:** spolen holder strømmen gående (den kan ikke endre seg brått). Strømmen sirkulerer gjennom **dioden** (frihjul), spolen og lasten. Spolestrømmen avtar.
- Kondensatoren glatter rippelen.

> [!FORMEL] Buck
> $$V_{out} = V_{PK}\cdot\frac{t_{on}}{T} = D\cdot V_{in}\qquad (0<D<1)$$
> Utgangen er middelverdien av pulsene på svitsjnoden (Switching_Reg: $V_{OUT} = V_{PK}\times T_{ON}/T_{PER}$).

### Boost (step-up)

```widget
regulator
type: boost
```

**Topologi:** **spole** i serie fra $V_{in}$ → svitsjnode. **Bryteren** (transistoren) går fra svitsjnoden til **jord** og styres av PWM. En **diode** går fra svitsjnoden til utgangen (anode mot svitsjnoden, katode mot utgangen). En **kondensator** ligger over lasten.

- **Bryter PÅ:** spolen kobles over $V_{in}$ og strømmen øker, slik at energi lagres. Dioden sperrer, og kondensatoren forsyner lasten.
- **Bryter AV:** spolestrømmen må fortsette. Spolespenningen legges i serie med $V_{in}$, dioden leder, og spolen lader kondensatoren til en spenning **høyere** enn $V_{in}$.

> [!SUPPLEMENT] Ideell boost-relasjon
> I kontinuerlig drift uten tap gjelder $V_{out} = \dfrac{V_{in}}{1-D}$. Dette er standard kretsteori og står ikke eksplisitt i forelesningen. Effekten bevares tilnærmet ($P_{in}\approx P_{out}$), så **utgangsstrømmen blir lavere enn inngangsstrømmen** når spenningen økes.

> [!OBS] Fra eksamen
> «A boost regulator boosts up output current while stepping down output voltage» er **usant** (H22). Det er omvendt: spenningen økes og strømmen reduseres.

### Buck-boost, flyback og flere topologier

Switching_Reg beskriver også:
- **Buck-boost (inverterende):** utgangen har motsatt polaritet av inngangen.
- **Flyback:** transformatorbasert. Gir galvanisk isolasjon og kan gi flere utganger, både over og under $V_{in}$.
- **Push-pull, halvbro og fullbro:** flertransistor-topologier for høyere effekt, ofte i nettdrevne (*off-line*) design.

### Ladningspumpe (*charge pump*, «flying capacitor»)

En **spoleløs** DC/DC-omformer bruker brytere og kondensatorer. En spenningsdobler lader kondensatoren $C$ til $V_{DD}$ og «stabler» den deretter oppå $V_{DD}$, slik at $V_{out} = 2V_{DD}$. Kretsen er enkel og kan ha høy virkningsgrad (forelesningseksempel: 98 %), men leverer **lav strøm** (eksempelet: < 45 mA). Den finnes som buck, boost og inverterende variant (forelesning 4 s. 21).

### Støy og layout

Svitsjede regulatorer er **støyende** (forelesning 4 s. 23):
- utgangsrippel, typisk 10–100 mV ved $f_{PWM}$,
- rippel på inngangsforsyningen,
- stråling fra strømsvitsjing i spolen, som kan forstyrre egen og andre kretser.

Kretser med lavnivåsignaler (< 100 µV) eller høy forsterkning krever ekstra tiltak.

## Lineær eller svitsjet – sammenligning

| | Lineær | Svitsjet |
|---|---|---|
| Virkningsgrad | ≈ $V_{out}/V_{in}$, lav ved stor spenningsforskjell | Høy (ofte 80–95 %) |
| Støy | Lav | Rippel og EMI ved $f_{PWM}$ |
| Kompleksitet/kostnad | Enkel og billig | Flere komponenter (spole, diode, kontroller) |
| Kan øke spenningen? | Nei | Ja (boost) |
| Varme | Mye ved stor $\Delta V$ | Lite |
| Batteri | LDO er egnet | Egnet |

> [!OBS] Fra eksamen
> - «Linear voltage regulators have better power efficiency than switching regulators» er **usant** (H23).
> - «Buck regulators should not be used when power efficiency is critical» er **usant** (H22).
> - «Switching regulators are suitable for battery powered applications» er **sant**, og «switching regulators have ripple noise at their output» er **sant**.

## Batteridrevne systemer

Li-ion og Li-Po har relativt flat utladningskurve rundt 3,6–3,7 V. Alkaliske celler har en gradvis fallende kurve (forelesning 4 s. 7). Et eksempel fra forelesningen er en boost-regulator (LTC3526L) som gir 3,3 V fra én AA-celle (0,8–1,6 V) til en EFM32-MCU.

> [!LAB] I labben
> - **Node 1:** LM7805/MC7805 lineær regulator fra 8–12 V labforsyning. Den blir varm, se effektregnestykket over.
> - **Node 2 (Motor Shield v26):** en **buck-regulator** lager 8,3 V til servoen fra 9–12 V-inngangen på 4 mm-kontaktene. Servoer trekker strøm i spisser, så de bør ikke forsynes fra Arduinoen.
> - **Solenoid:** egen forsyning (12 V, opptil 16 V i korte pulser) for å unngå spenningsfall og reset av MCU-ene.
>
> Se [L1](/lab/L1) og [L8](/lab/L8).

> [!EKSAMEN] Eksamensrelevant oppsummering
> - Line/load regulation: formler og betydning (gjelder alle regulatorer).
> - Shunt = Zener. Lineær = pass-transistor + error amp + Vref. LDO = lav dropout, høy ground current, egnet for batteri.
> - Lineært tap $(V_{in}-V_{out})I$, $\eta \approx V_{out}/V_{in}$.
> - **Buck:** bryter i serie → spole i serie, diode til jord, C over last. $V_{out} = D V_{in}$.
> - **Boost:** spole i serie → bryter til jord, diode til utgang, C over last. $V_{out} > V_{in}$, $I_{out} < I_{in}$.
> - Svitsjet = høy virkningsgrad + rippel/støy. Lineær = lav støy + lav virkningsgrad.

```quiz
T03
```
