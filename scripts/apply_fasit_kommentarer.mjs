// Bytter inn kommenterte fasiter, men bare hvis koden uten kommentarer er identisk med den gamle.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import YAML from 'yaml';
const patches = {};
for (const f of process.argv.slice(2)) Object.assign(patches, YAML.parse(fs.readFileSync(f, 'utf8')));
// Fjern kommentarer med GCC sin preprosessor (-fpreprocessed: ingen makroutvidelse), og normaliser blanktegn.
const strip = (src) => execFileSync('gcc', ['-fpreprocessed', '-dD', '-E', '-P', '-x', 'c', '-'], { input: src }).toString().replace(/\s+/g, ' ').trim();
const dir = 'src/content/kode';
const done = [];
for (const file of fs.readdirSync(dir)) {
  const path = `${dir}/${file}`;
  const doc = YAML.parseDocument(fs.readFileSync(path, 'utf8'));
  let changed = false;
  for (const item of doc.contents.items) {
    const id = item.get('id');
    if (!patches[id]) continue;
    const old = item.get('fasit');
    if (strip(old) !== strip(patches[id])) throw new Error(`${id}: koden er endret, ikke bare kommentarene`);
    item.set('fasit', doc.createNode(patches[id]));
    done.push(id); changed = true;
  }
  if (changed) fs.writeFileSync(path, doc.toString({ lineWidth: 0 }));
}
console.log('oppdatert', done.length, done.join(' '));
const missing = Object.keys(patches).filter((k) => !done.includes(k));
if (missing.length) console.log('mangler', missing);
