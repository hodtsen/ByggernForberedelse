// WCAG-kontrast for viktige fargepar i begge temaer (leser tokens fra app.css).
import fs from 'node:fs';
const css = fs.readFileSync('src/styles/app.css', 'utf8');
const block = (sel) => Object.fromEntries([...css.slice(css.indexOf(sel)).split('}')[0].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
const themes = { dark: block(":root, [data-theme='dark'] {"), light: block("[data-theme='light'] {\n  --bg") };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = (h) => { const [r, g, b] = rgb(h).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const mix = (a, b, p) => '#' + rgb(a).map((c, i) => Math.round((c * p + rgb(b)[i] * (1 - p)) * 255).toString(16).padStart(2, '0')).join('');
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const pairs = [['text', 'bg'], ['text', 'surface'], ['muted', 'bg'], ['muted', 'surface'], ['muted', 'surface-2'], ['faint', 'bg'], ['faint', 'code-bg'], ['cyan', 'bg'], ['cyan', 'surface'],
  ['teal', 'bg'], ['teal', 'surface'], ['green', 'surface'], ['coral', 'surface'], ['amber', 'bg'], ['amber', 'surface'], ['violet', 'surface'], ['on-accent', 'cyan'],
  ['code-text', 'code-bg'], ...['keyword', 'type', 'number', 'string', 'comment', 'func', 'meta', 'op'].map((k) => [`tok-${k}`, 'code-bg'])];
let bad = 0;
for (const [name, t] of Object.entries(themes)) {
  const out = [];
  for (const [f, b] of pairs) { const r = ratio(t[f], t[b]); if (r < 4.5) bad++; out.push(`${f}/${b} ${r.toFixed(1)}${r < 4.5 ? ' !' : ''}`); }
  // tekst på tonede flater (f.eks. riktig-svar-boks)
  for (const c of ['cyan', 'green', 'coral', 'amber']) { const bgc = mix(t[c], t.surface, name === 'light' ? 0.1 : 0.13); const r = ratio(t.text, bgc); if (r < 4.5) bad++; out.push(`text/${c}-dim ${r.toFixed(1)}`); const r2 = ratio(t[c], bgc); if (r2 < 4.5) bad++; out.push(`${c}/${c}-dim ${r2.toFixed(1)}${r2 < 4.5 ? ' !' : ''}`); }
  console.log(`[${name}]`, out.join(' · '));
}
console.log('under 4.5:', bad);
