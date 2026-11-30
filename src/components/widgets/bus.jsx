import { useMemo, useState } from 'react';
import { Frame, sig, Slider, Choice, Stat, Stats, Controls, TextIn, NumberInput } from './ui.jsx';
import { fmtNum } from '../../lib/answers.js';
import { waveSvg } from '../../generators/svg.js';

const h2 = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
const h3 = (v) => '0x' + v.toString(16).toUpperCase().padStart(3, '0');
const h4 = (v) => '0x' + v.toString(16).toUpperCase().padStart(4, '0');

// ---------------- XMEM-busssyklus ----------------
export function Xmem() {
  const [adrS, setAdr] = useState('183E');
  const [datS, setDat] = useState('51');
  const [op, setOp] = useState('w');
  const [ph, setPh] = useState(0);
  const adr = parseInt(adrS || '0', 16) & 0xffff;
  const dat = parseInt(datS || '0', 16) & 0xff;
  const internal = adr < 0x0500;
  const bus = adr & 0x0fff;
  const lo = bus & 0xff, hi = (bus >> 8) & 0xf;
  const dev = (bus & 0x800) ? 'SRAM' : 'ADC';
  const PH = [
    { t: 'T1: adresse ut', d: `AVR legger lav adressebyte ${h2(lo)} på AD0–AD7 (PORTA) og A11–A8 = ${hi.toString(2).padStart(4, '0')} på PC3–PC0. ALE er høy, så latchen slipper adressen gjennom.` },
    { t: 'ALE faller', d: `Latchen (74ALS573) låser ${h2(lo)}. A0–A7 er nå stabile selv om PORTA skifter til data. A11 = ${(bus >> 11) & 1}, så dekoderen velger ${dev}.` },
    { t: op === 'w' ? 'T2: data og /WR' : 'T2: /RD', d: op === 'w' ? `PORTA driver data ${h2(dat)}, og /WR går lav. ${dev} ser adresse, chip select og /WR.` : `PORTA slipper bussen (inngang), og /RD går lav. ${dev} legger data på AD0–AD7.` },
    { t: 'T3: ferdig', d: op === 'w' ? `/WR går høy, og ${dev} lagrer ${h2(dat)} på adresse ${h3(bus)} i bussrommet.` : `AVR leser AD0–AD7 rett før /RD går høy. Verdien havner i et register.` },
  ];
  const T = 8;
  const ale = [{ t0: 0, t1: 1, v: 0 }, { t0: 1, t1: 3, v: 1 }, { t0: 3, t1: T, v: 0 }];
  const ad = [{ t0: 0, t1: 1, v: 'z' }, { t0: 1, t1: 3.6, v: 1, label: h2(lo) }, { t0: 3.6, t1: 4, v: 'z' }, { t0: 4, t1: 7, v: 1, label: op === 'w' ? h2(dat) : 'data inn' }, { t0: 7, t1: T, v: 'z' }];
  const ahi = [{ t0: 0, t1: 1, v: 'z' }, { t0: 1, t1: 7.4, v: 1, label: `A11–8 = ${hi.toString(16).toUpperCase()}` }, { t0: 7.4, t1: T, v: 'z' }];
  const strobe = (on) => (on ? [{ t0: 0, t1: 4.4, v: 1 }, { t0: 4.4, t1: 6.8, v: 0 }, { t0: 6.8, t1: T, v: 1 }] : [{ t0: 0, t1: T, v: 1 }]);
  const svg = waveSvg({
    tmax: T, width: 640, rowH: 44,
    marks: [{ t: [1.2, 3, 4.6, 6.8][ph], label: PH[ph].t }],
    channels: [
      { name: 'ALE', segs: ale }, { name: 'AD0–7', segs: ad }, { name: 'A8–A11', segs: ahi },
      { name: '/WR', segs: strobe(op === 'w') }, { name: '/RD', segs: strobe(op === 'r') },
    ],
  });
  return (
    <Frame title="Busssyklus på ekstern minnebuss (ATmega162)" note="Forenklet etter DS162 fig. 13 (s. 28). Uten wait states tar en ekstern aksess 3 klokkesykluser. XMM2:0 = 100 gir 12-bit buss.">
      <Controls>
        <TextIn label="Adresse (hex)" value={adrS} onChange={(v) => { setAdr(v.replace(/[^0-9a-f]/gi, '').slice(0, 4)); setPh(0); }} width={6} />
        <Choice label="Operasjon" value={op} onChange={(v) => { setOp(v); setPh(0); }} options={[{ value: 'w', label: 'Skriv' }, { value: 'r', label: 'Les' }]} />
        {op === 'w' && <TextIn label="Data (hex)" value={datS} onChange={(v) => setDat(v.replace(/[^0-9a-f]/gi, '').slice(0, 2))} width={4} />}
      </Controls>
      {internal ? (
        <p className="warn">{h4(adr)} ligger i internt minne (0x0000–0x04FF). Den eksterne bussen brukes ikke.</p>
      ) : (
        <>
          {adr >= 0x2000 && <p className="warn">Med 12-bit buss ignoreres A12–A15. {h4(adr)} gir samme bussadresse som {h4(0x1000 + bus)} (speiling).</p>}
          <div className="wave-wrap" dangerouslySetInnerHTML={{ __html: svg }} />
          <div className="steps" role="group" aria-label="Faser">
            {PH.map((p, i) => <button key={p.t} type="button" className={`seg-btn${ph === i ? ' on' : ''}`} onClick={() => setPh(i)}>{i + 1}. {sig(p.t)}</button>)}
          </div>
          <p aria-live="polite">{sig(PH[ph].d)}</p>
        </>
      )}
    </Frame>
  );
}

// ---------------- Minnekart-dekoder ----------------
const DEVCOL = ['dev-a', 'dev-b', 'dev-c'];
export function Minnekart() {
  const [bits, setBits] = useState(16);
  const [devs, setDevs] = useState([
    { nm: 'SRAM', p: ['1', 'x', 'x', 'x'] },
    { nm: 'ADC', p: ['0', '0', '1', 'x'] },
    { nm: 'OLED', p: ['0', '1', 'x', 'x'] },
  ]);
  const top = bits - 1;
  const blk = 2 ** (bits - 4);
  const base = bits === 12 ? 0x1000 : 0;
  const owners = useMemo(() => Array.from({ length: 16 }, (_, c) => devs.map((d, i) => (d.p.every((b, k) => b === 'x' || Number(b) === ((c >> (3 - k)) & 1)) ? i : -1)).filter((i) => i >= 0)), [devs]);
  const ranges = devs.map((d, i) => {
    const cs = owners.map((o, c) => (o.includes(i) ? c : -1)).filter((c) => c >= 0);
    const out = [];
    for (const c of cs) {
      const last = out[out.length - 1];
      if (last && last.c1 === c - 1) last.c1 = c; else out.push({ c0: c, c1: c });
    }
    return out.map((r) => ({ start: base + r.c0 * blk, end: base + (r.c1 + 1) * blk - 1 }));
  });
  const expr = (d) => d.p.map((b, k) => (b === 'x' ? null : `${b === '0' ? '¬' : ''}A${top - k}`)).filter(Boolean).join(' · ') || '1 (alltid)';
  const conflicts = owners.filter((o) => o.length > 1).length;
  const set = (i, k, v) => setDevs(devs.map((d, j) => (j === i ? { ...d, p: d.p.map((b, m) => (m === k ? v : b)) } : d)));
  return (
    <Frame title="Adressedekoder" note={`Velg om hver av de fire øverste adresselinjene skal være 0, 1 eller fri (x) i CS-uttrykket. ${bits === 12 ? 'Med 12-bit buss starter det eksterne området på 0x1000.' : ''} Blokkene er 1/16 av adresserommet.`}>
      <Controls>
        <Choice label="Adressebuss" value={bits} onChange={setBits} options={[{ value: 16, label: '16 bit (A15–A0)' }, { value: 12, label: '12 bit (ATmega162 med JTAG)' }]} />
      </Controls>
      <div className="dec-table table-wrap">
        <table>
          <thead><tr><th>Enhet</th>{[0, 1, 2, 3].map((k) => <th key={k}>A{top - k}</th>)}<th><span className="ovl">CS</span></th><th>Område</th></tr></thead>
          <tbody>
            {devs.map((d, i) => (
              <tr key={i}>
                <td><span className={`dev-dot ${DEVCOL[i]}`} />{d.nm}</td>
                {d.p.map((b, k) => (
                  <td key={k}>
                    <select className="select select-xs" value={b} onChange={(e) => set(i, k, e.target.value)} aria-label={`${d.nm} A${top - k}`}>
                      <option value="0">0</option><option value="1">1</option><option value="x">x</option>
                    </select>
                  </td>
                ))}
                <td className="mono">{expr(d)}</td>
                <td className="mono">{ranges[i].length ? ranges[i].map((r) => `${h4(r.start)}–${h4(r.end)}`).join(', ') : 'aldri valgt'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="memmap" aria-label="Minnekart">
        {owners.map((o, c) => (
          <div key={c} className={`memblk ${o.length > 1 ? 'conflict' : o.length ? DEVCOL[o[0]] : 'free'}`} title={`${h4(base + c * blk)}–${h4(base + (c + 1) * blk - 1)}`}>
            <span>{h4(base + c * blk)}</span>
          </div>
        ))}
      </div>
      <p className={conflicts ? 'warn' : 'muted'}>{conflicts ? `${conflicts} blokk(er) har mer enn én aktiv chip select. Det gir busskonflikt.` : 'Ingen overlapp. Grå blokker er ubrukte.'} Hver blokk er {blk >= 1024 ? `${blk / 1024} KiB` : `${blk} B`}.</p>
    </Frame>
  );
}

// ---------------- Interrupt ----------------
const ISTEPS = [
  'Gjeldende instruksjon fullføres.',
  'PC (returadressen) legges på stacken, og I-biten i SREG nullstilles. Ingen nye interrupts slipper til.',
  'PC settes til vektoradressen for INT0 (0x0002). Der ligger et hopp til ISR-en.',
  'ISR-en kjører. Den bør være kort: sett et flagg, les et register. INTF0 nullstilles automatisk når vektoren kjøres.',
  'RETI henter returadressen fra stacken og setter I-biten igjen.',
  'Hovedprogrammet fortsetter der det slapp.',
];
export function Interrupt() {
  const [en, setEn] = useState(true);
  const [ibit, setI] = useState(true);
  const [flag, setFlag] = useState(false);
  const [step, setStep] = useState(-1);
  const can = flag && en && ibit;
  const next = () => {
    if (step === -1 && !can) return;
    if (step >= ISTEPS.length - 1) { setStep(-1); return; }
    if (step === 2) setFlag(false);
    setStep(step + 1);
  };
  const status = step >= 0
    ? ISTEPS[step]
    : !flag ? 'Hovedløkken kjører. Lag en flanke på INT0-pinnen.'
      : !en ? 'INTF0 er satt, men INT0 er ikke aktivert i GICR. Flagget står og venter (pending).'
        : !ibit ? 'INTF0 er satt og INT0 er aktivert, men den globale I-biten er 0 (cli). Interruptet venter til sei().'
          : 'INTF0 er satt, INT0 er aktivert og I = 1. Interruptet tas ved neste steg.';
  return (
    <Frame title="Hva skjer ved et interrupt (ATmega162, INT0)" note="Vektortabellen ligger i DS162 tabell 18 (s. 57). Flagget INTF0 ligger i GIFR, aktiveringsbiten INT0 i GICR og flankevalget ISC01:00 i MCUCR.">
      <Controls>
        <Choice label="INT0 i GICR" value={en} onChange={setEn} options={[{ value: true, label: 'Aktivert' }, { value: false, label: 'Av' }]} />
        <Choice label="Global I-bit" value={ibit} onChange={setI} options={[{ value: true, label: 'sei()' }, { value: false, label: 'cli()' }]} />
        <button type="button" className="btn" onClick={() => { setFlag(true); }}>Flanke på INT0</button>
      </Controls>
      <ol className="isteps">
        <li className={step === -1 ? 'on' : ''}>main(): while (1) {'{ … }'}</li>
        {ISTEPS.map((t, i) => <li key={i} className={step === i ? 'on' : step > i ? 'done' : ''}>{t}</li>)}
      </ol>
      <Stats>
        <Stat label="INTF0" value={flag ? '1 (venter)' : '0'} tone={flag ? 'warn' : undefined} />
        <Stat label="I-bit" value={step >= 1 && step <= 3 ? '0 (i ISR)' : ibit ? '1' : '0'} />
        <Stat label="PC" value={step >= 2 && step <= 3 ? '0x0002 → ISR' : 'main'} />
      </Stats>
      <p aria-live="polite">{status}</p>
      <div className="row-gap">
        <button type="button" className="btn btn-primary" onClick={next} disabled={step === -1 && !can}>{step === -1 ? 'Ta interruptet' : step >= ISTEPS.length - 1 ? 'Ferdig' : 'Neste steg'}</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setStep(-1); setFlag(false); }}>Start på nytt</button>
      </div>
    </Frame>
  );
}

// ---------------- Timer ----------------
const PRESC = [1, 8, 64, 256, 1024];
export function Timer() {
  const [fclk, setF] = useState(4915200);
  const [mode, setMode] = useState('ctc');
  const [bitsW, setBits] = useState(16);
  const [N, setN] = useState(64);
  const [ocr, setOcr] = useState(767);
  const [top, setTop] = useState(2499);
  const max = 2 ** bitsW - 1;
  const TOP = mode === 'normal' ? max : mode === 'ctc' ? ocr : top;
  const tick = N / fclk;
  const fPer = 1 / (tick * (TOP + 1));
  const duty = mode === 'pwm' ? Math.min(1, (Math.min(ocr, top) + 1) / (top + 1)) : 0.5;
  // Tegn TCNT og utgang for tre perioder.
  const W = 600, H = 150, P = 3;
  const pts = [];
  for (let k = 0; k < P; k++) { const x0 = (k / P) * W, x1 = ((k + 1) / P) * W; pts.push(`M${x0} 110 L${x1} 20`); }
  const ocrY = 110 - (Math.min(ocr, TOP) / TOP) * 90;
  let out = '';
  for (let k = 0; k < P; k++) {
    const x0 = (k / P) * W, xw = W / P;
    if (mode === 'pwm') out += `M${x0} 128 L${x0} 122 L${x0 + duty * xw} 122 L${x0 + duty * xw} 142 L${x0 + xw} 142 L${x0 + xw} 128 `;
    else { const lvl = k % 2 === 0 ? 122 : 142; out += `M${x0} ${lvl} L${x0 + xw} ${lvl} L${x0 + xw} ${k % 2 === 0 ? 142 : 122} `; }
  }
  return (
    <Frame title="Timer: teller, TOP og utgang" note="Teller-verdien TCNT stiger med én per tick (f_clk/N) til TOP og starter på 0 igjen. I CTC er TOP = OCR, og utgangen toggler ved hver match. I fast PWM settes utgangen ved BOTTOM og nullstilles ved OCR.">
      <Controls>
        <Choice label="f_clk" value={fclk} onChange={setF} options={[{ value: 4915200, label: '4,9152 MHz' }, { value: 8e6, label: '8 MHz' }, { value: 16e6, label: '16 MHz' }]} />
        <Choice label="Modus" value={mode} onChange={setMode} options={[{ value: 'normal', label: 'Normal' }, { value: 'ctc', label: 'CTC' }, { value: 'pwm', label: 'Fast PWM' }]} />
        <Choice label="Bredde" value={bitsW} onChange={(b) => { setBits(b); setOcr(Math.min(ocr, 2 ** b - 1)); setTop(Math.min(top, 2 ** b - 1)); }} options={[8, 16]} />
        <Choice label="Prescaler N" value={N} onChange={setN} options={PRESC} />
        {mode !== 'normal' && <NumberInput label={mode === 'pwm' ? 'OCR (duty)' : 'OCR'} value={ocr} onChange={(v) => setOcr(Math.max(0, Math.min(max, Math.round(v))))} min={0} max={max} />}
        {mode === 'pwm' && <NumberInput label="TOP (ICR1)" value={top} onChange={(v) => setTop(Math.max(1, Math.min(max, Math.round(v))))} min={1} max={max} />}
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} className="wdiagram timerplot" aria-label="TCNT og utgang">
        <line x1="0" y1="20" x2={W} y2="20" className="wd-grid" /><text x="4" y="16" className="wd-s">TOP = {TOP}</text>
        {mode !== 'normal' && <><line x1="0" y1={ocrY} x2={W} y2={ocrY} className="wd-ocr" /><text x={W - 4} y={ocrY - 4} textAnchor="end" className="wd-s">OCR = {Math.min(ocr, TOP)}</text></>}
        {pts.map((d, i) => <path key={i} d={d} className="wd-saw" />)}
        <path d={out} className="wd-out" />
        <text x="4" y="138" className="wd-s">{mode === 'normal' ? 'TOV' : mode === 'ctc' ? 'OCnx (toggle)' : 'OCnx'}</text>
      </svg>
      <Stats>
        <Stat label="Tick" value={`${fmtNum(tick * 1e6, 3)} µs`} />
        <Stat label={mode === 'normal' ? 'Overflow-frekvens' : mode === 'ctc' ? 'Compare-interrupt' : 'PWM-frekvens'} value={`${fmtNum(fPer, 3)} Hz`} tone="accent" />
        {mode === 'ctc' && <Stat label="Firkant på pinne" value={`${fmtNum(fPer / 2, 3)} Hz`} />}
        {mode === 'pwm' && <Stat label="Duty" value={`${fmtNum(duty * 100, 1)} %`} />}
      </Stats>
      <p className="formula">{mode === 'normal' ? `f = f_clk / (N · 2^${bitsW})` : mode === 'ctc' ? 'f = f_clk / (N · (1 + OCR)), og toggle gir f/2 på pinnen' : 'f = f_clk / (N · (1 + TOP)), duty ≈ (OCR + 1)/(TOP + 1)'}</p>
    </Frame>
  );
}
