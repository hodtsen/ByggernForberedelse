import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { search, hrefFor, snippet, KIND_NAMES } from '../lib/search.js';
import Highlight from '../components/Highlight.jsx';

export default function SearchPage() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') || '';
  const [res, setRes] = useState([]);
  useEffect(() => { let live = true; search(q, 80).then((r) => live && setRes(r)); return () => { live = false; }; }, [q]);
  const terms = q.split(/\s+/).filter(Boolean);
  return (
    <div className="page">
      <header className="page-head">
        <h1>Søk</h1>
        <input className="input search-input" value={q} onChange={(e) => setSp({ q: e.target.value }, { replace: true })} placeholder="Søk i hele plattformen" aria-label="Søkeord" autoFocus />
      </header>
      {q && <p className="muted">{res.length} treff for «{q}».</p>}
      <ul className="search-results page-results">
        {res.map((r) => (
          <li key={r.id}>
            <Link to={hrefFor(r)}>
              <span className="search-kind">{KIND_NAMES[r.kind]}</span>
              <span className="search-title"><Highlight text={r.title} terms={terms} /></span>
              <span className="search-snip"><Highlight text={snippet(r.text, terms, 240)} terms={terms} /></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
