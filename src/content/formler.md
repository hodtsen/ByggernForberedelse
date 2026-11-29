---
id: formler
tittel: Formelark
kort: Alle formler og oppskrifter fra plattformen på én side, med lenke til kapitlet der de forklares.
del: repetisjon
---

> [!TIPS] Bruk
> Formelarket er et oppslagsark. Hver formel er forklart og brukt i et eksempel i kapitlet det lenkes til. På eksamen har du bare databladene og en enkel kalkulator, så lær deg formlene og hvor tabellene står.

## Elektronikk og forsyning
| Hva | Formel | Kapittel |
|---|---|---|
| LED-motstand | $R = \dfrac{V_{CC} - V_F - V_{OL}}{I_F}$ | [T02](/teori/T02) |
| Line regulation | $100\cdot\dfrac{\Delta V_{out}}{\Delta V_{in}}$ % | [T03](/teori/T03) |
| Load regulation | $100\cdot\dfrac{V_{out,maxload} - V_{out,minload}}{V_{out,nomload}}$ % | [T03](/teori/T03) |
| Tap i lineær regulator | $P = (V_{in} - V_{out})I_L + V_{in}I_{GND}$, $\;\eta \approx V_{out}/V_{in}$ | [T03](/teori/T03) |
| Spole | $v = L\,\dfrac{di}{dt}$ (strømmen kan ikke endre seg momentant) | [T03](/teori/T03) |
| Buck (ideell, kontinuerlig) | $V_{out} = D\cdot V_{in}$ | [T03](/teori/T03) |
| Boost (ideell, kontinuerlig) | $V_{out} = \dfrac{V_{in}}{1-D}$ | [T03](/teori/T03) |

## Minne og adressedekoding
| Hva | Formel / oppskrift | Kapittel |
|---|---|---|
| Størrelse på blokk | $2^{\text{antall frie adressebit}}$ byte | [T06](/teori/T06) |
| Start / slutt | Faste bit etter CS-uttrykket, frie bit = 0 / = 1 | [T06](/teori/T06) |
| NAND universell | $\overline{A} = \text{NAND}(A,A)$, $\;A+B = \text{NAND}(\overline{A},\overline{B})$ | [T06](/teori/T06) |
| ATmega162 med JTAG-maske | XMM2:0 = 100 gir 12 aktive bit (4 KiB), og A12–A15 ignoreres | [L2](/lab/L2) |

## Timere (ATmega162)
| Hva | Formel | Kapittel |
|---|---|---|
| Tid per telling | $t = N/f_{clk}$ | [T08](/teori/T08) |
| Overflow | $f_{OVF} = \dfrac{f_{clk}}{N\cdot 2^n}$ | [T08](/teori/T08) |
| CTC-interrupt | $f = \dfrac{f_{clk}}{N(1+\text{OCR})}$ $\;\Rightarrow\;$ $\text{OCR} = \dfrac{f_{clk}}{N f} - 1$ | [T08](/teori/T08) |
| CTC toggle på pinne | $f_{OC} = \dfrac{f_{clk}}{2N(1+\text{OCR})}$ | [T08](/teori/T08) |
| Fast PWM | $f = \dfrac{f_{clk}}{N(1+\text{TOP})}$, duty ≈ $\dfrac{\text{OCR}+1}{\text{TOP}+1}$ | [T08](/teori/T08) |
| Phase correct PWM | $f = \dfrac{f_{clk}}{2N\cdot\text{TOP}}$ | [T08](/teori/T08) |
| Input capture: tid | $\Delta t = \dfrac{(\text{ICR}_2 - \text{ICR}_1) \bmod 2^{16}}{f_{clk}/N}$ | [T08](/teori/T08) |
| Velg prescaler | Minste $N$ som gir OCR/TOP ≤ $2^n - 1$ | [T08](/teori/T08) |

**Prescalere:** T/C0 og T/C1: 1, 8, 64, 256, 1024 (+ ekstern). **T/C3: 1, 8, 64, 256, 1024, 16, 32** (ingen ekstern). T/C2: 1, 8, 32, 64, 128, 256, 1024.

## Analog
| Hva | Formel | Kapittel |
|---|---|---|
| LSB | $V_{REF}/2^n$ | [T09](/teori/T09) |
| ADC-kode | $D = \left\lfloor \dfrac{V_{in}}{V_{REF}}\, 2^n \right\rfloor$ (maks $2^n - 1$) | [T09](/teori/T09) |
| PWM-middelverdi | $\bar V = V_{høy}\cdot\dfrac{t_{on}}{t_{on}+t_{off}}$ | [T09](/teori/T09) |
| RC-lavpass | $f_c = \dfrac{1}{2\pi RC}$ (PWM-frekvens ≫ $f_c$) | [T09](/teori/T09) |
| MAX156 konverteringstid | $t_{CONV} = \dfrac{18 N}{f_{CLK}}$ for $N$ kanaler | [T09](/teori/T09) |

## Seriell kommunikasjon
| Hva | Formel | Kapittel |
|---|---|---|
| UART (U2X = 0) | $\text{UBRR} = \dfrac{f_{osc}}{16\cdot\text{BAUD}} - 1$ | [T11](/teori/T11) |
| UART (U2X = 1) | $\text{UBRR} = \dfrac{f_{osc}}{8\cdot\text{BAUD}} - 1$ | [T11](/teori/T11) |
| Baudfeil | $\text{feil} = \left(\dfrac{\text{BAUD}_{faktisk}}{\text{BAUD}_{ønsket}} - 1\right)\cdot 100\,\%$ | [T11](/teori/T11) |
| SAM3X UART | $\text{CD} = \dfrac{\text{MCK}}{16\cdot\text{BAUD}}$ (UART_BRGR) | [T11](/teori/T11) |
| SPI SCK (ATmega162) | $f_{osc}/\{4, 16, 64, 128\}$ eller med SPI2X $\{2, 8, 32, 64\}$. Maks = $f_{osc}/2$ | [T10](/teori/T10) |
| SPI-modus | Mode 0/3 sampler på **stigende** flanke, mode 1/2 på **fallende** | [T10](/teori/T10) |

## CAN
| Hva | Formel | Kapittel |
|---|---|---|
| Rammelengde (std, uten stuffing) | $44 + 8N$ bit (maks 108) | [T12](/teori/T12) |
| Rammelengde (utvidet) | $64 + 8N$ bit | [T12](/teori/T12) |
| Med intermission | $+3$ bit (maks std 111) | [T12](/teori/T12) |
| Bittid | $t_{bit} = (1 + \text{PROP} + \text{PS1} + \text{PS2})\cdot T_Q$ | [T12](/teori/T12) |
| Samplingspunkt | $\dfrac{1 + \text{PROP} + \text{PS1}}{1 + \text{PROP} + \text{PS1} + \text{PS2}}$ | [T12](/teori/T12) |
| MCP2515 TQ | $T_Q = \dfrac{2(\text{BRP}+1)}{F_{OSC}}$ | [T12](/teori/T12) |
| SAM3X TQ | $t_{CSC} = \dfrac{\text{BRP}+1}{\text{MCK}}$, felt = TQ − 1, PHASE2 ≠ 0 | [T12](/teori/T12) |
| Arbitrering | Lavest ID vinner. Ingen preemption | [T12](/teori/T12) |
| Bit stuffing | Etter 5 like bit (SOF → CRC-sekvens) | [T12](/teori/T12) |

**Eksempel (125 kbit/s, 16 TQ, 87,5 %):** CNF1 = 0x03, CNF2 = 0xAE, CNF3 = 0x01 ↔ CAN_BR = 0x00290651.

## Aktuatorer og regulering
| Hva | Formel | Kapittel |
|---|---|---|
| Servo | 50 Hz, 1,5 ms midt, **0,9–2,1 ms** i labben | [T15](/teori/T15) |
| SAM3X PWM (venstrejustert) | $T = \dfrac{X\cdot\text{CPRD}}{\text{MCK}}$, høytid = CDTY (CPOL = 1) | [T15](/teori/T15) |
| Diskret PID | $u[n] = K_p e[n] + T K_i \sum e[i] + \dfrac{K_d}{T}(e[n] - e[n-1])$ | [T15](/teori/T15) |
| Induktiv last | Flyback-diode over spolen | [T15](/teori/T15) |

## Trådløst
| Hva | Formel | Kapittel |
|---|---|---|
| Shannon–Hartley | $C = B\log_2(1 + S/N)$ | [T14](/teori/T14) |
