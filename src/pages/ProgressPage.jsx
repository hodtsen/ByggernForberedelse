import ConfirmButton from '../components/ConfirmButton.jsx';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { chapters, quizFor, kode, eksamen, chapterPath } from '../lib/content.js';
import { useProgress, progress } from '../lib/progress.js';
import { fmtNum } from '../lib/answers.js';

export default function ProgressPage() {
  const p = useProgress();
  const file = useRef(null);
  const [msg, setMsg] = useState('');
  const exportFile = () => {
    const blob = new Blob([progress.exportJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `byggern-fremdrift-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg('Fremdriften er lastet ned som en fil.');
  };
  const importFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try { progress.importJson(await f.text()); setMsg('Fremdriften er importert.'); } catch (err) { setMsg(`Importen feilet: ${err.message}`); }
    e.target.value = '';
  };
  const examEntries = Object.entries(p.eksamen).flatMap(([id, list]) => list.map((a) => ({ id, ...a }))).sort((a, b) => b.dato - a.dato);
  return (
    <div className="page">
      <header className="page-head">
        <h1>Fremdrift</h1>
        <p className="lead">Alt lagres lokalt i denne nettleseren (localStorage). Ingenting sendes noe sted. Eksporter til fil for å flytte fremdriften til en annen maskin.</p>
        <div className="row-gap">
          <button type="button" className="btn" onClick={exportFile}>Last ned fremdrift</button>
          <button type="button" className="btn" onClick={() => file.current?.click()}>Importer fra fil</button>
          <input ref={file} type="file" accept="application/json" hidden onChange={importFile} />
          <ConfirmButton className="btn btn-ghost" label="Slett all fremdrift" question="All fremdrift i denne nettleseren slettes, og det kan ikke angres."
            confirmLabel="Slett" onConfirm={() => { progress.reset(); setMsg('All fremdrift er slettet.'); }} />
        </div>
        {msg && <p role="status" className="ok-text">{msg}</p>}
      </header>
      <section>
        <h2>Kapitler</h2>
        <div className="table-wrap">
          <table className="compact">
            <thead><tr><th>Kapittel</th><th>Lest</th><th>Quiz besvart</th><th>Riktig</th><th>Snitt beste forsøk</th></tr></thead>
            <tbody>
              {chapters.map((c) => {
                const qs = quizFor(c.id);
                const ans = qs.filter((q) => p.quiz[q.id]);
                const right = qs.filter((q) => (p.quiz[q.id]?.best ?? 0) >= 0.999).length;
                const avg = ans.length ? ans.reduce((s, q) => s + p.quiz[q.id].best, 0) / ans.length : null;
                return (
                  <tr key={c.id}>
                    <td><Link to={chapterPath(c.id)}>{c.id} {c.tittel}</Link></td>
                    <td>{p.kapitler[c.id] ? <span className="ok-text">✓</span> : ''}</td>
                    <td>{ans.length} / {qs.length}</td>
                    <td>{right}</td>
                    <td>{avg == null ? '–' : `${Math.round(avg * 100)} %`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <h2>Kodeoppgaver</h2>
        <p>{kode.filter((k) => p.kode[k.id]?.status === 'ferdig').length} ferdige, {kode.filter((k) => p.kode[k.id]?.status === 'pabegynt').length} påbegynte av {kode.length}.</p>
      </section>
      <section>
        <h2>Øvingseksamener</h2>
        {examEntries.length ? (
          <table className="compact">
            <thead><tr><th>Dato</th><th>Sett</th><th>Poeng</th></tr></thead>
            <tbody>{examEntries.map((a, i) => <tr key={i}><td>{new Date(a.dato).toLocaleString('nb-NO', { dateStyle: 'short', timeStyle: 'short' })}</td><td>{eksamen.find((e) => e.id === a.id)?.tittel || 'Tilfeldig sett'}</td><td>{fmtNum(a.poeng, 1)} / {a.maks}</td></tr>)}</tbody>
          </table>
        ) : <p className="muted">Ingen øvingseksamener er levert ennå. <Link to="/eksamen">Ta en nå</Link>.</p>}
      </section>
    </div>
  );
}
