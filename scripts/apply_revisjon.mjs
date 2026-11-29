// Bruker planning/quiz_revisjon_*.yaml på quizfilene og bevarer resten av filen.
import fs from 'node:fs';
import YAML from 'yaml';
const patches = {};
for (const f of process.argv.slice(2)) Object.assign(patches, YAML.parse(fs.readFileSync(f, 'utf8')));
const dir = 'src/content/quiz';
const done = new Set();
for (const file of fs.readdirSync(dir)) {
  const path = `${dir}/${file}`;
  const src = fs.readFileSync(path, 'utf8');
  const doc = YAML.parseDocument(src);
  let changed = false;
  for (const item of doc.contents.items) {
    const id = item.get('id');
    const p = patches[id];
    if (!p) continue;
    const alts = item.get('alternativer');
    if (Array.isArray(p)) {
      if (!p.some((a) => a.r)) throw new Error(`${id}: ingen riktige`);
      item.set('alternativer', doc.createNode(p.map((a) => ({ tekst: a.t, riktig: !!a.r, hvorfor: a.h }))));
    } else {
      for (const [i, t] of Object.entries(p.t || {})) { if (!alts.items[i]) throw new Error(`${id} t ${i}`); alts.items[i].set('tekst', t); }
      for (const [i, h] of Object.entries(p.h || {})) { if (!alts.items[i]) throw new Error(`${id} h ${i}`); alts.items[i].set('hvorfor', h); }
    }
    done.add(id); changed = true;
  }
  if (changed) fs.writeFileSync(path, doc.toString({ lineWidth: 0 }));
}
const missing = Object.keys(patches).filter((k) => !done.has(k));
console.log('brukt', done.size, 'mangler', missing);
