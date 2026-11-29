// Retter hvert quizspørsmål med fasiten som svar (skal gi 1) og med tomt svar (skal gi 0).
import fs from 'node:fs';
import YAML from 'yaml';
import { gradeQuestion } from '../src/lib/answers.js';
import { materialize } from '../src/lib/questions.js';

const dir = 'src/content/quiz';
let n = 0; const bad = [];
const first = (v) => (Array.isArray(v) ? v[0] : v);
for (const f of fs.readdirSync(dir)) {
  for (const raw of YAML.parse(fs.readFileSync(`${dir}/${f}`, 'utf8'))) {
    const q = materialize(raw);
    let a;
    switch (q.type) {
      case 'mc': a = { valgt: q.alternativer.findIndex((x) => x.riktig) }; break;
      case 'multi': a = { valgt: q.alternativer.map((x, i) => (x.riktig ? i : -1)).filter((i) => i >= 0) }; break;
      case 'tf': a = { svar: Object.fromEntries(q.pastander.map((p, i) => [i, p.svar])) }; break;
      case 'num': a = { svar: String(q.svar) }; break;
      case 'text': a = { svar: String(first(q.svar)) }; break;
      case 'match': a = { par: Object.fromEntries(q.par.map((p, i) => [i, p.hoyre])) }; break;
      case 'code': a = { luker: Object.fromEntries(q.luker.map((l, i) => [i, l.riktig])) }; break;
      case 'slots': {
        a = { luker: Object.fromEntries(q.luker.map((l) => [l.id, l.riktig])) };
        const ids = new Set(q.etiketter.map((e) => e.id));
        q.luker.forEach((l) => { if (!ids.has(l.riktig)) bad.push(`${q.id}: luke ${l.id} har ukjent etikett ${l.riktig}`); });
        break;
      }
      case 'fields': case 'gen': a = { felter: Object.fromEntries((q.felter || []).map((x, i) => [i, String(first(x.svar))])) }; break;
      default: bad.push(`${q.id}: ukjent type ${q.type}`); continue;
    }
    n++;
    const s = gradeQuestion(q, a).score;
    if (Math.abs(s - 1) > 1e-9) bad.push(`${q.id} (${q.type}): fasit gir ${s}`);
    const e = gradeQuestion(q, {}).score;
    if (e !== 0 && q.type !== 'tf') bad.push(`${q.id}: tomt svar gir ${e}`);
  }
}
console.log(`rettet ${n} spørsmål, ${bad.length} avvik`);
bad.forEach((b) => console.log(' -', b));
process.exit(bad.length ? 1 : 0);
