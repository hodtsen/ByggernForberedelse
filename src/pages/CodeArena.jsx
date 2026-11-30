import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { kode, MCU_NAMES, KODE_TYPE_NAMES } from '../lib/content.js';
import { useProgress } from '../lib/progress.js';

const STATUS = { ferdig: 'Ferdig', pabegynt: 'Påbegynt' };

export default function CodeArena() {
  const p = useProgress();
  const [sp, setSp] = useSearchParams();
  const type = sp.get('type') || '';
  const mcu = sp.get('mcu') || '';
  const tema = sp.get('tema') || '';
  const set = (k, v) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); setSp(n, { replace: true }); };
  const temaer = useMemo(() => [...new Set(kode.flatMap((k) => k.tema || []))].sort(), []);
  const list = kode.filter((k) => (!type || (k.type || 'skriv') === type) && (!mcu || k.mcu === mcu) && (!tema || (k.tema || []).includes(tema)));
  const done = kode.filter((k) => p.kode[k.id]?.status === 'ferdig').length;
  return (
    <div className="page">
      <header className="page-head">
        <h1>Kodearena</h1>
        <p className="lead">{kode.length} oppgaver i C for ATmega162 og SAM3X: skriv drivere, finn feilen og analyser kode. Alle fasitene er kompilert med avr-gcc og arm-none-eabi-gcc. Koden din kjøres ikke i nettleseren. Når du er ferdig, leser du den kommenterte fasiten og vurderer deg selv med rubrikken, slik eksamen rettes.</p>
        <p className="muted">{done} av {kode.length} er markert som ferdige.</p>
      </header>
      <div className="filters">
        <label>Type
          <select className="select" value={type} onChange={(e) => set('type', e.target.value)}>
            <option value="">Alle</option>{Object.entries(KODE_TYPE_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>MCU
          <select className="select" value={mcu} onChange={(e) => set('mcu', e.target.value)}>
            <option value="">Alle</option>{Object.entries(MCU_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>Tema
          <select className="select" value={tema} onChange={(e) => set('tema', e.target.value)}>
            <option value="">Alle</option>{temaer.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
      </div>
      <div className="table-wrap">
        <table className="code-table">
          <thead><tr><th>ID</th><th>Oppgave</th><th>Type</th><th>MCU</th><th>Nivå</th><th>Status</th></tr></thead>
          <tbody>
            {list.map((k) => {
              const st = p.kode[k.id]?.status;
              return (
                <tr key={k.id}>
                  <td className="mono">{k.id}</td>
                  <td><Link to={`/kode/${k.id}`}>{k.tittel}</Link></td>
                  <td>{KODE_TYPE_NAMES[k.type || 'skriv']}</td>
                  <td>{MCU_NAMES[k.mcu]}</td>
                  <td>{'●'.repeat(k.niva || 1)}<span className="dim">{'●'.repeat(3 - (k.niva || 1))}</span></td>
                  <td className={st === 'ferdig' ? 'ok-text' : 'muted'}>{STATUS[st] || '–'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
