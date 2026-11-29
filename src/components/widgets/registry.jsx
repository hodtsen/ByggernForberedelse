import { SystemDiagram, LedKalk, WiredAnd, BitKalk, InstruksjonsSyklus, Regulator } from './basic.jsx';
import { Xmem, Minnekart, Interrupt, Timer } from './bus.jsx';
import { Adc, PwmRc, Encoder, HBro } from './analog.jsx';
import { Spi, I2c, Uart } from './serial.jsx';
import { CanFrame, CanArb, CanStuff, CanFeil, CanBitTiming } from './can.jsx';

export const WIDGETS = {
  systemdiagram: SystemDiagram, ledkalk: LedKalk, wiredand: WiredAnd, bitkalk: BitKalk,
  instruksjonssyklus: InstruksjonsSyklus, regulator: Regulator,
  xmem: Xmem, minnekart: Minnekart, interrupt: Interrupt, timer: Timer,
  adc: Adc, pwmrc: PwmRc, encoder: Encoder, hbro: HBro,
  spi: Spi, i2c: I2c, uart: Uart,
  canframe: CanFrame, canarb: CanArb, canstuff: CanStuff, canfeil: CanFeil, canbittiming: CanBitTiming,
};

export default function WidgetRenderer({ name, config }) {
  const W = WIDGETS[name];
  if (!W) return <p className="warn">Ukjent komponent «{name}».</p>;
  return <W config={config} />;
}
