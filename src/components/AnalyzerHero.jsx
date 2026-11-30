// Logikkanalysator-stripe: SPI-overføring av «BYGGERN», med protokolldekoding slik labskopene viser den.
const WORD = 'BYGGERN';
const BIT = 16;          // px per bit
const X0 = 70;           // plass til kanalnavn

function build() {
  const bytes = WORD.split('').map((c) => c.charCodeAt(0));
  const gap = 18;
  let x = X0 + 10;
  let sck = `M${X0} 62`, mosi = '', miso = '';
  const pills = [];
  let lastMosi = null;
  bytes.forEach((b, bi) => {
    const start = x;
    for (let i = 7; i >= 0; i--) {
      const bit = (b >> i) & 1;
      const y = bit ? 98 : 118;
      if (lastMosi === null) mosi += `M${x} ${y}`; else mosi += ` L${x} ${lastMosi} L${x} ${y}`;
      mosi += ` L${x + BIT} ${y}`;
      lastMosi = y;
      sck += ` L${x + BIT / 2} 62 L${x + BIT / 2} 42 L${x + BIT} 42 L${x + BIT} 62`;
      x += BIT;
    }
    pills.push({ x: start, w: x - start, hex: b.toString(16).toUpperCase(), ch: WORD[bi] });
    sck += ` L${x + gap} 62`;
    mosi += ` L${x + gap} ${lastMosi}`;
    x += gap;
  });
  miso = `M${X0} 136 L${X0 + 6} 136 L${X0 + 6} 150 L${x - 4} 150 L${x - 4} 136 L${x + 6} 136`;
  return { sck, mosi, miso, pills, w: x + 12 };
}

const G = build();

export default function AnalyzerHero() {
  return (
    <div className="analyzer" aria-hidden="true">
      <svg viewBox={`0 0 ${G.w} 170`} preserveAspectRatio="xMinYMid meet">
        <g className="an-grid">
          {Array.from({ length: Math.floor((G.w - X0) / 32) }, (_, i) => <line key={i} x1={X0 + i * 32} y1="8" x2={X0 + i * 32} y2="162" />)}
        </g>
        <text x="8" y="56" className="an-name">SCK</text>
        <text x="8" y="112" className="an-name">MOSI</text>
        <text x="8" y="147" className="an-name"><tspan className="ovl">SS</tspan></text>
        <path d={G.sck} pathLength="1" className="an-trace an-sck" />
        <path d={G.mosi} pathLength="1" className="an-trace an-mosi" />
        <path d={G.miso} pathLength="1" className="an-trace an-ss" />
        {G.pills.map((p, i) => (
          <g key={i} className="an-pill" style={{ animationDelay: `${0.45 + i * 0.16}s` }}>
            <rect x={p.x} y="8" width={p.w} height="22" rx="4" />
            <text x={p.x + 8} y="23" className="an-hex">0x{p.hex}</text>
            <text x={p.x + p.w - 8} y="23" textAnchor="end" className="an-ch">{p.ch}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
