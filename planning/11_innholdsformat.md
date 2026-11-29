# 11 – Innholdsformat (Fase 2 → Fase 3)

Alt faglig innhold ligger i `src/content/` og leses av nettsiden i Fase 3. Innholdet kan leses direkte på GitHub.

## Kapitler (`teori/*.md`, `lab/*.md`)
Frontmatter (YAML): `id`, `tittel`, `kort`, `del` (teori|lab), `nr`, `lab` (lab-IDer), `teori` (teori-IDer), `kode` (kodeoppgave-IDer), `dokumenter` (dokument-IDer), `kilder` (liste).

Konvensjoner i brødtekst:
- Matematikk: `$...$` og `$$...$$` (KaTeX).
- Bokser: `> [!TYPE] Tittel` der TYPE ∈ MAL (læringsmål), LAB (kobling til labben), EKSAMEN, OBS (typiske misforståelser), FORMEL, DEF, TIPS, EKSTRA (valgfri fordypning, sammenleggbar), SUPPLEMENT (stoff utenfor kursdokumentene), KILDE.
- Interne lenker: `/teori/T08`, `/lab/L5`, `/kode/C08`, `/oppgaver`, `/eksamen`.
- Dokumentlenker: `doc:ID#side`, f.eks. `[DS162 s. 162](doc:atmega162#162)`.
- Interaktive komponenter: kodeblokk med språk `widget`, første linje = komponentnavn, deretter valgfri YAML-konfigurasjon.
- Quiz: kodeblokk med språk `quiz` og innhold `T08` (hele settet) eller `T08: 1,3` (utvalg).

## Quiz (`quiz/<kapittel>.yaml`)
Spørsmålstyper: `mc` (ett svar), `multi` (flere riktige, delpoeng), `tf` (sant/usant-sett), `num` (tall med toleranse/enhet), `text` (fritekst med godkjente svar, normalisert), `match` (par), `code` (kode med nedtrekk per luke, H24-stil), `slots` (plasser etiketter i figur, dra-og-slipp).
Felles felter: `id`, `type`, `tema`, `niva` (1–3), `sporsmal` (markdown), `forklaring` (markdown), `kilde`.

## Kodeoppgaver (`kode/*.yaml`)
Felter: `id`, `tittel`, `niva`, `mcu`, `tema`, `teori`, `oppgave` (md), `startkode`, `fasit`, `forklaring` (md), `alternativer` (md), `rubrikk` (liste med {punkt, poeng}), `dokumenter`.

## Eksamenssett (`eksamen/*.yaml`)
Sett av oppgavereferanser (`quiz:ID`), generatorkall (`gen:NAVN` + parametre/seed) og designcase (tekst + kodeoppgaver med rubrikk).
