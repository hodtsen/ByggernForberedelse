# 10 – Kildepolicy, kildeoversikt og avviksregister

## Kildepolicy for innholdsproduksjon (Fase 2)
- Hver faglig påstand merkes internt som:
  - **[K]** direkte kursinnhold
  - **[S]** supplerende forklaring
  - **[U]** faglig utledning
- På nettsiden vises en kildelinje per seksjon, f.eks. «Kilder: L7 s3–11; DS162 s157–165; LM 3.4».
- Registeradresser, bitnavn og -posisjoner, pinner og sidetall tas **kun** fra datablad, manual eller handout-kode. De verifiseres to ganger: ved skriving og i Fase 4.
- Supplement fra eksterne kilder tas kun fra offisiell produsent- eller standarddokumentasjon. Kilden noteres i `planning/kilder.md`, som opprettes i Fase 2.
- Fasiter kompileres der det er mulig. Beregninger kjøres i kode.

## Kildeforkortelser
L1–L14 (forelesninger), LL1–LL4 (labforelesninger), LM (labmanual v6.1.5), IO (User IO-board), MS (Motor Shield v26), DS162 (ATmega162 2513L), DS3X (SAM3X 11057C), CAN2B (Bosch Part B), I2C (UM10204 r4), RS485 (SLLA272D), USB (Nutshell), REG (National Semi-papir), E21–E25 (eksamener), HO (handout-kode TTK4155/node2, lab-tools).

## Avviksregister (funn som må håndteres eksplisitt i plattformen)
| # | Avvik | Kilder | Håndtering |
|---|---|---|---|
| A1 | Motordriver: **A3959** (phase/enable) vs **DRV8871** + NOR-port (PWM+DIR, fast decay) | LM v6.1.5, LL3, LL4 vs MS v26 | **Avklart 29.11:** gruppen brukte DRV8871 (Petter). DRV8871 er primær i T15/L8, og A3959 nevnes som eldre revisjon. ✅ |
| A2 | Servo-forsyning: «5 V regulator» vs «8.3 V buck» | LM 3.6.2 vs MS v26 | Som A1 |
| A3 | RS-232-driver: MAX232 (LL1) vs MAX233 (LM, E23–E25) | LL1 vs LM | Bruk MAX233 (komponentliste og eksamen) og nevn avviket |
| A4 | Eksempelkode T/C0 bruker `TIFR \|= (1<<TOV1)` / «Enable TOV1» | L5 s15, L6 s9, E24 Code 1 | Riktig flagg er TOV0. `\|=` tømmer alle satte flagg, så bruk `TIFR = (1<<TOV0)`. Blir «finn feilen»-oppgave |
| A5 | H23-fasit bruker `TIFR1`, `TIMSK \| =`, `sei()` utenfor funksjon | E23 | Rettet versjon i plattformen + forklaring |
| A6 | LL2 XMEM-eksempel `SFIOR \|= (1 << XMMO)` | LL2 s13 | Bitnavnet er XMM0. For å frigjøre PC7–PC4 kreves XMM2 = 1 (100), Table 4 s32 |
| A7 | Handout `CanInit`: `propag` og `phase1` byttet om i forhold til CAN_BR-layout | HO can.h vs DS3X s1223 | Forklar. Funksjonelt likegyldig for bitlengde og samplingspunkt |
| A8 | H25: MAX6666 vs MAX6667 i oppgaveteksten | E25 | Nevn i eventuell gjenbruk |
| A9 | H24 Code 3: `uint32_t error` for differanse som kan bli negativ | E24 | «Finn feilen»-oppgave |
| A10 | SPI-tabellnummer varierer mellom slides (Table 66–69) og datablad-versjon | L7, LL2, E25 | Bruk 2513L-nummerering og sidetall i plattformen |
| A11 | IO-board-utskrift: COMBO-header nummerert 1–14 i skjema, 0–13 i pinout-figur | IO | Bruk pinout-tabellen og nevn forskjellen |
| A12 | Motor Shield: D4 er koblet til både PC26 og PA29 | MS | Advarsel i lab L8 |
| A13 | ATmega162- og SAM3X-datablad finnes bare som tekst i prosjektet | – | Lenk til kursets offentlige PDF-er. Sidetall er verifisert mot tekstens sidemarkører (ATmega162: trykte sider 2–318 er sammenhengende). Dyplenker `#page=N` stikkprøves mot PDF i **Fase 4** |
| A14 | Handout `can_tx()` setter `CAN_MID_MIDE` («use CAN 2.0B protocol»), så Node 2 sender **utvidede** rammer med ID i MIDvA | HO can.c | Nevnt i L6. Nodene må være enige om standard eller utvidet format [U] |
| A15 | Forelesning 14 skriver «max. 133Mb/s» for cPCI. 32 bit × 33 MHz ≈ 133 **MB/s** | L14 s12 | T16 oppgir MB/s og siterer forelesningens skrivemåte |
| A16 | MAX156 med intern 2,5 V-referanse metter for joystick (1–4 V) og touch (0–5 V). Databladet oppgir REFIN 2,375–2,625 V | LM 3.3.5, IO, MAX156 rev. 2 | Presenteres som usikkerhet i T09/L3: «sjekk gruppens løsning» |
| A17 | H21-løsningsforslag setter `(1<<WGM12)` i TCCR1A. WGM12 ligger i TCCR1B | E21 | Nevnt i C07 |
| A18 | User-I/O board-manualen oppgir ikke SPI-modus. LL2 bruker mode 0 | IO, LL2 | L4 bruker mode 0 |
| A19 | DRV8871-sannhetstabell og sleep hentet fra TI-datablad (SLVSCY9B) via søk. Full PDF ikke lest | TI | Merket [S] i T15. Stikkprøve i Fase 4 |
