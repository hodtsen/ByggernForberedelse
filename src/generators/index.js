// Oppgavegeneratorer. Hver generator er deterministisk for gitt seed og returnerer
// { tittel, sporsmal (md), svg (streng|null), felter: [{etikett, svar, normaliser, toleranse}], forklaring (md) }.
import { makeRng } from '../lib/rng.js';
import { buildFrame, stuffPositions, hex, bin } from './can.js';
import { waveSvg, bitStripSvg } from './svg.js';
import { fmtNum } from '../lib/answers.js';

const MHz = (f) => `${fmtNum(f / 1e6, 4)} MHz`;
const binStr = (v, n) => v.toString(2).padStart(n, '0');

// ---------- SPI ----------
export function spiWave(modus, master, slave, { marks = false } = {}) {
  const cpol = modus >> 1, cpha = modus & 1;
  const tmax = 20;
  const sck = [{ t0: 0, t1: 2, v: cpol }];
  for (let k = 0; k < 16; k++) sck.push({ t0: 2 + k, t1: 3 + k, v: k % 2 === 0 ? 1 - cpol : cpol });
  sck.push({ t0: 18, t1: tmax, v: cpol });
  const dataSegs = (bits, idle) => {
    const segs = [{ t0: 0, t1: cpha ? 2 : 1, v: idle }];
    for (let i = 0; i < 8; i++) {
      const t0 = cpha ? 2 + 2 * i : (i === 0 ? 1 : 1 + 2 * i);
      segs.push({ t0, t1: cpha ? 4 + 2 * i : 3 + 2 * i, v: Number(bits[i]) });
    }
    segs.push({ t0: cpha ? 18 : 17, t1: tmax, v: idle });
    return segs;
  };
  const sampleT = Array.from({ length: 8 }, (_, i) => (cpha ? 3 : 2) + 2 * i);
  return waveSvg({
    tmax,
    edges: Array.from({ length: 16 }, (_, k) => 2 + k),
    marks: marks ? sampleT.map((t, i) => ({ t, label: i === 0 ? 'sample' : '' })) : [],
    channels: [
      { name: '/SS', segs: [{ t0: 0, t1: 1, v: 1 }, { t0: 1, t1: 18.5, v: 0 }, { t0: 18.5, t1: tmax, v: 1 }] },
      { name: 'SCK', segs: sck },
      { name: 'MOSI', segs: dataSegs(master, 'z') },
      { name: 'MISO', segs: dataSegs(slave, 'z') },
    ],
    title: `SPI mode ${modus}`,
  });
}

const SAMPLE_EDGE = ['stigende', 'fallende', 'fallende', 'stigende'];

function spi(params, rng) {
  const modus = params.modus ?? rng.int(0, 3);
  const master = params.master || binStr(rng.int(0, 255), 8);
  const slave = params.slave || binStr(rng.int(0, 255), 8);
  const cpol = modus >> 1, cpha = modus & 1;
  return {
    tittel: 'SPI-bølgeform',
    sporsmal: `Bussen er konfigurert til **SPI mode ${modus}**. Les bølgeformen og finn hva master sender på MOSI og slaven på MISO (8 bit, MSB først). Stiplet midtlinje betyr at linjen ikke drives.`,
    svg: spiWave(modus, master, slave),
    felter: [
      { etikett: 'Master sender (MOSI)', svar: [master], normaliser: 'bin' },
      { etikett: 'Slave sender (MISO)', svar: [slave], normaliser: 'bin' },
    ],
    forklaring: `Mode ${modus} betyr CPOL = ${cpol} (SCK er ${cpol ? 'høy' : 'lav'} i hvile) og CPHA = ${cpha}. Data samples på **${SAMPLE_EDGE[modus]}** flanke, som er den ${cpha ? 'andre (bakre)' : 'første (ledende)'} flanken i hver klokkepuls${cpha ? '. Data skiftes ut på den ledende flanken' : '. Første bit må ligge klar når /SS går lav'}.\n\nMOSI = \`${master}\` (0x${parseInt(master, 2).toString(16).toUpperCase().padStart(2, '0')}), MISO = \`${slave}\` (0x${parseInt(slave, 2).toString(16).toUpperCase().padStart(2, '0')}).`,
    svgLosning: spiWave(modus, master, slave, { marks: true }),
  };
}

// ---------- CAN-arbitrering ----------
function canarb(params, rng) {
  let ids;
  if (params.ider) ids = params.ider.map((x) => parseInt(x, 16));
  else {
    const n = params.noder || rng.int(3, 5);
    const base = rng.int(0x040, 0x6ff);
    const set = new Set();
    while (set.size < n) set.add((base ^ (rng.int(0, 0x3f) << rng.int(0, 3))) & 0x7ff);
    ids = [...set];
  }
  const names = ids.map((_, i) => String.fromCharCode(65 + i));
  const order = names.map((nm, i) => ({ nm, id: ids[i] })).sort((a, b) => a.id - b.id);
  const startet = params.startet;
  let seq = order.map((o) => o.nm);
  if (startet) seq = [startet, ...seq.filter((x) => x !== startet)];
  const rows = names.map((nm, i) => `| ${nm} | ${hex(ids[i])} |`).join('\n');
  // Første runde: når faller hver node ut?
  const active = new Set(names);
  const lost = {};
  for (let b = 10; b >= 0 && active.size > 1; b--) {
    const vals = [...active].map((nm) => (ids[names.indexOf(nm)] >> b) & 1);
    if (vals.includes(0)) for (const nm of [...active]) if (((ids[names.indexOf(nm)] >> b) & 1) === 1) { active.delete(nm); lost[nm] = 10 - b + 1; }
  }
  const binRows = names.map((nm, i) => `| ${nm} | \`${bin(ids[i], 11)}\` | ${lost[nm] ? `taper ved ID-bit ${lost[nm]}` : '**vinner**'} |`).join('\n');
  return {
    tittel: 'CAN-arbitrering',
    sporsmal: `${names.length} noder starter å sende samtidig${startet ? ` (node ${startet} hadde allerede startet å sende da de andre ble klare)` : ''}. I hvilken rekkefølge blir meldingene sendt? Anta at alle prøver igjen straks bussen er ledig.`,
    data: `| Node | Standard-ID |\n|---|---|\n${rows}`,
    svg: null,
    felter: [{ etikett: 'Rekkefølge (f.eks. C, A, B)', svar: [seq.join(',')], normaliser: 'sekvens' }],
    forklaring: `Arbitreringen går bit for bit fra MSB. 0 er dominant, så laveste ID vinner. Første runde:\n\n| Node | ID binært | Resultat |\n|---|---|---|\n${binRows}\n\n${startet ? `Node ${startet} hadde allerede bussen. CAN avbryter aldri en pågående melding, så den sendes først. ` : ''}Deretter sendes resten i stigende ID-rekkefølge: **${seq.join(', ')}**.`,
  };
}

// ---------- Bit stuffing ----------
function canstuff(params, rng) {
  const id = params.id != null ? parseInt(params.id, 16) : rng.int(0, 0x7ff);
  const data = params.data || Array.from({ length: rng.int(0, 2) }, () => rng.pick([0x00, 0xff, rng.int(0, 255), 0x0f, 0xf0]));
  const rtr = !!params.rtr;
  const f = buildFrame(id, data, rtr);
  const pos = stuffPositions(f.bits);
  return {
    meta: { id, data, rtr },
    tittel: 'Bit stuffing',
    sporsmal: 'Rammen under er vist fra SOF til og med CRC, **uten** stuff-bit. Bitene er nummerert fra 1. Hvilket nivå er dominant, og etter hvilke bit må det settes inn stuff-bit?',
    data: `Standard dataramme: ID ${hex(id)}, ${rtr ? 'RTR = 1' : 'RTR = 0'}, ${data.length} databyte${data.length ? ` (${data.map((b) => hex(b, 2)).join(', ')})` : ''}.`,
    svg: bitStripSvg(f.bits, { labels: f.labels }),
    felter: [
      { etikett: 'Dominant nivå (0 eller 1)', svar: ['0'], normaliser: 'tekst' },
      { etikett: 'Etter hvilke bitnumre settes stuff-bit inn? (kommaseparert, tom liste = ingen)', svar: [pos.join(',') || 'ingen'], normaliser: 'liste' },
      { etikett: 'Antall stuff-bit', svar: [String(pos.length)], normaliser: 'tall' },
    ],
    forklaring: `Logisk **0 er dominant**. Etter fem like bit på rad settes ett invertert stuff-bit inn. Stuff-bitet teller med i neste sekvens (CAN 2.0B kap. 5). Stuffing gjelder fra SOF til og med CRC-sekvensen.\n\nStuff-bit etter bit nr. **${pos.join(', ') || 'ingen'}** (${pos.length} stk.). CRC-sekvensen er beregnet med polynomet 0x4599.`,
  };
}

// ---------- Minnekart ----------
function minnekart(params, rng) {
  const bits = params.bits || 16;
  const top = bits - 1;
  const names = rng.shuffle(['SRAM', 'ADC', 'OLED', 'EEPROM', 'I/O-port', 'DAC']).slice(0, params.enheter || rng.int(2, 3));
  const maxL = bits === 12 ? 3 : 4;
  const prefixes = [];
  for (const _ of names) {
    for (let tries = 0; tries < 200; tries++) {
      const L = rng.int(1, maxL);
      const p = Array.from({ length: L }, () => rng.int(0, 1)).join('');
      if (prefixes.every((q) => !q.startsWith(p) && !p.startsWith(q))) { prefixes.push(p); break; }
    }
  }
  const base = bits === 12 ? 0x1000 : 0;
  const devs = names.slice(0, prefixes.length).map((nm, i) => {
    const p = prefixes[i];
    const L = p.length;
    const free = bits - L;
    const start = base + (parseInt(p, 2) << free);
    const size = 1 << free;
    const expr = p.split('').map((b, k) => (b === '1' ? `A_{${top - k}}` : `\\overline{A_{${top - k}}}`)).join('\\cdot ');
    return { nm, p, start, end: start + size - 1, size, expr };
  });
  const w = bits === 12 ? 4 : 4;
  const intro = bits === 12
    ? 'ATmega162 med ekstern buss og JTAG-maskering (XMM2:0 = 100): bare A11–A0 går ut på bussen. Det eksterne området starter på 0x1000, så CPU-adresse = 0x1000 + bussadresse. Chip select-signalene er aktive høye:'
    : 'En 8-bit MCU har 16-bit adressebuss (A15–A0). Chip select-signalene er aktive høye:';
  const felter = devs.flatMap((d) => [
    { etikett: `${d.nm}: startadresse (hex)`, svar: [hex(d.start, w)], normaliser: 'hex' },
    { etikett: `${d.nm}: sluttadresse (hex)`, svar: [hex(d.end, w)], normaliser: 'hex' },
    { etikett: `${d.nm}: størrelse (byte)`, svar: [String(d.size)], normaliser: 'tall' },
  ]);
  return {
    tittel: 'Minnekart',
    sporsmal: `${intro}\n\n${devs.map((d) => `- $CS_{\\text{${d.nm}}} = ${d.expr}$`).join('\n')}\n\nFinn start, slutt og størrelse for hver enhet. Adresselinjer som ikke er med i uttrykket, er frie.`,
    svg: null,
    felter,
    forklaring: `De faste bitene står i CS-uttrykket. De frie bitene settes til 0 for start og 1 for slutt. Størrelsen er $2^{\\text{frie bit}}$.\n\n| Enhet | Faste bit (fra A${top}) | Start | Slutt | Størrelse |\n|---|---|---|---|---|\n${devs.map((d) => `| ${d.nm} | \`${d.p}\` | ${hex(d.start, w)} | ${hex(d.end, w)} | ${d.size} B (${d.size >= 1024 ? `${d.size / 1024} KiB` : `${d.size} B`}) |`).join('\n')}\n\nResten av adresserommet er ubrukt (ingen CS aktiv).`,
  };
}

// ---------- Timer (CTC) ----------
const PRESCALERS = [1, 8, 64, 256, 1024];
function timer(params, rng) {
  const fclk = params.fclk || rng.pick([4915200, 8000000, 16000000, 6553600, 1000000]);
  const bredde = params.bredde || rng.pick([8, 16]);
  const f = params.f || rng.pick(bredde === 8 ? [100, 200, 500, 1000, 2000, 50] : [1, 2, 5, 10, 50, 100]);
  const max = 2 ** bredde - 1;
  let N = null, ocr = null;
  for (const p of PRESCALERS) {
    const o = Math.round(fclk / (p * f)) - 1;
    if (o >= 0 && o <= max) { N = p; ocr = o; break; }
  }
  if (N === null) return timer({ ...params, f: f * 10 }, rng);
  const fakt = fclk / (N * (ocr + 1));
  return {
    tittel: 'Timer i CTC-modus',
    sporsmal: `En ${bredde}-bit timer på ATmega162 (prescalere 1, 8, 64, 256, 1024) klokkes med $f_{clk}$ = ${MHz(fclk)}. Den står i CTC-modus og skal gi compare match-interrupt med **${f} Hz**. Velg **minste** prescaler som gir en gyldig OCR-verdi, og finn OCR (nærmeste heltall) og den faktiske frekvensen.`,
    svg: null,
    felter: [
      { etikett: 'Prescaler N', svar: [String(N)], normaliser: 'tall' },
      { etikett: 'OCR', svar: [String(ocr)], normaliser: 'tall' },
      { etikett: 'Faktisk frekvens [Hz]', svar: [String(fakt)], normaliser: 'tall', toleranse: Math.max(0.01, fakt * 0.002) },
    ],
    forklaring: `$f = \\dfrac{f_{clk}}{N(1+\\text{OCR})}$, så $\\text{OCR} = \\dfrac{f_{clk}}{N f} - 1$. Mindre prescalere gir OCR > ${max}. Med N = ${N} blir OCR = ${fmtNum(fclk / (N * f) - 1, 3)} ≈ **${ocr}**, og $f = ${fmtNum(fakt, 4)}$ Hz${Math.abs(fakt - f) > 1e-9 ? ` (avvik ${fmtNum((fakt / f - 1) * 100, 3)} %)` : ' (eksakt)'}.`,
  };
}

// ---------- UART ----------
function uart(params, rng) {
  const fosc = params.fosc || rng.pick([4915200, 8000000, 16000000, 7372800, 1843200, 6553600]);
  const baud = params.baud || rng.pick([2400, 4800, 9600, 19200, 38400, 57600]);
  const u2x = params.u2x ?? rng.int(0, 1);
  const div = u2x ? 8 : 16;
  const ubrr = Math.max(0, Math.round(fosc / (div * baud) - 1));
  const fakt = fosc / (div * (ubrr + 1));
  const feil = (fakt / baud - 1) * 100;
  return {
    tittel: 'UART-baudrate',
    sporsmal: `ATmega162 kjører på ${MHz(fosc)}. USART0 skal gå på **${baud} baud** med U2X0 = ${u2x}. Finn UBRR (nærmeste heltall), faktisk baudrate og feil i prosent.`,
    svg: null,
    felter: [
      { etikett: 'UBRR', svar: [String(ubrr)], normaliser: 'tall' },
      { etikett: 'Faktisk baudrate', svar: [String(fakt)], normaliser: 'tall', toleranse: Math.max(1, fakt * 0.001) },
      { etikett: 'Feil [%] (med fortegn)', svar: [String(feil)], normaliser: 'tall', toleranse: 0.05 },
    ],
    forklaring: `$\\text{UBRR} = \\dfrac{f_{osc}}{${div}\\cdot\\text{BAUD}} - 1 = ${fmtNum(fosc / (div * baud) - 1, 3)} \\approx ${ubrr}$. Faktisk baud $= \\dfrac{f_{osc}}{${div}(\\text{UBRR}+1)} = ${fmtNum(fakt, 1)}$, så feilen er ${fmtNum(feil, 2)} %. Feil over ca. ±2 % gir risiko for feil mottak.`,
  };
}

// ---------- ADC ----------
function adc(params, rng) {
  const n = params.n || rng.pick([8, 10, 12]);
  const vref = params.vref || rng.pick([2.5, 3.3, 5.0, 2.56]);
  const vin = params.vin ?? Math.round(rng.next() * vref * 1.08 * 1000) / 1000;
  const levels = 2 ** n;
  const lsb = vref / levels;
  const exact = (vin / vref) * levels;
  const code = Math.min(levels - 1, Math.floor(exact));
  const codeR = Math.min(levels - 1, Math.round(exact));
  const sat = exact >= levels - 1;
  return {
    tittel: 'A/D-omforming',
    sporsmal: `En ${n}-bit unipolar ADC har $V_{REF}$ = ${fmtNum(vref, 3)} V. Inngangen er $V_{in}$ = ${fmtNum(vin, 3)} V.`,
    svg: null,
    felter: [
      { etikett: 'LSB [mV]', svar: [String(lsb * 1000)], normaliser: 'tall', toleranse: 0.05 },
      { etikett: 'Digital kode (desimal)', svar: [...new Set([String(code), String(codeR)])], normaliser: 'tall' },
    ],
    forklaring: `LSB $= V_{REF}/2^{${n}} = ${fmtNum(lsb * 1000, 3)}$ mV. Koden er $\\lfloor V_{in}/V_{REF}\\cdot 2^{${n}}\\rfloor = \\lfloor ${fmtNum(exact, 2)} \\rfloor$${sat ? `, som metter ved $2^{${n}}-1 = ${levels - 1}$` : ` = ${code}`} (0x${code.toString(16).toUpperCase()}). Både avkutting og avrunding godtas.`,
  };
}

// ---------- CAN bit-timing ----------
function canbittiming(params, rng) {
  const ktrl = params.kontroller || rng.pick(['sam3x', 'mcp2515']);
  const clk = ktrl === 'sam3x' ? 84e6 : 16e6;
  const combos = [];
  for (const br of [125e3, 250e3, 500e3, 1e6]) {
    for (const ntq of [8, 10, 12, 14, 16]) {
      const r = ktrl === 'sam3x' ? clk / (br * ntq) : clk / (2 * br * ntq);
      if (Number.isInteger(r) && r >= 1 && r <= (ktrl === 'sam3x' ? 128 : 64) && (ktrl !== 'sam3x' || r >= 2)) combos.push({ br, ntq, brp: r - 1 });
    }
  }
  const c = params.bitrate ? combos.find((x) => x.br === params.bitrate) || combos[0] : rng.pick(combos);
  const ps2 = Math.max(2, Math.round(c.ntq * rng.pick([0.125, 0.2, 0.25])));
  const rest = c.ntq - 1 - ps2;
  const prop = Math.min(8, Math.ceil(rest / 2));
  const ps1 = rest - prop;
  const sp = ((1 + prop + ps1) / c.ntq) * 100;
  const seg = `Sync 1 + Prop ${prop} + PS1 ${ps1} + PS2 ${ps2} = ${c.ntq} TQ, SJW = 1 TQ`;
  let felter, forkl;
  if (ktrl === 'sam3x') {
    const reg = ((ps2 - 1) & 7) | (((ps1 - 1) & 7) << 4) | (((prop - 1) & 7) << 8) | (0 << 12) | (c.brp << 16);
    felter = [
      { etikett: 'BRP', svar: [String(c.brp)], normaliser: 'tall' },
      { etikett: 'CAN_BR (hex)', svar: ['0x' + reg.toString(16).toUpperCase().padStart(8, '0')], normaliser: 'hex' },
      { etikett: 'Samplingspunkt [%]', svar: [String(sp)], normaliser: 'tall', toleranse: 0.1 },
    ];
    forkl = `$t_{CSC} = (\\text{BRP}+1)/\\text{MCK}$ gir BRP + 1 = 84 MHz / (${c.br / 1e3} kbit/s · ${c.ntq}) = ${c.brp + 1}. Feltene er antall TQ − 1: PROPAG = ${prop - 1}, PHASE1 = ${ps1 - 1}, PHASE2 = ${ps2 - 1}, SJW = 0. CAN_BR = **0x${reg.toString(16).toUpperCase().padStart(8, '0')}** (PHASE2[2:0], PHASE1[6:4], PROPAG[10:8], SJW[13:12], BRP[22:16]). Samplingspunktet er ${fmtNum(sp, 1)} %.`;
  } else {
    const cnf1 = c.brp & 0x3f;
    const cnf2 = 0x80 | (((ps1 - 1) & 7) << 3) | ((prop - 1) & 7);
    const cnf3 = (ps2 - 1) & 7;
    const h2 = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
    felter = [
      { etikett: 'CNF1 (hex)', svar: [h2(cnf1)], normaliser: 'hex' },
      { etikett: 'CNF2 (hex, BTLMODE = 1, SAM = 0)', svar: [h2(cnf2)], normaliser: 'hex' },
      { etikett: 'CNF3 (hex)', svar: [h2(cnf3)], normaliser: 'hex' },
      { etikett: 'Samplingspunkt [%]', svar: [String(sp)], normaliser: 'tall', toleranse: 0.1 },
    ];
    forkl = `$T_Q = 2(\\text{BRP}+1)/F_{OSC}$ gir BRP + 1 = 16 MHz / (2 · ${c.br / 1e3} kbit/s · ${c.ntq}) = ${c.brp + 1}. CNF1 = SJW[7:6] | BRP = **${h2(cnf1)}**. CNF2 = BTLMODE (bit 7) | PHSEG1 = ${ps1 - 1} (bit 5:3) | PRSEG = ${prop - 1} (bit 2:0) = **${h2(cnf2)}**. CNF3 = PHSEG2 = ${ps2 - 1} = **${h2(cnf3)}**. Samplingspunktet er ${fmtNum(sp, 1)} %.`;
  }
  return {
    tittel: 'CAN bit-timing',
    sporsmal: `${ktrl === 'sam3x' ? 'SAM3X8E (MCK = 84 MHz), CAN0' : 'MCP2515 med 16 MHz-krystall'} skal gå på **${c.br / 1e3} kbit/s** med ${seg}. Finn registerverdiene.`,
    svg: null,
    felter,
    forklaring: forkl,
  };
}

export const GENERATORS = {
  spi: { navn: 'SPI-bølgeform', kapittel: 'T10', fn: spi, beskrivelse: 'Les MOSI og MISO fra en bølgeform i mode 0–3.' },
  canarb: { navn: 'CAN-arbitrering', kapittel: 'T12', fn: canarb, beskrivelse: 'Finn rekkefølgen meldinger sendes i.' },
  canstuff: { navn: 'Bit stuffing', kapittel: 'T12', fn: canstuff, beskrivelse: 'Finn stuff-bitene i en CAN-ramme.' },
  minnekart: { navn: 'Minnekart', kapittel: 'T06', fn: minnekart, beskrivelse: 'Fra CS-uttrykk til start, slutt og størrelse.' },
  timer: { navn: 'Timer i CTC', kapittel: 'T08', fn: timer, beskrivelse: 'Prescaler, OCR og faktisk frekvens.' },
  uart: { navn: 'UART-baudrate', kapittel: 'T11', fn: uart, beskrivelse: 'UBRR og baudfeil.' },
  adc: { navn: 'A/D-omforming', kapittel: 'T09', fn: adc, beskrivelse: 'LSB og digital kode.' },
  canbittiming: { navn: 'CAN bit-timing', kapittel: 'T12', fn: canbittiming, beskrivelse: 'BRP og registerverdier for MCP2515 og SAM3X.' },
};

export function generate(name, params = {}, seed = 1) {
  const g = GENERATORS[name];
  if (!g) throw new Error(`Ukjent generator ${name}`);
  const rng = makeRng(seed ?? params.seed ?? 1);
  return g.fn(params, rng);
}

// Gjør et gen-spørsmål om til innhold for et «fields»-spørsmål. Uten seed brukes parametrene/ID-en.
export function resolveGenerated(q, seed) {
  return generate(q.generator, q.params || {}, seed ?? q.params?.seed ?? q.id);
}
