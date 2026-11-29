# 06 – Oversikt over relevante tekniske manualer (Fase 1.1.4 / 1.5 pkt. 7)

## A. I prosjektet (gjennomgått)
| Dokument | Versjon | Brukes til |
|---|---|---|
| ATmega162-datablad | 2513L–AVR–03/2013 (kun tekst i prosjektet) | Node 1-registre, eksamensvedlegg |
| SAM3X/SAM3A-datablad | 11057C, 23.03.2015 (kun tekst, delt i to) | Node 2-registre |
| User IO-board | Nettside, utskrift 29.11.2026 | Protokoll/pinout IO-board |
| Motor Shield | Nettside v26, utskrift 29.11.2026 | Node 2-pinner, motordriver |
| Labmanual | v6.1.5 (okt. 2026) | Labben |
| CAN 2.0 Part B (Bosch) | Spesifikasjonsdel B | CAN |
| I2C UM10204 | Rev. 4, 13.02.2012 | I2C |
| TI SLLA272D | Rev. D, mai 2021 | RS-485 |
| USB in a Nutshell | beyondlogic | USB |
| National Semiconductor regulatorpapir | Linear + switching | Strømforsyning |

## B. Referert i kursmaterialet, funnet offentlig på kursets nettside (https://ttk4155.github.io/docs/)
Alle lenkene er hentet fra kursets offisielle sider 29.11.2026. Versjonene kontrolleres når PDF-ene åpnes i Fase 2.

| Dokument | Referert i | Relevans | URL |
|---|---|---|---|
| MCP2515 CAN Controller | LL3 (kap. 2–5, 7, 10–12), LM 3.5 | **A** – bit timing (kap. 5), instruksjoner (kap. 12), moduser, registre | https://ttk4155.github.io/docs/datasheets/MCP2515-CAN-Controller.pdf |
| MCP2551 CAN Transceiver | LL3, LM 3.6 | B | https://ttk4155.github.io/docs/datasheets/MCP2551-CAN-Transceiver.pdf |
| MAX155/MAX156 ADC | LL2, LM 3.3 | **A** (lab) – timing, MODE, konfig.-register | https://ttk4155.github.io/docs/datasheets/MAX155-MAX156-ADCs.pdf |
| SSD1309 OLED-kontroller | LM 3.4 (tabell 7-1), IO | B – kommandoer A1/C8/AF/20/B0/00/10 | https://ttk4155.github.io/docs/datasheets/oled-controller-SSD1309.pdf |
| MCOT128064H1V-WM OLED | LM 3.4 | C | https://ttk4155.github.io/docs/datasheets/MCOT128064H1V-WM-OLED.pdf |
| A3959 motor driver | LM 3.6/3.8, LL3–LL4 | B (eldre shield) | https://ttk4155.github.io/docs/datasheets/A3959-DMOS-full-bridge-PWM-motor-driver.pdf |
| SN74ALS573C latch | LM 3.2.4 | B | https://ttk4155.github.io/docs/datasheets/Latch-sn74als573c.pdf |
| SN74HC00 NAND | LM 3.2.3 | C | https://ttk4155.github.io/docs/datasheets/NAND-Gate-sn74hc00.pdf |
| IDT7164 SRAM | LL1, LM 3.2 | B | https://ttk4155.github.io/docs/datasheets/SRAM-IDT-7164SL.pdf |
| MAX233 RS-232 | LM 3.1 | B | https://ttk4155.github.io/docs/datasheets/RS232-Transceiver-MAX233.pdf |
| MC7805 regulator | LL1, LM 3.1 | B | https://ttk4155.github.io/docs/datasheets/Voltage-Regulator-MC7805.pdf |
| MPSA56 transistor | LM 3.8 | C | https://ttk4155.github.io/docs/datasheets/Transistor-MPSA56.pdf |
| Encoder RE30E | LM 3.8 fig 27 | C | https://ttk4155.github.io/docs/datasheets/encoder-re30e.pdf |
| IR-emitter TSHA5200 / fotodiode PD202B / op-amp MCP601–604 | LM 3.7 | C | …/ir-emitter-tsha5200.pdf, …/photodiode-PD202B.pdf, …/MCP601-MCP604-OpAmp.pdf |
| Arduino Due pinout (A000056) + skjema | LM 1.2.7 | B | https://ttk4155.github.io/docs/datasheets/A000056-full-pinout.pdf, https://ttk4155.github.io/docs/schematics/arduino-due-schematic.pdf |
| ATmega162 (original-PDF) | alle | **A** | https://ttk4155.github.io/docs/datasheets/ATmega162-Microcontroller.pdf |
| SAM3X/SAM3A (original-PDF) | Node 2 | **A** | https://ttk4155.github.io/docs/datasheets/SAM3X-SAM3A-Microcontroller-Datasheet.pdf |
| TXB0108, AT90USB1287, nRF52840, BT840F | Extras/ekstra | C | (kursside) |
| AN228 CAN Physical Layer | LM 3.5–3.6, LL3 | B | https://ttk4155.github.io/docs/user-guides/AN228-A-CAN-physical-layer-discussion.pdf |
| AN713 CAN Basics | LM 3.5.1 | B | https://ttk4155.github.io/docs/user-guides/AN713-CAN-Basics.pdf |
| AVR042 HW Design Considerations | LL1, LM 3.1.4 (reset-krets) | B | https://ttk4155.github.io/docs/user-guides/AVR042-AVR-hardware-design-considerations.pdf |
| Atmel-ICE User Guide | LM 2.1.9 | C | https://ttk4155.github.io/docs/user-guides/Atmel-ICE-Userguide.pdf |
| Labmanual (offentlig release) | – | A | https://github.com/TTK4155/lab_manual/releases (tag 6.1.5) |
| IO-board / Motor Shield / Kit list (nettsider) | – | A | https://www.itk.ntnu.no/doc/ttk4155-user-io-board/ , https://www.itk.ntnu.no/doc/ttk4155-motor-shield/ , https://www.itk.ntnu.no/doc/ttk4155-kit-list/ |
| Handout-kode | LL3, LM 3.6 | B | https://github.com/TTK4155/node2 , https://github.com/TTK4155/lab-tools , https://github.com/TTK4155/node1 |

## C. Referert, men ikke funnet på kurssiden (hentes fra produsent ved behov i Fase 2)
| Dokument | Referert i | Relevans |
|---|---|---|
| MCP2562 | MS | C. Drop-in for MCP2551 |
| DRV8871 | MS v26 | B. Shield v26 |
| AVR151 (SPI) | L6–L7 | C |
| AVR130 (timere, flaggtømming) | L5, eksamensfasiter | C |
| AVR221 (diskret PID) | LL4 | C |
| MCP3004 | E25 / L7 | B. Kun som eksamensvedlegg-trening. Plattformen gjengir protokollen med egne ord og lenker til Microchip |
| MAX6666/MAX6667 | E25 | B. Samme behandling som MCP3004 |
| TSL235 | E24 | C |
| DRV8251A | E24 | C |
| LMT01 | E23 | C |

Regel for Fase 2: Hvert slikt dokument hentes fra produsentens offisielle side, og versjonen kontrolleres før innholdet brukes. Finnes ingen offisiell kilde, merkes detaljen som usikker.
