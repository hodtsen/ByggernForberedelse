import { allQuestions, questionById, kodeById, eksamenById, chapterOfQuestion } from './content.js';
import { materialize, genQuestion } from './questions.js';
import { GENERATORS } from '../generators/index.js';
import { makeRng } from './rng.js';
import { gradeQuestion } from './answers.js';

export function buildRandomSet(seed) {
  const rng = makeRng(seed);
  const pool = (pred) => allQuestions.filter(pred);
  const pick = (arr, n) => rng.shuffle(arr).slice(0, n);
  const d = (q, p) => ({ ref: `quiz:${q.id}`, poeng: p });
  const mc = pick(pool((q) => ['mc', 'multi', 'tf'].includes(q.type) && q.id.startsWith('T')), 5);
  const spi = pick(pool((q) => q.id.startsWith('T10') && !['gen', 'slots'].includes(q.type)), 2);
  const can = pick(pool((q) => q.id.startsWith('T12') && ['num', 'fields'].includes(q.type)), 2);
  const tim = pick(pool((q) => q.id.startsWith('T08') && ['num', 'fields', 'code'].includes(q.type)), 2);
  const s = () => rng.int(1, 1e9);
  const design = [
    rng.pick(['C08', 'C10', 'C11', 'C19', 'C20']),
    rng.pick(['C05', 'C06', 'C07', 'C12', 'C14', 'C15']),
    rng.pick(['C13', 'C16', 'C17', 'C21', 'C22']),
  ];
  return {
    id: `tilfeldig-${seed}`,
    tittel: 'Tilfeldig øvingseksamen',
    inspirert_av: 'H25-struktur',
    beskrivelse: 'Oppgavene er trukket tilfeldig fra spørsmålsbanken og generatorene, med samme struktur og poengfordeling som H25.',
    designcase: 'Tre selvstendige kodeoppgaver trukket fra kodearenaen. Hver oppgave oppgir mikrokontroller og klokkefrekvens. Bruk riktige registernavn fra databladet. Pseudokode godtas hvis logikken er entydig.',
    oppgaver: [
      { nr: 1, tittel: 'Flervalg – blandet', deler: mc.map((q) => d(q, 1)) },
      { nr: 2, tittel: 'Minnekart', deler: [{ ref: 'gen:minnekart', poeng: 6 }], params: { seed: s(), bits: rng.pick([12, 16]) } },
      { nr: 3, tittel: 'Regulator', deler: [{ ref: `quiz:${rng.pick(['T03-01', 'T03-02', 'T03-11'])}`, poeng: 5 }] },
      { nr: 4, tittel: 'Blokkdiagram Node 1', deler: [{ ref: 'quiz:L0-01', poeng: 5 }] },
      { nr: 5, tittel: 'Blokkdiagram Node 2', deler: [{ ref: 'quiz:L0-02', poeng: 5 }] },
      { nr: 6, tittel: 'SPI og I²C', deler: spi.map((q) => d(q, 2)) },
      { nr: 7, tittel: 'SPI-bølgeform', deler: [{ ref: 'gen:spi', poeng: 4 }], params: { seed: s() } },
      { nr: 8, tittel: 'CAN-arbitrering', deler: [{ ref: 'gen:canarb', poeng: 4 }], params: { seed: s() } },
      { nr: 9, tittel: 'CAN-beregninger', deler: can.map((q) => d(q, 3)) },
      { nr: 10, tittel: 'Timere', deler: [d(tim[0], 3), d(tim[1], 2)] },
      ...design.map((id, i) => ({ nr: 11 + i, tittel: kodeById[id].tittel, del: 'design', deler: [{ ref: `kode:${id}`, poeng: 17 }] })),
    ],
  };
}

export function getSet(id) {
  if (id?.startsWith('tilfeldig-')) return buildRandomSet(Number(id.slice(10)) || 1);
  return eksamenById[id] || null;
}

// Gjør om en del-referanse til noe som kan vises.
export function resolvePart(set, oppg, j) {
  const del = oppg.deler[j];
  const [kind, ref] = del.ref.split(':');
  if (kind === 'quiz') {
    const q = questionById[ref];
    return { kind, key: `${oppg.nr}.${j}`, poeng: del.poeng, q: materialize(q), chapter: chapterOfQuestion(ref) };
  }
  if (kind === 'gen') {
    const q = genQuestion(ref, { ...(oppg.params || {}) }, `${set.id}-${oppg.nr}`);
    return { kind, key: `${oppg.nr}.${j}`, poeng: del.poeng, q, chapter: GENERATORS[ref].kapittel };
  }
  const k = kodeById[ref];
  return { kind: 'kode', key: `${oppg.nr}.${j}`, poeng: del.poeng, k, chapter: (k.teori && k.teori[0]) || (k.lab && k.lab[0]) || 'T05' };
}

export function scorePart(part, ans) {
  if (part.kind === 'kode') {
    const items = part.k.rubrikk || [];
    const total = items.reduce((s, r) => s + r.poeng, 0) || 1;
    const got = items.reduce((s, r, i) => s + (ans?.rubrikk?.[i] ? r.poeng : 0), 0);
    return (got / total) * part.poeng;
  }
  return gradeQuestion(part.q, ans || {}).score * part.poeng;
}
