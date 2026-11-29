// CAN-hjelpere: bygg standard dataramme (SOF → CRC), CRC-15 og bit stuffing.

export function toBits(value, n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) out.push((value >> i) & 1);
  return out;
}

export function crc15(bits) {
  let crc = 0;
  for (const b of bits) {
    const nxt = b ^ ((crc >> 14) & 1);
    crc = (crc << 1) & 0x7fff;
    if (nxt) crc ^= 0x4599;
  }
  return crc;
}

// Felter fra SOF til og med CRC-sekvensen (det området som stuffes), med navn per bit.
export function buildFrame(id, data = [], rtr = false) {
  const fields = [];
  const add = (name, bits) => fields.push({ name, bits });
  add('SOF', [0]);
  add('ID', toBits(id & 0x7ff, 11));
  add('RTR', [rtr ? 1 : 0]);
  add('IDE', [0]);
  add('r0', [0]);
  add('DLC', toBits(data.length, 4));
  if (!rtr && data.length) add('Data', data.flatMap((b) => toBits(b & 0xff, 8)));
  const pre = fields.flatMap((f) => f.bits);
  add('CRC', toBits(crc15(pre), 15));
  const bits = fields.flatMap((f) => f.bits);
  const labels = fields.flatMap((f) => f.bits.map(() => f.name));
  return { fields, bits, labels };
}

// Posisjoner (1-basert i ustuffet strøm) som etterfølges av et stuff-bit.
export function stuffPositions(bits) {
  const pos = [];
  let prev = null, run = 0;
  bits.forEach((b, i) => {
    if (b === prev) run++; else { prev = b; run = 1; }
    if (run === 5) { pos.push(i + 1); prev = 1 - prev; run = 1; }
  });
  return pos;
}

export function stuffedStream(bits) {
  const out = [];
  const pos = new Set(stuffPositions(bits));
  bits.forEach((b, i) => {
    out.push({ bit: b, stuff: false, idx: i + 1 });
    if (pos.has(i + 1)) out.push({ bit: 1 - b, stuff: true });
  });
  return out;
}

// Totallengde for standard ramme med stuffing og hale (CRC-delim, ACK, ACK-delim, EOF 7, IFS 3).
export function frameLength(id, data, rtr) {
  const f = buildFrame(id, data, rtr);
  const stuff = stuffPositions(f.bits).length;
  return { stuffed: f.bits.length + stuff, tail: 1 + 1 + 1 + 7, ifs: 3, stuff, raw: f.bits.length };
}

export const hex = (v, w = 3) => '0x' + v.toString(16).toUpperCase().padStart(w, '0');
export const bin = (v, n) => v.toString(2).padStart(n, '0');
