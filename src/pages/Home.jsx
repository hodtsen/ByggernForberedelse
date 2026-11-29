import { Link } from 'react-router-dom';
import AnalyzerHero from '../components/AnalyzerHero.jsx';
import { teori, lab, allQuestions, kode, eksamen, chapterById } from '../lib/content.js';
import { useProgress } from '../lib/progress.js';
import { daysToExam } from '../components/Layout.jsx';

const PLAN = [
  { ids: ['T06', 'L2'], why: 'Minnekart og adressedekoding har kommet hvert år (H23–H25).' },
  { ids: ['L0'], why: 'Blokkdiagrammene for Node 1 og Node 2 har vært dra-og-slipp hvert år, ca. 10 % av eksamen.' },
  { ids: ['T12', 'L5', 'L6'], why: 'CAN er det største enkelttemaet: arbitrering, stuffing, rammelengde og bit-timing.' },
  { ids: ['T10', 'L4'], why: 'SPI-bølgeformer og SPI-drivere kommer hvert år. H25 hadde en 17-poengs SPI-oppgave.' },
  { ids: ['T08', 'L3'], why: 'Timere og CTC-beregninger går igjen i både faste oppgaver og designcaset.' },
  { ids: ['T05', 'T07'], why: 'Embedded C, volatile, interrupts og atomisk tilgang trengs i alle kodeoppgavene.' },
  { ids: ['T03'], why: 'Regulatorer (buck/boost/LM7805) har vært dra-og-slipp hvert år.' },
  { ids: ['T15', 'L7', 'L8'], why: 'Servo, PWM, H-bro og PI-regulator med fast samplingstid.' },
  { ids: ['T09', 'T11'], why: 'ADC, PWM som DAC og UART med baudberegning.' },
  { ids: ['T01', 'T02', 'T04', 'T13', 'T14', 'T16', 'L1', 'L9'], why: 'Resten av pensum, ofte som flervalg.' },
];

function Bar({ label, value, max, to }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <Link to={to} className="pbar">
      <span className="pbar-label">{label}</span>
      <span className="pbar-track"><span className="pbar-fill" style={{ width: `${pct}%` }} /></span>
      <span className="pbar-val">{value} av {max}</span>
    </Link>
  );
}

export default function Home() {
  const p = useProgress();
  const d = daysToExam();
  const readT = teori.filter((c) => p.kapitler[c.id]).length;
  const readL = lab.filter((c) => p.kapitler[c.id]).length;
  const right = allQuestions.filter((q) => (p.quiz[q.id]?.best ?? 0) >= 0.999).length;
  const codeDone = kode.filter((k) => p.kode[k.id]?.status === 'ferdig').length;
  const exams = eksamen.filter((e) => (p.eksamen[e.id] || []).length).length;
  const next = PLAN.flatMap((x) => x.ids).find((id) => !p.kapitler[id]);
  const wrong = allQuestions.filter((q) => p.quiz[q.id] && p.quiz[q.id].siste < 0.999).length;
  return (
    <div className="page home">
      <section className="hero">
        <AnalyzerHero />
        <div className="hero-text">
          <h1>Eksamensforberedelse i TTK4155</h1>
          <p className="lead">Byggern samlet på ett sted: teori, labprosjektet, kodeoppgaver i eksamensformat og øvingseksamener bygd som H25.</p>
          <p className="hero-when">
            {d > 0 ? `${d} ${d === 1 ? 'dag' : 'dager'} igjen til eksamen lørdag 5. desember kl. 09:00.` : 'Eksamen var lørdag 5. desember.'}
          </p>
          <div className="row-gap">
            {p.sist ? <Link className="btn btn-primary" to={p.sist.path}>Fortsett: {p.sist.tittel}</Link>
              : next && <Link className="btn btn-primary" to={`/${chapterById[next].del}/${next}`}>Start med {next} {chapterById[next].tittel}</Link>}
            {wrong > 0 && <Link className="btn" to="/oppgaver?status=feil">Repeter {wrong} spørsmål du hadde feil</Link>}
            <Link className="btn" to="/eksamen">Ta en øvingseksamen</Link>
            {!wrong && <Link className="btn btn-ghost" to="/oppgaver">Øv på oppgaver</Link>}
          </div>
        </div>
      </section>

      <div className="home-grid">
        <section className="plan">
          <h2>Leseplan etter eksamensvekt</h2>
          <p className="muted">Rekkefølgen følger hvor mye temaene har telt på eksamen 2022–2025. For hvert kapittel: les teksten, ta «Test deg selv», løs kodeoppgavene under «Neste steg», og merk kapitlet som lest.</p>
          <ol className="plan-list">
            {PLAN.map((x, i) => {
              const done = x.ids.every((id) => p.kapitler[id]);
              return (
                <li key={i} className={done ? 'done' : ''}>
                  <div className="plan-ids">
                    {x.ids.map((id) => (
                      <Link key={id} to={`/${chapterById[id].del}/${id}`} className={`chip-link${p.kapitler[id] ? ' read' : ''}`} title={chapterById[id].tittel}>{id}</Link>
                    ))}
                  </div>
                  <p>{x.why}</p>
                </li>
              );
            })}
          </ol>
          <p className="muted">De siste dagene: ta én øvingseksamen om dagen, og repeter kapitlene resultatsiden anbefaler.</p>
        </section>

        <aside className="home-side">
          <section>
            <h2>Fremdrift</h2>
            <Bar label="Teorikapitler lest" value={readT} max={teori.length} to="/teori" />
            <Bar label="Labkapitler lest" value={readL} max={lab.length} to="/lab" />
            <Bar label="Quizspørsmål riktig" value={right} max={allQuestions.length} to="/oppgaver" />
            <Bar label="Kodeoppgaver ferdig" value={codeDone} max={kode.length} to="/kode" />
            <Bar label="Øvingseksamener tatt" value={exams} max={eksamen.length} to="/eksamen" />
            <p className="muted small">Lagres bare i denne nettleseren. Se <Link to="/fremdrift">Fremdrift</Link> for eksport.</p>
          </section>
          <section>
            <h2>Om eksamen</h2>
            <ul className="facts">
              <li>Digital eksamen i Inspera, 4 timer.</li>
              <li>H25: ca. 49 % oppgaver i fast format (flervalg, utregning, dra-og-slipp) og ca. 51 % designcase med tre kodeoppgaver.</li>
              <li>I H25 fulgte datablad og CAN-spesifikasjonen med som vedlegg. Øv på å slå opp i dem.</li>
              <li>Kodeoppgavene vurderes på riktige registre og logikk. Pseudokode godtas hvis den er entydig.</li>
            </ul>
            <Link to="/dokumenter">Gå til dokumentene</Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
