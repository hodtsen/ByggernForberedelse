import { Link } from 'react-router-dom';
import { teori, lab, quizFor } from '../lib/content.js';
import { useProgress } from '../lib/progress.js';

export default function ChapterIndex({ del }) {
  const list = del === 'teori' ? teori : lab;
  const p = useProgress();
  return (
    <div className="page">
      <header className="page-head">
        <h1>{del === 'teori' ? 'Teori' : 'Labprosjektet'}</h1>
        <p className="lead">{del === 'teori'
          ? 'Seksten kapitler som dekker pensum fra forelesningene, med lenker til labben og quiz på slutten av hvert kapittel.'
          : 'Ett kapittel per øving: hva som ble bygget, koden, valgene dere tok og feilene som er vanlige. L0 viser hele systemet, og L9 samler alt til eksamen.'}</p>
      </header>
      <ol className="chapter-list">
        {list.map((c) => {
          const qs = quizFor(c.id);
          const right = qs.filter((q) => (p.quiz[q.id]?.best ?? 0) >= 0.999).length;
          return (
            <li key={c.id} className={p.kapitler[c.id] ? 'read' : ''}>
              <Link to={`/${del}/${c.id}`}>
                <span className="cl-id">{c.id}</span>
                <span className="cl-main">
                  <span className="cl-title">{c.tittel}</span>
                  <span className="cl-short">{c.kort}</span>
                </span>
                <span className="cl-meta">
                  {p.kapitler[c.id] ? <span className="ok-text">Lest</span> : <span className="muted">Ikke lest</span>}
                  <span className="muted">Quiz {right}/{qs.length}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
