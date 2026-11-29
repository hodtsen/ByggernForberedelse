import { useEffect, useState } from 'react';

// Lys/mørk modus. Et eksplisitt valg lagres; uten valg følger siden systemet.
const KEY = 'byggern.tema';
const sys = () => (window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
const stored = () => { try { const t = localStorage.getItem(KEY); return t === 'light' || t === 'dark' ? t : null; } catch { return null; } };
const apply = (t) => {
  document.documentElement.setAttribute('data-theme', t);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#f3f6fa' : '#0d1524');
};

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || stored() || sys());
  useEffect(() => { apply(theme); }, [theme]);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: light)');
    if (!mq) return undefined;
    const on = () => { if (!stored()) setTheme(sys()); };
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem(KEY, next); } catch { /* privat modus */ }
    setTheme(next);
  };
  return [theme, toggle];
}
