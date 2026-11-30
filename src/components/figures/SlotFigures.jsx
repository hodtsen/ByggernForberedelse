// SVG-figurer for «plasser i figur»-oppgaver. Hver luke tegnes som en boks med nummer.
// Etiketten brukeren har valgt vises i boksen. Ledninger og faste deler er en del av figuren.

const W = 'var(--fig-wire)';

function Wire({ d, dashed }) {
  return <path d={d} fill="none" stroke={W} strokeWidth="2" strokeDasharray={dashed ? '5 4' : undefined} />;
}
function Arrow({ d }) {
  return <path d={d} fill="none" stroke={W} strokeWidth="2" markerEnd="url(#fig-arrow)" />;
}
function Label({ x, y, children, anchor = 'start', size = 12 }) {
  return <text x={x} y={y} fontSize={size} textAnchor={anchor} className="fig-label">{children}</text>;
}
function Fixed({ x, y, w, h, children }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="4" className="fig-fixed" />
      <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" fontSize="12" className="fig-fixed-text">{children}</text>
    </g>
  );
}
function Ground({ x, y }) {
  return (
    <g stroke={W} strokeWidth="2">
      <line x1={x - 12} y1={y} x2={x + 12} y2={y} />
      <line x1={x - 7} y1={y + 5} x2={x + 7} y2={y + 5} />
      <line x1={x - 3} y1={y + 10} x2={x + 3} y2={y + 10} />
    </g>
  );
}
function Dot({ x, y }) { return <circle cx={x} cy={y} r="3.5" fill={W} />; }

function makeSlot(numbers, assigned, marks, active, onPick) {
  return function Slot(id, x, y, w, h) {
    const n = numbers[id];
    const text = assigned[id];
    const mark = marks[id];
    const cls = ['fig-slot', text ? 'filled' : '', mark ? `mark-${mark}` : '', active === id ? 'active' : ''].join(' ');
    return (
      <g key={id} className={cls} onClick={onPick ? () => onPick(id) : undefined} role={onPick ? 'button' : undefined}
        tabIndex={onPick ? 0 : undefined} aria-label={`Luke ${n}${text ? `: ${text}` : ''}`}
        onKeyDown={onPick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(id); } } : undefined}>
        <rect x={x} y={y} width={w} height={h} rx="5" />
        <circle cx={x} cy={y} r="10" className="fig-slot-badge" />
        <text x={x} y={y + 4} textAnchor="middle" fontSize="11" className="fig-slot-num">{n}</text>
        <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" fontSize={text && text.length > 18 ? 10.5 : 12} className="fig-slot-text">
          {text || '?'}
        </text>
      </g>
    );
  };
}

function Buck({ S }) {
  return (
    <svg viewBox="0 0 660 290" className="fig">
      <Defs />
      <Wire d="M110 77 H150 M250 77 H360 M460 77 H600" />
      <Dot x={300} y={77} /><Dot x={500} y={77} />
      <Wire d="M300 77 V140 M300 194 V250 M500 77 V140 M500 194 V250 M300 250 H600 M600 77 V140 M600 194 V250" />
      <Arrow d="M200 160 V96" />
      <Ground x={450} y={252} />
      <Fixed x={565} y={140} w={70} h={54}>Last</Fixed>
      <Label x={262} y={64}>svitsjnode</Label>
      {S('vin', 10, 60, 100, 34)}
      {S('sw', 150, 60, 100, 34)}
      {S('pwm', 110, 165, 120, 34)}
      {S('d', 245, 140, 110, 54)}
      {S('l', 360, 60, 100, 34)}
      {S('c', 445, 140, 110, 54)}
      {S('vout', 520, 18, 100, 34)}
      <Wire d="M570 52 V77" />
    </svg>
  );
}

function Boost({ S }) {
  return (
    <svg viewBox="0 0 660 290" className="fig">
      <Defs />
      <Wire d="M110 77 H140 M240 77 H340 M440 77 H600" />
      <Dot x={300} y={77} /><Dot x={500} y={77} />
      <Wire d="M300 77 V140 M300 194 V250 M500 77 V140 M500 194 V250 M300 250 H600 M600 77 V140 M600 194 V250" />
      <Arrow d="M230 167 H245" />
      <Ground x={450} y={252} />
      <Fixed x={565} y={140} w={70} h={54}>Last</Fixed>
      <Label x={250} y={64}>svitsjnode</Label>
      {S('vin', 10, 60, 100, 34)}
      {S('l', 140, 60, 100, 34)}
      {S('sw', 245, 140, 110, 54)}
      {S('pwm', 100, 150, 130, 34)}
      {S('d', 340, 60, 100, 34)}
      {S('c', 445, 140, 110, 54)}
      {S('vout', 520, 18, 100, 34)}
      <Wire d="M570 52 V77" />
    </svg>
  );
}

function Lm7805({ S }) {
  return (
    <svg viewBox="0 0 600 270" className="fig">
      <Defs />
      <Wire d="M95 70 H230 M350 70 H520 M290 110 V225 M130 70 V130 M130 184 V225 M450 70 V130 M450 184 V225 M130 225 H450" />
      <Dot x={130} y={70} /><Dot x={450} y={70} /><Dot x={290} y={225} />
      <Ground x={290} y={227} />
      <Fixed x={5} y={53} w={90} h={34}>V_IN 8–12 V</Fixed>
      <Label x={222} y={62} anchor="end">1</Label>
      <Label x={358} y={62}>3</Label>
      <Label x={296} y={126}>2</Label>
      {S('reg', 230, 40, 120, 70)}
      {S('cin', 75, 130, 110, 54)}
      {S('cout', 395, 130, 110, 54)}
      {S('vout', 490, 18, 100, 34)}
      <Wire d="M520 52 V70" />
    </svg>
  );
}

function I2c({ S }) {
  return (
    <svg viewBox="0 0 745 290" className="fig">
      <Defs />
      <Label x={20} y={22}>V_DD</Label>
      <Wire d="M20 30 H160 M50 30 V44 M130 30 V44 M50 80 V130 M130 80 V160" />
      <Wire d="M50 130 H620 M50 160 H620" />
      <Dot x={50} y={130} /><Dot x={130} y={160} />
      {[190, 370, 550].map((x) => (
        <g key={x}>
          <Wire d={`M${x + 30} 130 V220 M${x + 60} 160 V220`} />
          <Dot x={x + 30} y={130} /><Dot x={x + 60} y={160} />
        </g>
      ))}
      {S('rp', 20, 44, 140, 36)}
      {S('m', 190, 220, 120, 50)}
      {S('s1', 370, 220, 120, 50)}
      {S('s2', 550, 220, 120, 50)}
      {S('lines', 630, 127, 105, 36)}
    </svg>
  );
}

function Node1({ S }) {
  return (
    <svg viewBox="0 0 780 500" className="fig fig-wide">
      <Defs />
      <rect x="398" y="212" width="372" height="278" rx="8" className="fig-group" />
      <Label x={410} y={233}>User-I/O board</Label>
      <Fixed x={10} y={20} w={100} h={34}>8–12 V inn</Fixed>
      <Fixed x={10} y={270} w={120} h={34}>PC (DB9)</Fixed>
      <Fixed x={160} y={450} w={160} h={34}>CAN-buss (CANH/CANL)</Fixed>
      <Arrow d="M110 37 H146" />
      <Arrow d="M220 60 V146" /><Label x={226} y={108}>5 V</Label>
      <Wire d="M120 198 H160" /><Label x={124} y={191}>UART</Label>
      <Arrow d="M65 221 V266" />
      <Arrow d="M320 165 H345 V52 H376" /><Label x={339} y={110} anchor="end">AD0–7, ALE</Label>
      <Arrow d="M320 185 H362 V132 H376" /><Label x={366} y={172}>A8–A11</Label>
      <Arrow d="M510 52 H576" /><Label x={520} y={45}>A0–7</Label>
      <Arrow d="M510 132 H576 M545 132 V62 H576" /><Label x={516} y={125}><tspan className="ovl">CS</tspan></Label>
      <Wire d="M345 52 V16 H735 V120" dashed /><Arrow d="M650 16 V26" /><Arrow d="M735 120 H724" />
      <Label x={420} y={12}>D0–7 (data)</Label>
      <Arrow d="M240 250 V296" /><Label x={246} y={276}>SPI</Label>
      <Arrow d="M240 346 V371" />
      <Arrow d="M240 421 V446" />
      <Arrow d="M320 225 H385 V278 H416" /><Label x={326} y={218}>SPI</Label>
      <Arrow d="M385 240 H675 V251" />
      <Arrow d="M495 400 V305" />
      <Arrow d="M750 423 H768 V185 H650 V158" /><Label x={690} y={180}>analog</Label>
      {S('reg', 146, 14, 150, 46)}
      {S('rs232', 10, 175, 110, 46)}
      {S('mcu', 160, 150, 160, 100)}
      {S('latch', 380, 30, 130, 44)}
      {S('cs', 380, 110, 130, 44)}
      {S('sram', 580, 30, 140, 44)}
      {S('adc', 580, 110, 140, 44)}
      {S('canctrl', 160, 300, 160, 46)}
      {S('cantrx', 160, 375, 160, 46)}
      {S('iomcu', 420, 255, 150, 46)}
      {S('oled', 600, 255, 150, 46)}
      {S('btn', 420, 400, 150, 46)}
      {S('joy', 600, 400, 150, 46)}
    </svg>
  );
}

function Node2({ S }) {
  return (
    <svg viewBox="0 0 785 370" className="fig fig-wide">
      <Defs />
      <rect x="15" y="10" width="675" height="350" rx="8" className="fig-group" />
      <Label x={26} y={30}>Arduino Due + Motor Shield v26</Label>
      <Fixed x={40} y={300} w={150} h={34}>PC (USB)</Fixed>
      <Fixed x={700} y={35} w={80} h={34}>CAN-buss</Fixed>
      <Fixed x={700} y={110} w={80} h={34}>DC-motor</Fixed>
      <Fixed x={700} y={200} w={80} h={34}>Encoder</Fixed>
      <Fixed x={700} y={290} w={80} h={34}>Servo</Fixed>
      <Wire d="M190 212 H230" /><Label x={194} y={205}>UART</Label>
      <Arrow d="M115 234 V296" />
      <Wire d="M300 74 V100" />
      <Arrow d="M370 52 H696" />
      <Arrow d="M370 127 H391" /><Arrow d="M525 127 H546" /><Arrow d="M680 127 H696" />
      <Arrow d="M700 217 H684" /><Arrow d="M550 217 H529" /><Arrow d="M395 217 H374" />
      <Arrow d="M370 307 H391" /><Arrow d="M525 307 H546" /><Arrow d="M680 307 H696" />
      {S('usb', 40, 190, 150, 44)}
      {S('cantrx', 230, 30, 140, 44)}
      {S('mcu', 230, 100, 140, 230)}
      {S('sig_drv', 395, 110, 130, 34)}
      {S('drv', 550, 105, 130, 44)}
      {S('sig_enc', 395, 200, 130, 34)}
      {S('encconn', 550, 195, 130, 44)}
      {S('sig_servo', 395, 290, 130, 34)}
      {S('servoconn', 550, 285, 130, 44)}
    </svg>
  );
}

function Defs() {
  return (
    <defs>
      <marker id="fig-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill="var(--fig-wire)" />
      </marker>
    </defs>
  );
}

const FIGS = { buck: Buck, boost: Boost, lm7805: Lm7805, i2c: I2c, node1: Node1, node2: Node2 };

export default function SlotFigure({ figur, luker, assigned = {}, marks = {}, active, onPick }) {
  const Fig = FIGS[figur];
  if (!Fig) return <p className="muted">Figuren «{figur}» finnes ikke.</p>;
  const numbers = Object.fromEntries(luker.map((l, i) => [l.id, i + 1]));
  const S = makeSlot(numbers, assigned, marks, active, onPick);
  return <div className="fig-wrap"><Fig S={S} /></div>;
}
