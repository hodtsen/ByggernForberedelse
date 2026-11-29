import { diffLines } from 'diff';

export default function DiffView({ mine, fasit }) {
  const parts = diffLines(mine.replace(/\s+$/, '') + '\n', fasit.replace(/\s+$/, '') + '\n', { ignoreWhitespace: true });
  const added = parts.filter((p) => p.added).reduce((n, p) => n + p.count, 0);
  const removed = parts.filter((p) => p.removed).reduce((n, p) => n + p.count, 0);
  return (
    <div className="diff">
      <p className="muted small">Linjer markert med + finnes bare i fasiten, og − bare i din kode ({added} + / {removed} −). Tekstlik kode er ikke det samme som riktig kode, og en annen løsning kan være like god. Bruk rubrikken.</p>
      <pre>
        {parts.map((p, i) => p.value.replace(/\n$/, '').split('\n').map((line, k) => (
          <div key={`${i}-${k}`} className={p.added ? 'd-add' : p.removed ? 'd-del' : 'd-same'}>
            <span className="d-sign">{p.added ? '+' : p.removed ? '−' : ' '}</span>{line}
          </div>
        )))}
      </pre>
    </div>
  );
}
