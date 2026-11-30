import { Link, useNavigate } from 'react-router-dom';
import { eksamen } from '../lib/content.js';
import { useProgress } from '../lib/progress.js';
import { randomSeed } from '../lib/rng.js';
import { fmtNum } from '../lib/answers.js';
import { MdInline } from '../components/Markdown.jsx';

// Første setning, uten å dele på forkortelser som «f.eks.».
const firstSentence = (t) => t.split(/(?<!\b(?:f\.eks|bl\.a|ca|dvs|evt|osv)\.)(?<=[.!?])\s+(?=[A-ZÆØÅ])/)[0];

export default function ExamIndex() {
  const p = useProgress();
  const nav = useNavigate();
  const randomAttempts = Object.entries(p.eksamen).filter(([k]) => k.startsWith('tilfeldig-')).flatMap(([, v]) => v);
  return (
    <div className="page">
      <header className="page-head">
        <h1>Eksamenssimulator</h1>
        <p className="lead">Øvingseksamener bygd som H25: ti oppgaver i fast format (49 poeng) og et designcase med tre kodeoppgaver (51 poeng). Det er ingen tidsbegrensning. Faste oppgaver rettes automatisk, og kodeoppgavene vurderer du selv mot fasit og rubrikk.</p>
      </header>
      <ul className="exam-list">
        {eksamen.map((e) => {
          const att = p.eksamen[e.id] || [];
          const best = att.length ? Math.max(...att.map((a) => a.poeng)) : null;
          return (
            <li key={e.id}>
              <div className="exam-main">
                <h2>{e.tittel}</h2>
                <p className="muted">Inspirert av {e.inspirert_av}. {e.oppgaver.length} oppgaver.</p>
                <p><MdInline>{firstSentence(e.designcase)}</MdInline></p>
              </div>
              <div className="exam-side">
                {best != null ? <p>Beste resultat: <strong>{fmtNum(best, 1)} av 100</strong> ({att.length} forsøk)</p> : <p className="muted">Ikke tatt ennå</p>}
                <Link className="btn btn-primary" to={`/eksamen/${e.id}`}>{att.length ? 'Ta på nytt' : 'Start'}</Link>
              </div>
            </li>
          );
        })}
        <li>
          <div className="exam-main">
            <h2>Tilfeldig øvingseksamen</h2>
            <p className="muted">Ny kombinasjon hver gang, trukket fra spørsmålsbanken, generatorene og kodearenaen.</p>
            <p>Samme struktur og poengfordeling som H25.</p>
          </div>
          <div className="exam-side">
            {randomAttempts.length > 0 && <p>{randomAttempts.length} tilfeldige sett tatt. Beste: <strong>{fmtNum(Math.max(...randomAttempts.map((a) => a.poeng)), 1)} av 100</strong></p>}
            <button type="button" className="btn btn-primary" onClick={() => nav(`/eksamen/tilfeldig-${randomSeed()}`)}>Lag et nytt sett</button>
          </div>
        </li>
      </ul>
    </div>
  );
}
