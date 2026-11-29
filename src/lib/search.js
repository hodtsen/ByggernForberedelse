import { searchDocs } from './content.js';

let mini = null;
export async function getIndex() {
  if (mini) return mini;
  const { default: MiniSearch } = await import('minisearch');
  mini = new MiniSearch({
    fields: ['title', 'text'],
    storeFields: ['kind', 'ref', 'anchor', 'title', 'text', 'chapter'],
    searchOptions: { boost: { title: 3 }, prefix: true, fuzzy: 0.15, combineWith: 'AND' },
  });
  mini.addAll(searchDocs);
  return mini;
}

export const KIND_NAMES = { teori: 'Teori', lab: 'Lab', quiz: 'Quiz', kode: 'Kodeoppgave', dok: 'Dokument', formler: 'Formelark' };

export function hrefFor(r) {
  switch (r.kind) {
    case 'teori': case 'lab': return `/${r.kind}/${r.ref}${r.anchor ? `?s=${r.anchor}` : ''}`;
    case 'quiz': return `/oppgaver?q=${r.ref}`;
    case 'kode': return `/kode/${r.ref}`;
    case 'dok': return `/dokumenter?d=${r.ref}`;
    case 'formler': return `/formler${r.anchor ? `?s=${r.anchor}` : ''}`;
    default: return '/';
  }
}

export function snippet(text, terms, len = 170) {
  const t = String(text || '').replace(/\s+/g, ' ');
  const low = t.toLowerCase();
  let at = -1;
  for (const term of terms) { const i = low.indexOf(term.toLowerCase()); if (i >= 0 && (at < 0 || i < at)) at = i; }
  const start = Math.max(0, at - 50);
  const s = (start > 0 ? '… ' : '') + t.slice(start, start + len) + (start + len < t.length ? ' …' : '');
  return s;
}

export async function search(q, limit = 30) {
  const idx = await getIndex();
  const query = q.trim();
  if (!query) return [];
  let res = idx.search(query);
  if (!res.length) res = idx.search(query, { combineWith: 'OR' });
  return res.slice(0, limit);
}
