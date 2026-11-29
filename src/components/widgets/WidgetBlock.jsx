import { lazy, Suspense, Component } from 'react';

const WidgetRenderer = lazy(() => import('./registry.jsx'));

class Boundary extends Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  render() {
    if (this.state.err) return <p className="warn">Komponenten kunne ikke vises: {String(this.state.err.message || this.state.err)}</p>;
    return this.props.children;
  }
}

export function parseSpec(spec) {
  const [name, ...rest] = spec.split('\n');
  const config = {};
  for (const line of rest) {
    const m = line.match(/^\s*([\w-]+)\s*:\s*(.*)$/);
    if (m) config[m[1]] = m[2].trim();
  }
  return { name: name.trim(), config };
}

export default function WidgetBlock({ spec }) {
  const { name, config } = parseSpec(spec);
  return (
    <Boundary>
      <Suspense fallback={<div className="widget widget-loading">Laster interaktiv figur …</div>}>
        <WidgetRenderer name={name} config={config} />
      </Suspense>
    </Boundary>
  );
}
