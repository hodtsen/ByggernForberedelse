import { useMemo, useState } from 'react';
import { Md, MdInline } from '../Markdown.jsx';
import SlotFigure from '../figures/SlotFigures.jsx';
import { seededShuffle } from '../../lib/rng.js';
import { matchAnswer } from '../../lib/answers.js';

// Felles visning av ett spørsmål. `q` er et ferdig spørsmål (gen er allerede gjort om til felter).
// `reveal` = vis fasit/markeringer. `answer`/`onChange` er kontrollert tilstand.

function Mark({ ok }) {
  return <span className={ok ? 'mark mark-ok' : 'mark mark-bad'} aria-label={ok ? 'riktig' : 'feil'}>{ok ? '✓' : '✗'}</span>;
}

function Choice({ q, answer, onChange, reveal, multi }) {
  const order = useMemo(() => seededShuffle(q.alternativer.map((_, i) => i), q.id), [q]);
  const valgt = multi ? new Set(answer.valgt || []) : answer.valgt;
  const toggle = (i) => {
    if (reveal) return;
    if (multi) {
      const s = new Set(answer.valgt || []);
      s.has(i) ? s.delete(i) : s.add(i);
      onChange({ ...answer, valgt: [...s] });
    } else onChange({ ...answer, valgt: i });
  };
  return (
    <div className="choices" role={multi ? 'group' : 'radiogroup'}>
      {order.map((i) => {
        const a = q.alternativer[i];
        const on = multi ? valgt.has(i) : valgt === i;
        const cls = ['choice', on ? 'on' : '', reveal && a.riktig ? 'is-right' : '', reveal && on && !a.riktig ? 'is-wrong' : ''].join(' ');
        return (
          <div key={i} className={cls}>
            <button type="button" role={multi ? 'checkbox' : 'radio'} aria-checked={on} disabled={reveal} onClick={() => toggle(i)}>
              <span className={multi ? 'box' : 'dot'} aria-hidden="true" />
              <span className="choice-text"><MdInline>{a.tekst}</MdInline></span>
            </button>
            {reveal && (
              <div className={`choice-why ${a.riktig ? 'why-ok' : 'why-bad'}`}>
                <strong>{a.riktig ? (multi ? 'Sann.' : 'Riktig svar.') : (multi ? 'Usann.' : 'Feil.')}</strong>{' '}
                {a.hvorfor && <MdInline>{a.hvorfor}</MdInline>}
                {multi && a.riktig && !on && <em> Denne skulle vært valgt.</em>}
              </div>
            )}
          </div>
        );
      })}
      {multi && !reveal && <p className="hint">Velg alle som er riktige. Feil valg trekker fra.</p>}
    </div>
  );
}

function TrueFalse({ q, answer, onChange, reveal }) {
  const v = answer.svar || {};
  return (
    <div className="tf">
      {q.pastander.map((p, i) => (
        <div key={i} className="tf-row">
          <div className="tf-text"><MdInline>{p.tekst}</MdInline></div>
          <div className="seg" role="radiogroup" aria-label={`Påstand ${i + 1}`}>
            {[true, false].map((val) => (
              <button key={String(val)} type="button" role="radio" aria-checked={v[i] === val} disabled={reveal}
                className={['seg-btn', v[i] === val ? 'on' : '', reveal && p.svar === val ? 'is-right' : '', reveal && v[i] === val && p.svar !== val ? 'is-wrong' : ''].join(' ')}
                onClick={() => onChange({ ...answer, svar: { ...v, [i]: val } })}>
                {val ? 'Sant' : 'Usant'}
              </button>
            ))}
          </div>
          {reveal && <Mark ok={v[i] === p.svar} />}
          {reveal && (
            <div className={`tf-why ${p.svar ? 'why-ok' : 'why-bad'}`}>
              <strong>{p.svar ? 'Sant.' : 'Usant.'}</strong> {p.hvorfor && <MdInline>{p.hvorfor}</MdInline>}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function TextInput({ q, answer, onChange, reveal, numeric }) {
  const ok = reveal && (numeric ? matchAnswer(answer.svar, [q.svar], 'tall', q.toleranse || 0) : matchAnswer(answer.svar, q.svar, q.normaliser));
  return (
    <div className="field-row">
      <input className="input" inputMode={numeric ? 'decimal' : 'text'} value={answer.svar ?? ''} disabled={reveal}
        aria-label="Svar" placeholder={numeric ? 'Tall' : 'Svar'} onChange={(e) => onChange({ ...answer, svar: e.target.value })} />
      {q.enhet && <span className="unit">{q.enhet}</span>}
      {reveal && <Mark ok={ok} />}
      {reveal && !ok && (
        <span className="correct">Riktig svar: {numeric ? `${String(q.svar).replace('.', ',')}${q.enhet ? ` ${q.enhet}` : ''}${q.toleranse ? ` (±${q.toleranse})` : ''}` : q.svar.join(' / ')}</span>
      )}
    </div>
  );
}

function MatchQ({ q, answer, onChange, reveal }) {
  const right = useMemo(() => seededShuffle(q.par.map((p) => p.hoyre), q.id), [q]);
  const v = answer.par || {};
  return (
    <div className="match">
      {q.par.map((p, i) => {
        const ok = v[i] === p.hoyre;
        return (
          <div key={i} className="match-row">
            <div className="match-left"><MdInline>{p.venstre}</MdInline></div>
            <select className="select" value={v[i] ?? ''} disabled={reveal} aria-label={`Koble ${p.venstre}`}
              onChange={(e) => onChange({ ...answer, par: { ...v, [i]: e.target.value || undefined } })}>
              <option value="">Velg …</option>
              {right.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            {reveal && <Mark ok={ok} />}
            {reveal && !ok && <div className="correct match-correct">Riktig: {p.hoyre}</div>}
          </div>
        );
      })}
    </div>
  );
}

function CodeGaps({ q, answer, onChange, reveal }) {
  const v = answer.luker || {};
  const parts = q.kode.replace(/\n$/, '').split(/(\{\{\d+\}\})/);
  const opts = useMemo(() => q.luker.map((l, i) => seededShuffle(l.valg.map((_, k) => k), `${q.id}-${i}`)), [q]);
  return (
    <div className="codegaps">
      <pre><code>
        {parts.map((part, k) => {
          const m = part.match(/^\{\{(\d+)\}\}$/);
          if (!m) return <span key={k}>{part}</span>;
          const i = Number(m[1]) - 1;
          const l = q.luker[i];
          const ok = v[i] === l.riktig;
          return (
            <span key={k} className="gap">
              <select className={['select select-code', reveal ? (ok ? 'is-right' : 'is-wrong') : ''].join(' ')} value={v[i] ?? ''} disabled={reveal}
                aria-label={`Luke ${i + 1}`} onChange={(e) => onChange({ ...answer, luker: { ...v, [i]: e.target.value === '' ? undefined : Number(e.target.value) } })}>
                <option value="">{`(${i + 1})`}</option>
                {opts[i].map((oi) => <option key={oi} value={oi}>{l.valg[oi]}</option>)}
              </select>
              {reveal && !ok && <span className="gap-correct">{l.valg[l.riktig]}</span>}
            </span>
          );
        })}
      </code></pre>
    </div>
  );
}

function Slots({ q, answer, onChange, reveal }) {
  const v = answer.luker || {};
  const [active, setActive] = useState(null);
  const [drag, setDrag] = useState(null);
  const labels = useMemo(() => seededShuffle(q.etiketter, q.id), [q]);
  const textOf = (id) => q.etiketter.find((e) => e.id === id)?.tekst;
  const assigned = Object.fromEntries(Object.entries(v).filter(([, x]) => x).map(([k, x]) => [k, textOf(x)]));
  const marks = reveal ? Object.fromEntries(q.luker.map((l) => [l.id, v[l.id] === l.riktig ? 'ok' : 'bad'])) : {};
  const used = new Set(Object.values(v));
  const set = (lid, eid) => { if (!reveal) onChange({ ...answer, luker: { ...v, [lid]: eid || undefined } }); };
  return (
    <div className="slots">
      <SlotFigure figur={q.figur} luker={q.luker} assigned={assigned} marks={marks} active={active}
        onPick={reveal ? undefined : (id) => setActive(active === id ? null : id)} />
      {!reveal && (
        <div className="chips" aria-label="Etiketter">
          {labels.map((e) => (
            <button key={e.id} type="button" draggable className={['chip', used.has(e.id) && !q.gjenbruk ? 'used' : ''].join(' ')}
              onDragStart={() => setDrag(e.id)} onDragEnd={() => setDrag(null)}
              onClick={() => { if (active) { set(active, e.id); setActive(null); } }}
              title={active ? 'Plasser i valgt luke' : 'Dra til en luke, eller velg en luke først'}>
              {e.tekst}
            </button>
          ))}
        </div>
      )}
      <ol className="slot-list">
        {q.luker.map((l, i) => {
          const ok = v[l.id] === l.riktig;
          return (
            <li key={l.id} className={['slot-row', active === l.id ? 'active' : '', drag ? 'droppable' : ''].join(' ')}
              onDragOver={(e) => { if (drag) e.preventDefault(); }} onDrop={() => { if (drag) set(l.id, drag); setDrag(null); }}>
              <span className="slot-num">{i + 1}</span>
              <span className="slot-desc">{l.beskrivelse}</span>
              <select className="select" value={v[l.id] ?? ''} disabled={reveal} aria-label={`Luke ${i + 1}: ${l.beskrivelse}`}
                onChange={(e) => set(l.id, e.target.value)}>
                <option value="">Velg …</option>
                {labels.map((e) => <option key={e.id} value={e.id}>{e.tekst}</option>)}
              </select>
              {reveal && <Mark ok={ok} />}
              {reveal && !ok && <span className="correct">Riktig: {textOf(l.riktig)}</span>}
            </li>
          );
        })}
      </ol>
      {!reveal && <p className="hint">Dra en etikett til en luke, klikk en luke i figuren og så en etikett, eller bruk nedtrekkslistene.{q.gjenbruk ? ' Samme etikett kan brukes flere ganger.' : ''}</p>}
    </div>
  );
}

function Fields({ q, answer, onChange, reveal }) {
  const v = answer.felter || {};
  return (
    <div className="fields">
      {q.felter.map((f, i) => {
        const ok = matchAnswer(v[i], f.svar, f.normaliser, f.toleranse);
        return (
          <div key={i} className="field-row">
            <label className="field-label" htmlFor={`${q.id}-f${i}`}><MdInline>{f.etikett}</MdInline></label>
            <input id={`${q.id}-f${i}`} className="input" value={v[i] ?? ''} disabled={reveal} autoComplete="off" spellCheck="false"
              onChange={(e) => onChange({ ...answer, felter: { ...v, [i]: e.target.value } })} />
            {reveal && <Mark ok={ok} />}
            {reveal && !ok && <span className="correct">Riktig: {f.svar.map((s) => (f.normaliser === 'tall' ? fmtShow(s) : s)).join(' / ')}</span>}
          </div>
        );
      })}
    </div>
  );
}

function fmtShow(s) {
  const x = Number(s);
  if (!Number.isFinite(x)) return s;
  return (Math.round(x * 1000) / 1000).toLocaleString('nb-NO', { maximumFractionDigits: 3 });
}

export default function QuestionView({ q, answer = {}, onChange = () => {}, reveal = false }) {
  const props = { q, answer, onChange, reveal };
  let body;
  switch (q.type) {
    case 'mc': body = <Choice {...props} />; break;
    case 'multi': body = <Choice {...props} multi />; break;
    case 'tf': body = <TrueFalse {...props} />; break;
    case 'num': body = <TextInput {...props} numeric />; break;
    case 'text': body = <TextInput {...props} />; break;
    case 'match': body = <MatchQ {...props} />; break;
    case 'code': body = <CodeGaps {...props} />; break;
    case 'slots': body = <Slots {...props} />; break;
    case 'fields': case 'gen': body = <Fields {...props} />; break;
    default: body = <p className="muted">Ukjent spørsmålstype.</p>;
  }
  return (
    <div className="question-body">
      {q.sporsmal && <Md>{q.sporsmal}</Md>}
      {q.svg && <div className="gen-figure" dangerouslySetInnerHTML={{ __html: reveal && q.svgLosning ? q.svgLosning : q.svg }} />}
      {body}
    </div>
  );
}
