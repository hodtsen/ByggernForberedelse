import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Markdown, { MdInline } from '../components/Markdown.jsx';
import { chapterById, chapters, kodeById, docById, quizFor, chapterPath } from '../lib/content.js';
import { useProgress, progress } from '../lib/progress.js';
import NotFound from './NotFound.jsx';

function Toc({ items }) {
  const [active, setActive] = useState(null);
  useEffect(() => {
    const els = items.map((t) => document.getElementById(t.id)).filter(Boolean);
    if (!els.length || !('IntersectionObserver' in window)) return undefined;
    const obs = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setActive(vis[0].target.id);
    }, { rootMargin: '0px 0px -70% 0px' });
    els.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, [items]);
  return (
    <nav className="toc" aria-label="Innhold i kapitlet">
      <h2 className="toc-h">I dette kapitlet</h2>
      <ul>
        {items.map((t) => (
          <li key={t.id} className={`toc-d${t.depth}${active === t.id ? ' on' : ''}`}>
            <a href={`#${t.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>{t.text}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Related({ c }) {
  const groups = [
    ['Teori', (c.teori || []).filter((id) => chapterById[id]).map((id) => ({ to: chapterPath(id), id, t: chapterById[id].tittel }))],
    ['Lab', (c.lab || []).filter((id) => chapterById[id]).map((id) => ({ to: chapterPath(id), id, t: chapterById[id].tittel }))],
    ['Kode', (c.kode || []).filter((id) => kodeById[id]).map((id) => ({ to: `/kode/${id}`, id, t: kodeById[id].tittel }))],
  ].filter(([, l]) => l.length);
  const docs = [...new Set((c.dokumenter || []).map((id) => docById[id]).filter(Boolean))];
  if (!groups.length && !docs.length) return null;
  return (
    <div className="related">
      {groups.map(([k, l]) => (
        <div key={k} className="related-row">
          <span className="related-k">{k}</span>
          <span className="related-v">{l.map((r) => <Link key={r.id} to={r.to} className="chip-link" title={r.t}>{r.id}</Link>)}</span>
        </div>
      ))}
      {docs.length > 0 && (
        <div className="related-row">
          <span className="related-k">Dokumenter</span>
          <span className="related-v related-docs">{docs.map((d) => <Link key={d.id} to={`/dokumenter?d=${d.id}`}>{d.navn}{d.tilgang === 'canvas' ? ' (Canvas)' : ''}</Link>)}</span>
        </div>
      )}
    </div>
  );
}

export default function ChapterPage() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const c = chapterById[id];
  const p = useProgress();
  const list = useMemo(() => (c ? chapters.filter((x) => x.del === c.del) : []), [c]);
  useEffect(() => {
    if (c) {
      progress.setLast({ path: chapterPath(c.id), tittel: `${c.id} ${c.tittel}` });
      document.title = `${c.id} ${c.tittel} – Byggern`;
    }
  }, [c]);
  useEffect(() => {
    const s = sp.get('s');
    if (s) setTimeout(() => document.getElementById(s)?.scrollIntoView({ block: 'start' }), 60);
  }, [sp, id]);
  if (!c) return <NotFound />;
  const i = list.findIndex((x) => x.id === c.id);
  const prev = list[i - 1], next = list[i + 1];
  const hasQuiz = quizFor(c.id).length > 0;
  const toc = hasQuiz ? [...c.toc, { depth: 2, text: 'Test deg selv', id: 'test-deg-selv' }] : c.toc;
  const done = !!p.kapitler[c.id];
  return (
    <div className="page chapter">
      <article className="chapter-main">
        <header className="chapter-head">
          <p className="crumbs"><Link to={`/${c.del}`}>{c.del === 'teori' ? 'Teori' : 'Lab'}</Link> / {c.id}</p>
          <h1><span className="ch-id">{c.id}</span> {c.tittel}</h1>
          <p className="lead">{c.kort}</p>
        </header>
        <Related c={c} />
        <Markdown>{c.body}</Markdown>
        {c.kilder?.length > 0 && (
          <section className="sources">
            <h2>Kilder</h2>
            <ul>{c.kilder.map((k) => <li key={k}><MdInline>{k}</MdInline></li>)}</ul>
            <p className="muted small">Kursmateriell (forelesninger, labforelesninger og eksamener) finnes i Canvas. Kildemerking: [S] er supplement utenfor kursdokumentene, og [U] er en egen utledning.</p>
          </section>
        )}
        <div className="chapter-done">
          <button type="button" className={`btn${done ? '' : ' btn-primary'}`} onClick={() => progress.setChapterDone(c.id, !done)} aria-pressed={done}>
            {done ? 'Lest ✓ (klikk for å angre)' : 'Merk kapitlet som lest'}
          </button>
        </div>
        <nav className="prevnext" aria-label="Forrige og neste kapittel">
          {prev ? <Link to={chapterPath(prev.id)} className="pn pn-prev"><span>Forrige</span>{prev.id} {prev.tittel}</Link> : <span />}
          {next ? <Link to={chapterPath(next.id)} className="pn pn-next"><span>Neste</span>{next.id} {next.tittel}</Link> : <span />}
        </nav>
      </article>
      <aside className="chapter-aside"><Toc items={toc} /></aside>
    </div>
  );
}
