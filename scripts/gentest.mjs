import { generate, GENERATORS } from '/home/claude/byggernforberedelse/src/generators/index.js';
import { matchAnswer } from '/home/claude/byggernforberedelse/src/lib/answers.js';
let n=0;
for (const name of Object.keys(GENERATORS)) {
  for (let seed=1; seed<=200; seed++) {
    const g = generate(name, {}, seed);
    for (const f of g.felter) { if (!matchAnswer(f.svar[0], f.svar, f.normaliser, f.toleranse)) { console.log('SELF-FAIL', name, seed, f); process.exit(1);} }
    n++;
  }
}
console.log('ok', n);
const a = generate('canstuff', {id:'0x014', data:[], rtr:false}, 1); console.log(a.felter.map(f=>f.svar));
const b = generate('canarb', {ider:["0x0DA","0x1BA","0x1DA","0x0CE","0x0AF"]}, 1); console.log(b.felter[0].svar);
const c = generate('canbittiming', {kontroller:'sam3x', bitrate:125000}, 3); console.log(c.sporsmal, c.felter.map(f=>f.svar));
const d = generate('minnekart', {bits:12}, 301); console.log(d.sporsmal); console.log(d.felter.map(f=>f.etikett+'='+f.svar));
