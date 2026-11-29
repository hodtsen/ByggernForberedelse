// Måler om riktig alternativ skiller seg ut på lengde (flervalg og fleresvar).
import fs from 'node:fs';
import YAML from 'yaml';
const dir = 'src/content/quiz';
const rows = [];
const types = {};
for (const f of fs.readdirSync(dir).sort()) {
  for (const q of YAML.parse(fs.readFileSync(`${dir}/${f}`, 'utf8'))) {
    types[q.type] = (types[q.type] || 0) + 1;
    if (!['mc', 'multi'].includes(q.type)) continue;
    const L = q.alternativer.map((a) => a.tekst.length);
    const right = q.alternativer.map((a, i) => (a.riktig ? i : -1)).filter((i) => i >= 0);
    const wrong = L.filter((_, i) => !q.alternativer[i].riktig);
    const mr = right.reduce((s, i) => s + L[i], 0) / right.length;
    const mw = wrong.reduce((s, x) => s + x, 0) / wrong.length;
    const longest = Math.max(...L);
    const rightIsLongest = right.some((i) => L[i] === longest);
    const why = q.alternativer.filter((a) => !a.riktig && a.hvorfor).length;
    rows.push({ id: q.id, type: q.type, n: L.length, ratio: +(mr / mw).toFixed(2), rightIsLongest, why, nWrong: wrong.length, firstRight: q.alternativer[0].riktig });
  }
}
const mc = rows.filter((r) => r.type === 'mc');
console.log('typer', types);
console.log('mc', mc.length, 'riktig lengst', mc.filter((r) => r.rightIsLongest).length, 'ratio>1.3', mc.filter((r) => r.ratio > 1.3).length, 'snitt ratio', (mc.reduce((s, r) => s + r.ratio, 0) / mc.length).toFixed(2));
console.log('multi', rows.length - mc.length);
console.log('mangler hvorfor (alt.)', rows.reduce((s, r) => s + (r.nWrong - r.why), 0), 'av', rows.reduce((s, r) => s + r.nWrong, 0));
if (process.argv[2] === 'list') rows.filter((r) => r.type === 'mc' && (r.rightIsLongest || r.ratio > 1.25)).forEach((r) => console.log(r.id, r.ratio));
