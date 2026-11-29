// Normalisering og retting av svar. Alle grade-funksjoner returnerer en andel 0–1.

const stripSpaces = (s) => String(s ?? '').replace(/\s+/g, '');

export function parseNumber(s) {
  if (typeof s === 'number') return s;
  const t = String(s ?? '').trim().replace(/−/g, '-').replace(/\s+/g, '').replace(',', '.');
  const m = t.match(/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i);
  return m ? parseFloat(m[0]) : NaN;
}

export function parseHex(s) {
  const t = stripSpaces(s).toLowerCase().replace(/^0x/, '').replace(/h$/, '');
  if (!/^[0-9a-f]+$/.test(t)) return NaN;
  return parseInt(t, 16);
}

export function parseBin(s) {
  const t = stripSpaces(s).toLowerCase().replace(/^0b/, '');
  if (!/^[01]+$/.test(t)) return NaN;
  return parseInt(t, 2);
}

export const normText = (s) => String(s ?? '').toLowerCase().trim()
  .replace(/[/.]/g, '').replace(/\s+/g, ' ');

const splitList = (s) => String(s ?? '').split(/[,;\s]+/).map((x) => x.trim().toLowerCase()).filter(Boolean);

export function matchAnswer(input, accepted, normaliser, toleranse = 0) {
  if (input == null || String(input).trim() === '') return false;
  const list = Array.isArray(accepted) ? accepted : [accepted];
  switch (normaliser) {
    case 'tall': {
      const x = parseNumber(input);
      if (Number.isNaN(x)) return false;
      return list.some((a) => Math.abs(x - parseNumber(a)) <= (toleranse || 0) + 1e-9 * Math.max(1, Math.abs(parseNumber(a))));
    }
    case 'hex': {
      const x = parseHex(input);
      return !Number.isNaN(x) && list.some((a) => parseHex(a) === x);
    }
    case 'bin': {
      const t = stripSpaces(input).replace(/^0b/i, '');
      return /^[01]+$/.test(t) && list.some((a) => stripSpaces(a).replace(/^0b/i, '') === t);
    }
    case 'liste': {
      const x = splitList(input).sort().join(',');
      return list.some((a) => splitList(a).sort().join(',') === x);
    }
    case 'sekvens': {
      const x = splitList(input).join(',');
      return list.some((a) => splitList(a).join(',') === x);
    }
    default:
      return list.some((a) => normText(a) === normText(input));
  }
}

export function gradeQuestion(q, ans) {
  ans = ans || {};
  switch (q.type) {
    case 'mc': {
      const alt = q.alternativer[ans.valgt];
      return { score: alt && alt.riktig ? 1 : 0 };
    }
    case 'multi': {
      const valgt = ans.valgt || [];
      const nRight = q.alternativer.filter((a) => a.riktig).length;
      let s = 0;
      valgt.forEach((i) => { s += q.alternativer[i].riktig ? 1 : -1; });
      return { score: Math.max(0, s / nRight) };
    }
    case 'tf': {
      const v = ans.svar || {};
      const ok = q.pastander.filter((p, i) => v[i] === p.svar).length;
      return { score: ok / q.pastander.length };
    }
    case 'num':
      return { score: matchAnswer(ans.svar, [q.svar], 'tall', q.toleranse || 0) ? 1 : 0 };
    case 'text':
      return { score: matchAnswer(ans.svar, q.svar, q.normaliser) ? 1 : 0 };
    case 'match': {
      const v = ans.par || {};
      const ok = q.par.filter((p, i) => v[i] === p.hoyre).length;
      return { score: ok / q.par.length };
    }
    case 'code': {
      const v = ans.luker || {};
      const ok = q.luker.filter((l, i) => v[i] === l.riktig).length;
      return { score: ok / q.luker.length };
    }
    case 'slots': {
      const v = ans.luker || {};
      const ok = q.luker.filter((l) => v[l.id] === l.riktig).length;
      return { score: ok / q.luker.length };
    }
    case 'fields':
    case 'gen': {
      const felter = q.felter || [];
      if (!felter.length) return { score: 0 };
      const v = ans.felter || {};
      const ok = felter.filter((f, i) => matchAnswer(v[i], f.svar, f.normaliser, f.toleranse)).length;
      return { score: ok / felter.length };
    }
    default:
      return { score: 0 };
  }
}

export function isAnswered(q, ans) {
  if (!ans) return false;
  switch (q.type) {
    case 'mc': return ans.valgt != null;
    case 'multi': return (ans.valgt || []).length > 0;
    case 'tf': return Object.keys(ans.svar || {}).length > 0;
    case 'num': case 'text': return String(ans.svar ?? '').trim() !== '';
    case 'match': return Object.keys(ans.par || {}).length > 0;
    case 'code': return Object.keys(ans.luker || {}).length > 0;
    case 'slots': return Object.keys(ans.luker || {}).length > 0;
    default: return Object.values(ans.felter || {}).some((x) => String(x ?? '').trim() !== '');
  }
}

export const fmtPct = (x) => `${Math.round(x * 100)} %`;
export const fmtNum = (x, d = 2) => {
  if (!Number.isFinite(x)) return '–';
  const r = Math.round(x * 10 ** d) / 10 ** d;
  return r.toLocaleString('nb-NO', { maximumFractionDigits: d });
};
