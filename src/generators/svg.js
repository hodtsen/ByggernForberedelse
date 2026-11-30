// Felles SVG-tegning av digitale signaler (logikkanalysator-stil).

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// /SS, /WR … som tspan med strek over (aktiv lav).
const sigSvg = (t) => esc(t).replace(/(^|[^\w/])\/(SS|CS|WR|RD|INT|OE|WE|CE)(?![\w])/g, '$1<tspan class="ovl">$2</tspan>');

// channels: [{ name, segs: [{ t0, t1, v: 0|1|'z'|'x' }] }], edges: [t…] (hjelpelinjer)
export function waveSvg({ channels, tmax, edges = [], marks = [], width = 760, rowH = 50, labelW = 74, title }) {
  const u = (width - labelW - 16) / tmax;
  const X = (t) => labelW + t * u;
  const H = rowH * channels.length + 20;
  let s = `<svg viewBox="0 0 ${width} ${H}" class="wave" role="img" aria-label="${esc(title || 'Bølgeform')}">`;
  for (const t of edges) s += `<line x1="${X(t)}" y1="6" x2="${X(t)}" y2="${H - 8}" class="wave-grid"/>`;
  for (const m of marks) s += `<line x1="${X(m.t)}" y1="6" x2="${X(m.t)}" y2="${H - 8}" class="wave-mark"/>${m.label ? `<text x="${X(m.t) + 3}" y="14" class="wave-mark-text">${sigSvg(m.label)}</text>` : ''}`;
  channels.forEach((ch, r) => {
    const yc = 16 + r * rowH + rowH / 2 - 6;
    const yh = yc - 13, yl = yc + 13;
    s += `<text x="8" y="${yc + 4}" class="wave-name">${ch.name.startsWith('/') ? sigSvg(ch.name) : esc(ch.name)}</text>`;
    let d = '';
    let last = null;
    for (const g of ch.segs) {
      const x0 = X(g.t0), x1 = X(g.t1);
      if (g.v === 'z' || g.v === 'x') {
        s += `<line x1="${x0}" y1="${yc}" x2="${x1}" y2="${yc}" class="wave-z"/>`;
        last = null;
        continue;
      }
      const y = g.v ? yh : yl;
      if (last === null) d += `M${x0} ${y}`; else d += ` L${x0} ${y}`;
      d += ` L${x1} ${y}`;
      last = y;
      if (g.label) s += `<text x="${(x0 + x1) / 2}" y="${yh - 4}" text-anchor="middle" class="wave-bitlabel">${esc(g.label)}</text>`;
    }
    if (d) s += `<path d="${d}" class="wave-line"/>`;
  });
  return s + '</svg>';
}

// Bitstripe: celler med verdier, valgfrie feltbånd og indekser.
export function bitStripSvg(bits, { labels = [], highlight = [], stuffed = [], indices = null, cell = 22, perRow = 32 } = {}) {
  const rows = Math.ceil(bits.length / perRow);
  const width = Math.min(bits.length, perRow) * cell + 20;
  const H = rows * (cell + 34) + 6;
  let s = `<svg viewBox="0 0 ${width} ${H}" class="bitstrip" role="img" aria-label="Bitsekvens">`;
  const hl = new Set(highlight);
  bits.forEach((b, i) => {
    const r = Math.floor(i / perRow), c = i % perRow;
    const x = 10 + c * cell, y = 18 + r * (cell + 34);
    const lab = labels[i];
    const newField = i === 0 || labels[i - 1] !== lab || c === 0;
    if (lab && newField) s += `<text x="${x + 1}" y="${y - 6}" class="bit-field">${esc(lab)}</text>`;
    const cls = stuffed[i] ? 'bit-cell stuff' : hl.has(i + 1) ? 'bit-cell hl' : 'bit-cell';
    s += `<rect x="${x}" y="${y}" width="${cell - 2}" height="${cell}" rx="3" class="${cls}"/>`;
    s += `<text x="${x + (cell - 2) / 2}" y="${y + cell / 2 + 4}" text-anchor="middle" class="bit-val">${b}</text>`;
    if (!stuffed[i]) s += `<text x="${x + (cell - 2) / 2}" y="${y + cell + 12}" text-anchor="middle" class="bit-idx">${indices ? indices[i] : i + 1}</text>`;
  });
  return s + '</svg>';
}
