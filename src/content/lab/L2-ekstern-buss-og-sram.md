---
id: L2
tittel: "Øving 2: Ekstern buss, SRAM og adressedekoding"
kort: XMEM-grensesnittet, 74ALS573-latch, JTAG-maskering, anbefalt og utvidet minnekart, NAND-dekoder og SRAM-test.
del: lab
nr: 2
teori: [T06, T04, T02]
kode: [C04]
dokumenter: [labmanual, atmega162, latch, sram, nand]
kilder:
  - "Labmanual v6.1.5 kap. 3.2 (fig. 19–21)"
  - "Labforelesning 2 (s. 3–17)"
  - "ATmega162-datablad (2513L): External Memory Interface s. 26–33, tabell 4 s. 32"
---

> [!MAL] Læringsmål
> - Koble opp den multipleksede minnebussen med latch og forklare hvert signal
> - Konfigurere XMEM og JTAG-maskering i programvare
> - Konstruere adressedekodingen for anbefalt kart og for 3 KiB-varianten
> - Teste SRAM-en systematisk og tolke feilmønstre

## Oppkobling

| ATmega162 | Signal | Til |
|---|---|---|
| PA0–PA7 | AD0–AD7 (multiplekset adresse/data) | Latch D0–D7, SRAM I/O0–7, MAX156 D0–D7 |
| PC0–PC3 | A8–A11 | SRAM A8–A11 (A12 til GND), dekoder |
| PC4–PC7 | **JTAG** (frigjort med XMM2) | Atmel-ICE |
| PE1 | **ALE** | Latch LE (G) |
| PD6 / PD7 | **/WR** / **/RD** | SRAM /WE og /OE, MAX156 /WR og /RD |
| Latch Q0–Q7 | A0–A7 (låst) | SRAM A0–A7 (MAX156 har ingen adresselinjer: kanal og modus velges ved å skrive til databussen) |

- **74ALS573** er en transparent D-latch. Mens LE er høy følger utgangene inngangene. Når LE faller, låses verdiene. **ALE høy → lav** holder altså lav adressebyte gjennom hele data-fasen. `/OE` på latchen holdes lav.
- **IDT7164** (8K × 8): $\overline{CS_1}$ (aktiv lav) og $CS_2$ (aktiv høy). **Ingen av dem må flyte**.

```widget
xmem
```

## Programvare

```c
#include <avr/io.h>
#include <stdint.h>

void xmem_init(void) {
    MCUCR |= (1 << SRE);          // aktiver ekstern minnegrensesnitt
    SFIOR |= (1 << XMM2);         // XMM2:0 = 100 → bare A8–A11, PC4–PC7 frigis (JTAG)
}

void xmem_write(uint16_t addr, uint8_t data) {
    volatile uint8_t *p = (volatile uint8_t *)addr;
    *p = data;
}

uint8_t xmem_read(uint16_t addr) {
    volatile uint8_t *p = (volatile uint8_t *)addr;
    return *p;
}
```

> [!OBS] `volatile` er obligatorisk
> Uten `volatile` kan kompilatoren slå sammen, flytte eller fjerne lesinger og skrivinger. Den vet ikke at verdien på adressen kan endre seg (ADC) eller at skrivingen har en sideeffekt (labforelesning 2).

> [!OBS] Avvik i kilde
> Kodeeksemplet i labforelesning 2 skriver `XMMO`. Det riktige er **XMM2** (bit 5 i SFIOR), som gir 12-bit adresse og frigjør PC4–PC7 (DS162 tabell 4 s. 32). Se avviksregisteret.

## Minnekart og dekoding

**Anbefalt (labmanual 3.2.5):**

| Område | Enhet | Dekoding |
|---|---|---|
| 0x1000–0x17FF | ADC (MAX156) | A11 = 0 |
| 0x1800–0x1FFF | SRAM (2 KiB brukt) | A11 = 1 |

**Hvorfor 0x1000?** Med 12 aktive adressebit gir 0x1000–0x1FFF bussadressene 0x000–0xFFF, slik at hele det maskerte rommet kan brukes sammenhengende. Under 0x0500 er det internt minne, og 0x0500–0x0FFF ville gitt et brudd i bitmønsteret.

**Utfordring – 3 KiB SRAM (labmanual 3.2.7):** ADC 0x1000–0x13FF og SRAM 0x1400–0x1FFF. Chip select-funksjonen blir $A_{11} + A_{10}$, som realiseres med tre NAND-porter. Detaljer i [T06](/teori/T06).

**Eksempel – skriv 0x51 til 0x183E:**
1. AVR legger 0x83E på bussen (A11–A8 = 1000, lav byte 0x3E) og hever ALE.
2. Dekoderen ser A11 = 1 og velger SRAM.
3. ALE faller, og latchen holder 0x3E.
4. PA skifter til data 0x51, og /WR pulser lavt.

## SRAM-test
Ideen bak testprogrammet (labmanual fig. 21):
1. Skriv en **pseudotilfeldig sekvens** (fast frø) til hele området 0x1800–0x1FFF.
2. Les tilbake **etterpå** med samme frø og tell avvik.

Testmønsteret må variere både adresse og data, slik at feil på enkeltlinjer avsløres. Et mønster som 0xFF overalt oppdager ikke en adresselinje som er kortsluttet.

```c
#include <stdlib.h>
#include <stdio.h>

void sram_test(void) {
    volatile uint8_t *ram = (volatile uint8_t *)0x1800;
    const uint16_t size = 0x800;
    uint16_t seed = rand();
    uint16_t write_err = 0, read_err = 0;

    srand(seed);
    for (uint16_t i = 0; i < size; i++) {
        uint8_t v = rand();
        ram[i] = v;
        if (ram[i] != v) write_err++;           // umiddelbar tilbakelesning
    }
    srand(seed);                                 // samme sekvens på nytt
    for (uint16_t i = 0; i < size; i++) {
        if (ram[i] != (uint8_t)rand()) read_err++;
    }
    printf("SRAM: %u skrivefeil, %u lesefeil\n", write_err, read_err);
}
```

**Tolkning av feil:**
| Feilmønster | Typisk årsak |
|---|---|
| Alle adresser feil | CS-polaritet, manglende /OE eller /WE, `xmem_init` ikke kalt |
| Feil ved bestemte adresser (f.eks. hvert 256. byte) | Adresselinje løs eller kortsluttet, eller latch feilkoblet |
| Få, tilfeldige feil | **Støy**: manglende avkobling, lange ledninger, ALE-glitch (lavpass på ALE kan hjelpe) |
| Skriving OK, men lesing etterpå feil | Overlapp med andre enheter (to /CS aktive) eller flytende /CS |

> [!EKSAMEN] Eksamenskobling
> - **Minnekart er en gjenganger:** H23 oppg. 5, H24 oppg. 5 og H25 oppg. 2 (6 poeng). Du får CS-uttrykk og skal finne start og slutt.
> - Spørsmål om kontrollbussen (RD, WR, ALE), om partiell dekoding og om hvorfor JTAG må maskes.
> - Tren med generatoren for minnekart i Øvingsarenaen.

```quiz
L2
```
