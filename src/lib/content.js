import data from 'virtual:content';

export const content = data;
export const chapters = data.chapters;
export const teori = chapters.filter((c) => c.del === 'teori');
export const lab = chapters.filter((c) => c.del === 'lab');
export const chapterById = Object.fromEntries(chapters.map((c) => [c.id, c]));

export const allQuestions = Object.values(data.quiz).flat();
export const questionById = Object.fromEntries(allQuestions.map((q) => [q.id, q]));
export const quizFor = (id) => data.quiz[id] || [];

export const kode = data.kode;
export const kodeById = Object.fromEntries(kode.map((k) => [k.id, k]));

export const eksamen = data.eksamen;
export const eksamenById = Object.fromEntries(eksamen.map((e) => [e.id, e]));

export const dokumenter = data.dokumenter;
export const docById = {};
for (const d of dokumenter) {
  docById[d.id] = d;
  for (const a of d.alias || []) docById[a] = d;
}

export const formler = data.formler;
export const searchDocs = data.search;

// «T08-03» → «T08», «L0-01» → «L0»
export const chapterOfQuestion = (qid) => qid.split('-')[0];

export function chapterPath(id) {
  const c = chapterById[id];
  if (!c) return '/';
  return `/${c.del}/${c.id}`;
}

export const EXAM_DATE = new Date('2026-12-05T09:00:00+01:00');

export const QUESTION_TYPE_NAMES = {
  mc: 'Flervalg', multi: 'Flere riktige', tf: 'Sant/usant', num: 'Tallsvar', text: 'Kortsvar',
  match: 'Koble sammen', code: 'Kodeluker', slots: 'Plasser i figur', fields: 'Fyll inn', gen: 'Generert',
};

export const MCU_NAMES = { atmega162: 'ATmega162', sam3x: 'SAM3X8E', generisk: 'Generisk C' };
export const KODE_TYPE_NAMES = { skriv: 'Skriv kode', finnfeil: 'Finn feilen', analyse: 'Analyser' };
