# Notater – forelesninger (Lecture 1–14, H26, Jo Arve Alfredsen)

Metode: full tekstuttrekk per side + visuell gjennomgang (kontaktark) av alle figur-/tekstfattige sider. Mange forelesninger gjentar slides fra forrige gang (L2→L3, L5→L6, L6→L7, L8→L9, L9→L10, L10→L11, L11→L12, L12→L13, L13→L14). Siste versjon er brukt som referanse.

## L1 (18 s) – Intro
- Kursambisjoner, temaliste (s6): elektronikk-basics, strømforsyning/regulatorer, prototyping, prosessorer/arkitekturer, MCU-eksempler, minne/minneaksess/adressedekoding/memory-mapped I/O, interrupts, I/O og busser, MCU-periferi, kommunikasjon (inter-IC, seriell, industrielle nett), trådløst (ISM, 802.11, BT, IrDA, LPWAN), digital/analog-grensesnitt (signalkondisjonering, AD/DA), sensorer/aktuatorer, batteri/lavstrøm, IoT, høyytelse/SBC/industri-PC, DSP.
- Eksamen: Inspera skoleeksamen lør 5. des 2026 09:00–13:00, 100 %. Lab godkjent (8 øvinger) = adgang.
- Bok: Catsoulis, Designing Embedded Hardware (2. utg.).
- s9: Systemskisse Term project: User ↔ Node 1 (Breadboard: voltage regulator, CAN controller, CAN transceiver, ATmega162, latch, logic, SRAM, ADC, MAX233/RS232, IO Board m/ joystick, touch, buttons, AVR, OLED) ↔ Node 2 (Shield: CAN transceiver, A3959 motor driver, motor encoder connector, servo connector, IR sensor/op-amp, solenoid; ATSAM3X8E, ATMEGA16U2 (USB)) ↔ Game board.
- Definisjoner: embedded system, open vs embedded vs deeply embedded (sense→process→act), krav (sanntid, sikkerhet, energi, størrelse, kost).
- Historikk: Whirlwind, AGC, Intel 4004 (1971), TI TMS1000 første MCU (1974).
- Blokkdiagram "Industrial embedded system": MCU sentrum, HMI/debug, comm/network, memory, FPGA/ASIC, A/D, D/A, sensors, actuators, electromechanical backup & safety, auxiliary systems (power, cooling).

## L2/L3 – Grunnleggende kretsteknikk (L3 er superset)
- Temaer: grounding, decoupling capacitors, pull-up resistors, open collector/drain, wired-OR/AND, sourcing/sinking current, tri-state, galvanisk isolasjon (mye på tavle!).
- Avkoblingsanbefalinger (T. Williams): 22 µF bulk/kort, 1 µF tantal per 10 SSI/MSI, 1 µF per 2–3 LSI, 10–100 nF keramisk per supply-pinne LSI, per oktal IC/MSI, per 4 SSI.
- AVR port-pinne: programmerbar pull-up (Rpu), klippedioder (beskyttelse), Cpin. DC-karakteristikk (VIL, VIH, VOL, VOH, RRST, RPU 20–50 kΩ).
- Eksempel: induktiv nærhetssensor med open-collector utgang (RPM-måling, tannhjul).
- "How to drive a LED from an MCU – example from an exam": eksamensoppgave (Problem 1, 30 %): a) frekvens på TOV1 for 16-bit Timer/Counter med 4,194304 MHz krystall og prescaler 64; b) heartbeat-LED på PB0 sink 10 mA, 5 V, Vf=2 V → beregn seriemotstand; c) bruk TOV1 interrupt til heartbeat + hold styr på oppetid.

## L4 – Strømforsyning og spenningsregulatorer (bok kap. 5 + Linear_Reg/Switching_Reg)
- Kilder: nett (230 VAC), batteri, sol/brenselcelle. Kjede: trafo → helbro-likeretter → glattekondensator → regulator.
- Regulator-krav; ytelsesparametre: Line regulation = 100·ΔVout/ΔVin [%], Load regulation = 100·(Vout,maxload − Vout,minload)/Vout,nomload [%].
- LM7805-datablad (tabell). Batterier: Li-Po/Li-ion vs alkaliske utladekurver.
- Shunt- og lineær regulator på tavle. Lineær: dropout-område, standard/LDO/quasi-LDO; prinsipp = spenningsstyrt strømkilde + sense/control; standard (Darlington pass-element + error amp + R1/R2 + Vref), LDO (PNP pass).
- Switching: buck (PWM 0<D<1, transistor ON/OFF, strømløp i spole, VSW, IL-bølgeform), boost; eksempel LTC3526L (0,8–1,6 V → 3,3 V, virkningsgrad); USB multifunction node (USB 5 V / ekstern 7–16 V → 12 V, 3,3 V OLED, 5 V MCU); ladningspumpe (flying capacitor, spenningsdobler Vout=2·VDD, <45 mA, 98 %); RGB LED-driver LTC3212.
- Støy i switchere: output ripple 10–100 mV @fPWM, supply ripple, stråling; forsiktig ved lavnivåsignaler.

## L5/L6 – Prosessorbegreper, ATmega162 Timer/Counter og interrupts
- Processor vs MCU vs SoC vs DSP (eks. MSP430 blokkdiagram, Exynos 5420). Instruksjonssyklus fetch/decode/execute. RISC/CISC, ordbredde, MIPS. CPU = data processing unit + program control unit; registre (accumulator, PC, IR, SP, status), register file, ALU.
- ATmega162 byggeklosser: AVR CPU, minner, buss, klokke, interruptsystem, periferi, I/O-porter.
- Timere: T/C0 (8-bit), T/C2 (8-bit async/RTC), T/C1 og T/C3 (16-bit). 12 av 28 interrupts fra timere. Interrupt-vektortabell (vektor 1–28, adresser 0x000–0x036).
- Interrupt: definisjon, ISR, lagre/gjenopprette tilstand, fordeler. Kodeskjelett ISR(VECTOR), sei().
- T/C1/T/C3-arkitektur (TCNTn, OCRnA/B, ICRn, TCCRnA/B, waveform generation, TOVn, OCnA/B, ICFn), klokke-prescaler (10-bit, CS02:0).
- Moduser (TCCRnA/TCCRnB): Normal (TOV, input capture, ekstern klokke), CTC (OCR/ICR som TOP), PWM (fast, phase correct, phase/frequency correct).
- Kodeeksempel eksamen: T/C0 overflow 10 Hz, F_CPU=2621440, prescaler 1024: TCCR0=(1<<CS02)|(1<<CS00); TIFR, TIMSK|=(1<<TOIE0); volatile flagg. NB: slide skriver TIFR|=(1<<TOV1) og kommentar "Enable TOV1" – sannsynlig skrivefeil (skal være TOV0) → må verifiseres mot datablad.
- L6 s10: Timer1 CTC mode 4, F_CPU=8 MHz, prescaler 64, OCR1A=1249 → 100 Hz tick, 50 Hz og 10 Hz oppgaver via tellere i ISR(TIMER1_COMPA_vect); TCCR1B|=(1<<WGM12); TIMSK|=(1<<OCIE1A); TCCR1B|=(1<<CS11)|(1<<CS10). Formel OCR1A = F_CPU/(Prescaler·f_tick) − 1.

## L6/L7 – Seriell synkron kommunikasjon: SPI (bok kap. 7 + AVR-datablad, AVR151)
- Grensesnittoversikt: parallelle busser, lokale seriebusser (SPI, I2C, UART, MicroWire, 1-Wire), seriellinjer (RS-232C, RS-422), nett (CAN, RS-485, USB, Ethernet), trådløst.
- SPI: 4-wire (SCLK, MOSI, MISO, /SS per slave), master/slave, = distribuert skiftregister (8+8 bit sirkel). Fire SPI-moduser (CPOL/CPHA), timing for CPHA=0/1 (sample/setup-kanter).
- ATmega162 SPI-blokk (pinner PB4 /SS, PB5 MOSI, PB6 MISO, PB7 SCK), SPCR-bitene SPIE, SPE, DORD, MSTR, CPOL, CPHA, SPR1, SPR0 (tabell 66–68 i datablad), SPSR (SPIF, WCOL, SPI2X), SPDR. Klokketabell fosc/4…/128.
- Eksempler: DS1305 RTC (SPI, registerkart 00H–7FH read / 80H–FFH write), AD5203 digital potensiometer, DataFlash, MCP3004 ADC.
- Eksamensoppgave H25 "MCP3004 Driver": SPI_Init (mode 0, SCK 1.6384 MHz ved F_CPU 6.5536 MHz → fosc/4, PB4 slave select), SPI_Transfer, MCP3004_Read (start-bit 0x01, config (1<<7)|(ch<<4), dummy 0x00, maske 0x03, kombinere 10 bit) – full fasitkode på L7 s19.

## L7/L8/L9 – CAN (bok kap. 12 + CAN_20B-dokument)
- Egenskaper: Bosch, fysisk + datalinklag, multi-master broadcast, innholdsadressert (ID = prioritet), konsistens, sanntid, 1 Mbps@40 m / 40 kbps@1 km.
- OSI-kart: LLC (acceptance filtering, overload, recovery), MAC (innkapsling, stuffing, arbitrering, feildeteksjon, ACK, serialisering), PHY (bit encoding, bit timing, sync), supervisor (fault confinement, bus failure management).
- Topologi ISO 11898-2 high-speed: CANH/CANL, 120 Ω terminering i hver ende, CAN-kontroller + transceiver, differensiell dominant/recessiv.
- Rammeformat: standard 11-bit (2.0A) og extended 29-bit (2.0B). Ramme-typer DATA, REMOTE, ERROR, OVERLOAD. Feltdiagrammer (SOF, arbitration (ID, RTR / SRR, IDE), control (r1/r0/IDE, DLC 4 bit), data 0–8 byte, CRC 15+delim, ACK slot+delim, EOF 7, IFS). Bitantall 44+8N (std) og 64+8N (ext).
- Feildeteksjon: form, bit, stuff, CRC, ACK error → error frame (6 dominante + echo + 8 recessive delimiter) → retransmisjon. P(uoppdaget)=error rate×4.7e-11.
- Feiltilstander: Error-Active ↔ Error-Passive (REC/TEC > 127) → Bus-Off (TEC > 255); tilbake etter 128×11 recessive bit.
- Node-implementasjon; MCU-er med integrert CAN (AT90CAN128, ATSAM3X8E, STM32U5).
- CAN FD (8→64 byte), CAN XL (ISO 2024, 2 kB, 20 Mbit/s), TTCAN, LIN (enkelttråd, master-slave 1+15, 20 kbit/s, UART-basert). Høyere lags protokoller: CANopen, DeviceNet, J1939, NMEA2000, CANaerospace (eksempel med ID-grupper og meldingsformat), AWD Haldex-eksempel.

## L9/L10 – I2C, MicroWire, 1-Wire (bok kap. 8 + I2C-spesifikasjon)
- I2C-oppsummering (L10 s4): SDA/SCL + pull-up, multi-master, open-drain wired-AND → arbitrering, 8-bit + ACK/NACK, 7/10-bit adresse, hastigheter 100 k / 400 k / 1 M / 3.4 M / 5 M (UFm, enveis).
- Terminologi (transmitter, receiver, master, slave, multi-master, arbitration, synchronization). Bus-drivere (open-drain + Rp). Bitoverføring (SDA stabil når SCL høy), START/STOP, ACK (9. klokke), typisk overføring (S, adresse 7 bit, R/W, ACK, data, ACK, P), arbitrering (master som sender 1 men ser 0 taper).
- TWI-modul i AVR (MEGA128): TWBR, TWCR, TWSR, TWDR, TWAR. Eksempel PCF8583 RTC (adresse 1010 00A0 R/W), I2C LCD.
- MicroWire: halv-dupleks 3-tråd, subset av SPI mode 0. 1-Wire: én dataledning, ~16 kbps, 100 m, parasittisk forsyning, 64-bit ROM ID. Sammenligningstabell 1-Wire/I2C/SPI.

## L10/L11 – UART, RS-232/422/485 (bok kap. 9 + RS485 Design Guide)
- UART: serie/parallell-omformer, asynkron, avtalte parametre (baud, databit, start/stopp, paritet), RX/TX-buffere; ATmega162 2× USART (UBRR, UDR, UCSRA/B/C), ATSAM3X8E 4× USART (Node 2).
- UART-ramme (St lav, 5–9 databit, P, Sp høy, idle høy; 9600 8N1). Klokke/sampling (16× oversampling, U2X=8×, majoritetssampling bit 8–10). Formler: BAUD = fosc/(16(UBRR+1)), UBRR = fosc/(16·BAUD) − 1; dobbel hastighet 8 i stedet for 16. Baudrate-tabell (1.8432/3.6864/7.3728 MHz gir 0 % feil – "hvorfor rare krystallverdier").
- RS-232C: ubalansert, space/mark ±3…15 V, ≤38.4 kbps (historisk), ≤25 m, flytkontroll RTS/CTS, XON/XOFF.
- RS-422: differensiell, punkt-til-punkt / multi-drop (1 driver, 10 mottakere), terminering ZT.
- RS-485: multipoint, 2-tråd (halv dupleks) og 4-tråd, driver/receiver/transceiver (D, R, DE, /RE), opp til 32 unit loads, SN65HVD178x, punkt-til-punkt / daisy-chain / bus+stub-kabling, typisk implementasjon med TVS-dioder, fail-safe, kabellengde vs datarate (RS-485/422 opp til 10 Mbps, 1200 m).

## L11/L12 – USB (bok kap. 11 + USB in a Nutshell)
- Evolusjon (1.0 12 Mbps … USB4 80 Gbps), kabel VBUS/D+/D−/GND, kontakter A/B, tiered star (maks 7 tier, 127 enheter), kommunikasjonsmodell (host, adresse, endepunkter EP0 IN/OUT…).
- Fire overføringstyper: control (EP0, enumerering), interrupt (garantert latens), bulk (ingen båndbreddegaranti, garantert levering), isochronous (båndbredde, ingen retransmisjon).
- Transaksjon: token packet → data packet → handshake (host-sentrisk). Pakker: token (IN 0x96, OUT 0xE1? – se slide: SYNC, PID, ADDR 7, ENDP 4, CRC5), SOF (frame number 11), DATA0/DATA1 (0–1023 byte, CRC16), ACK/NAK/STALL. Bulk-transfer-flyt.
- MAX3420E (SPI-basert USB-enhetskontroller), FTDI USB-RS485/422/232-bro (FT232R).

## L12 – Ethernet og trådløst
- IEEE 802 (LLC/MAC/PHY; 802.3 CSMA/CD, 802.4, 802.5), original buss-Ethernet (10BASE5/10BASE2), CSMA/CD-flytskjema (binær eksponentiell backoff, 16 forsøk) – "sammenlign med CAN-arbitrering" (destruktiv vs ikke-destruktiv), svitsjet Ethernet, varianter, LAN9250 (SPI-Ethernet).
## L12/L13 – Trådløst
- Modulasjon (AM/FM/PM), bærebølge, basisbånd. IR: fordeler/ulemper, IR-mottaker (TSOP: forsterker, båndpass, AGC, Schmitt), RC-5 (14 bit, Manchester, 36 kHz bærer, 25 % duty, 1778 µs/bit, 562 bit/s), IrDA (MAX3100 SPI-UART med IrDA).
- ISM-bånd (315/433/868 MHz, 2.4/5.8 GHz), restriksjoner (868: ≤14 dBm, ≤1 % airtime). Radiomodem (FSK).
- Spread spectrum: Shannon-Hartley C = B·log2(1+S/N), PRN-kode, DSSS (XOR, BPSK/QPSK, prosesseringsgevinst 10log(7/1)=8 dB i eksempel) vs FHSS, chirp.
- Wi-Fi (802.11b DSSS 1–11 Mbps, 2.4 GHz, AP ≤32 klienter), Wi-Fi 7, Bluetooth classic (79×1 MHz, 1600 hopp/s, 625 µs, piconet/scatternet, protokollstakk), ZigBee/802.15.4 (2.4 GHz 250 kbps/16 kanaler, 868 MHz 20 kbps/1, 915 MHz 40 kbps/10; mesh/star/cluster-tree; FFD/RFD), sammenligningstabell 802.11b/BT/ZigBee.
## L13/L14 – IoT og industrielle datamaskinformater
- IoT/IIoT, Industry 4.0, CPS; teknologier (RFID/NFC, Wi-Fi/BLE/UWB, Zigbee/Z-Wave/Thread, NB-IoT/LTE-M, LoRaWAN/Sigfox, satellitt). LoRaWAN-arkitektur, energimodell, end-device.
- Industri-formater: SBC, VMEbus (Motorola 68K, 1987, 21 kort, asynkron multi-master 40–80 Mbps), cPCI (33 MHz, 32 bit, 8 kort), PC/104 (ISA, 90×96 mm, stabling 104 pinner), PCIe/104, COM+carrier, Raspberry Pi/BeagleBoard, FishOtter ASV-eksempel.
## L14 – Eksamensinfo (viktig!)
- Inspera, Safe Exam Browser, ingen hjelpemidler bortsett fra enkel kalkulator; relevante datablad/dokumenter gjøres tilgjengelig digitalt i Inspera.
- "Format of last year's exam is representative" → Des 2025-eksamen er hovedmal.
- Del 1: fast format (flervalg, listevalg, merking av figurer, valgmatriser, numeriske felt). Del 2: embedded design case med maskinvareinnsikt og firmwarekoding i Inspera C-kodebokser. Pseudokode akseptert.
- "A significant part of the exam ... related directly or indirectly to topics touched in the lab project."

## Hull / ikke dekket av slides vi har
- Uke 38: kun video på Canvas – "Computer & processor concepts, Memory & memory architectures, Computer buses". Ingen slides i prosjektet → minne (SRAM/EEPROM/Flash), minnekart, adressedekoding, memory-mapped I/O, bus-timing må hentes fra labmanual, ATmega162-datablad (External Memory Interface), eksamener og bok (supplement).
- Kurs-temaliste nevner også AD/DA-konvertering, signalkondisjonering, sensorer/aktuatorer, lavstrøm-design, DSP – ingen egne slides. Dekkes delvis av labmanual (ADC, motor, servo, IR) og eksamener.
