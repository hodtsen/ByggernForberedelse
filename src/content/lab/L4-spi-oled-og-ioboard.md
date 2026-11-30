---
id: L4
tittel: "Øving 4: SPI, OLED og User-I/O board"
kort: SPI-master med flere slaver, IO-board-protokollen og timingkrav, SSD1309-OLED (sider, kommandoer, D/C), fonter i PROGMEM og meny.
del: lab
nr: 4
teori: [T10, T05]
kode: [C08, C09]
dokumenter: [labmanual, ioboard, atmega162, ssd1309]
kilder:
  - "Labmanual v6.1.5 kap. 3.4 (fig. 23)"
  - "Labforelesning 2 (s. 26–36)"
  - "User-I/O board-manual kap. 2–3 (itk.ntnu.no/doc/ttk4155-user-io-board)"
  - "ATmega162-datablad (2513L): SPI s. 157–165"
---

> [!MAL] Læringsmål
> - Skrive en SPI-driver som håndterer flere slaver uten busskonflikt
> - Implementere IO-board-protokollen med riktige forsinkelser
> - Initialisere og skrive til OLED-en (SSD1309) i page-modus
> - Bygge et enkelt menysystem med joystick og knapper

## Oppkobling (labmanual fig. 23, IO-manualen)
| ATmega162 | Signal | IO-board-header |
|---|---|---|
| PB5 (MOSI) | Data til display og AVR | 3 MOSI |
| PB6 (MISO) | Data **bare fra AVR-en** | 4 MISO |
| PB7 (SCK) | Klokke | 5 SCK |
| Valgfri utgang (f.eks. PB4, som er /SS) | IO_CS (aktiv lav) | 2 IO_CS |
| Valgfri utgang | DISP_CS (aktiv lav) | 1 DISP_CS |
| Valgfri utgang | DISP_D/C (høy = data, lav = kommando) | 0 DISP_D/C |
| Reset eller 5 V | DISP_RES | 6 DISP_RES |

> [!OBS] Én slave om gangen
> MISO er felles. Er to slaver valgt samtidig, kan begge drive MISO, og det gir kortslutning. Displayet bruker ikke MISO. Til gjengjeld bruker det D/C-linjen for å skille kommando og data (IO-manualen kap. 3).

> [!OBS] SS-pinnen på masteren
> Er PB4 (SS) inngang og blir trukket lav, faller AVR-en ut av master-modus (MSTR nullstilles). Sett SS som **utgang** eller hold den høy (DS162 s. 162–163).

## SPI-driveren
Lag: `spi_init()`, `spi_select(slave)`, `spi_deselect()`, `spi_transfer(byte)` og `spi_write/read(n)`. Skriving til SPDR starter overføringen. SPIF i SPSR settes når byten er skiftet ut og inn. Full dupleks: hver sendt byte gir samtidig en mottatt byte.

```c
void spi_init(void) {
    DDRB |= (1 << PB4) | (1 << PB5) | (1 << PB7);     // SS, MOSI, SCK ut. MISO inn
    PORTB |= (1 << PB4);                              // SS høy (inaktiv)
    SPCR = (1 << SPE) | (1 << MSTR) | (1 << SPR0);    // master, mode 0, f_osc/16 ≈ 307 kHz
}

uint8_t spi_transfer(uint8_t data) {
    SPDR = data;
    while (!(SPSR & (1 << SPIF)));
    return SPDR;
}
```

## User-I/O board-protokollen
Hver operasjon er én **kommandobyte** fulgt av én eller flere databyte (IO-manualen 3.2):

| Kommando | Funksjon | Data |
|---|---|---|
| 0x01 | Touch pad (les) | X, Y, size |
| 0x02 | Touch slider (les) | X, size |
| 0x03 | Joystick (les) | X, Y, btn |
| 0x04 | Knapper (les) | right `[0 0 R6..R1]`, left `[0 L7..L1]`, nav `[0 0 0 Up Down Left Right Btn]` |
| 0x05 | LED av/på (skriv) | LED_N (0–5), on/off |
| 0x06 | LED PWM (skriv) | LED_N, width (255 = maks) |
| 0x07 | Info (les) | 35 byte: tidsstempel + serienummer |

**Timingkrav:** minst **40 µs** fra kommandobyten til første databyte, og minst **2 µs** mellom databyter ved lesing. Bruk `_delay_us()` eller lav SPI-klokke.

```c
typedef union {
    uint8_t raw;
    struct { uint8_t btn:1, right:1, left:1, down:1, up:1, :3; };
} nav_t;                                       // LSB = Btn, bit 4 = Up

void io_read_buttons(uint8_t *right, uint8_t *left, nav_t *nav) {
    spi_select(SLAVE_IO);
    spi_transfer(0x04);
    _delay_us(40);
    *right   = spi_transfer(0x00); _delay_us(2);
    *left    = spi_transfer(0x00); _delay_us(2);
    nav->raw = spi_transfer(0x00);
    spi_deselect();
}
```

> [!OBS] Bitfelt-rekkefølgen
> I avr-gcc legges det første bitfeltet i **LSB**. Det matcher `[… Up Down Left Right Btn]` når `btn` deklareres først. Rekkefølgen av bitfelt er implementasjonsdefinert i C, så sjekk alltid.

## OLED (SSD1309, 128 × 64)
- **GDDRAM:** 8 **sider** à 128 kolonner. Hver byte er 8 vertikale piksler (LSB øverst i siden). Totalt 1 KiB.
- **Kommando/data:** D/C = 0 gir kommando, D/C = 1 gir data. Begge sendes på MOSI med DISP_CS lav.
- **Anbefalt minimum-init (IO-manualen):** `A1` (segment remap), `C8` (scan direction) og `AF` (display on).
- **Page-modus (standard):** `B0 + side` velger side 0–7. `00 + lav nibble` og `10 + høy nibble` velger kolonne. Data skrives deretter fortløpende.

```c
void oled_goto(uint8_t page, uint8_t col) {
    oled_cmd(0xB0 | page);
    oled_cmd(0x00 | (col & 0x0F));
    oled_cmd(0x10 | (col >> 4));
}
```

- **Fonter i flash:** en 5×7- eller 8×8-font tar flere hundre byte. Legg den i programminnet med `PROGMEM` og les med `pgm_read_byte()`, slik at den ikke kopieres til den lille interne SRAM-en (1 KiB).
- **printf til OLED:** `FDEV_SETUP_STREAM(oled_putchar, NULL, _FDEV_SETUP_WRITE)` + `fprintf(&oled_stream, …)`.
- **Dobbeltbuffer (valgfritt):** tegn i en 1 KiB-buffer i ekstern SRAM og kopier hele bufferen til skjermen med fast rate, f.eks. 30 Hz med timer. Det gir jevn grafikk. Labmanualen spør om skjermen virkelig må oppdateres med 1000 Hz.

## Meny
- Representer menyen som en **tre-struktur** (struct med tittel, barn og funksjonspeker).
- Joystick opp/ned flytter markøren (med flankedeteksjon, så én bevegelse gir ett steg). Knapp eller høyre velger, og venstre går tilbake.
- Skill «modell» (meny-tilstand) fra «visning» (tegning). Tegn bare på nytt når tilstanden endres.

## Typiske feil
- Ingenting på skjermen: AF (display on) mangler, DISP_RES holdt lav, eller D/C har feil polaritet.
- Speilvendt eller opp-ned bilde: A1 og C8 mangler.
- IO-board gir 0xFF eller tull: 40 µs/2 µs-kravet brutt, IO_CS ikke lav, eller feil SPI-modus.
- MISO-konflikt: IO_CS og en annen /CS (f.eks. MCP2515) er lave samtidig.
- AVR-en slutter å være master: SS-pinnen er inngang og flyter lavt.

> [!EKSAMEN] Eksamenskobling
> - SPI har vært et stort tema hvert år: H25 oppg. 6 (egenskaper), 7 (bølgeform) og 11 (17 p: SPI-driver + MCP3004).
> - H23/H24 bølgeformer.
> - Tren med SPI-generatoren og kodeoppgavene C08/C11.

```quiz
L4
```
