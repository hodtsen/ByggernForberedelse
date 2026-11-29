import { useMemo, useState } from 'react';
import { Frame, Slider, Choice, Stat, Stats, Controls } from './ui.jsx';
import { fmtNum } from '../../lib/answers.js';
import { waveSvg } from '../../generators/svg.js';

// ---------------- ADC ----------------
export function Adc() {
  const [n, setN] = useState(8);
  const [vref, setVref] = useState(2.5);
  const [vin, setVin] = useState(1.0);
  const L = 2 ** n;
  const lsb = vref / L;
  const exact = (vin / vref) * L;
  const code = Math.max(0, Math.min(L - 1, Math.floor(exact)));
  const sat = exact >= L;
  // Zoomet trappetrinn rundt gjeldende kode
  const c0 = Math.max(0, Math.min(L - 8, code - 3));
  const W = 560, H = 190;
  const xs = (v) => 40 + ((v - c0 * lsb) / (8 * lsb)) * (W - 60);
  const ys = (c) => H - 24 - ((c - c0) / 8) * (H - 44);
  let d = '';
  for (let k = 0; k < 8; k++) {
    const c = c0 + k;
    d += `${k === 0 ? 'M' : 'L'}${xs(c * lsb)} ${ys(c)} L${xs((c + 1) * lsb)} ${ys(c)} `;
  }
  const vx = Math.min(W - 20, Math.max(40, xs(Math.min(vin, (c0 + 8) * lsb))));
  return (
    <Frame title="A/D-omformer: oppløsning og kvantisering" note="Koden er ⌊V_in / V_REF · 2ⁿ⌋, og kvantiseringsfeilen er inntil 1 LSB (½ LSB hvis omformeren avrunder). Over V_REF metter koden på 2ⁿ − 1.">
      <Controls>
        <Choice label="Oppløsning" value={n} onChange={setN} options={[{ value: 8, label: '8 bit' }, { value: 10, label: '10 bit' }, { value: 12, label: '12 bit' }]} />
        <Choice label="V_REF" value={vref} onChange={(v) => { setVref(v); setVin(Math.min(vin, v * 1.2)); }} options={[{ value: 2.5, label: '2,5 V' }, { value: 3.3, label: '3,3 V' }, { value: 5, label: '5 V' }]} />
        <Slider label="V_in" min={0} max={Math.round(vref * 1.2 * 100) / 100} step={0.001} value={vin} onChange={setVin} unit="V" format={(v) => fmtNum(v, 3)} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} className="wdiagram" aria-label="Utsnitt av overføringskarakteristikken">
        <path d={d} className="wd-saw" />
        <line x1={vx} y1="10" x2={vx} y2={H - 20} className="wd-ocr" />
        {Array.from({ length: 8 }, (_, k) => <text key={k} x="4" y={ys(c0 + k) + 4} className="wd-s">{c0 + k}</text>)}
        <text x={W - 10} y={H - 6} textAnchor="end" className="wd-s">V_in (utsnitt på 8 LSB)</text>
      </svg>
      <Stats>
        <Stat label="LSB" value={`${fmtNum(lsb * 1000, 3)} mV`} />
        <Stat label="Kode" value={`${code}${sat ? ' (metning)' : ''}`} tone={sat ? 'warn' : 'accent'} />
        <Stat label="Binært" value={code.toString(2).padStart(n, '0')} />
        <Stat label="Kvantiseringsfeil" value={sat ? '–' : `${fmtNum((vin - code * lsb) * 1000, 2)} mV`} />
      </Stats>
    </Frame>
  );
}

// ---------------- PWM → RC ----------------
export function PwmRc() {
  const [f, setF] = useState(1000);
  const [d, setD] = useState(0.4);
  const [r, setR] = useState(10);
  const [c, setC] = useState(1);
  const tau = r * 1e3 * c * 1e-6;
  const T = 1 / f;
  const total = Math.min(Math.max(6 * tau, 8 * T), 400 * T);
  const sim = useMemo(() => {
    const pts = [];
    let v = 0, t = 0;
    let vmin = Infinity, vmax = -Infinity;
    const segs = Math.ceil(total / T);
    const per = Math.max(2, Math.floor(1500 / segs));
    for (let k = 0; k < segs; k++) {
      for (const [len, tgt] of [[d * T, 5], [(1 - d) * T, 0]]) {
        for (let i = 1; i <= per; i++) {
          const dt = (len / per);
          v = tgt + (v - tgt) * Math.exp(-dt / tau);
          t += dt;
          pts.push([t, v]);
          if (k >= segs - 2) { vmin = Math.min(vmin, v); vmax = Math.max(vmax, v); }
        }
      }
    }
    return { pts, ripple: vmax - vmin };
  }, [f, d, tau, total, T]);
  const W = 600, H = 170;
  const X = (t) => 30 + (t / total) * (W - 40);
  const Y = (v) => H - 20 - (v / 5) * (H - 40);
  const path = sim.pts.map(([t, v], i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
  const fc = 1 / (2 * Math.PI * tau);
  return (
    <Frame title="PWM gjennom et RC-lavpassfilter" note="Middelverdien er D · 5 V. Rippelen blir liten når PWM-frekvensen er mye høyere enn knekkfrekvensen 1/(2πRC), men da tar det også lengre tid før utgangen svinger seg inn (ca. 5τ).">
      <Controls>
        <Slider label="PWM-frekvens" min={100} max={20000} step={100} value={f} onChange={setF} unit="Hz" />
        <Slider label="Duty D" min={0.05} max={0.95} step={0.01} value={d} onChange={setD} format={(v) => `${Math.round(v * 100)} %`} />
        <Slider label="R" min={1} max={100} value={r} onChange={setR} unit="kΩ" />
        <Slider label="C" min={0.1} max={10} step={0.1} value={c} onChange={setC} unit="µF" format={(v) => fmtNum(v, 1)} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} className="wdiagram" aria-label="Filtrert spenning over tid">
        <line x1="30" y1={Y(d * 5)} x2={W - 10} y2={Y(d * 5)} className="wd-ocr" />
        <text x={W - 12} y={Y(d * 5) - 4} textAnchor="end" className="wd-s">middel {fmtNum(d * 5, 2)} V</text>
        <line x1="30" y1={Y(5)} x2={W - 10} y2={Y(5)} className="wd-grid" /><text x="4" y={Y(5) + 4} className="wd-s">5 V</text>
        <line x1="30" y1={Y(0)} x2={W - 10} y2={Y(0)} className="wd-grid" /><text x="4" y={Y(0) + 4} className="wd-s">0</text>
        <path d={path} className="wd-saw" />
        <text x={W - 10} y={H - 4} textAnchor="end" className="wd-s">tid: {fmtNum(total * 1000, 1)} ms</text>
      </svg>
      <Stats>
        <Stat label="τ = RC" value={`${fmtNum(tau * 1000, 2)} ms`} />
        <Stat label="f_c" value={`${fmtNum(fc, 1)} Hz`} />
        <Stat label="f_PWM / f_c" value={fmtNum(f / fc, 0)} />
        <Stat label="Rippel (topp–topp)" value={`${fmtNum(sim.ripple * 1000, 1)} mV`} tone={sim.ripple > 0.25 ? 'warn' : 'accent'} />
      </Stats>
    </Frame>
  );
}

// ---------------- Kvadraturencoder ----------------
const SEQ = ['00', '10', '11', '01']; // med klokka (A leder B)
export function Encoder() {
  const [hist, setHist] = useState([0]);
  const [count, setCount] = useState(0);
  const cur = hist[hist.length - 1];
  const step = (dir) => {
    setHist([...hist.slice(-15), (cur + dir + 4) % 4]);
    setCount(count + dir);
  };
  const states = hist.map((i) => SEQ[i]);
  const mk = (bit) => states.map((s, i) => ({ t0: i, t1: i + 1, v: Number(s[bit]) }));
  const svg = waveSvg({ tmax: Math.max(8, states.length), width: 600, rowH: 46, channels: [{ name: 'A', segs: mk(0) }, { name: 'B', segs: mk(1) }] });
  const last = hist.length > 1 ? (hist[hist.length - 1] - hist[hist.length - 2] + 4) % 4 : 0;
  return (
    <Frame title="Kvadraturencoder" note="A og B er faseforskjøvet 90°. Retningen bestemmes av hvilken kanal som endrer seg først. Med 4× dekoding gir hver flanke på A eller B én telling. SAM3X gjør dette i maskinvare (QDEC i TC2).">
      <div className="wave-wrap" dangerouslySetInnerHTML={{ __html: svg }} />
      <Stats>
        <Stat label="Tilstand (A,B)" value={SEQ[cur]} />
        <Stat label="Teller" value={count} tone="accent" />
        <Stat label="Siste steg" value={hist.length < 2 ? '–' : last === 1 ? 'med klokka (A leder)' : 'mot klokka (B leder)'} />
      </Stats>
      <div className="row-gap">
        <button type="button" className="btn" onClick={() => step(-1)}>Ett steg mot klokka</button>
        <button type="button" className="btn btn-primary" onClick={() => step(1)}>Ett steg med klokka</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setHist([0]); setCount(0); }}>Nullstill</button>
      </div>
    </Frame>
  );
}

// ---------------- H-bro ----------------
const HMODES = {
  fwd: { t: 'Forover', on: ['q1', 'q4'], path: 'M150 30 V160 H370 V290', d: 'Q1 og Q4 leder. Strømmen går fra V_M gjennom motoren fra venstre mot høyre.' },
  rev: { t: 'Revers', on: ['q2', 'q3'], path: 'M370 30 V160 H150 V290', d: 'Q2 og Q3 leder. Strømmen går motsatt vei, og motoren snur.' },
  coast: { t: 'Coast (fast decay)', on: [], path: 'M150 290 V160 H370 V30', d: 'Alle brytere er av. Spolestrømmen fortsetter gjennom frihjulsdiodene tilbake til forsyningen. Den faller raskt, og motoren friløper.' },
  brake: { t: 'Brems (slow decay)', on: ['q3', 'q4'], path: 'M150 290 V160 H370 V290 H150', d: 'Begge lave brytere leder, så motoren kortsluttes. Den virker som generator og bremser. Strømmen faller sakte.' },
  short: { t: 'Kortslutning', on: ['q1', 'q3'], path: 'M150 30 V290', d: 'Q1 og Q3 på samme side leder samtidig (shoot-through). Forsyningen kortsluttes. Driveren har dødtid som hindrer dette.' },
};
const DRV = { '00': 'coast', '10': 'fwd', '01': 'rev', '11': 'brake' };

export function HBro() {
  const [mode, setMode] = useState('fwd');
  const m = HMODES[mode];
  const inputs = Object.entries(DRV).find(([, v]) => v === mode)?.[0];
  const Sw = ({ id, x, y, label }) => (
    <g className={`hb-sw${m.on.includes(id) ? ' on' : ''}`}>
      <rect x={x - 26} y={y} width="52" height="40" rx="5" />
      <text x={x} y={y + 25} textAnchor="middle" className="wd-s">{label}</text>
    </g>
  );
  return (
    <Frame title="H-bro og DRV8871" note="På Motor Shield v26 lager en NOR-port IN1/IN2 fra PWM + DIR. Når PWM er lav, blir begge inngangene 0 og motoren coaster (fast decay). Sannhetstabell: TI DRV8871 (SLVSCY9B).">
      <Controls>
        <Choice label="Tilstand" value={mode} onChange={setMode} options={Object.entries(HMODES).map(([k, v]) => ({ value: k, label: v.t }))} />
      </Controls>
      <svg viewBox="0 0 520 300" className="wdiagram" aria-label="H-bro">
        <path d="M150 30 H370 M150 30 V80 M370 30 V80 M150 120 V200 M370 120 V200 M150 240 V290 M370 240 V290 M150 290 H370" className="wd-link" />
        <text x="252" y="22" textAnchor="middle" className="wd-s">V_M (9–12 V)</text>
        <text x="260" y="298" textAnchor="middle" className="wd-s">GND</text>
        <Sw id="q1" x={150} y={80} label="Q1" /><Sw id="q2" x={370} y={80} label="Q2" />
        <Sw id="q3" x={150} y={200} label="Q3" /><Sw id="q4" x={370} y={200} label="Q4" />
        <path d="M150 160 H215 M305 160 H370" className="wd-link" />
        <circle cx="260" cy="160" r="38" className="hb-motor" /><text x="260" y="165" textAnchor="middle" className="wd-t">M</text>
        <text x="130" y="164" textAnchor="end" className="wd-s">OUT1</text><text x="390" y="164" className="wd-s">OUT2</text>
        <path d={m.path} className={`wd-current${mode === 'short' ? ' bad' : ''}`} />
      </svg>
      <p aria-live="polite" className={mode === 'short' ? 'warn' : ''}>{m.d}</p>
      <div className="table-wrap">
        <table className="compact">
          <thead><tr><th>IN1</th><th>IN2</th><th>DRV8871</th></tr></thead>
          <tbody>
            {Object.entries(DRV).map(([k, v]) => (
              <tr key={k} className={inputs === k ? 'row-on' : ''}><td>{k[0]}</td><td>{k[1]}</td><td>{HMODES[v].t}{k === '00' ? ', sleep etter ca. 1 ms' : ''}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  );
}
