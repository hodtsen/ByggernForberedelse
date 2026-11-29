# 05 – Register- og maskinvareoversikt (Fase 1.5 pkt. 6)

Prioriteringsregel (fra oppdraget): registre som er brukt i labben, omtalt i forelesning eller labslides, eller brukt i eksamensfasit. Sidetall gjelder trykte sider i den versjonen som ligger i prosjektet:
- ATmega162: **2513L–AVR–03/2013**
- SAM3X: **11057C, 23. mar. 2015**

Bitlayout for ATmega162 er hentet ordrett fra Register Summary (s304–306, lagret i `data/atmega162_register_summary.txt`). Prioritet: **A** = må kunnes / brukes på eksamen, **B** = labforståelse, **C** = kjenne til.

## ATmega162 (Node 1)
| Register | Adresse I/O (minne) | Bits (7→0) | Funksjon | Side | Lab | Eksamen | Pri |
|---|---|---|---|---|---|---|---|
| SREG | 0x3F (0x5F) | I T H S V N Z C | Statusregister; I = global interrupt enable (sei/cli); lagres for atomisk blokk | 10 | ✓ | E25 (atomisk lesing) | A |
| MCUCR | 0x35 (0x55) | SRE SRW10 SE SM1 ISC11 ISC10 ISC01 ISC00 | SRE aktiverer XMEM; wait state øvre sektor; sleep; INT0/INT1 flankevalg | 30, 43, 84 | Ø2, Ø5 | E22 (kontrollbuss) | A |
| EMCUCR | 0x36 (0x56) | SM0 SRL2 SRL1 SRL0 SRW01 SRW00 SRW11 ISC2 | Sektorgrense og wait states for XMEM; INT2-flanke | 30, 44, 85 | Ø2 (wait states ved behov), LM fig 14 (ISC2) | – | B |
| SFIOR | 0x30 (0x50) | TSM XMBK XMM2 XMM1 XMM0 PUD PSR2 PSR310 | XMM2:0 maskerer høye adressebit (Table 4, s32: 100 → frigjør PC7–PC4 = JTAG); XMBK bus keeper; PUD deaktiverer pull-ups globalt | 32, 70, 105, 156 | Ø2 | E25 (12-bit buss) | A |
| GICR / GIFR | 0x3B / 0x3A | INT1 INT0 INT2 PCIE1 PCIE0 – IVSEL IVCE / INTF1 INTF0 INTF2 PCIF1 PCIF0 | Aktivere/flagge eksterne interrupts | 61, 86–87 | Ø5 (MCP2515 INT), LM fig 14 | – | A |
| DDRx / PORTx / PINx (A–E) | 0x1A/0x1B/0x19 (A) … | per pinne | Retning; utgang/pull-up; innlesing | 82–83 | alle | alle kodeoppgaver | A |
| TCCR0 | 0x33 (0x53) | FOC0 WGM00 COM01 COM00 WGM01 CS02 CS01 CS00 | T/C0 modus, utgangs-pinne-oppførsel, prescaler | 100 | ADC-klokke/scheduler | E24 (prescaler 1024 = CS02\|CS00), L5 | A |
| TCNT0 / OCR0 | 0x32 / 0x31 | – | Teller / sammenligningsverdi | 102 | | | B |
| TIMSK | 0x39 (0x59) | TOIE1 OCIE1A OCIE1B OCIE2 TICIE1 TOIE2 TOIE0 OCIE0 | Interrupt-maske T/C0–2 | 102, 134, 154 | ✓ | E23–E25 | A |
| TIFR | 0x38 (0x58) | TOV1 OCF1A OCF1B OCF2 ICF1 TOV2 TOV0 OCF0 | Interruptflagg; tømmes ved å **skrive 1** | 103, 135, 155 | ✓ | E23–E25 | A |
| TCCR1A | 0x2F (0x4F) | COM1A1 COM1A0 COM1B1 COM1B0 FOC1A FOC1B WGM11 WGM10 | T/C1 utgangsmodus + WGM-bit 1:0 | 128 | | E21, E22 (fast PWM mode 15) | A |
| TCCR1B | 0x2E (0x4E) | ICNC1 ICES1 – WGM13 WGM12 CS12 CS11 CS10 | Støyfilter + flanke for input capture, WGM 3:2, prescaler/ekstern klokke T1 | 131 | ✓ | E23–E25 (CTC: WGM12) | A |
| TCNT1 / OCR1A / OCR1B / ICR1 | 0x2C:0x2D / 0x2A:0x2B / 0x28:0x29 / 0x24:0x25 | 16-bit | Teller, sammenligning A/B (OCR1A = TOP i CTC mode 4 / fast PWM mode 15), input capture | 133–134 | ✓ | E22–E25 | A |
| TCCR2 / TCNT2 / OCR2 / ASSR | 0x27 / 0x23 / 0x22 / 0x26 | FOC2 WGM20 COM21 COM20 WGM21 CS22 CS21 CS20 / – AS2 TCN2UB OCR2UB TCR2UB | 8-bit asynkron T/C (32.768 kHz RTC-krystall) | 149–152 | – | E22 (TCCR2 = 00010101) | B |
| TCCR3A / TCCR3B | (0x8B) / (0x8A) | som T/C1 (COM3A1 … WGM30 / ICNC3 ICES3 – WGM33 WGM32 CS32 CS31 CS30) | T/C3, kun minneadresse (bruk navn i C) | 128–131 | ADC-klokke (OC3A = PD4) | E21, E24, E25 | A |
| TCNT3 / OCR3A / OCR3B / ICR3 | (0x88:0x89) … (0x80:0x81) | 16-bit | | 133–134 | | E25 (ICR3) | A |
| ETIMSK / ETIFR | (0x7D) / (0x7C) | – – TICIE3 OCIE3A OCIE3B TOIE3 – – / – – ICF3 OCF3A OCF3B TOV3 – – | Interrupt-maske/-flagg for T/C3 | 135 | | E21, E25 | A |
| SPCR | 0x0D (0x2D) | SPIE SPE DORD MSTR CPOL CPHA SPR1 SPR0 | SPI-oppsett: aktiver, master, modus, bitrekkefølge, klokkedeling | 162 | Ø4–5 | E25 (alle kodeoppg.), L7 | A |
| SPSR | 0x0E (0x2E) | SPIF WCOL – – – – – SPI2X | Overføring ferdig, kollisjon, dobbel hastighet (Table 68 s163) | 164 | Ø4–5 | E25 | A |
| SPDR | 0x0F (0x2F) | data | Skriving starter overføring; mottatt byte leses fra samme register | 164 | Ø4–5 | E25 | A |
| UDR0 / UCSR0A / UCSR0B / UCSR0C / UBRR0H:L | 0x0C / 0x0B / 0x0A / 0x20* / 0x20*:0x09 | RXC0 TXC0 UDRE0 FE0 DOR0 UPE0 U2X0 MPCM0 / RXCIE0 TXCIE0 UDRIE0 RXEN0 TXEN0 UCSZ02 RXB80 TXB80 / URSEL0 UMSEL0 UPM01 UPM00 USBS0 UCSZ01 UCSZ00 UCPOL0 | USART0. *UCSR0C og UBRR0H deler adresse; URSEL = 1 velger UCSR0C | 186–190 (baud s169, Table 82 s196) | Ø1 | L11 (UBRR) | A |
| USART1-tilsvarende | 0x03 / 0x02 / 0x01 / 0x3C* / 0x00 | | USART1 (PB2/PB3) | 186–190 | – | | C |
| ACSR | 0x08 (0x28) | ACD ACBG ACO ACI ACIE ACIC ACIS1 ACIS0 | Analog komparator (intern båndgap 1.1 V, interrupt-flanke) | 195 | – | E23 (LMT01) | B |
| WDTCR | 0x21 (0x41) | – – – WDCE WDE WDP2 WDP1 WDP0 | Watchdog | 53 | – | | C |
| MCUCSR | 0x34 (0x54) | JTD – SM2 JTRF WDRF BORF EXTRF PORF | JTAG-deaktivering, reset-årsak | 43, 51, 207 | – | | C |
| CLKPR | (0x61) | CLKPCE – – – CLKPS3:0 | Klokke-prescaler (CLKDIV8-fuse) | 41 | Ø1 (fuses) | | C |

**Interruptvektorer** (L5 s11, DS162 s57–59), avr-libc-navn:
| Vektor | Navn | Vektor | Navn |
|---|---|---|---|
| 1 | RESET | 13 | TIMER1_CAPT_vect |
| 2–4 | INT0/INT1/INT2 | 14–15 | TIMER1_COMPA_vect / COMPB |
| 5–6 | PCINT0/PCINT1 | 16 | TIMER1_OVF_vect |
| 7 | TIMER3_CAPT_vect | 17 | TIMER0_COMP_vect |
| 8–9 | TIMER3_COMPA/B | 18 | TIMER0_OVF_vect |
| 10 | TIMER3_OVF | 19 | SPI_STC |
| 11 | TIMER2_COMP | 20–25 | USART0/1 RXC/UDRE/TXC |
| 12 | TIMER2_OVF | 26–28 | EE_RDY, ANA_COMP, SPM_RDY |

⚠ Vektornavn verifiseres mot avr-libc iom162.h i Fase 2.

**Nøkkeltabeller å lenke til:**
- Table 4 (XMM, s32)
- Fig. 13 (XMEM-syklus, s28)
- Table 56 (WGM-moduser T/C1/T/C3, s130)
- Table 64 (T/C2 clock select, s151)
- Table 68 (SPI SCK, s163)
- Fig. 73/74 (SPI-timing, s163)
- Baud-formler (s169)
- Table 82 (UBRR-eksempler, s196)

## ATSAM3X8E (Node 2)
| Periferi | Registre (CMSIS-navn) | Funksjon i labben | Side DS3X | Pri |
|---|---|---|---|---|
| PMC | PMC_PCER0, PMC_PCER1 (PID ≥ 32), PMC_PCR (CAN-klokkedeler) | Aktivere periferiklokker (Table 9-1 PID: PIOA 11, PIOB 12, PIOC 13, UART 8, TC0–8 27–35, PWM 36, ADC 37, CAN0 43) | 537–561; Table 9-1 s38–39 | A |
| WDT | WDT_MR (WDT_MR_WDDIS) | Slå av watchdog | 265 | A |
| PIO | PIO_PER/PDR/PSR, PIO_OER/ODR/OSR, PIO_SODR/CODR/ODSR, PIO_PDSR, PIO_PUER/PUDR, PIO_ABSR, PIO_IDR | GPIO (DIR, solenoid), periferivalg A/B (CAN0 = A, PWMH0/1 = B, TIOA6/TIOB6 = B) | Fig. 31-3 s621; Table 31-2 s629; s630–656 | A |
| UART | UART_MR, UART_BRGR (CD = MCK/(16·baud)), UART_CR, UART_SR, UART_THR/RHR | printf til PC via 16U2 | 760–768 | B |
| PWM | PWM_CLK (DIVA/PREA), PWM_ENA, PWM_CMRx (CPRE, CPOL, CALG), PWM_CPRDx, PWM_CDTYx (+ UPD-registre) | Servo 50 Hz (kanal 1, PB13), motor (kanal 0, PB12) | Table 38-2 s973–974; s1006–1048 | A |
| TC | TC_CCR (CLKEN, SWTRG), TC_CMR (capture/waveform), TC_BMR (QDEN, POSEN, TC0XC0S …), TC_CV, TC_RA/RB/RC, TC_SR, TC_IER | Kvadraturdekoder (TC2 kanal 0 = TC6, PC25/PC26), periodisk interrupt for regulator | Table 36-4 s858–859; 871–901 | A |
| ADC | ADC_MR (FREERUN, PRESCAL …), ADC_CHER, ADC_CR (START), ADC_CDRx, ADC_LCDR, ADC_ISR | IR-sensor (freerun single-ended) | 43.5.3 s1319; 1325–1341 | A |
| CAN | CAN_MR (CANEN), CAN_BR, CAN_SR, CAN_IER/IDR, CAN_MBx: CAN_MMR (MOT), CAN_MAM, CAN_MID (MIDvA, MIDE), CAN_MDL/MDH, CAN_MCR (MDLC, MTCR), CAN_MSR (MRDY, MDLC) | Mottak av joystick-data, sende status (handout can.c) | 40.7.4 s1192–1197; s1212–1240 | A |
| NVIC | NVIC_EnableIRQ, NVIC_ClearPendingIRQ, `__enable_irq/__disable_irq` | Interrupts (CAN0_Handler, TCx_Handler) | 153–155 | B |
| SysTick | SysTick->LOAD/VAL/CTRL | Alternativ tidsbase (handout time.c) | Cortex-M3 (ARM) | C |

## Byggern-spesifikk maskinvare (oppsummert)
| Komponent | Node | Grensesnitt | Nøkkeldata | Dokument |
|---|---|---|---|---|
| MC7805/LM7805 | 1 | Forsyning | 5 V, 8–12 V inn, blir varm | MC7805-datablad (kursside), L4 |
| ATmega162 | 1 | – | 16 KB Flash, 1 KB SRAM, 512 B EEPROM, 2 × USART, SPI, T/C0–3, XMEM 64 KB, JTAG | DS162 |
| MAX233 | 1 | RS-232 | T1IN/R1OUT ↔ TXD/RXD; ingen eksterne kondensatorer | Kursside |
| 74ALS573 | 1 | Latch | Transparent D-latch, LE = ALE | Kursside |
| SN74HC00 | 1 | NAND | Adressedekoder | Kursside |
| IDT7164 | 1 | SRAM 8K×8 | 2 chip enable (/CS1, CS2) | Kursside |
| MAX156 | 1 | ADC, parallell | 4 kanaler, 8-bit SAR, 3.6 µs/kanal, ekstern CLK, BUSY, MODE, intern Vref 2.5 V | Kursside, LL2 |
| MCP2515 | 1 | SPI ↔ CAN-kontroller | 16 MHz krystall, INT-pinne, 3 TX/2 RX-buffere, filtre/masker | Kursside, LL3 |
| MCP2551 | 1 | CAN-transceiver | Rs 22 kΩ (slew rate) | Kursside |
| User-I/O board | 1 | SPI-slave + analoge utganger | Se IO-manual: kommandoer 0x01–0x07, timing 40 µs/2 µs | IO |
| ATSAM3X8E (Due) | 2 | – | Cortex-M3 84 MHz, 3.3 V, CAN0/1, PWM 8 ch, TC 9 ch, ADC 12-bit | DS3X, Due pinout/skjema (kursside) |
| ATmega16U2 | 2 | USB↔UART | DTR → reset | LM 3.6 |
| MCP2562 | 2 | CAN-transceiver | CAN_TERM-jumper 120 Ω | MS |
| DRV8871 (v26) / A3959 (eldre) | 2 | PWM+DIR | 1.9 A grense, fast decay / phase-enable | MS, kursside |
| Encoder RE30E | Game board | Kvadratur | Inkrementell | Kursside |
| Servo | Game board | PWM 50 Hz | 0.9–2.1 ms; 8.3 V forsyning fra shield (v26) | MS, LM |
| TSHA5200 + PD202B + MCP60x | Game board / breadboard | Analog | IR-beam | Kursside |
| MPSA56 + relé + solenoid | Node 2 / game board | GPIO | 12 V, flyback-diode | LM 3.8.2 |
