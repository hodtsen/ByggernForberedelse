import ConfirmButton from '../components/ConfirmButton.jsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { kode, kodeById, docById, chapterById, chapterPath, MCU_NAMES, KODE_TYPE_NAMES } from '../lib/content.js';
import { useProgress, progress } from '../lib/progress.js';
import { Md, MdInline } from '../components/Markdown.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import Editor from '../components/code/Editor.jsx';
import DiffView from '../components/code/DiffView.jsx';
import QuestionView from '../components/quiz/QuestionView.jsx';
import Feedback from '../components/quiz/Feedback.jsx';
import { gradeQuestion, isAnswered } from '../lib/answers.js';
import NotFound from './NotFound.jsx';

export function DocRefs({ refs }) {
  if (!refs?.length) return null;
  return (
    <ul className="docrefs">
      {refs.map((r, i) => {
        const d = docById[r.dok];
        if (!d) return null;
        const where = r.side ? `s. ${r.side}` : r.kap ? `kap. ${r.kap}` : r.oppg ? `oppg. ${r.oppg}` : '';
        const href = d.url && r.side ? `${d.url}#page=${r.side}` : d.url;
        return (
          <li key={i}>
            {href ? <a href={href} target="_blank" rel="noopener noreferrer">{d.navn}{where && `, ${where}`}</a>
              : <span>{d.navn}{where && `, ${where}`} <span className="muted">(Canvas)</span></span>}
          </li>
        );
      })}
    </ul>
  );
}

export function Rubric({ items, checked, onToggle, disabled }) {
  const total = items.reduce((s, r) => s + r.poeng, 0);
  const got = items.reduce((s, r, i) => s + (checked[i] ? r.poeng : 0), 0);
  return (
    <div className="rubric">
      <ul>
        {items.map((r, i) => (
          <li key={i}>
            <label>
              <input type="checkbox" checked={!!checked[i]} disabled={disabled} onChange={() => onToggle(i)} />
              <span className="rub-text"><MdInline>{r.punkt}</MdInline></span>
              <span className="rub-p">{r.poeng} p</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="rub-sum">Egenvurdering: <strong>{got} av {total} poeng</strong></p>
    </div>
  );
}

function Analyse({ k }) {
  const q = useMemo(() => ({ id: k.id, type: 'fields', felter: k.felter, forklaring: k.forklaring }), [k]);
  const [answer, setAnswer] = useState({});
  const [res, setRes] = useState(null);
  return (
    <>
      <CodeBlock code={k.kode.replace(/\n$/, '')} lang="c" title={`${MCU_NAMES[k.mcu]}, skrivebeskyttet`} />
      <section className="qcard">
        <QuestionView q={q} answer={answer} onChange={setAnswer} reveal={!!res} />
        <div className="qcard-actions">
          {!res ? <button type="button" className="btn btn-primary" disabled={!isAnswered(q, answer)} onClick={() => {
            const r = gradeQuestion(q, answer); setRes(r);
            progress.saveCode(k.id, { status: r.score >= 0.999 ? 'ferdig' : 'pabegynt', score: r.score });
          }}>Sjekk svar</button> : <button type="button" className="btn" onClick={() => { setAnswer({}); setRes(null); }}>Prøv igjen</button>}
        </div>
        {res && <Feedback q={q} score={res.score} />}
      </section>
    </>
  );
}

function Write({ k }) {
  const p = useProgress();
  const saved = p.kode[k.id] || {};
  const [code, setCode] = useState(saved.kode ?? k.startkode);
  const [view, setView] = useState(null); // null | 'fasit' | 'diff' (diff bare for finn-feilen)
  const [hint, setHint] = useState(false);
  const timer = useRef(null);
  useEffect(() => { setCode(saved.kode ?? k.startkode); setView(null); setHint(false); }, [k.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const onChange = (v) => {
    setCode(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => progress.saveCode(k.id, { kode: v, status: saved.status === 'ferdig' ? 'ferdig' : 'pabegynt' }), 500);
  };
  const reset = () => {
    setCode(k.startkode);
    progress.saveCode(k.id, { kode: k.startkode });
  };
  const rub = saved.rubrikk || {};
  const toggle = (i) => progress.saveCode(k.id, { rubrikk: { ...rub, [i]: !rub[i] } });
  const done = saved.status === 'ferdig';
  return (
    <>
      {k.hint && (
        <div className="hintbox">
          {hint ? <p><strong>Hint:</strong> {k.hint}</p> : <button type="button" className="btn btn-ghost" onClick={() => setHint(true)}>Vis hint</button>}
        </div>
      )}
      <div className="editor-head">
        <span>{k.type === 'finnfeil' ? 'Koden med feil. Rett den her.' : 'Din løsning'} ({MCU_NAMES[k.mcu]})</span>
        <span className="muted small">Lagres automatisk i nettleseren</span>
      </div>
      <Editor value={code} onChange={onChange} label="Kodeeditor" />
      <div className="row-gap editor-actions">
        <button type="button" className={`btn${view === 'fasit' ? ' on' : ''}`} onClick={() => setView(view === 'fasit' ? null : 'fasit')} aria-pressed={view === 'fasit'}>{view === 'fasit' ? 'Skjul fasit' : 'Vis fasit'}</button>
        {k.type === 'finnfeil' && (
          <button type="button" className={`btn${view === 'diff' ? ' on' : ''}`} onClick={() => setView(view === 'diff' ? null : 'diff')} aria-pressed={view === 'diff'}>Vis hva som er rettet</button>
        )}
        <ConfirmButton className="btn btn-ghost" label="Tilbakestill til startkode" when={code !== k.startkode}
          question="Koden din erstattes med startkoden." confirmLabel="Tilbakestill" onConfirm={reset} />
      </div>
      {view === 'diff' && k.type === 'finnfeil' && <DiffView mine={k.startkode} fasit={k.fasit} note="Endringene fra den opprinnelige koden til fasiten: − er fjernet, + er lagt til. Sammenlign med det du selv rettet." />}
      {view === 'fasit' && (
        <section className="solution">
          {k.type !== 'finnfeil' && <p className="muted">Les fasiten og kommentarene, og sammenlign med din egen løsning. Det finnes ofte flere riktige måter å skrive den på. Vurder deg selv med punktene under.</p>}
          <CodeBlock code={k.fasit.replace(/\n$/, '')} lang="c" title={k.type === 'finnfeil' ? 'Rettet kode (kompilert)' : 'Fasit med kommentarer (kompilert)'} />
          <h2>Forklaring</h2>
          <Md>{k.forklaring}</Md>
          {k.alternativer && <><h2>Alternative løsninger</h2><Md>{k.alternativer}</Md></>}
          {k.test && (
            <details className="details">
              <summary>Testen som fasiten er kjørt mot</summary>
              <CodeBlock code={k.test.replace(/\n$/, '')} lang="c" />
            </details>
          )}
        </section>
      )}
      {k.rubrikk?.length > 0 && (
        <section className="rubric-wrap">
          <h2>Vurder løsningen din</h2>
          <p className="muted">Huk av punktene løsningen din oppfyller. Rubrikken gir poeng for riktige registre og bit, riktig logikk og robust kode.</p>
          <Rubric items={k.rubrikk} checked={rub} onToggle={toggle} />
        </section>
      )}
      <div className="row-gap">
        <button type="button" className={`btn${done ? '' : ' btn-primary'}`} onClick={() => progress.saveCode(k.id, { status: done ? 'pabegynt' : 'ferdig' })} aria-pressed={done}>
          {done ? 'Ferdig ✓ (klikk for å angre)' : 'Marker oppgaven som ferdig'}
        </button>
      </div>
    </>
  );
}

export default function CodeTask() {
  const { id } = useParams();
  const k = kodeById[id];
  useEffect(() => { if (k) document.title = `${k.id} ${k.tittel} – Byggern`; }, [k]);
  if (!k) return <NotFound />;
  const i = kode.findIndex((x) => x.id === id);
  const prev = kode[i - 1], next = kode[i + 1];
  const type = k.type || 'skriv';
  return (
    <div className="page codetask">
      <header className="page-head">
        <p className="crumbs"><Link to="/kode">Kodearena</Link> / {k.id}</p>
        <h1><span className="ch-id">{k.id}</span> {k.tittel}</h1>
        <div className="tags">
          <span className="tag">{KODE_TYPE_NAMES[type]}</span>
          <span className="tag">{MCU_NAMES[k.mcu]}</span>
          <span className="tag tag-quiet">Nivå {k.niva}</span>
          {(k.teori || []).concat(k.lab || []).filter((c) => chapterById[c]).map((c) => <Link key={c} className="tag tag-link" to={chapterPath(c)}>{c}</Link>)}
        </div>
      </header>
      <section className="task-text">
        <Md>{k.oppgave}</Md>
        {k.dokumenter?.length > 0 && (<div className="task-docs"><h2>Slå opp i</h2><DocRefs refs={k.dokumenter} /></div>)}
      </section>
      {type === 'analyse' ? <Analyse k={k} /> : <Write k={k} />}
      <nav className="prevnext" aria-label="Forrige og neste oppgave">
        {prev ? <Link to={`/kode/${prev.id}`} className="pn pn-prev"><span>Forrige</span>{prev.id} {prev.tittel}</Link> : <span />}
        {next ? <Link to={`/kode/${next.id}`} className="pn pn-next"><span>Neste</span>{next.id} {next.tittel}</Link> : <span />}
      </nav>
    </div>
  );
}
