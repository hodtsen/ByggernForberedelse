export default function Highlight({ text, terms }) {
  if (!terms?.length) return text;
  const esc = terms.filter((t) => t.length > 1).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!esc.length) return text;
  const re = new RegExp(`(${esc.join('|')})`, 'gi');
  return String(text).split(re).map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p));
}
