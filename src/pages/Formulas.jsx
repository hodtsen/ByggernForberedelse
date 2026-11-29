import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Markdown from '../components/Markdown.jsx';
import { formler } from '../lib/content.js';

export default function Formulas() {
  const [sp] = useSearchParams();
  useEffect(() => { document.title = 'Formelark – Byggern'; const s = sp.get('s'); if (s) setTimeout(() => document.getElementById(s)?.scrollIntoView(), 60); }, [sp]);
  return (
    <div className="page formulas">
      <header className="page-head">
        <h1>{formler.tittel}</h1>
        <p className="lead">{formler.kort}</p>
        <nav className="inline-toc" aria-label="Seksjoner">
          {formler.toc.filter((t) => t.depth === 2).map((t) => (
            <a key={t.id} href={`#${t.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{t.text}</a>
          ))}
        </nav>
      </header>
      <Markdown>{formler.body}</Markdown>
    </div>
  );
}
