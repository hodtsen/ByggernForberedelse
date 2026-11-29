---
id: T02
tittel: Elektronikk for innbygde systemer
kort: Jording, avkobling, pull-up, open collector, wired-AND, source/sink, tri-state, isolasjon og nivåkonvertering.
del: teori
nr: 2
lab: [L1, L2, L7, L8]
teori: [T03, T07, T10]
kode: [C02]
dokumenter: [atmega162, labmanual, avr042]
kilder:
  - "Forelesning 2 og 3 (s. 1–8) – Canvas"
  - "Labmanual v6.1.5, kap. 2.1.2–2.1.4, 2.1.12, 3.7.3"
  - "ATmega162-datablad 2513L: DC Characteristics s. 264–265, I/O-porter s. 65–83"
  - "User IO-board-manual (knappeheadere)"
  - "Eksamen H21 oppg. 2c (Canvas)"
---

> [!MAL] Læringsmål
> - Forklare hvorfor stjernejording og avkoblingskondensatorer er nødvendige, og hvor de plasseres
> - Forklare pull-up/pull-down og open collector/drain, og hvordan de gir wired-AND
> - Beregne seriemotstand for en LED og velge mellom aktiv-høy og aktiv-lav kobling
> - Forklare tri-state-utganger og hvorfor de trengs på en delt buss
> - Vurdere når et 3.3 V-signal kan kobles til en 5 V-inngang og omvendt

## Jording og jordsløyfer

Ledere har impedans. En strøm som går gjennom en felles jordleder gir derfor et spenningsfall som hever «jord» for kretsene lenger ut på lederen. Hvis jordlederne danner en **lukket sløyfe** (*ground loop*), virker sløyfen i tillegg som en antenne for magnetfelt fra motorer, solenoider og transformatorer.

**Stjernejording** (*star-point grounding*) betyr at alle jordledere går til **ett felles punkt** nær forsyningen. Hver IC får da sin egen returvei, og ingen sløyfer dannes. Samme prinsipp brukes for forsyningsspenningen (labmanual 2.1.2).

> [!LAB] I labben
> SRAM-lese- og -skrivefeil på breadboardet skyldes typisk støy fra dårlig jording og manglende avkobling. Solenoiden trekker store transiente strømmer, så den bør ha separat forsyning (labmanual 2.1.2, 3.8.5).

## Avkoblingskondensatorer

En digital IC trekker strøm i korte pulser hver gang transistorene skifter tilstand. Forsyningen og ledningene kan ikke levere slike raske strømendringer uten et spenningsfall på IC-ens forsyningspinne. En **avkoblingskondensator** (*decoupling capacitor*) mellom VCC og GND, plassert **så nær IC-en som mulig**, fungerer som et lokalt energilager under transientene. Kondensatorens impedans

$$Z_C = \frac{1}{j\omega C}$$

er lav for høye frekvenser, så den kortslutter samtidig høyfrekvent støy til jord.

Anbefalinger fra forelesning 3 (T. Williams, *The Circuit Designer's Companion*):

| Plassering | Kondensator |
|---|---|
| Per kort | 22 µF bulk-elektrolytt |
| Per 10 SSI/MSI-kretser | 1 µF tantal |
| Per 2–3 LSI-kretser | 1 µF tantal |
| Per forsyningspinne på LSI | 10–100 nF keramisk |
| Per oktal IC/MSI | 10–100 nF keramisk |
| Per 4 SSI-logikk-IC-er | 10–100 nF keramisk |

*SSI/MSI/LSI = small/medium/large-scale integration.* Labmanualen anbefaler 10–100 nF som et godt kompromiss.

> [!OBS] Typisk misforståelse
> «Avkoblingskondensatorer kan utelates når kretsen er batteridrevet» er **usant** (eksamen H22). Problemet skyldes ledningsimpedans og raske strømendringer, ikke hvilken energikilde som brukes. Husk også at tantalkondensatorer har **polaritet**.

## Pull-up, pull-down og open collector/drain

En **open collector**-utgang (bipolar) eller **open drain**-utgang (MOSFET) kan bare trekke utgangen **lav**. I «høy» tilstand er transistoren av, og utgangen flyter (høyimpedans). En **pull-up-motstand** mot logisk høy gir da et definert høyt nivå. Motstandsverdien er en avveining:
- **Liten R** gir raske stigeflanker, men stort strømforbruk når utgangen er lav.
- **Stor R** gir lite strøm, men langsomme flanker, fordi RC-tidskonstanten med linjekapasitansen blir stor.

Labmanualen oppgir typisk 10–100 kΩ for CMOS.

**AVR-portene har programmerbare pull-ups.** Når en pinne er inngang (`DDxn = 0`) og `PORTxn = 1`, kobles en intern motstand $R_{pu}$ på 20–50 kΩ til VCC (DS162 s. 264). Bitet `PUD` i `SFIOR` slår av alle pull-ups globalt. Portpinnen har også klippedioder mot VCC og GND som beskyttelse (forelesning 3 s. 5).

```c
DDRE  &= ~(1 << PE0);   // PE0 som inngang
PORTE |=  (1 << PE0);   // aktiver intern pull-up
if (!(PINE & (1 << PE0))) {
    // knappen er trykket (knappen trekker pinnen til GND)
}
```

> [!LAB] IO-kortets knapper
> Knappene på IO-kortet er *ikke tilkoblet* (flytende) når de ikke er trykket, og koblet til GND når de er trykket. For å lese dem direkte må du derfor slå på pull-up i MCU-en. Hvis du legger 5 V ut på en slik pinne og trykker, kortslutter du (helt til sikringen R3 løser ut). Joystick-knappen (`JOY_B`) fungerer på samme måte.

**Eksempel – induktiv nærhetssensor (forelesning 3 s. 7):** Sensoren har en open collector-utgang (SIG). Med pull-up til MCU-ens forsyning gir den et logisk signal som pulser når tennene på et tannhjul passerer. Det kan brukes til å måle turtall (input capture, se [timere](/teori/T08)).

## Wired-AND og wired-OR

Kobler man flere open drain-utganger til samme linje med én felles pull-up, blir linjen lav dersom **minst én** utgang trekker lav. Linjen er bare høy når **alle** slipper. Det er en **wired-AND** av de logiske nivåene (aktiv-lav: wired-OR av «trekk ned»-forespørslene).

```widget
wiredand
```

Dette er grunnlaget for [I2C](/teori/T10) (SDA/SCL med pull-ups, arbitrering) og for delte interrupt-linjer. Det samme prinsippet, med dominant og recessiv buss-tilstand, brukes på det fysiske laget i [CAN](/teori/T12). Der er «dominant» (logisk 0) den aktive tilstanden som vinner over «recessiv» (logisk 1).

## Source og sink – å drive en LED

En digital utgang kan **source** (levere strøm ut, når den er høy) eller **sink** (ta imot strøm, når den er lav). Mange logikkretser kan sinke mer strøm enn de kan source. Derfor er **aktiv-lav LED-kobling** vanlig (labmanual 2.1.3): LED-ens anode går via motstand til VCC, og katoden går til pinnen. LED-en lyser når pinnen er **lav**.

> [!FORMEL] Seriemotstand for LED
> $$R = \frac{V_{CC} - V_F - V_{OL}}{I_F}$$
> der $V_F$ er LED-ens forovervolt, $I_F$ ønsket strøm og $V_{OL}$ utgangens lav-spenning ved den strømmen. Er $V_{OL}$ ikke oppgitt, settes $V_{OL} \approx 0$. Velg nærmeste standardverdi **over** utregnet verdi, så strømmen ikke overstiger kravet.

**Eksempel (eksamensoppgave vist i forelesning 3):** Heartbeat-LED på PB0, sinker 10 mA, $V_{CC} = 5$ V, $V_F = 2$ V:
$$R = \frac{5 - 2}{0{,}010} = 300\ \Omega \quad (\text{med } V_{OL}\approx 0)$$
Med $V_{OL} \approx 0{,}5$ V blir $R \approx 250$ Ω. En standardverdi som 330 Ω holder strømmen sikkert under 10 mA.

Grenser fra DS162 (s. 264–265): $V_{OL} \le 0{,}7$ V ved $I_{OL} = 20$ mA (5 V), og summen av alle $I_{OL}$ i PDIP-kapsel ≤ 200 mA.

```widget
ledkalk
```

## Tri-state-utganger

En **tri-state**-utgang har tre tilstander: høy, lav og **høyimpedans** (Hi-Z, frakoblet). På en delt buss (f.eks. databussen til SRAM og ADC i [kapittel 6](/teori/T06), eller MISO på [SPI](/teori/T10)) må alle enheter unntatt én være i Hi-Z. Det styres av *chip select* og *output enable*. Er to utganger aktive samtidig og driver motsatt nivå, oppstår en **busskonflikt** (*bus contention*). Det gir en kortslutning mellom VCC og GND gjennom utgangstransistorene.

> [!LAB] I labben
> Labmanualen (3.5.6) advarer: «Ensure that only one SPI slave is active at any time, otherwise they will try to drive the MISO line concurrently making a short circuit.» SRAM og ADC på parallellbussen deler databussen og velges med adressedekoderen.

## Ubrukte innganger

Å ikke koble til et signal er **ikke** det samme som å sette det til 0 (labmanual 2.1.12). En flytende CMOS-inngang kan ta tilfeldige verdier, plukke opp støy og øke strømforbruket. Ubrukte innganger kobles til VCC eller GND. Et eksempel er den andre chip enable-pinnen på SRAM-en (labmanual 3.2.8).

## Galvanisk isolasjon

**Galvanisk isolasjon** betyr at det ikke er noen direkte ledende forbindelse mellom to kretser. Signalet overføres med lys (optokobler), magnetfelt (transformator) eller kapasitiv kobling. Det brukes for å
- bryte jordsløyfer mellom systemer med ulike jordpotensialer,
- beskytte lavspenningselektronikk mot høye spenninger og transienter,
- møte sikkerhetskrav (f.eks. medisinsk utstyr og nettspenning).

Typisk bruk er RS-485-grensesnitt med opto-isolatorer (se [kapittel 11](/teori/T11)) og industrielle I/O-moduler.

## Nivåkonvertering mellom 5 V og 3.3 V

ATmega162 kjører på 5 V, mens ATSAM3X8E (Node 2) bruker 3.3 V-logikk og **ikke er 5 V-tolerant**.

| Retning | Løsning (labmanual 3.7.3) |
|---|---|
| 5 V → 3.3 V (digitalt) | Spenningsdeler, f.eks. 1 kΩ / 2 kΩ: $V_{ut} = 5\cdot\frac{2}{1+2} \approx 3{,}3$ V |
| 3.3 V → 5 V (digitalt) | Nivåkonverter (f.eks. TXB0108) eller optokobler. Sjekk $V_{IH}$ |
| Analogt signal | Op-amp-krets (f.eks. spenningsfølger og skalering) |

**Kan 3.3 V drive en 5 V AVR-inngang direkte?** For ATmega162 er $V_{IH,min} = 0{,}6\,V_{CC} = 3{,}0$ V ved $V_{CC} = 5$ V (DS162 s. 264). 3.3 V ligger altså over terskelen og *fungerer*, men med liten margin. En nivåkonverter er mer robust (eksamen H21 2c godtok begge svar med begrunnelse).

> [!LAB] I labben
> IR-sensoren må gi 0–3.3 V til SAM3X-ens ADC. Bruk op-amp og verifiser nivået med oscilloskop **før** du kobler til MCU-en (LL4, labmanual 3.7.4). Se [L7](/lab/L7).

> [!EKSAMEN] Eksamensrelevant oppsummering
> - Stjernejording hindrer jordsløyfer og ulike jordpotensialer. Avkobling 10–100 nF tett ved IC-en.
> - Open drain/collector + pull-up gir wired-AND. Det er grunnlaget for I2C.
> - LED-motstand: $R = (V_{CC}-V_F-V_{OL})/I$. Aktiv-lav er vanlig fordi utganger sinker bedre.
> - Tri-state og chip select hindrer busskonflikt.
> - 3.3 V → 5 V AVR: $V_{IH} = 0{,}6\,V_{CC}$.

```quiz
T02
```
