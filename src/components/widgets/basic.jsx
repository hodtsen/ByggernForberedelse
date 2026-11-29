import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Frame, Slider, Choice, Stat, Stats, Controls, TextIn, NumberInput } from './ui.jsx';
import { fmtNum } from '../../lib/answers.js';

// ---------------- Systemdiagram ----------------
const BYGGERN = [
  { id: 'pc', x: 10, y: 20, w: 110, h: 50, t: 'PC', d: 'Terminal for printf fra begge nodene. Node 1 via RS-232 (MAX233), Node 2 via USB og ATmega16U2.', to: '/lab/L1' },
  { id: 'n1', x: 150, y: 20, w: 200, h: 110, t: 'Node 1', s: 'ATmega162 på breadboard', d: 'ATmega162 med LM7805, MAX233, latch og NAND-dekoder, SRAM, MAX156 ADC og MCP2515 CAN-kontroller med MCP2551 transceiver.', to: '/lab/L0' },
  { id: 'io', x: 150, y: 150, w: 200, h: 70, t: 'User-I/O board', s: 'AVR128DA64 + OLED', d: 'Joystick og touch (analoge signaler til MAX156), knapper og LED-er via SPI-kommandoer, og 128×64 OLED (SSD1309) på SPI.', to: '/lab/L4' },
  { id: 'can', x: 380, y: 60, w: 110, h: 40, t: 'CAN-buss', d: 'CANH/CANL med 120 Ω i hver ende. Node 1 sender joystick og knapper, Node 2 sender mål og status.', to: '/teori/T12' },
  { id: 'n2', x: 520, y: 20, w: 190, h: 110, t: 'Node 2', s: 'Arduino Due + Motor Shield', d: 'ATSAM3X8E med innebygd CAN, PWM, TC og ADC. Shieldet har MCP2562, DRV8871 motordriver, encoder- og servo-kontakt.', to: '/lab/L6' },
  { id: 'brett', x: 520, y: 150, w: 190, h: 70, t: 'Spillbrett', s: 'motor, servo, IR, solenoid', d: 'DC-motor med encoder flytter vognen. Servoen vinkler racketen, IR-strålen oppdager mål og solenoiden slår ballen.', to: '/lab/L8' },
];
const GENERISK = [
  { id: 'mcu', x: 270, y: 85, w: 170, h: 70, t: 'MCU', s: 'CPU, minne, periferi', d: 'Mikrokontrolleren samler CPU, flash, SRAM, timere, ADC og kommunikasjonsgrensesnitt på én brikke.', to: '/teori/T04' },
  { id: 'sens', x: 10, y: 20, w: 130, h: 46, t: 'Sensorer', d: 'Måler fysiske størrelser: temperatur, posisjon, lys. Gir analoge eller digitale signaler.', to: '/teori/T09' },
  { id: 'ad', x: 10, y: 96, w: 130, h: 46, t: 'A/D', d: 'Gjør analoge spenninger om til tall. Intern i MCU-en eller ekstern (MAX156).', to: '/teori/T09' },
  { id: 'hmi', x: 10, y: 172, w: 130, h: 46, t: 'HMI og debug', d: 'Knapper, display og seriell debug-port (UART), samt JTAG for programmering.', to: '/teori/T16' },
  { id: 'akt', x: 570, y: 20, w: 130, h: 46, t: 'Aktuatorer', d: 'Motorer, servoer, releer og solenoider, ofte via drivere (H-bro, transistor).', to: '/teori/T15' },
  { id: 'da', x: 570, y: 96, w: 130, h: 46, t: 'D/A og PWM', d: 'Analoge utganger via DAC eller PWM med filter.', to: '/teori/T09' },
  { id: 'kom', x: 570, y: 172, w: 130, h: 46, t: 'Kommunikasjon', d: 'UART, SPI, I²C, CAN, USB, Ethernet og trådløst.', to: '/teori/T10' },
  { id: 'pwr', x: 270, y: 190, w: 170, h: 40, t: 'Strømforsyning', d: 'Lineære og svitsjede regulatorer, batteri, avkobling.', to: '/teori/T03' },
  { id: 'clk', x: 270, y: 20, w: 170, h: 40, t: 'Klokke og reset', d: 'Krystall eller oscillator, reset-krets og watchdog.', to: '/teori/T07' },
];

export function SystemDiagram({ config }) {
  const generic = config.variant === 'generisk';
  const blocks = generic ? GENERISK : BYGGERN;
  const [sel, setSel] = useState(blocks[generic ? 0 : 1].id);
  const b = blocks.find((x) => x.id === sel);
  const links = generic
    ? GENERISK.filter((x) => x.id !== 'mcu').map((x) => {
        const m = GENERISK[0];
        const left = x.x < m.x;
        return `M${left ? x.x + x.w : x.x} ${x.y + x.h / 2} L${left ? m.x : m.x + m.w} ${m.y + m.h / 2}`;
      })
    : ['M120 45 H150', 'M250 130 V150', 'M350 80 H380', 'M490 80 H520', 'M615 130 V150'];
  return (
    <Frame title={generic ? 'Et typisk innbygd system' : 'Byggern: hele systemet'} note="Klikk på en blokk for å lese mer.">
      <svg viewBox="0 0 720 240" className="wdiagram">
        {links.map((d, i) => <path key={i} d={d} className="wd-link" />)}
        {blocks.map((x) => (
          <g key={x.id} className={`wd-block${sel === x.id ? ' on' : ''}`} onClick={() => setSel(x.id)} role="button" tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(x.id); } }} aria-pressed={sel === x.id}>
            <rect x={x.x} y={x.y} width={x.w} height={x.h} rx="6" />
            <text x={x.x + x.w / 2} y={x.y + x.h / 2 + (x.s ? -4 : 5)} textAnchor="middle" className="wd-t">{x.t}</text>
            {x.s && <text x={x.x + x.w / 2} y={x.y + x.h / 2 + 14} textAnchor="middle" className="wd-s">{x.s}</text>}
          </g>
        ))}
      </svg>
      <div className="wd-info" aria-live="polite">
        <strong>{b.t}</strong> <span>{b.d}</span> <Link to={b.to}>Les mer</Link>
      </div>
    </Frame>
  );
}

// ---------------- LED-motstand ----------------
const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
function e12Up(r) {
  if (r <= 0) return 0;
  const dec = 10 ** Math.floor(Math.log10(r));
  for (const m of [...E12, 10]) if (m * dec >= r - 1e-9) return m * dec;
  return 10 * dec;
}
const fmtR = (r) => (r >= 1000 ? `${fmtNum(r / 1000, 2)} kΩ` : `${fmtNum(r, 1)} Ω`);

export function LedKalk() {
  const [vcc, setVcc] = useState(5);
  const [vf, setVf] = useState(2.0);
  const [ima, setI] = useState(10);
  const [vol, setVol] = useState(0.3);
  const [mode, setMode] = useState('sink');
  const r = (vcc - vf - vol) / (ima / 1000);
  const rr = e12Up(r);
  const iReal = (vcc - vf - vol) / rr * 1000;
  return (
    <Frame title="LED-motstand" note="Velg nærmeste E12-verdi over den beregnede, så strømmen blir litt lavere enn målet. ATmega162 er spesifisert med VOL ≤ 0,7 V ved 20 mA (DS162 s. 264).">
      <Controls>
        <Choice label="Kobling" value={mode} onChange={setMode} options={[{ value: 'sink', label: 'Aktiv lav (sink)' }, { value: 'source', label: 'Aktiv høy (source)' }]} />
        <Choice label="VCC" value={vcc} onChange={setVcc} options={[{ value: 5, label: '5 V' }, { value: 3.3, label: '3,3 V' }]} />
        <Slider label="LED V_F" min={1.6} max={3.4} step={0.1} value={vf} onChange={setVf} unit="V" format={(v) => fmtNum(v, 1)} />
        <Slider label="Ønsket I_F" min={1} max={25} value={ima} onChange={setI} unit="mA" />
        <Slider label={mode === 'sink' ? 'Pinnefall V_OL' : 'Pinnefall VCC − V_OH'} min={0} max={0.7} step={0.05} value={vol} onChange={setVol} unit="V" format={(v) => fmtNum(v, 2)} />
      </Controls>
      <Stats>
        <Stat label="R beregnet" value={r > 0 ? fmtR(r) : 'V_F for høy'} />
        <Stat label="Nærmeste E12 over" value={r > 0 ? fmtR(rr) : '–'} tone="accent" />
        <Stat label="Faktisk strøm" value={r > 0 ? `${fmtNum(iReal, 1)} mA` : '–'} />
        <Stat label="Effekt i R" value={r > 0 ? `${fmtNum((iReal / 1000) ** 2 * rr * 1000, 1)} mW` : '–'} />
      </Stats>
      <p className="formula">R = (V<sub>CC</sub> − V<sub>F</sub> − V<sub>pinne</sub>) / I<sub>F</sub> = ({fmtNum(vcc, 1)} − {fmtNum(vf, 1)} − {fmtNum(vol, 2)}) V / {ima} mA</p>
      {ima > 20 && <p className="warn">Over 20 mA per pinne øker spenningsfallet i pinnen, og summen for porten har egne grenser i databladet.</p>}
    </Frame>
  );
}

// ---------------- Wired-AND / open drain ----------------
export function WiredAnd() {
  const [drv, setDrv] = useState([false, false, false]);
  const [pp, setPp] = useState(false);
  const [ppv, setPpv] = useState([1, 1, 0]);
  const low = pp ? ppv.includes(0) : drv.some(Boolean);
  const conflict = pp && ppv.includes(0) && ppv.includes(1);
  return (
    <Frame title="Open drain og wired-AND" note="Med open drain kan en utgang bare trekke linjen lav. Pull-up-motstanden gir høy linje når ingen trekker. Derfor er det trygt å koble mange utganger sammen. Det er prinsippet bak I²C og interruptlinjer.">
      <Controls>
        <Choice label="Utgangstype" value={pp ? 'pp' : 'od'} onChange={(v) => setPp(v === 'pp')} options={[{ value: 'od', label: 'Open drain' }, { value: 'pp', label: 'Push-pull' }]} />
      </Controls>
      <svg viewBox="0 0 520 190" className="wdiagram">
        <path d="M60 40 H460" className="wd-link" />
        <text x="470" y="44" className="wd-s">V_CC</text>
        <rect x="245" y="40" width="30" height="0" />
        <path d="M260 40 V60" className="wd-link" /><rect x="250" y="60" width="20" height="40" rx="3" className="wd-res" /><path d="M260 100 V120" className="wd-link" />
        <text x="278" y="85" className="wd-s">R_pull-up</text>
        <path d="M40 120 H480" className={`wd-wire ${conflict ? 'bad' : low ? 'low' : 'high'}`} />
        <text x="490" y="124" className="wd-t">{conflict ? '!' : low ? '0' : '1'}</text>
        {[0, 1, 2].map((i) => {
          const x = 90 + i * 140;
          const on = pp ? ppv[i] === 0 : drv[i];
          return (
            <g key={i}>
              <path d={`M${x} 120 V150`} className="wd-link" />
              <g className={`wd-block${on ? ' on' : ''}`} role="button" tabIndex={0}
                onClick={() => (pp ? setPpv(ppv.map((v, k) => (k === i ? 1 - v : v))) : setDrv(drv.map((v, k) => (k === i ? !v : v))))}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.dispatchEvent(new MouseEvent('click', { bubbles: true })); } }}>
                <rect x={x - 50} y="150" width="100" height="34" rx="5" />
                <text x={x} y="172" textAnchor="middle" className="wd-s">{pp ? `Driver ${ppv[i] ? 'høy' : 'lav'}` : on ? 'Trekker lav' : 'Slipper (høy-Z)'}</text>
              </g>
            </g>
          );
        })}
      </svg>
      <p className={conflict ? 'warn' : 'muted'} aria-live="polite">
        {conflict ? 'Kortslutning: én push-pull-utgang driver høy mens en annen driver lav. Det kan ødelegge utgangene.' : `Linjen er ${low ? 'lav, fordi minst én utgang trekker den ned' : 'høy, fordi ingen trekker den ned'}. Linjen = AND av alle utgangene.`}
      </p>
    </Frame>
  );
}

// ---------------- Bitkalkulator ----------------
export function BitKalk() {
  const [bits, setBits] = useState(8);
  const [val, setVal] = useState(0x2c);
  const [op, setOp] = useState('set');
  const [n, setN] = useState(3);
  const [reg, setReg] = useState('PORTB');
  const max = 2 ** bits - 1;
  const mask = 1 << n;
  const res = op === 'set' ? val | mask : op === 'clear' ? val & ~mask & max : op === 'toggle' ? val ^ mask : val;
  const expr = { set: `${reg} |= (1 << ${n});`, clear: `${reg} &= ~(1 << ${n});`, toggle: `${reg} ^= (1 << ${n});`, test: `if (${reg} & (1 << ${n})) { … }` }[op];
  const hx = (v) => '0x' + v.toString(16).toUpperCase().padStart(bits / 4, '0');
  return (
    <Frame title="Bitkalkulator" note="Klikk på bitene for å endre startverdien. Uttrykket viser hvordan operasjonen skrives i C.">
      <Controls>
        <Choice label="Bredde" value={bits} onChange={(b) => { setBits(b); setVal(val & (2 ** b - 1)); setN(Math.min(n, b - 1)); }} options={[8, 16]} />
        <TextIn label="Register" value={reg} onChange={(v) => setReg(v.replace(/[^A-Za-z0-9_]/g, '').slice(0, 10) || 'REG')} width={8} />
        <TextIn label="Verdi (hex)" value={val.toString(16).toUpperCase()} onChange={(v) => { const x = parseInt(v || '0', 16); if (!Number.isNaN(x)) setVal(x & max); }} width={6} />
        <Choice label="Operasjon" value={op} onChange={setOp} options={[{ value: 'set', label: 'Sett' }, { value: 'clear', label: 'Nullstill' }, { value: 'toggle', label: 'Toggle' }, { value: 'test', label: 'Test' }]} />
        <NumberInput label="Bit n" value={n} onChange={(v) => setN(Math.max(0, Math.min(bits - 1, Math.round(v))))} min={0} max={bits - 1} />
      </Controls>
      <div className="bitrow" role="group" aria-label="Bitene i verdien">
        {Array.from({ length: bits }, (_, k) => bits - 1 - k).map((b) => (
          <button key={b} type="button" className={`bitbtn${(val >> b) & 1 ? ' one' : ''}${b === n ? ' target' : ''}`} onClick={() => setVal(val ^ (1 << b))} aria-label={`Bit ${b} = ${(val >> b) & 1}`}>
            <span className="bitbtn-idx">{b}</span>{(val >> b) & 1}
          </button>
        ))}
      </div>
      <pre className="expr"><code>{expr}</code></pre>
      <Stats>
        <Stat label="Maske (1 << n)" value={`${hx(mask)} = 0b${mask.toString(2).padStart(bits, '0')}`} />
        <Stat label="Før" value={`${hx(val)} (${val})`} />
        <Stat label={op === 'test' ? 'Resultat av testen' : 'Etter'} value={op === 'test' ? ((val & mask) ? 'Sann (biten er 1)' : 'Usann (biten er 0)') : `${hx(res)} (${res})`} tone="accent" />
      </Stats>
    </Frame>
  );
}

// ---------------- Instruksjonssyklus ----------------
const PROG = [
  { adr: 0, asm: 'LDI r16, 0x0F', op: 'E00F', ex: (s) => ({ ...s, r16: 0x0f }), txt: 'Laster konstanten 0x0F inn i r16.' },
  { adr: 1, asm: 'OUT DDRB, r16', op: 'BB07', ex: (s) => ({ ...s, DDRB: s.r16 }), txt: 'Skriver r16 til I/O-registeret DDRB. PB0–PB3 blir utganger.' },
  { adr: 2, asm: 'LDI r17, 0x05', op: 'E015', ex: (s) => ({ ...s, r17: 0x05 }), txt: 'Laster 0x05 inn i r17.' },
  { adr: 3, asm: 'ADD r16, r17', op: '0F01', ex: (s) => ({ ...s, r16: (s.r16 + s.r17) & 0xff }), txt: 'ALU-en legger sammen r16 og r17 og skriver resultatet til r16. SREG-flaggene oppdateres.' },
  { adr: 4, asm: 'OUT PORTB, r16', op: 'BB08', ex: (s) => ({ ...s, PORTB: s.r16 }), txt: 'Skriver r16 til PORTB.' },
  { adr: 5, asm: 'RJMP .-2 (her)', op: 'CFFF', ex: (s) => s, txt: 'Hopper til seg selv. Programmet står i en evig løkke.' },
];
const PHASES = ['Hent (fetch)', 'Dekod (decode)', 'Utfør (execute)'];
const init = { pc: 0, ir: null, phase: 0, r16: 0, r17: 0, DDRB: 0, PORTB: 0 };

export function InstruksjonsSyklus() {
  const [s, setS] = useState(init);
  const ins = PROG[Math.min(s.pc, PROG.length - 1)];
  const step = () => {
    if (s.phase === 0) setS({ ...s, ir: ins.op, cur: s.pc, pc: Math.min(s.pc + 1, 5), phase: 1 });
    else if (s.phase === 1) setS({ ...s, phase: 2 });
    else {
      const cur = PROG[s.cur];
      const ns = cur.ex(s);
      setS({ ...ns, pc: cur.adr === 5 ? 5 : ns.pc, phase: 0 });
    }
  };
  const cur = s.cur != null ? PROG[s.cur] : null;
  const hx = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
  const explain = s.phase === 1
    ? `Instruksjonen ${cur.op} ligger i instruksjonsregisteret (IR), og PC peker allerede på neste adresse (${s.pc}). Nå dekodes den: ${cur.asm}.`
    : s.phase === 2
      ? `Utfør: ${cur.txt}`
      : s.cur == null ? 'Trykk «Neste fase» for å hente første instruksjon fra flash på adressen i PC.' : 'Instruksjonen er utført. Neste steg henter instruksjonen PC peker på.';
  return (
    <Frame title="Instruksjonssyklusen" note="Forenklet. AVR har en to-trinns pipeline: neste instruksjon hentes mens den forrige utføres, så de fleste instruksjoner tar én klokkesyklus.">
      <div className="isa">
        <ol className="isa-prog">
          {PROG.map((p) => (
            <li key={p.adr} className={`${s.cur === p.adr ? 'cur' : ''}${s.pc === p.adr && s.phase === 0 ? ' next' : ''}`}>
              <span className="mono">{p.adr.toString(16).padStart(4, '0')}</span> <span className="mono">{p.op}</span> <span className="mono">{p.asm}</span>
            </li>
          ))}
        </ol>
        <div>
          <div className="isa-phases">{PHASES.map((ph, i) => <span key={ph} className={`isa-phase${(s.phase === 0 ? (s.cur == null ? -1 : 2) : s.phase - 1) === i ? ' on' : ''}`}>{ph}</span>)}</div>
          <Stats>
            <Stat label="PC" value={s.pc} /><Stat label="IR" value={s.ir || '–'} />
            <Stat label="r16" value={hx(s.r16)} /><Stat label="r17" value={hx(s.r17)} />
            <Stat label="DDRB" value={hx(s.DDRB)} /><Stat label="PORTB" value={hx(s.PORTB)} tone="accent" />
          </Stats>
          <p aria-live="polite">{explain}</p>
          <div className="row-gap">
            <button type="button" className="btn btn-primary" onClick={step}>Neste fase</button>
            <button type="button" className="btn btn-ghost" onClick={() => setS(init)}>Start på nytt</button>
          </div>
        </div>
      </div>
    </Frame>
  );
}

// ---------------- Regulatorer ----------------
export function Regulator({ config }) {
  const type = config.type || 'buck';
  if (type === 'lineaer') return <Linear />;
  return <Switcher boost={type === 'boost'} />;
}

function Linear() {
  const [vin, setVin] = useState(12);
  const [il, setIl] = useState(0.3);
  const iq = 0.005, vout = 5;
  const p = (vin - vout) * il + vin * iq;
  const eta = (vout * il) / (vin * (il + iq));
  return (
    <Frame title="Lineær regulator (LM7805)" note="Pass-elementet tar opp spenningsforskjellen som varme. Virkningsgraden er omtrent V_OUT / V_IN uansett last. LM7805 trenger ca. 2 V dropout.">
      <Controls>
        <Slider label="V_IN" min={5} max={20} step={0.5} value={vin} onChange={setVin} unit="V" format={(v) => fmtNum(v, 1)} />
        <Slider label="Laststrøm" min={0.05} max={1} step={0.05} value={il} onChange={setIl} unit="A" format={(v) => fmtNum(v, 2)} />
      </Controls>
      <Stats>
        <Stat label="V_OUT" value={vin >= 7 ? '5 V' : 'Under dropout'} tone={vin >= 7 ? undefined : 'bad'} />
        <Stat label="Effekttap" value={`${fmtNum(p, 2)} W`} tone={p > 1.5 ? 'warn' : undefined} />
        <Stat label="Virkningsgrad" value={`${fmtNum(eta * 100, 0)} %`} />
      </Stats>
      <p className="formula">P = (V<sub>IN</sub> − V<sub>OUT</sub>)·I<sub>L</sub> + V<sub>IN</sub>·I<sub>GND</sub> med I<sub>GND</sub> ≈ 5 mA</p>
      {p > 1.5 && <p className="warn">Over ca. 1,5 W blir en TO-220-pakke uten kjøleribbe svært varm.</p>}
    </Frame>
  );
}

function Switcher({ boost }) {
  const [vin, setVin] = useState(boost ? 3 : 12);
  const [d, setD] = useState(boost ? 0.4 : 0.42);
  const [on, setOn] = useState(true);
  const vout = boost ? vin / (1 - d) : vin * d;
  // Strømløp: ON/OFF for buck og boost.
  const path = boost
    ? on ? 'M60 70 H260 V170' : 'M60 70 H340 H520 V170'
    : on ? 'M60 70 H200 H520 V170' : 'M260 170 V70 H520 V170';
  return (
    <Frame title={boost ? 'Boost-regulator' : 'Buck-regulator'} note={boost
      ? 'Bryter på: spolen lades fra V_IN, og kondensatoren holder utgangen. Bryter av: spolens spenning legges i serie med V_IN, slik at strømmen går gjennom dioden til utgangen. Det gir V_OUT > V_IN.'
      : 'Bryter på: strøm fra V_IN gjennom spolen til lasten, og spolen lades. Bryter av: spolen holder strømmen ved like gjennom dioden (frihjul). Middelverdien gir V_OUT = D·V_IN.'}>
      <Controls>
        <Slider label="V_IN" min={boost ? 1.5 : 6} max={boost ? 6 : 24} step={0.5} value={vin} onChange={setVin} unit="V" format={(v) => fmtNum(v, 1)} />
        <Slider label="Duty cycle D" min={0.05} max={boost ? 0.85 : 0.95} step={0.01} value={d} onChange={setD} format={(v) => `${Math.round(v * 100)} %`} />
        <Choice label="Bryteren" value={on} onChange={setOn} options={[{ value: true, label: 'På' }, { value: false, label: 'Av' }]} />
      </Controls>
      <svg viewBox="0 0 630 200" className="wdiagram">
        <text x="10" y="74" className="wd-s">V_IN</text>
        {boost ? (
          <>
            <path d="M60 70 H140 M220 70 H340 M400 70 H560 M260 70 V120 M260 150 V180 M520 70 V120 M520 150 V180 M260 180 H560" className="wd-link" />
            <path d={path} className="wd-current" />
            <rect x="140" y="58" width="80" height="24" rx="4" className="wd-part" /><text x="180" y="74" textAnchor="middle" className="wd-s">L</text>
            <rect x="240" y="120" width="40" height="30" rx="4" className={`wd-part${on ? ' act' : ''}`} /><text x="290" y="140" className="wd-s">S</text>
            <rect x="340" y="58" width="60" height="24" rx="4" className={`wd-part${!on ? ' act' : ''}`} /><text x="370" y="74" textAnchor="middle" className="wd-s">D</text>
          </>
        ) : (
          <>
            <path d="M60 70 H140 M200 70 H340 M420 70 H560 M260 70 V120 M260 150 V180 M520 70 V120 M520 150 V180 M260 180 H560" className="wd-link" />
            <path d={path} className="wd-current" />
            <rect x="140" y="58" width="60" height="24" rx="4" className={`wd-part${on ? ' act' : ''}`} /><text x="170" y="74" textAnchor="middle" className="wd-s">S</text>
            <rect x="240" y="120" width="40" height="30" rx="4" className={`wd-part${!on ? ' act' : ''}`} /><text x="290" y="140" className="wd-s">D</text>
            <rect x="340" y="58" width="80" height="24" rx="4" className="wd-part" /><text x="380" y="74" textAnchor="middle" className="wd-s">L</text>
          </>
        )}
        <rect x="500" y="120" width="40" height="30" rx="4" className="wd-part" /><text x="548" y="140" className="wd-s">C + last</text>
        <text x="566" y="74" className="wd-s">V_OUT</text>
      </svg>
      <Stats>
        <Stat label="V_OUT (ideell)" value={`${fmtNum(vout, 2)} V`} tone="accent" />
        <Stat label="Formel" value={boost ? 'V_IN / (1 − D)' : 'D · V_IN'} />
      </Stats>
    </Frame>
  );
}
