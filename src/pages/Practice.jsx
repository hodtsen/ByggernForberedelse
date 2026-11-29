import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { allQuestions, questionById, chapters, chapterById, chapterOfQuestion, QUESTION_TYPE_NAMES, chapterPath } from '../lib/content.js';
import { useProgress, progress } from '../lib/progress.js';
import PracticeQuestion from '../components/quiz/PracticeQuestion.jsx';
import { GENERATORS } from '../generators/index.js';
import { randomSeed } from '../lib/rng.js';

const PAGE = 10;

function Bank() {
  const p = useProgress();
  const [sp, setSp] = useSearchParams();
  const kap = sp.get('kap') || '';
  const type = sp.get('type') || '';
  const niva = sp.get('niva') || '';
  const status = sp.get('status') || '';
  const page = Number(sp.get('side') || 1);
  // Listen fryses når filtrene endres, så et spørsmål ikke forsvinner mens du leser forklaringen.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const snapshot = useMemo(() => progress.get().quiz, [kap, type, niva, status]);
  const set = (k, v) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); n.delete('side'); n.delete('q'); setSp(n, { replace: true }); };
  const list = useMemo(() => allQuestions.filter((q) => {
    if (kap && chapterOfQuestion(q.id) !== kap) return false;
    if (type && q.type !== type) return false;
    if (niva && String(q.niva) !== niva) return false;
    const r = snapshot[q.id];
    if (status === 'ny' && r) return false;
    if (status === 'feil' && !(r && r.siste < 0.999)) return false;
    if (status === 'riktig' && !(r && r.best >= 0.999)) return false;
    return true;
  }), [kap, type, niva, status, snapshot]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages);
  const shown = list.slice((cur - 1) * PAGE, cur * PAGE);
  const random = () => {
    if (!list.length) return;
    const q = list[Math.floor(Math.random() * list.length)];
    const n = new URLSearchParams(sp); n.set('q', q.id); setSp(n);
  };
  const single = sp.get('q') && questionById[sp.get('q')];
  if (single) {
    const ch = chapterOfQuestion(single.id);
    return (
      <div>
        <div className="row-gap bank-single-bar">
          <button type="button" className="btn btn-ghost" onClick={() => { const n = new URLSearchParams(sp); n.delete('q'); setSp(n); }}>Tilbake til listen</button>
          <button type="button" className="btn" onClick={random}>Et nytt tilfeldig spørsmål</button>
          {chapterById[ch] && <Link to={chapterPath(ch)}>Les {ch} {chapterById[ch].tittel}</Link>}
        </div>
        <PracticeQuestion key={single.id + sp.toString()} q={single} showId />
      </div>
    );
  }
  return (
    <div>
      <div className="filters">
        <label>Kapittel
          <select className="select" value={kap} onChange={(e) => set('kap', e.target.value)}>
            <option value="">Alle</option>
            {chapters.map((c) => <option key={c.id} value={c.id}>{c.id} {c.tittel}</option>)}
          </select>
        </label>
        <label>Type
          <select className="select" value={type} onChange={(e) => set('type', e.target.value)}>
            <option value="">Alle</option>
            {Object.entries(QUESTION_TYPE_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>Nivå
          <select className="select" value={niva} onChange={(e) => set('niva', e.target.value)}>
            <option value="">Alle</option><option value="1">Grunnleggende</option><option value="2">Middels</option><option value="3">Krevende</option>
          </select>
        </label>
        <label>Status
          <select className="select" value={status} onChange={(e) => set('status', e.target.value)}>
            <option value="">Alle</option><option value="ny">Ikke besvart</option><option value="feil">Feil sist</option><option value="riktig">Riktig</option>
          </select>
        </label>
        <button type="button" className="btn" onClick={random} disabled={!list.length}>Tilfeldig spørsmål</button>
      </div>
      <p className="muted">{list.length} spørsmål{list.length > PAGE ? `, side ${cur} av ${pages}` : ''}.
        {kap && chapterById[kap] && <> <Link to={chapterPath(kap)}>Les {kap} {chapterById[kap].tittel}</Link></>}
      </p>
      {list.length === 0 && <p>Ingen spørsmål passer filtrene. Fjern ett av dem for å se flere.</p>}
      {shown.map((q, i) => <PracticeQuestion key={q.id} q={q} index={(cur - 1) * PAGE + i + 1} total={list.length} showId />)}
      {pages > 1 && (
        <nav className="pager" aria-label="Sider">
          <button type="button" className="btn btn-ghost" disabled={cur <= 1} onClick={() => { const n = new URLSearchParams(sp); n.set('side', cur - 1); setSp(n); window.scrollTo(0, 0); }}>Forrige side</button>
          <span>{cur} / {pages}</span>
          <button type="button" className="btn btn-ghost" disabled={cur >= pages} onClick={() => { const n = new URLSearchParams(sp); n.set('side', cur + 1); setSp(n); window.scrollTo(0, 0); }}>Neste side</button>
        </nav>
      )}
    </div>
  );
}

function Generators() {
  const [sp, setSp] = useSearchParams();
  const name = sp.get('gen') || 'spi';
  const [seed, setSeed] = useState(() => randomSeed());
  const q = useMemo(() => ({ id: `gen-${name}-${seed}`, type: 'gen', generator: name, params: { seed }, niva: 2, kilde: 'Generert oppgave', kapittel: GENERATORS[name].kapittel }), [name, seed]);
  return (
    <div className="gen-layout">
      <ul className="gen-list" role="tablist" aria-label="Generatorer">
        {Object.entries(GENERATORS).map(([k, g]) => (
          <li key={k}>
            <button type="button" role="tab" aria-selected={k === name} className={k === name ? 'on' : ''}
              onClick={() => { const n = new URLSearchParams(sp); n.set('gen', k); setSp(n, { replace: true }); setSeed(randomSeed()); }}>
              <span className="gen-name">{g.navn}</span>
              <span className="gen-desc">{g.beskrivelse} <span className="muted">({g.kapittel})</span></span>
            </button>
          </li>
        ))}
      </ul>
      <div>
        <PracticeQuestion key={q.id} q={q} noRecord />
        <div className="row-gap">
          <button type="button" className="btn btn-primary" onClick={() => setSeed(randomSeed())}>Ny oppgave</button>
          <Link to={chapterPath(GENERATORS[name].kapittel)}>Les teorien i {GENERATORS[name].kapittel}</Link>
        </div>
      </div>
    </div>
  );
}

export default function Practice() {
  const [sp, setSp] = useSearchParams();
  const tab = sp.get('fane') === 'gen' || sp.get('gen') ? 'gen' : 'bank';
  return (
    <div className="page">
      <header className="page-head">
        <h1>Øvingsarena</h1>
        <p className="lead">Alle {allQuestions.length} quizspørsmålene på ett sted, pluss generatorer som lager nye eksamensoppgaver med nye tall hver gang.</p>
      </header>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'bank'} className={tab === 'bank' ? 'on' : ''} onClick={() => setSp({})}>Spørsmålsbank</button>
        <button type="button" role="tab" aria-selected={tab === 'gen'} className={tab === 'gen' ? 'on' : ''} onClick={() => setSp({ fane: 'gen' })}>Generatorer</button>
      </div>
      {tab === 'bank' ? <Bank /> : <Generators />}
    </div>
  );
}
