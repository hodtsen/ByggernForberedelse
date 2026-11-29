import { useId } from 'react';

export function Frame({ title, children, note, className = '' }) {
  return (
    <figure className={`widget ${className}`}>
      <figcaption className="widget-title">{title}</figcaption>
      <div className="widget-body">{children}</div>
      {note && <p className="widget-note">{note}</p>}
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
