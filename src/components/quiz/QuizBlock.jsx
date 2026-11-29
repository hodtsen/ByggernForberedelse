import { quizFor } from '../../lib/content.js';
import { useProgress } from '../../lib/progress.js';
import PracticeQuestion from './PracticeQuestion.jsx';

export default function QuizBlock({ spec }) {
  const [id, list] = spec.split(':').map((s) => s.trim());
  let qs = quizFor(id);
  if (list) {
    const nums = list.split(',').map((n) => Number(n.trim()));
    qs = qs.filter((q) => nums.includes(Number(q.id.split('-')[1])));
  }
  const p = useProgress();
  const done = qs.filter((q) => p.quiz[q.id]).length;
  const right = qs.filter((q) => (p.quiz[q.id]?.best ?? 0) >= 0.999).length;
  if (!qs.length) return null;
  return (
    <section className="quizblock" id="test-deg-selv">
      <div className="quizblock-head">
        <h2>Test deg selv</h2>
        <p className="muted">{qs.length} spørsmål. Du har svart på {done}, og {right} har du hatt helt riktig. Fremdriften lagres i nettleseren.</p>
      </div>
      {qs.map((q, i) => <PracticeQuestion key={q.id} q={q} index={i + 1} total={qs.length} />)}
    </section>
  );
}
