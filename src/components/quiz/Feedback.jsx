import { Md, MdInline } from '../Markdown.jsx';
import { Link } from 'react-router-dom';
import { fmtPct } from '../../lib/answers.js';
import { chapterById, chapterPath } from '../../lib/content.js';

export function ScoreBanner({ score }) {
  const cls = score >= 0.999 ? 'ok' : score <= 0.001 ? 'bad' : 'part';
  const text = score >= 0.999 ? 'Riktig' : score <= 0.001 ? 'Ikke riktig' : `Delvis riktig, ${fmtPct(score)}`;
  return <div className={`score-banner ${cls}`} role="status">{text}</div>;
}

export default function Feedback({ q, score, chapter }) {
  const ch = chapter && chapterById[chapter];
  return (
    <div className="feedback">
      {score != null && <ScoreBanner score={score} />}
      {q.forklaring && <div className="feedback-expl"><Md>{q.forklaring}</Md></div>}
      {q.kilde && <p className="source">Kilde: <MdInline>{q.kilde}</MdInline></p>}
      {ch && <p className="source"><Link to={chapterPath(ch.id)}>Les om dette i {ch.id} {ch.tittel}</Link></p>}
    </div>
  );
}
