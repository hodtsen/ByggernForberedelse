import { useId } from 'react';

// Tekst med aktiv-lave signaler (/SS, /WR …) vist med strek over, som i kapitteltekstene.
const SIG = /(^|[^\w/])\/(SS|CS|WR|RD|INT|OE|WE|CE|RESET|RST|IRQ|EN)(?![\w])/g;
export function sig(text) {
  if (typeof text !== 'string' || !text.includes('/')) return text;
  const out = [];
  let last = 0;
  for (const m of text.matchAll(SIG)) {
    const start = m.index + m[1].length;
    if (start > last) out.push(text.slice(last, start));
    out.push(<span key={start} className="ovl" title="Aktiv lav">{m[2]}</span>);
    last = start + 1 + m[2].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Frame({ title, children, note, className = '' }) {
  return (
    <figure className={`widget ${className}`}>
      <figcaption className="widget-title">{title}</figcaption>
      <div className="widget-body">{children}</div>
      {note && <p className="widget-note">{sig(note)}</p>}
    </figure>
  );
}

export function Slider({ label, min, max, step = 1, value, onChange, unit = '', format }) {
  const id = useId();
  return (
    <div className="ctl ctl-slider">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <output htmlFor={id}>{format ? format(value) : value}{unit && ` ${unit}`}</output>
    </div>
  );
}

export function NumberInput({ label, value, onChange, min, max, step = 1, unit }) {
  const id = useId();
  return (
    <div className="ctl ctl-num">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input input-sm" type="number" min={min} max={max} step={step} value={value}
        onChange={(e) => { const v = Number(e.target.value); if (!Number.isNaN(v)) onChange(v); }} />
      {unit && <span className="unit">{unit}</span>}
    </div>
  );
}

export function TextIn({ label, value, onChange, width = 9, mono = true }) {
  const id = useId();
  return (
    <div className="ctl ctl-text">
      <label htmlFor={id}>{label}</label>
      <input id={id} className={`input input-sm${mono ? ' mono' : ''}`} style={{ width: `${width}ch` }} value={value} spellCheck="false" onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function Choice({ label, value, options, onChange }) {
  return (
    <div className="ctl ctl-choice" role="radiogroup" aria-label={label}>
      <span className="ctl-label">{label}</span>
      <div className="seg">
        {options.map((o) => {
          const v = typeof o === 'object' ? o.value : o;
          const t = typeof o === 'object' ? o.label : o;
          return (
            <button key={String(v)} type="button" role="radio" aria-checked={value === v} className={`seg-btn${value === v ? ' on' : ''}`} onClick={() => onChange(v)}>{t}</button>
          );
        })}
      </div>
    </div>
  );
}

export function Stat({ label, value, tone }) {
  return (
    <div className={`stat${tone ? ` stat-${tone}` : ''}`}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
    </div>
  );
}

export function Controls({ children }) { return <div className="controls">{children}</div>; }
export function Stats({ children }) { return <div className="stats">{children}</div>; }
