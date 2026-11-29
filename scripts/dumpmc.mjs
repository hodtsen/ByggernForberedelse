import fs from 'node:fs';
import YAML from 'yaml';
for (const f of process.argv.slice(2)) {
  for (const q of YAML.parse(fs.readFileSync(`src/content/quiz/${f}.yaml`, 'utf8'))) {
    if (!['mc', 'multi'].includes(q.type)) continue;
    console.log(`## ${q.id} [${q.type}] ${q.sporsmal.trim()}`);
    q.alternativer.forEach((a) => console.log(`${a.riktig ? '+' : '-'} ${a.tekst}${a.hvorfor ? `  {${a.hvorfor}}` : ''}`));
    if (q.forklaring) console.log(`F: ${q.forklaring.trim().replace(/\n+/g, ' ')}`);
  }
}
