import ConfirmButton from '../components/ConfirmButton.jsx';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getSet, resolvePart, scorePart } from '../lib/exam.js';
import { chapterById, chapterPath, MCU_NAMES } from '../lib/content.js';
import { isAnswered, fmtNum } from '../lib/answers.js';
import { progress } from '../lib/progress.js';
import { Md } from '../components/Markdown.jsx';
import QuestionView from '../components/quiz/QuestionView.jsx';
import Feedback from '../components/quiz/Feedback.jsx';
import Editor from '../components/code/Editor.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import DiffView from '../components/code/DiffView.jsx';
import { Rubric, DocRefs } from './CodeTask.jsx';
import NotFound from './NotFound.jsx';

const key = (id) => `byggern.eksamen.${id}`;
function loadState(id) {
  try { return JSON.parse(sessionStorage.getItem(key(id))) || null; } catch { return null; }
}

function partAnswered(part, a) {
  if (part.kind === 'kode') return !!(a?.kode && a.kode !== part.k.startkode);
  return isAnswered(part.q, a);
}

function CodePart({ part, ans, setAns, phase }) {
  const [diff, setDiff] = useState(false);
  const code = ans?.kode ?? part.k.startkode;
  return (
    <div className="exam-code">
      <Md>{part.k.oppgave}</Md>
      {part.k.dokumenter?.length > 0 && <div className="task-docs"><h3>Slå opp i</h3><DocRefs refs={part.k.dokumenter} /></div>}
      <div className="editor-head"><span>Svar ({MCU_NAMES[part.k.mcu]})</span></div>
      <Editor value={code} onChange={(v) => setAns({ ...ans, kode: v })} readOnly={phase !== 'run'} label="Kodesvar" />
      {phase !== 'run' && (
        <div className="solution">
          <div className="row-gap"><button type="button" className="btn" onClick={() => setDiff(!diff)} aria-pressed={diff}>{diff ? 'Vis fasit' : 'Sammenlign med fasit'}</button></div>
          {diff ? <DiffView mine={code} fasit={part.k.fasit} /> : <CodeBlock code={part.k.fasit.replace(/\n$/, '')} lang="c" title="Fasit" />}
          <details className="details"><summary>Forklaring</summary><Md>{part.k.forklaring}</Md></details>
          <h3>Vurder svaret ditt ({part.poeng} poeng)</h3>
          <Rubric items={part.k.rubrikk || []} checked={ans?.rubrikk || {}} disabled={phase === 'resultat'}
            onToggle={(i) => setAns({ ...ans, rubrikk: { ...(ans?.rubrikk || {}), [i]: !(ans?.rubrikk || {})[i] } })} />
        </div>
      )}
    </div>
  );
}

export default function ExamRun() {
  const { id } = useParams();
  const set = useMemo(() => getSet(id), [id]);
  const tasks = useMemo(() => (set ? set.oppgaver.map((o) => ({ o, parts: o.deler.map((_, j) => resolvePart(set, o, j)) })) : []), [set]);
  const saved = loadState(id);
  const [phase, setPhase] = useState(saved?.phase || 'intro');
  const [answers, setAnswers] = useState(saved?.answers || {});
  const [cur, setCur] = useState(saved?.cur || 0);
  const [stored, setStored] = useState(false);
  useEffect(() => { try { sessionStorage.setItem(key(id), JSON.stringify({ phase, answers, cur })); } catch { /* full */ } }, [id, phase, answers, cur]);
  useEffect(() => { if (set) document.title = `${set.tittel} – Byggern`; }, [set]);
  useEffect(() => { window.scrollTo(0, 0); }, [cur, phase]);
  if (!set) return <NotFound />;

  const setAns = (k) => (v) => setAnswers((a) => ({ ...a, [k]: v }));
  const allParts = tasks.flatMap((t) => t.parts);
  const unanswered = allParts.filter((p) => !partAnswered(p, answers[p.key])).length;
  const scores = Object.fromEntries(allParts.map((p) => [p.key, scorePart(p, answers[p.key])]));
  const total = Object.values(scores).reduce((s, x) => s + x, 0);
  const max = allParts.reduce((s, p) => s + p.poeng, 0);
  const perTask = tasks.map((t) => ({ nr: t.o.nr, tittel: t.o.tittel, got: t.parts.reduce((s, p) => s + scores[p.key], 0), max: t.parts.reduce((s, p) => s + p.poeng, 0) }));
  const perCh = {};
  for (const p of allParts) { const c = perCh[p.chapter] || (perCh[p.chapter] = [0, 0]); c[0] += scores[p.key]; c[1] += p.poeng; }

  const restart = () => { setAnswers({}); setCur(0); setPhase('intro'); setStored(false); sessionStorage.removeItem(key(id)); };
  const submit = () => {
    setPhase('retting'); setCur(0);
  };
  const finish = () => {
    if (!stored) {
      progress.recordExam(set.id, { poeng: Math.round(total * 10) / 10, maks: max, perKapittel: perCh, perOppgave: perTask.map((t) => [t.nr, t.got, t.max]) });
      setStored(true);
    }
    setPhase('resultat');
  };

  if (phase === 'intro') {
    return (
      <div className="page exam">
        <p className="crumbs"><Link to="/eksamen">Eksamenssimulator</Link> / {set.tittel}</p>
        <h1>{set.tittel}</h1>
        <p className="lead">{set.beskrivelse}</p>
        <div className="table-wrap">
          <table className="compact">
            <thead><tr><th>Oppgave</th><th>Tema</th><th>Poeng</th></tr></thead>
            <tbody>{perTask.map((t) => <tr key={t.nr}><td>{t.nr}</td><td>{t.tittel}</td><td>{t.max}</td></tr>)}</tbody>
          </table>
        </div>
        <section className="designcase"><h2>Designcase (oppgave 11–13)</h2><Md>{set.designcase}</Md></section>
        <p className="muted">Svarene lagres i denne fanen til du leverer. Ha databladene klare i <Link to="/dokumenter">dokumentbiblioteket</Link>.</p>
        <div className="row-gap"><button type="button" className="btn btn-primary" onClick={() => setPhase('run')}>Start eksamen</button></div>
      </div>
    );
  }

  if (phase === 'resultat') {
    const pct = max ? total / max : 0;
    const weak = Object.entries(perCh).map(([c, [g, m]]) => ({ c, g, m, r: m ? g / m : 1 })).filter((x) => x.r < 0.6).sort((a, b) => a.r - b.r);
    return (
      <div className="page exam">
        <p className="crumbs"><Link to="/eksamen">Eksamenssimulator</Link> / {set.tittel}</p>
        <h1>Resultat: {fmtNum(total, 1)} av {max} poeng</h1>
        <p className="lead">{pct >= 0.85 ? 'Svært bra. Se over de få feilene og ta et nytt sett.' : pct >= 0.6 ? 'Godt grunnlag. Repeter temaene under og prøv igjen.' : 'Det er en del å hente. Start med temaene under, og ta settet på nytt etterpå.'} Resultatet er lagret i Fremdrift.</p>
        <div className="result-grid">
          <section>
            <h2>Per oppgave</h2>
            <table className="compact">
              <thead><tr><th>Nr</th><th>Oppgave</th><th>Poeng</th></tr></thead>
              <tbody>{perTask.map((t) => <tr key={t.nr}><td>{t.nr}</td><td>{t.tittel}</td><td className={t.got / t.max >= 0.999 ? 'ok-text' : t.got / t.max < 0.5 ? 'bad-text' : ''}>{fmtNum(t.got, 1)} / {t.max}</td></tr>)}</tbody>
            </table>
          </section>
          <section>
            <h2>Per tema</h2>
            <ul className="chbars">
              {Object.entries(perCh).sort().map(([c, [g, m]]) => (
                <li key={c}>
                  <Link to={chapterPath(c)}>{c} {chapterById[c]?.tittel}</Link>
                  <span className="pbar-track"><span className="pbar-fill" style={{ width: `${(g / m) * 100}%` }} /></span>
                  <span className="small">{fmtNum(g, 1)}/{m}</span>
                </li>
              ))}
            </ul>
            <h2>Repeter dette først</h2>
            {weak.length ? (
              <ol>{weak.map((w) => <li key={w.c}><Link to={chapterPath(w.c)}>{w.c} {chapterById[w.c]?.tittel}</Link>: {Math.round(w.r * 100)} %. <Link to={`/oppgaver?kap=${w.c}`}>Øv på {w.c}-spørsmålene</Link></li>)}</ol>
            ) : <p>Du hadde minst 60 % på alle temaene.</p>}
          </section>
        </div>
        <div className="row-gap">
          <button type="button" className="btn" onClick={() => { setPhase('retting'); setCur(0); }}>Se gjennom oppgavene</button>
          <button type="button" className="btn btn-primary" onClick={restart}>Ta settet på nytt</button>
          <Link className="btn btn-ghost" to="/eksamen">Tilbake til simulatoren</Link>
        </div>
      </div>
    );
  }

  const t = tasks[cur];
  const review = phase === 'retting';
  return (
    <div className="page exam exam-run">
      <aside className="exam-nav" aria-label="Oppgaver">
        <p className="exam-nav-title">{set.tittel}</p>
        <ol>
          {tasks.map((x, i) => {
            const done = x.parts.every((p) => partAnswered(p, answers[p.key]));
            const got = x.parts.reduce((s, p) => s + scores[p.key], 0);
            const m = x.parts.reduce((s, p) => s + p.poeng, 0);
            return (
              <li key={x.o.nr}>
                <button type="button" className={`${i === cur ? 'on' : ''}${done ? ' answered' : ''}`} onClick={() => setCur(i)} aria-current={i === cur}>
                  <span className="en-nr">{x.o.nr}</span><span className="en-t">{x.o.tittel}</span>
                  <span className="en-p">{review ? `${fmtNum(got, 1)}/${m}` : `${m} p`}</span>
                </button>
              </li>
            );
          })}
        </ol>
        {review
          ? <><p className="small">Sum nå: <strong>{fmtNum(total, 1)} av {max}</strong>. Vurder kodeoppgavene 11–13 før du ser resultatet.</p><button type="button" className="btn btn-primary" onClick={finish}>Se resultat</button></>
          : <><p className="small muted">{unanswered ? `${unanswered} deler ikke besvart` : 'Alt er besvart'}</p><ConfirmButton className="btn btn-primary" label="Lever eksamen" when={unanswered > 0}
              question={`${unanswered} ${unanswered === 1 ? 'del er' : 'deler er'} ikke besvart.`} confirmLabel="Lever likevel" onConfirm={submit} /></>}
      </aside>
      <section className="exam-task">
        <header className="exam-task-head">
          <h1>Oppgave {t.o.nr}: {t.o.tittel}</h1>
          <span className="tag">{t.parts.reduce((s, p) => s + p.poeng, 0)} poeng</span>
        </header>
        {t.o.del === 'design' && <details className="designcase" open><summary>Designcase</summary><Md>{set.designcase}</Md></details>}
        {t.parts.map((p, j) => (
          <div key={p.key} className="exam-part">
            {t.parts.length > 1 && <h2 className="exam-part-h">Del {String.fromCharCode(97 + j)} ({p.poeng} p){review && `: ${fmtNum(scores[p.key], 2)} p`}</h2>}
            {p.kind === 'kode'
              ? <CodePart part={p} ans={answers[p.key]} setAns={setAns(p.key)} phase={phase} />
              : (
                <>
                  <QuestionView q={p.q} answer={answers[p.key] || {}} onChange={review ? () => {} : setAns(p.key)} reveal={review} />
                  {review && <Feedback q={p.q} score={scores[p.key] / p.poeng} chapter={p.chapter} />}
                </>
              )}
          </div>
        ))}
        <nav className="row-gap exam-pn">
          <button type="button" className="btn btn-ghost" disabled={cur === 0} onClick={() => setCur(cur - 1)}>Forrige oppgave</button>
          <button type="button" className="btn" disabled={cur === tasks.length - 1} onClick={() => setCur(cur + 1)}>Neste oppgave</button>
        </nav>
      </section>
    </div>
  );
}
