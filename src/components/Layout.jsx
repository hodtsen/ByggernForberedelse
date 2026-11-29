import { useTheme } from '../lib/theme.js';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import { teori, lab, EXAM_DATE } from '../lib/content.js';
import { useProgress } from '../lib/progress.js';
import SearchDialog from './SearchDialog.jsx';

export function daysToExam(now = new Date()) {
  return Math.ceil((EXAM_DATE - now) / 86400000);
}

function ChapterLinks({ list, done }) {
  return (
    <ul className="nav-list">
      {list.map((c) => (
        <li key={c.id}>
          <NavLink to={`/${c.del}/${c.id}`} className="nav-ch">
            <span className="nav-id">{c.id}</span>
            <span className="nav-t">{c.tittel.replace(/^Øving \d+: /, '')}</span>
            {done[c.id] && <span className="nav-done" aria-label="lest">✓</span>}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

export default function Layout() {
  const [nav, setNav] = useState(false);
  const [search, setSearch] = useState(false);
  const loc = useLocation();
  const p = useProgress();
  useEffect(() => { setNav(false); }, [loc.pathname]);
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true); }
      else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) && !document.activeElement?.isContentEditable) { e.preventDefault(); setSearch(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const d = daysToExam();
  const [theme, toggleTheme] = useTheme();
  return (
    <div className={`shell${nav ? ' nav-open' : ''}`}>
      <a href="#hovedinnhold" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('hovedinnhold')?.focus(); }}>Hopp til innholdet</a>
      <header className="topbar">
        <button type="button" className="btn-ghost menu-btn" aria-expanded={nav} aria-controls="sidenav" onClick={() => setNav(!nav)}>Meny</button>
        <Link to="/" className="brand">
          <svg viewBox="0 0 32 20" className="brand-mark" aria-hidden="true"><path d="M1 16h5V4h6v12h6V4h6v12h7" /></svg>
          <span className="brand-name">Byggern</span>
          <span className="brand-sub">TTK4155</span>
        </Link>
        <button type="button" className="search-btn" onClick={() => setSearch(true)}>
          <span>Søk</span><kbd>Ctrl K</kbd>
        </button>
        <span className="countdown" title="Eksamen lørdag 5. desember 2026 kl. 09:00">
          {d > 1 ? `${d} dager til eksamen` : d === 1 ? 'Eksamen i morgen' : d === 0 ? 'Eksamen i dag' : 'Eksamen er gjennomført'}
        </span>
        <button type="button" className="theme-btn" onClick={toggleTheme} aria-label={theme === 'light' ? 'Bytt til mørk modus' : 'Bytt til lys modus'} title={theme === 'light' ? 'Mørk modus' : 'Lys modus'}>
          {theme === 'light'
            ? <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 12.6A6.5 6.5 0 0 1 7.4 4.5a6.5 6.5 0 1 0 8.1 8.1z" /></svg>
            : <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.6" /><path d="M10 1.5v2.2M10 16.3v2.2M1.5 10h2.2M16.3 10h2.2M4 4l1.6 1.6M14.4 14.4 16 16M4 16l1.6-1.6M14.4 5.6 16 4" /></svg>}
        </button>
      </header>
      <nav id="sidenav" className="sidenav" aria-label="Hovedmeny">
        <ul className="nav-list nav-top">
          <li><NavLink to="/" end>Oversikt</NavLink></li>
          <li><NavLink to="/fremdrift">Fremdrift</NavLink></li>
        </ul>
        <h2 className="nav-h nav-h-plain">Øv</h2>
        <ul className="nav-list nav-top">
          <li><NavLink to="/oppgaver">Øvingsarena <span className="nav-sub">quiz og generatorer</span></NavLink></li>
          <li><NavLink to="/kode">Kodearena <span className="nav-sub">skriv C</span></NavLink></li>
          <li><NavLink to="/eksamen">Eksamenssimulator</NavLink></li>
        </ul>
        <h2 className="nav-h nav-h-plain">Slå opp</h2>
        <ul className="nav-list nav-top">
          <li><NavLink to="/formler">Formelark</NavLink></li>
          <li><NavLink to="/dokumenter">Dokumenter og datablad</NavLink></li>
        </ul>
        <h2 className="nav-h"><NavLink to="/teori" end>Teori</NavLink></h2>
        <ChapterLinks list={teori} done={p.kapitler} />
        <h2 className="nav-h"><NavLink to="/lab" end>Lab</NavLink></h2>
        <ChapterLinks list={lab} done={p.kapitler} />
      </nav>
      <div className="nav-scrim" onClick={() => setNav(false)} aria-hidden="true" />
      <main id="hovedinnhold" tabIndex={-1} className="main">
        <Outlet />
      </main>
      <SearchDialog open={search} onClose={() => setSearch(false)} />
    </div>
  );
}
