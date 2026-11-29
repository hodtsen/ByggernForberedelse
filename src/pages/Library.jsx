import { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { dokumenter, chapterById, chapterPath } from '../lib/content.js';

const TYPE_NAMES = { datablad: 'Datablad', manual: 'Manual', appnote: 'Application note', spesifikasjon: 'Spesifikasjon', artikkel: 'Artikkel', kursmateriell: 'Kursmateriell', eksamen: 'Eksamen' };
const ORDER = ['Node 1', 'Node 2', 'Kommunikasjon', 'Forsyning', 'Lab', 'Kursmateriell', 'Eksamen'];

function DocCard({ d, focus }) {
  return (
    <article className={`doc${focus ? ' focus' : ''}`} id={`dok-${d.id}`}>
      <header>
        <h3>{d.navn}</h3>
        <p className="doc-meta">{TYPE_NAMES[d.type] || d.type}{d.versjon ? `, ${d.versjon}` : ''}</p>
      </header>
      <p>{d.beskrivelse}</p>
      {d.merknad && <p className="muted small">{d.merknad}</p>}
      {d.sider?.length > 0 && (
        <details className="details">
          <summary>Viktige sider ({d.sider.length})</summary>
          <ul className="doc-pages">
            {d.sider.map((s) => (
              <li key={`${s.side}-${s.tema}`}>
                <a href={`${d.url}#page=${s.side}`} target="_blank" rel="noopener noreferrer">s. {s.side}{s.til ? `–${s.til}` : ''}</a>
                <span>{s.tema}</span>
                {s.kapittel && chapterById[s.kapittel] && <Link to={chapterPath(s.kapittel)} className="tag tag-link">{s.kapittel}</Link>}
              </li>
            ))}
          </ul>
          <p className="muted small">Sidetallene er de trykte sidetallene i versjonen over.</p>
        </details>
      )}
      {d.seksjoner?.length > 0 && (
        <ul className="doc-sections">{d.seksjoner.map((s) => <li key={s.kap}><span className="mono">{s.kap}</span> {s.tema}</li>)}</ul>
      )}
      <footer className="doc-foot">
        {d.url ? (
          <a className="btn btn-sm" href={d.url} target="_blank" rel="noopener noreferrer">Åpne{d.url.endsWith('.pdf') ? ' PDF' : ''}</a>
        ) : <span className="tag tag-canvas">Finnes i Canvas</span>}
        <span className="muted small">{d.kilde}</span>
        {(d.kapitler || []).length > 0 && (
          <span className="doc-ch">{d.kapitler.filter((c) => chapterById[c]).slice(0, 8).map((c) => <Link key={c} to={chapterPath(c)} className="tag tag-link">{c}</Link>)}</span>
        )}
      </footer>
    </article>
  );
}

export default function Library() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') || '';
  const tilgang = sp.get('tilgang') || '';
  const focus = sp.get('d');
  const list = useMemo(() => dokumenter.filter((d) => (!tilgang || d.tilgang === tilgang)
    && (!q || `${d.navn} ${d.beskrivelse} ${(d.sider || []).map((s) => s.tema).join(' ')}`.toLowerCase().includes(q.toLowerCase()))), [q, tilgang]);
  useEffect(() => { if (focus) setTimeout(() => document.getElementById(`dok-${focus}`)?.scrollIntoView({ block: 'center' }), 50); }, [focus]);
  const set = (k, v) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); n.delete('d'); setSp(n, { replace: true }); };
  return (
    <div className="page">
      <header className="page-head">
        <h1>Dokumenter</h1>
        <p className="lead">Datablad, manualer og spesifikasjoner med sidene som er viktigst for eksamen. Lenkene går til kursets offentlige kopier eller til produsenten. Forelesninger, labforelesninger og eksamener publiseres ikke her. Du finner dem i Canvas.</p>
      </header>
      <div className="filters">
        <label>Søk i dokumentene
          <input className="input" value={q} onChange={(e) => set('q', e.target.value)} placeholder="f.eks. SPI eller CAN_BR" />
        </label>
        <label>Tilgang
          <select className="select" value={tilgang} onChange={(e) => set('tilgang', e.target.value)}>
            <option value="">Alle</option><option value="offentlig">Åpne lenker</option><option value="canvas">Bare i Canvas</option>
          </select>
        </label>
      </div>
      {ORDER.map((kat) => {
        const ds = list.filter((d) => d.kategori === kat);
        if (!ds.length) return null;
        return (
          <section key={kat} className="doc-group">
            <h2>{kat}</h2>
            <div className="doc-grid">{ds.map((d) => <DocCard key={d.id} d={d} focus={focus === d.id} />)}</div>
          </section>
        );
      })}
      {!list.length && <p>Ingen dokumenter passer søket.</p>}
    </div>
  );
}
