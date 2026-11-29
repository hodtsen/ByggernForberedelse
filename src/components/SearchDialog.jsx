import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { search, hrefFor, snippet, KIND_NAMES } from '../lib/search.js';
import Highlight from './Highlight.jsx';

export default function SearchDialog({ open, onClose }) {
  const [q, setQ] = useState('');
  const [res, setRes] = useState([]);
  const [sel, setSel] = useState(0);
  const input = useRef(null);
  const nav = useNavigate();
  useEffect(() => { if (open) { setTimeout(() => input.current?.focus(), 10); } else { setQ(''); setRes([]); } }, [open]);
  useEffect(() => {
    let live = true;
    search(q, 12).then((r) => { if (live) { setRes(r); setSel(0); } });
    return () => { live = false; };
  }, [q]);
  if (!open) return null;
  const go = (r) => { onClose(); nav(hrefFor(r)); };
  const terms = q.trim().split(/\s+/).filter(Boolean);
  const onKey = (e) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel(Math.min(sel + 1, res.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(Math.max(sel - 1, 0)); }
    else if (e.key === 'Enter') {
      if (res[sel]) go(res[sel]);
      else if (q.trim()) { onClose(); nav(`/sok?q=${encodeURIComponent(q.trim())}`); }
    }
  };
  return (
    <div className="dialog-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dialog search-dialog" role="dialog" aria-modal="true" aria-label="Søk">
        <input ref={input} className="input search-input" placeholder="Søk i teori, lab, oppgaver og dokumenter (f.eks. TCCR1B, bit stuffing)" value={q}
          onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} aria-label="Søkeord" />
        <ul className="search-results" role="listbox">
          {res.map((r, i) => (
            <li key={r.id} role="option" aria-selected={i === sel} className={i === sel ? 'sel' : ''} onMouseEnter={() => setSel(i)} onClick={() => go(r)}>
              <span className="search-kind">{KIND_NAMES[r.kind]}</span>
              <span className="search-title"><Highlight text={r.title} terms={terms} /></span>
              <span className="search-snip"><Highlight text={snippet(r.text, terms)} terms={terms} /></span>
            </li>
          ))}
          {q.trim() && !res.length && <li className="search-empty">Ingen treff. Prøv et kortere ord eller et registernavn.</li>}
        </ul>
        <div className="search-foot">
          <span>Enter åpner. Piltaster flytter. Esc lukker.</span>
          {q.trim() && <button type="button" className="btn-ghost btn-xs" onClick={() => { onClose(); nav(`/sok?q=${encodeURIComponent(q.trim())}`); }}>Vis alle treff</button>}
        </div>
      </div>
    </div>
  );
}
