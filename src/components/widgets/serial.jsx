import { useState } from 'react';
import { Frame, Slider, Choice, Stat, Stats, Controls, TextIn } from './ui.jsx';
import { fmtNum } from '../../lib/answers.js';
import { waveSvg } from '../../generators/svg.js';
import { spiWave } from '../../generators/index.js';

const clean8 = (v) => v.replace(/[^01]/g, '').slice(0, 8);
const pad8 = (v) => v.padEnd(8, '0');

// ---------------- SPI ----------------
export function Spi({ config }) {
  return config.modus === 'bolgeform' ? <SpiWave /> : <SpiShift />;
}

function SpiShift() {
  const [m0, setM0] = useState('10110010');
  const [s0, setS0] = useState('01011100');
  const [k, setK] = useState(0);
  const m = pad8(m0), s = pad8(s0);
  // Etter k klokker: master = m << k | s >> (8−k)
  const regM = (m + s).slice(k, k + 8);
  const regS = (s + m).slice(k, k + 8);
  return (
    <Frame title="SPI er to skiftregistre i ring" note="Ved hver klokkepuls skifter masteren ut sin MSB på MOSI og tar inn slavens MSB fra MISO. Etter 8 klokker har registrene byttet innhold. Derfor er SPI alltid full dupleks: for å lese må masteren sende noe (en dummy-byte).">
      <Controls>
        <TextIn label="Master sender" value={m0} onChange={(v) => { setM0(clean8(v)); setK(0); }} width={10} />
        <TextIn label="Slave sender" value={s0} onChange={(v) => { setS0(clean8(v)); setK(0); }} width={10} />
      </Controls>
      <div className="spi-ring">
        <div className="spi-reg"><span className="spi-name">Master (SPDR)</span><Bits v={regM} hi={k > 0 ? 8 - k : 8} /></div>
        <div className="spi-lines">
          <span>MOSI {k < 8 ? `→ ${regM[0]}` : ''}</span>
          <span>MISO {k < 8 ? `← ${regS[0]}` : ''}</span>
        </div>
        <div className="spi-reg"><span className="spi-name">Slave</span><Bits v={regS} hi={k > 0 ? 8 - k : 8} /></div>
      </div>
      <Stats><Stat label="Klokkepulser" value={`${k} av 8`} tone="accent" /></Stats>
      <div className="row-gap">
        <button type="button" className="btn btn-primary" disabled={k >= 8} onClick={() => setK(k + 1)}>Én klokkepuls</button>
        <button type="button" className="btn btn-ghost" onClick={() => setK(0)}>Start på nytt</button>
      </div>
      {k === 8 && <p className="ok-text">Ferdig: masteren har mottatt {s}, og slaven har mottatt {m}.</p>}
    </Frame>
  );
}

function Bits({ v, hi }) {
  return (
    <span className="spi-bits">
      {v.split('').map((b, i) => <span key={i} className={i >= hi ? 'in' : ''}>{b}</span>)}
    </span>
  );
}

function SpiWave() {
  const [mode, setMode] = useState(0);
  const [m0, setM0] = useState('01001101');
  const [s0, setS0] = useState('01000010');
  const [marks, setMarks] = useState(true);
  const cpol = mode >> 1, cpha = mode & 1;
  return (
    <Frame title="SPI-moduser" note="CPOL er klokkens hvilenivå. CPHA = 0 betyr at data samples på første flanke etter at /SS går lav. CPHA = 1 betyr at data skiftes ut på første flanke og samples på andre. Øv på å lese bølgeformer i Øvingsarenaen.">
      <Controls>
        <Choice label="Mode" value={mode} onChange={setMode} options={[0, 1, 2, 3]} />
        <TextIn label="MOSI" value={m0} onChange={(v) => setM0(clean8(v))} width={10} />
        <TextIn label="MISO" value={s0} onChange={(v) => setS0(clean8(v))} width={10} />
        <Choice label="Samplingsflanker" value={marks} onChange={setMarks} options={[{ value: true, label: 'Vis' }, { value: false, label: 'Skjul' }]} />
      </Controls>
      <div className="wave-wrap" dangerouslySetInnerHTML={{ __html: spiWave(mode, pad8(m0), pad8(s0), { marks }) }} />
      <Stats>
        <Stat label="CPOL" value={`${cpol} (hvile ${cpol ? 'høy' : 'lav'})`} />
        <Stat label="CPHA" value={cpha} />
        <Stat label="Sampler på" value={['stigende', 'fallende', 'fallende', 'stigende'][mode]} tone="accent" />
      </Stats>
    </Frame>
  );
}

// ---------------- I²C ----------------
export function I2c() {
  const [adrS, setAdr] = useState('48');
  const [rw, setRw] = useState(0);
  const [datS, setDat] = useState('A5');
  const [ack1, setAck1] = useState(true);
  const [ack2, setAck2] = useState(true);
  const adr = (parseInt(adrS || '0', 16) || 0) & 0x7f;
  const dat = (parseInt(datS || '0', 16) || 0) & 0xff;
  const bits = [];
  for (let i = 6; i >= 0; i--) bits.push({ v: (adr >> i) & 1, l: `A${i}`, by: 'M' });
  bits.push({ v: rw, l: 'R/W', by: 'M' });
  bits.push({ v: ack1 ? 0 : 1, l: ack1 ? 'ACK' : 'NACK', by: 'S' });
  if (ack1) {
    for (let i = 7; i >= 0; i--) bits.push({ v: (dat >> i) & 1, l: `D${i}`, by: rw ? 'S' : 'M' });
    bits.push({ v: ack2 ? 0 : 1, l: ack2 ? 'ACK' : 'NACK', by: rw ? 'M' : 'S' });
  }
  const n = bits.length;
  const T = n * 2 + 4;
  const scl = [{ t0: 0, t1: 2, v: 1 }];
  for (let i = 0; i < n; i++) { scl.push({ t0: 2 + 2 * i, t1: 2.8 + 2 * i, v: 0 }); scl.push({ t0: 2.8 + 2 * i, t1: 3.6 + 2 * i, v: 1 }); scl.push({ t0: 3.6 + 2 * i, t1: 4 + 2 * i, v: 0 }); }
  scl.push({ t0: 2 + 2 * n, t1: T, v: 1 });
  const sda = [{ t0: 0, t1: 1, v: 1 }, { t0: 1, t1: 2.3, v: 0, label: 'S' }];
  bits.forEach((b, i) => sda.push({ t0: 2.3 + 2 * i, t1: 4.3 + 2 * i, v: b.v, label: b.l }));
  sda.push({ t0: 2.3 + 2 * n, t1: 3 + 2 * n, v: 0 });
  sda.push({ t0: 3 + 2 * n, t1: T, v: 1, label: 'P' });
  const svg = waveSvg({ tmax: T, width: 760, rowH: 50, channels: [{ name: 'SCL', segs: scl }, { name: 'SDA', segs: sda }] });
  return (
    <Frame title="I²C-overføring" note="START: SDA faller mens SCL er høy. STOPP: SDA stiger mens SCL er høy. Ellers skal SDA bare endre seg mens SCL er lav. Mottakeren kvitterer (ACK) ved å trekke SDA lav i den niende klokken.">
      <Controls>
        <TextIn label="7-bit adresse (hex)" value={adrS} onChange={(v) => setAdr(v.replace(/[^0-9a-f]/gi, '').slice(0, 2))} width={4} />
        <Choice label="Retning" value={rw} onChange={setRw} options={[{ value: 0, label: 'Skriv (0)' }, { value: 1, label: 'Les (1)' }]} />
        <TextIn label="Databyte (hex)" value={datS} onChange={(v) => setDat(v.replace(/[^0-9a-f]/gi, '').slice(0, 2))} width={4} />
        <Choice label="Slaven svarer" value={ack1} onChange={setAck1} options={[{ value: true, label: 'ACK' }, { value: false, label: 'NACK' }]} />
        {ack1 && <Choice label="Etter data" value={ack2} onChange={setAck2} options={[{ value: true, label: 'ACK' }, { value: false, label: 'NACK' }]} />}
      </Controls>
      <div className="wave-wrap" dangerouslySetInnerHTML={{ __html: svg }} />
      <p className="muted">Første byte: adresse 0x{adr.toString(16).toUpperCase().padStart(2, '0')} og R/W gir 0x{((adr << 1) | rw).toString(16).toUpperCase().padStart(2, '0')} på bussen. {ack1 ? `Databyten drives av ${rw ? 'slaven' : 'masteren'}, og ${rw ? 'masteren' : 'slaven'} kvitterer.` : 'Ingen slave svarte, så masteren avslutter med STOPP.'}</p>
    </Frame>
  );
}

// ---------------- UART ----------------
export function Uart() {
  const [ch, setCh] = useState('A');
  const [nb, setNb] = useState(8);
  const [par, setPar] = useState('none');
  const [stop, setStop] = useState(1);
  const [baud, setBaud] = useState(9600);
  const code = ch ? ch.charCodeAt(0) & (2 ** nb - 1) : 0;
  const bits = [{ v: 0, l: 'Start' }];
  for (let i = 0; i < nb; i++) bits.push({ v: (code >> i) & 1, l: `D${i}` });
  const ones = bits.slice(1).filter((b) => b.v).length;
  if (par !== 'none') bits.push({ v: par === 'even' ? ones % 2 : 1 - (ones % 2), l: 'P' });
  for (let i = 0; i < stop; i++) bits.push({ v: 1, l: 'Stopp' });
  const T = bits.length + 2;
  const segs = [{ t0: 0, t1: 1, v: 1, label: 'idle' }, ...bits.map((b, i) => ({ t0: 1 + i, t1: 2 + i, v: b.v, label: b.l })), { t0: 1 + bits.length, t1: T, v: 1 }];
  const svg = waveSvg({ tmax: T, width: 720, rowH: 56, channels: [{ name: 'TX', segs }] });
  return (
    <Frame title="UART-ramme" note="Linjen er høy i hvile. Startbiten er 0, og databitene sendes med LSB først. Paritet og stoppbit følger etter. Begge sider må ha samme baudrate og format, for det finnes ingen felles klokke.">
      <Controls>
        <TextIn label="Tegn" value={ch} onChange={(v) => setCh(v.slice(-1))} width={3} mono={false} />
        <Choice label="Databit" value={nb} onChange={setNb} options={[5, 6, 7, 8]} />
        <Choice label="Paritet" value={par} onChange={setPar} options={[{ value: 'none', label: 'Ingen' }, { value: 'even', label: 'Jevn' }, { value: 'odd', label: 'Odde' }]} />
        <Choice label="Stoppbit" value={stop} onChange={setStop} options={[1, 2]} />
        <Choice label="Baud" value={baud} onChange={setBaud} options={[9600, 38400, 115200]} />
      </Controls>
      <div className="wave-wrap" dangerouslySetInnerHTML={{ __html: svg }} />
      <Stats>
        <Stat label="Kode" value={`0x${code.toString(16).toUpperCase().padStart(2, '0')}`} />
        <Stat label="Bit per ramme" value={bits.length} />
        <Stat label="Tid per ramme" value={`${fmtNum((bits.length / baud) * 1e6, 1)} µs`} />
        <Stat label="Maks tegn/s" value={fmtNum(baud / bits.length, 0)} tone="accent" />
      </Stats>
    </Frame>
  );
}
