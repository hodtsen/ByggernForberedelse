import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Markdown, { MdInline } from '../components/Markdown.jsx';
import { chapterById, chapters, kodeById, docById, quizFor, chapterPath } from '../lib/content.js';
import { useProgress, progress } from '../lib/progress.js';
import { GENERATORS } from '../generators/index.js';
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

function chapterStats(c, p) {
  const qs = quizFor(c.id);
  const right = qs.filter((q) => (p.quiz[q.id]?.best ?? 0) >= 0.999).length;
  const wrong = qs.filter((q) => p.quiz[q.id] && p.quiz[q.id].siste < 0.999).length;
  const codes = (c.kode || []).filter((id) => kodeById[id]);
  const codeDone = codes.filter((id) => p.kode[id]?.status === 'ferdig').length;
  return { qs, right, wrong, codes, codeDone };
}

// Kort status under tittelen: hvor langt du har kommet med akkurat dette kapitlet.
function ChapterStatus({ c, p }) {
  const st = chapterStats(c, p);
  return (
    <div className="ch-status">
      {st.qs.length > 0 && <a href="#test-deg-selv" className="ch-stat" onClick={(e) => { e.preventDefault(); document.getElementById('test-deg-selv')?.scrollIntoView(); }}>Quiz <strong>{st.right} av {st.qs.length}</strong> riktig</a>}
      {st.codes.length > 0 && <a href="#neste-steg" className="ch-stat" onClick={(e) => { e.preventDefault(); document.getElementById('neste-steg')?.scrollIntoView(); }}>Kode <strong>{st.codeDone} av {st.codes.length}</strong> ferdig</a>}
      <span className={`ch-stat${p.kapitler[c.id] ? ' is-done' : ''}`}>{p.kapitler[c.id] ? 'Lest' : 'Ikke merket som lest'}</span>
    </div>
  );
}

// Slutten av kapitlet: hva du bør gjøre nå (kode, mer øving, labkobling) og neste kapittel.
function NextSteps({ c, p, next }) {
  const st = chapterStats(c, p);
  const gens = Object.entries(GENERATORS).filter(([, g]) => g.kapittel === c.id);
  const labs = (c.lab || []).filter((id) => chapterById[id]);
  const done = !!p.kapitler[c.id];
  return (
    <section className="nextsteps" id="neste-steg" aria-labelledby="neste-steg-h">
      <h2 id="neste-steg-h">Neste steg</h2>
      <div className="ns-grid">
        {st.codes.length > 0 && (
          <div className="ns-col">
            <h3>Skriv kode</h3>
            <ul>
              {st.codes.map((id) => {
                const s = p.kode[id]?.status;
                return <li key={id}><Link to={`/kode/${id}`}><span className="ns-id">{id}</span> {kodeById[id].tittel}</Link>{s === 'ferdig' ? <span className="ok-text"> ✓</span> : s === 'pabegynt' ? <span className="muted small"> påbegynt</span> : null}</li>;
              })}
            </ul>
          </div>
        )}
        <div className="ns-col">
          <h3>Øv mer</h3>
          <ul>
            {st.wrong > 0 && <li><Link to={`/oppgaver?kap=${c.id}&status=feil`}>Spørsmålene du hadde feil sist ({st.wrong})</Link></li>}
            {gens.map(([k, g]) => <li key={k}><Link to={`/oppgaver?gen=${k}`}>Generator: {g.navn}</Link> <span className="muted small">nye tall hver gang</span></li>)}
            <li><Link to={`/oppgaver?kap=${c.id}`}>Alle spørsmål fra {c.id} i øvingsarenaen</Link></li>
          </ul>
        </div>
        {labs.length > 0 && (
          <div className="ns-col">
            <h3>{c.del === 'teori' ? 'I labben' : 'Teorien bak'}</h3>
            <ul>{labs.map((id) => <li key={id}><Link to={chapterPath(id)}><span className="ns-id">{id}</span> {chapterById[id].tittel}</Link></li>)}</ul>
          </div>
        )}
      </div>
      <div className="ns-done">
        <button type="button" className={`btn${done ? '' : ' btn-primary'}`} onClick={() => progress.setChapterDone(c.id, !done)} aria-pressed={done}>
          {done ? 'Lest ✓ (angre)' : 'Merk kapitlet som lest'}
        </button>
        {next && <Link to={chapterPath(next.id)} className={done ? 'btn btn-primary' : 'btn-ghost'}>Gå videre til {next.id} {next.tittel}</Link>}
      </div>
    </section>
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
  const toc = [...c.toc, ...(hasQuiz ? [{ depth: 2, text: 'Test deg selv', id: 'test-deg-selv' }] : []), { depth: 2, text: 'Neste steg', id: 'neste-steg' }];
  return (
    <div className="page chapter">
      <article className="chapter-main">
        <header className="chapter-head">
          <p className="crumbs"><Link to={`/${c.del}`}>{c.del === 'teori' ? 'Teori' : 'Lab'}</Link> / {c.id}</p>
          <h1><span className="ch-id">{c.id}</span> {c.tittel}</h1>
          <p className="lead">{c.kort}</p>
          <ChapterStatus c={c} p={p} />
        </header>
        <Related c={c} />
        <Markdown>{c.body}</Markdown>
        <NextSteps c={c} p={p} next={next} />
        {c.kilder?.length > 0 && (
          <section className="sources">
            <h2>Kilder</h2>
            <ul>{c.kilder.map((k) => <li key={k}><MdInline>{k}</MdInline></li>)}</ul>
            <p className="muted small">Kursmateriell (forelesninger, labforelesninger og eksamener) finnes i Canvas. Kildemerking: [S] er supplement utenfor kursdokumentene, og [U] er en egen utledning.</p>
          </section>
        )}
        <nav className="prevnext" aria-label="Forrige og neste kapittel">
          {prev ? <Link to={chapterPath(prev.id)} className="pn pn-prev"><span>Forrige</span>{prev.id} {prev.tittel}</Link> : <span />}
          {next ? <Link to={chapterPath(next.id)} className="pn pn-next"><span>Neste</span>{next.id} {next.tittel}</Link> : <span />}
        </nav>
      </article>
      <aside className="chapter-aside"><Toc items={toc} /></aside>
    </div>
  );
}
