# Notater – labforelesninger (Lab Lecture 1–4, H26, Tord Natlandsmyr)

## LL1 (28.08.2026) – Intro, praktisk, øving 1
- Prosjekt: innebygd system for ping-pong-spill. Node 1 = komponenter på breadboard; Node 2 = Arduino Due med eget shield, bare metal; drivere i C.
- Plan: uke 36 Ø1 initial assembly + RS-232; 37 Ø2 adressedekoding + ekstern RAM; 38 Ø3 A/D + joystick; 39–40 Ø4 OLED + SPI del 1 + IO-knapper; 41 Ø5 SPI del 2 + CAN-kontroller; 42 Ø6 ARM Cortex-M3 + kommunikasjon mellom noder; 43 catch-up; 44 Ø7 servo + IR; 45 Ø8 motor + solenoid; 46 catch-up + kodeinnlevering 13. nov 17:00; 47 evaluering.
- Node 1 komponenter: ATmega162 (SPI, parallellbuss, UART); CAN: MCP2515 + MCP2551; RS-232: MAX232; SRAM: IDT7164S20TPG; ekstern ADC: MAX156CNG+; regulator MC7805CT. Datablad + labmanual på ttk4155.github.io.
- IO Board (joystick, OLED, touch, knapper), Node 2 Arduino Due + shield, Pong Board (motor m/ vogn, servo, IR, solenoid).
- Blokkdiagram "Node Overview" (samme som L1 s9).
- MCU-intro; verktøy: Microchip Studio (Windows), avr-gcc + Makefile (Linux), Atmel-ICE (JTAG).
- Evaluering: godkjent/ikke godkjent; "The final written exam will to a great extent be based on the subjects of the lab." Muntlig 20 min, video, kode.
- HW-debug-tips (multimeter, oscilloskop, Tx/Rx-krysning, JTAG). Sikkerhet (LM7805 blir varm).
- Initial assembly: strøm (regulator), klokke (krystall), programmering (JTAG), test via RS-232 (driverbrikke). UART vs RS-232 (grensesnitt vs elektrisk standard), printf-wrapper, ingen FPU på ATmega162. AVR042 (hardware design considerations). Labmanual 2.1.10 HW-debug, 2.2.8–9 SW-debug.

## LL2 (04.09.2026) – Øving 2, 3, 4
- Ø1-recap: vanlige feil = feil JTAG-kobling, RX-RX/TX-TX.
- Memory-mapped I/O: I/O-enheter i adresserommet (SRAM, ADC). Bok 15.6 anbefalt.
- ATmega162 minnekart: 16-bit adresser, 64K; 0x0000–0x001F 32 registre, 0x0020–0x005F 64 I/O-reg, 0x0060–0x00FF 160 ext I/O, 0x0100–0x04FF intern SRAM (1024×8), 0x0500–0xFFFF ekstern SRAM.
- XMEM: SRE i MCUCR; volatile; maskere JTAG-pinner PC4–PC7 med XMM2:0 i SFIOR (tabell 4: XMM=100 → 4 adressebit, frigir PC7–PC4). SFIOR-bits: TSM, XMBK, XMM2, XMM1, XMM0, PUD, PSR2, PSR310. Pinout ATmega162 PDIP-40 (AD0–AD7 på PA, A8–A15 på PC, ALE PE1, WR PD6, RD PD7).
- Kodeeksempel xmem_init/xmem_write/xmem_read (NB skrivefeil "XMMO" → XMM0? Faktisk ønsket: XMM2 for å frigjøre PC4–PC7 – verifiser).
- Adressedekoding: kun én IC aktiv; NAND-port; foreslått: ADC 0x1000–0x17FF, SRAM 0x1800–0x1FFF; alternativ (NAND): ADC 0x1000–0x13FF, SRAM 0x1400–0x1FFF. (Merk: OLED var tidligere år på parallellbussen; i H26 er OLED på SPI.)
- SRAM-grensesnitt: AD7:0 multiplekset adresse/data, A15:8, ALE, /RD, /WR. Latch-timing (T1–T4, XMBK).
- Ø3: joystick (2 pot.meter + knapp), touch (styrt av IO-board-MCU, kapasitiv). MAX156: 4 kanaler, 8-bit SAR, parallell databuss, single-ended/differensiell, 3.6 µs/kanal, aktiv-lav CS, trenger CLK, BUSY. Timing-diagram (tCONV, tACQ…). CLK genereres med T/C i CTC/PWM 50 %. Funksjoner adc_init, adc_read(ch), pos_calibrate, pos_read.
- Ø4: SPI (skiftregister-animasjon), SPI mode 0, tabell 69 CPOL/CPHA; OLED MCOT128064H1V-WM, driver SSD1309, 128×64, GDDRAM 8 sider × 128 byte, D/!C i stedet for MISO; OLED-funksjoner; PROGMEM for font; menysystem; IO-knapper via IO-board-MCU (AVR128DA*) over SPI. Arkitektur inspirert av OSI: SPI-driver → meldingslag.

## LL3 (02.10.2026) – CAN, Øving 5, 6
- CAN: multi-master broadcast, meldingsbasert adressering, ikke-destruktiv arbitrering, ≤1 Mbit/s <40 m. Fysisk lag CANH 3.5 V / CANL 1.5 V dominant, 2.5 V recessiv, 120 Ω i hver ende. Arbitrering: lavest ID vinner (dominant 0). Rammefelter; bit stuffing etter 5 like (CRC delimiter, ACK, EOF stuffes ikke).
- Bit timing: tidskvanta TQ; SyncSeg, PropSeg, PS1, PS2; sampling mellom PS1/PS2; MCP2515: TQ fra tOSC og BRP; alle noder må ha samme bitlengde ("A lot of students get this wrong"). MCP2515 kap. 5.
- Meldings-ID: lav ID = høy prioritet; mask (don't care-bits) + filter; tabell 4-2 i MCP2515.
- MCP2515 (SPI, 18-pin: TXCAN, RXCAN, CLKOUT, TXnRTS, OSC1/2, INT, RXnBF, CS, SO, SI, SCK, RESET), trenger egen krystall. SPI-instruksjoner (READ 0x03, WRITE 0x02 – timing-diagram), moduser: configuration, normal, sleep, listen-only, loopback (kap. 10–11). Registre: CANCTRL, CNFn, CANSTAT, TXBnSIDH/L, RXBnSIDH/L, CANINTE/CANINTF, TXBnDLC/RXBnDLC, TXBnDm/RXBnDM, TXBnCTRL.TXREQ, RXBxCTRL.FILHIT, RXFnSIDH, RXMnSIDH. Funksjoner mcp2515_read/write/request_to_send/bit_modify/reset/read_status. Eksempelkode mcp2515_read, mcp2515_init (selvtest CANSTAT & MODE_MASK == MODE_CONFIG).
- Konfigurasjon (init): bit timing, mask/filter, modus. Per ramme: ID, DLC, data.
- Node 2: Arduino Due, ATSAM3X8E Cortex-M3, 32-bit, PMC (tabell 9-1, aktivere periferiklokker), integrert CAN, watchdog (WDT) må håndteres, ATmega16U2 USB-UART-bro, JTAG, 3.3 V logikk (ikke 5 V-tolerant).
- Motor shield: Allegro A3959 (phase/enable via TC PWM), 3×2 encoder-kontakt (kvadratur via TC encoder-modus), MCP2562 CAN-transceiver + termineringsjumper, 3×1 servokontakt.
- Handout-kode Node 2: UART og CAN; finne CAN_BR (datablad 40.9.6, 40.7.4 eksempel) som må matche CNF1–3 på MCP2515.
- Transceivere: MCP2551 / MCP2562 (pinout), fysisk lag, feildeteksjon, transientbeskyttelse, 120 Ω; AN228. Rs-pinne 22 kΩ til GND (slew-rate). Høynivå CAN-driver API + struct can_message {id, length, data[8]}.

## LL4 (23.10.2026) – Øving 7, 8
- ATSAM3X8E periferi-multipleksing (kap. 9, tabell 9-2: PA0 CANTX0/PWML3, PA1 CANRX0/PCK0, PA2 TIOA1/NANDRDY/AD0, PA3 TIOB1/PWMFI1/AD1), PIO-kontroller (kap. 31, fig. 31-3): PMC->PMC_PCERn |= (1<<PIDn); PIOx->PIO_PDR (deaktiver PIO), PIOx->PIO_ABSR (velg periferi A/B); PIO_PER/PSR/OER/ODR/SODR/CODR/ODSR/PUER/PUDR/MDER.
- PWM: duty cycle, middelspenning = Vcc·D.
- Servo: 50 Hz (20 ms), pulsbredde 1.5 ms midt, tillatt 0.9–2.1 ms; informasjon i pulsbredde. PWM-periferi (kap. 38, anbefalt; 5 V-nivåskiftede PIN44/PIN45 på shield) eller TC (kap. 36, PWM2-pinne). Registre: PWM_CLK, PWM_CMR(n), PWM_CPRD(n), PWM_CDTY(n), PWM_ENA.
- IR-system: IR-diode sender, fotodiode mottaker, motstand for strøm→spenning, op-amp spenningsfølger, [0, 3.3] V til intern ADC (kap. 43, 43.5.3). Registre ADC_MR, ADC_CHER, ADC_CR, ADC_CDR[n], ADC_LCDR. Freerun single-ended. Digital filtrering, telle mål.
- Motor: encoder via TC2 kanal 0 i kvadratur-/encodermodus, 32-bit teller; TC_CV, TC_BMR, TC_CCR. A3959: ENABLE (PWM for hastighet), DIR/PHASE for retning. PI(D)-posisjonsregulator, AVR221, fast samplingstid via TC-interrupt.
- Solenoid: ~12 V, relé via transistor (MPSA56 PNP), 1 kΩ base, beskyttelsesdiode (flyback) – ellers reset av node 2. Skjema s25.
- Evaluering uke 47.
