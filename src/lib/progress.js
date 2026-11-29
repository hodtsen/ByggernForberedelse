import { useSyncExternalStore } from 'react';

const KEY = 'byggern.fremdrift.v1';
const empty = () => ({ v: 1, kapitler: {}, quiz: {}, kode: {}, eksamen: {}, sist: null });

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    return { ...empty(), ...JSON.parse(raw) };
  } catch { return empty(); }
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* lagring utilgjengelig */ }
}

function update(fn) {
  state = fn(structuredClone(state));
  save();
  listeners.forEach((l) => l());
}

export function useProgress() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state, () => state);
}

export const progress = {
  get: () => state,
  setChapterDone(id, done) {
    update((s) => { if (done) s.kapitler[id] = { lest: true, dato: Date.now() }; else delete s.kapitler[id]; return s; });
  },
  recordQuiz(id, score) {
    update((s) => {
      const p = s.quiz[id] || { best: 0, siste: 0, forsok: 0 };
      p.best = Math.max(p.best, score); p.siste = score; p.forsok += 1; p.dato = Date.now();
      s.quiz[id] = p; return s;
    });
  },
  saveCode(id, patch) {
    update((s) => { s.kode[id] = { ...(s.kode[id] || {}), ...patch, dato: Date.now() }; return s; });
  },
  recordExam(id, attempt) {
    update((s) => { (s.eksamen[id] = s.eksamen[id] || []).push({ ...attempt, dato: Date.now() }); return s; });
  },
  setLast(entry) {
    if (state.sist && state.sist.path === entry.path) return;
    update((s) => { s.sist = { ...entry, dato: Date.now() }; return s; });
  },
  reset() { update(() => empty()); },
  exportJson: () => JSON.stringify(state, null, 2),
  importJson(text) {
    const obj = JSON.parse(text);
    if (!obj || obj.v !== 1) throw new Error('Filen er ikke en fremdriftsfil fra denne plattformen.');
    update(() => ({ ...empty(), ...obj }));
  },
};
