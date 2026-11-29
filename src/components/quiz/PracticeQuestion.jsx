import { useMemo, useState } from 'react';
import QuestionView from './QuestionView.jsx';
import Feedback from './Feedback.jsx';
import { gradeQuestion, isAnswered } from '../../lib/answers.js';
import { materialize } from '../../lib/questions.js';
import { progress } from '../../lib/progress.js';
import { randomSeed } from '../../lib/rng.js';
import { QUESTION_TYPE_NAMES, chapterOfQuestion } from '../../lib/content.js';

const NIVA = { 1: 'Grunnleggende', 2: 'Middels', 3: 'Krevende' };

export default function PracticeQuestion({ q: raw, index, total, showId = false, noRecord = false }) {
  const [seed, setSeed] = useState(undefined);
  const q = useMemo(() => materialize(raw, seed), [raw, seed]);
  const [answer, setAnswer] = useState({});
  const [result, setResult] = useState(null);
  const check = () => {
    const r = gradeQuestion(q, answer);
    setResult(r);
    if (seed === undefined && !noRecord) progress.recordQuiz(raw.id, r.score);
  };
  const reset = () => { setAnswer({}); setResult(null); };
  const variant = () => { setSeed(randomSeed()); reset(); };
  return (
    <section className="qcard" aria-label={`Spørsmål ${index ?? ''}`}>
      <header className="qcard-head">
        <span className="qcard-num">{index != null ? `Spørsmål ${index}${total ? ` av ${total}` : ''}` : noRecord ? q.genTittel : raw.id}</span>
        <span className="tag">{seed !== undefined ? `Ny variant: ${q.genTittel}` : QUESTION_TYPE_NAMES[raw.type]}</span>
        {raw.niva && <span className="tag tag-quiet">{NIVA[raw.niva]}</span>}
        {showId && !noRecord && <span className="tag tag-quiet">{raw.id}</span>}
      </header>
      <QuestionView q={q} answer={answer} onChange={setAnswer} reveal={!!result} />
      <div className="qcard-actions">
        {!result && <button type="button" className="btn btn-primary" disabled={!isAnswered(q, answer)} onClick={check}>Sjekk svar</button>}
        {result && <button type="button" className="btn" onClick={reset}>Prøv igjen</button>}
        {raw.type === 'gen' && !noRecord && <button type="button" className="btn btn-ghost" onClick={variant}>Lag ny variant</button>}
      </div>
      {result && <Feedback q={q} score={result.score} chapter={showId && !noRecord ? chapterOfQuestion(raw.id) : undefined} />}
    </section>
  );
}
