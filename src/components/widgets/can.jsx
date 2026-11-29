import { useMemo, useState } from 'react';
import { Frame, Slider, Choice, Stat, Stats, Controls, TextIn, NumberInput } from './ui.jsx';
import { fmtNum } from '../../lib/answers.js';
import { buildFrame, stuffPositions, stuffedStream, hex, bin } from '../../generators/can.js';
import { bitStripSvg } from '../../generators/svg.js';
import { generate } from '../../generators/index.js';
import { randomSeed } from '../../lib/rng.js';

const parseBytes = (s) => s.trim() ? s.trim().split(/[\s,]+/).slice(0, 8).map((x) => parseInt(x, 16) & 0xff).filter((x) => !Number.isNaN(x)) : [];

// ---------------- Rammebygger ----------------
export function CanFrame() {
  const [idS, setId] = useState('123');
  const [rtr, setRtr] = useState(false);
  const [dataS, setData] = useState('00 FF 0F');
  const [br, setBr] = useState(125000);
  const id = (parseInt(idS || '0', 16) || 0) & 0x7ff;
  const data = rtr ? [] : parseBytes(dataS);
  const f = useMemo(() => buildFrame(id, data, rtr), [id, rtr, dataS]);
  const stream = stuffedStream(f.bits);
  let li = 0;
  const labels = [], stuffed = [], idx = [];
  for (const s of stream) {
    if (s.stuff) { labels.push(labels[labels.length - 1]); stuffed.push(true); idx.push(''); }
    else { labels.push(f.labels[li]); stuffed.push(false); idx.push(String(s.idx)); li++; }
  }
  const nStuff = stream.length - f.bits.length;
  const total = stream.length + 10;
  return (
    <Frame title="CAN-rammebygger (standard dataramme)" note="Stuff-bit (markert) settes inn etter fem like bit fra SOF til og med CRC. Etter CRC kommer CRC-delimiter, ACK-luke, ACK-delimiter og 7 recessive EOF-bit, som ikke stuffes. Mellom rammer er det minst 3 bit intermission.">
      <Controls>
        <TextIn label="ID (hex, 11 bit)" value={idS} onChange={(v) => setId(v.replace(/[^0-9a-f]/gi, '').slice(0, 3))} width={5} />
        <Choice label="Type" value={rtr} onChange={setRtr} options={[{ value: false, label: 'Data' }, { value: true, label: 'Remote (RTR)' }]} />
        {!rtr && <TextIn label="Data (hex-byte)" value={dataS} onChange={setData} width={24} />}
        <Choice label="Bitrate" value={br} onChange={setBr} options={[{ value: 125000, label: '125 k' }, { value: 250000, label: '250 k' }, { value: 500000, label: '500 k' }, { value: 1e6, label: '1 M' }]} />
      </Controls>
      <div className="strip-wrap" dangerouslySetInnerHTML={{ __html: bitStripSvg(stream.map((s) => s.bit), { labels, stuffed, indices: idx }) }} />
      <Stats>
        <Stat label="ID binært" value={bin(id, 11)} />
        <Stat label="DLC" value={data.length} />
        <Stat label="Bit uten stuffing" value={`${f.bits.length + 10} (+3 IFS)`} />
        <Stat label="Stuff-bit" value={nStuff} tone={nStuff ? 'warn' : undefined} />
        <Stat label="Totalt på bussen" value={`${total} bit + 3 IFS`} tone="accent" />
        <Stat label="Tid" value={`${fmtNum(((total + 3) / br) * 1e6, 1)} µs`} />
      </Stats>
    </Frame>
  );
}

// ---------------- Arbitrering ----------------
export function CanArb() {
  const [ids, setIds] = useState(['0DA', '0CE', '0AF', '1BA']);
  const [upto, setUpto] = useState(11);
  const vals = ids.map((s) => (parseInt(s || '0', 16) || 0) & 0x7ff);
  const names = ['A', 'B', 'C', 'D'];
  const lostAt = vals.map(() => null);
  const busBits = [];
  const active = new Set(vals.map((_, i) => i));
  for (let k = 0; k < 11; k++) {
    const b = 10 - k;
    const levels = [...active].map((i) => (vals[i] >> b) & 1);
    const bus = levels.includes(0) ? 0 : 1;
    busBits.push(bus);
    for (const i of [...active]) if (((vals[i] >> b) & 1) !== bus) { active.delete(i); lostAt[i] = k; }
  }
  const winner = vals.findIndex((_, i) => lostAt[i] === null);
  return (
    <Frame title="Bitvis arbitrering" note="Alle sender ID-en sin samtidig fra MSB. Bussen er wired-AND, så 0 (dominant) vinner over 1. En node som sender 1 og ser 0, slutter å sende og prøver igjen senere. Den med lavest ID vinner uten at noe går tapt.">
      <Controls>
        {ids.map((v, i) => <TextIn key={i} label={`Node ${names[i]} (hex)`} value={v} onChange={(x) => setIds(ids.map((y, j) => (j === i ? x.replace(/[^0-9a-f]/gi, '').slice(0, 3) : y)))} width={5} />)}
        <Slider label="Vis til og med bit" min={1} max={11} value={upto} onChange={setUpto} />
      </Controls>
      <div className="table-wrap">
        <table className="arb">
          <thead><tr><th>Node</th>{Array.from({ length: 11 }, (_, k) => <th key={k}>ID{10 - k}</th>)}</tr></thead>
          <tbody>
            {vals.map((v, i) => (
              <tr key={i}>
                <td>{names[i]} {hex(v)}</td>
                {Array.from({ length: 11 }, (_, k) => {
                  const show = k < upto;
                  const out = lostAt[i] !== null && k > lostAt[i];
                  const lose = lostAt[i] === k;
                  return <td key={k} className={`${out ? 'out' : ''}${lose ? ' lose' : ''}`}>{show ? (out ? '' : (v >> (10 - k)) & 1) : ''}</td>;
                })}
              </tr>
            ))}
            <tr className="busrow"><td>Buss</td>{busBits.map((b, k) => <td key={k}>{k < upto ? b : ''}</td>)}</tr>
          </tbody>
        </table>
      </div>
      <p aria-live="polite">{upto < 11 ? `Etter ${upto} bit er ${vals.filter((_, i) => lostAt[i] === null || lostAt[i] >= upto).length} node(r) fortsatt med.` : `Node ${names[winner]} (${hex(vals[winner])}) vinner. ${vals.map((_, i) => i).filter((i) => lostAt[i] !== null).map((i) => `${names[i]} tapte ved ID${10 - lostAt[i]}`).join(', ')}.`}</p>
    </Frame>
  );
}

// ---------------- Stuff-trener ----------------
export function CanStuff() {
  const [seed, setSeed] = useState(7);
  const [marked, setMarked] = useState(new Set());
  const [checked, setChecked] = useState(false);
  const g = useMemo(() => generate('canstuff', {}, seed), [seed]);
  const f = useMemo(() => buildFrame(g.meta.id, g.meta.data, g.meta.rtr), [g]);
  const pos = new Set(stuffPositions(f.bits));
  const toggle = (i) => { if (checked) return; const s = new Set(marked); s.has(i) ? s.delete(i) : s.add(i); setMarked(s); };
  const ok = checked && [...pos].every((p) => marked.has(p)) && [...marked].every((p) => pos.has(p));
  return (
    <Frame title="Stuff-bit-trener" note="Klikk på bitene som skal etterfølges av et stuff-bit. Husk at stuff-bitet selv teller som første bit i neste sekvens.">
      <p className="muted">{g.data}</p>
      <div className="stuff-grid" role="group" aria-label="Bitene i rammen">
        {f.bits.map((b, i) => {
          const n = i + 1;
          const cls = ['sbit', marked.has(n) ? 'marked' : '', checked && pos.has(n) ? 'should' : '', checked && marked.has(n) && !pos.has(n) ? 'wrong' : ''].join(' ');
          const newField = i === 0 || f.labels[i - 1] !== f.labels[i];
          return (
            <button key={i} type="button" className={cls} onClick={() => toggle(n)} aria-pressed={marked.has(n)} aria-label={`Bit ${n} (${f.labels[i]}) = ${b}`}>
              {newField && <span className="sbit-field">{f.labels[i]}</span>}
              <span className="sbit-v">{b}</span><span className="sbit-i">{n}</span>
            </button>
          );
        })}
      </div>
      <div className="row-gap">
        {!checked && <button type="button" className="btn btn-primary" onClick={() => setChecked(true)}>Sjekk</button>}
        <button type="button" className="btn btn-ghost" onClick={() => { setSeed(randomSeed()); setMarked(new Set()); setChecked(false); }}>Ny ramme</button>
      </div>
      {checked && <p className={ok ? 'ok-text' : 'warn'} aria-live="polite">{ok ? 'Riktig!' : `Stuff-bit skal inn etter bit ${[...pos].join(', ') || 'ingen'}.`}</p>}
    </Frame>
  );
}

// ---------------- Feiltilstander ----------------
export function CanFeil() {
  const [tec, setTec] = useState(0);
  const [rec, setRec] = useState(0);
  const off = tec > 255;
  const state = off ? 'Bus-off' : tec > 127 || rec > 127 ? 'Error passive' : 'Error active';
  const tone = off ? 'bad' : state === 'Error passive' ? 'warn' : 'accent';
  const clamp = (x) => Math.max(0, x);
  return (
    <Frame title="Feilhåndtering: TEC, REC og tilstander" note="Forenklet etter CAN 2.0B kap. 7: sendefeil gir TEC + 8 og mottaksfeil REC + 1. Vellykket overføring trekker fra 1. Over 127 blir noden error passive og sender passive error flags. Over 255 TEC går noden bus-off og kobles fra bussen. Den kan komme tilbake etter 128 × 11 recessive bit.">
      <Stats>
        <Stat label="TEC" value={Math.min(tec, 256)} />
        <Stat label="REC" value={rec} />
        <Stat label="Tilstand" value={state} tone={tone} />
      </Stats>
      <div className="meter" aria-hidden="true">
        <div className="meter-bar" style={{ width: `${Math.min(100, (Math.min(tec, 256) / 256) * 100)}%` }} />
        <span className="meter-mark" style={{ left: '49.6%' }}>128</span><span className="meter-mark" style={{ left: '99%' }}>256</span>
      </div>
      <div className="row-gap">
        <button type="button" className="btn" disabled={off} onClick={() => setTec(tec + 8)}>Sendefeil (TEC + 8)</button>
        <button type="button" className="btn" disabled={off} onClick={() => setTec(clamp(tec - 1))}>Vellykket sending (TEC − 1)</button>
        <button type="button" className="btn" disabled={off} onClick={() => setRec(Math.min(rec + 1, 255))}>Mottaksfeil (REC + 1)</button>
        <button type="button" className="btn" disabled={off} onClick={() => setRec(clamp(rec - 1))}>Vellykket mottak (REC − 1)</button>
        <button type="button" className="btn btn-primary" disabled={!off} onClick={() => { setTec(0); setRec(0); }}>128 × 11 recessive bit (gjenoppretting)</button>
      </div>
      <p className="muted">{state === 'Error active' ? 'Noden deltar normalt og sender aktive error flags (6 dominante bit) når den oppdager feil.' : state === 'Error passive' ? 'Noden kan sende, men sender passive error flags (6 recessive bit) og må vente ekstra (suspend transmission) mellom egne meldinger.' : 'Noden er koblet fra bussen og sender ingenting.'}</p>
    </Frame>
  );
}

// ---------------- Bit-timing ----------------
export function CanBitTiming() {
  const [ktrl, setK] = useState('mcp2515');
  const [brp, setBrp] = useState(3);
  const [prop, setProp] = useState(7);
  const [ps1, setPs1] = useState(6);
  const [ps2, setPs2] = useState(2);
  const [sjw, setSjw] = useState(1);
  const sam = ktrl === 'sam3x';
  const clk = sam ? 84e6 : 16e6;
  const tq = sam ? (brp + 1) / clk : (2 * (brp + 1)) / clk;
  const ntq = 1 + prop + ps1 + ps2;
  const rate = 1 / (tq * ntq);
  const sp = ((1 + prop + ps1) / ntq) * 100;
  const warn = [];
  if (ps2 < 2) warn.push('PS2 må være minst 2 TQ (informasjonsbehandlingstid).');
  if (sjw > ps2 || sjw > ps1) warn.push('SJW kan ikke være større enn PS1 eller PS2.');
  if (sam && brp === 0) warn.push('SAM3X: BRP = 0 er ikke tillatt.');
  if (!sam && prop + ps1 < ps2) warn.push('MCP2515: PROP + PS1 må være ≥ PS2.');
  const h2 = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
  const reg = ((ps2 - 1) & 7) | (((ps1 - 1) & 7) << 4) | (((prop - 1) & 7) << 8) | (((sjw - 1) & 3) << 12) | ((brp & 0x7f) << 16);
  const cnf1 = (((sjw - 1) & 3) << 6) | (brp & 0x3f);
  const cnf2 = 0x80 | (((ps1 - 1) & 7) << 3) | ((prop - 1) & 7);
  const cnf3 = (ps2 - 1) & 7;
  const segs = [['Sync', 1, 'seg-sync'], ['Prop', prop, 'seg-prop'], ['PS1', ps1, 'seg-ps1'], ['PS2', ps2, 'seg-ps2']];
  return (
    <Frame title="CAN bit-timing" note="Alle noder må ha samme bitlengde og omtrent samme samplingspunkt. Eksempelet i kurset: 125 kbit/s, 16 TQ og 87,5 % gir CNF1 = 0x03, CNF2 = 0xAE, CNF3 = 0x01 på MCP2515 og CAN_BR = 0x00290651 på SAM3X (BRP = 41).">
      <Controls>
        <Choice label="Kontroller" value={ktrl} onChange={(v) => { setK(v); setBrp(v === 'sam3x' ? 41 : 3); }} options={[{ value: 'mcp2515', label: 'MCP2515 (16 MHz)' }, { value: 'sam3x', label: 'SAM3X (84 MHz)' }]} />
        <NumberInput label="BRP" value={brp} onChange={(v) => setBrp(Math.max(0, Math.min(sam ? 127 : 63, Math.round(v))))} min={0} max={sam ? 127 : 63} />
        <Slider label="Prop" min={1} max={8} value={prop} onChange={setProp} unit="TQ" />
        <Slider label="PS1" min={1} max={8} value={ps1} onChange={setPs1} unit="TQ" />
        <Slider label="PS2" min={1} max={8} value={ps2} onChange={setPs2} unit="TQ" />
        <Slider label="SJW" min={1} max={4} value={sjw} onChange={setSjw} unit="TQ" />
      </Controls>
      <div className="bitbar" aria-label="Segmentene i én bit">
        {segs.map(([n, len, cls]) => <div key={n} className={`seg ${cls}`} style={{ flex: len }}>{n} {len}</div>)}
        <div className="bitbar-sp" style={{ left: `${sp}%` }}>samplingspunkt</div>
      </div>
      <Stats>
        <Stat label="TQ" value={`${fmtNum(tq * 1e9, 1)} ns`} />
        <Stat label="TQ per bit" value={ntq} />
        <Stat label="Bitrate" value={`${fmtNum(rate / 1000, 3)} kbit/s`} tone="accent" />
        <Stat label="Samplingspunkt" value={`${fmtNum(sp, 1)} %`} />
        {sam ? <Stat label="CAN_BR" value={'0x' + reg.toString(16).toUpperCase().padStart(8, '0')} tone="accent" />
          : <Stat label="CNF1 / CNF2 / CNF3" value={`${h2(cnf1)} / ${h2(cnf2)} / ${h2(cnf3)}`} tone="accent" />}
      </Stats>
      <p className="formula">{sam ? 't_CSC = (BRP + 1) / MCK. Feltene i CAN_BR er antall TQ − 1.' : 'T_Q = 2 · (BRP + 1) / F_OSC. CNF2 her med BTLMODE = 1 og SAM = 0.'}</p>
      {warn.map((w) => <p key={w} className="warn">{w}</p>)}
    </Frame>
  );
}
