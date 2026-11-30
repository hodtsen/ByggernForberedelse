import { visit } from 'unist-util-visit';
import { toString } from 'mdast-util-to-string';
import { makeSlugger } from './slug.js';

export const CALLOUT_NAMES = {
  MAL: 'Læringsmål', LAB: 'I labben', EKSAMEN: 'Eksamen', OBS: 'Vær obs på', FORMEL: 'Formel',
  DEF: 'Definisjon', TIPS: 'Tips', EKSTRA: 'Fordypning', SUPPLEMENT: 'Supplement', KILDE: 'Kilde',
};

// > [!TYPE] Tittel  →  <aside class="callout callout-type">
export function remarkCallouts() {
  return (tree) => {
    visit(tree, 'blockquote', (node) => {
      const first = node.children[0];
      if (!first || first.type !== 'paragraph') return;
      const t0 = first.children[0];
      if (!t0 || t0.type !== 'text') return;
      const m = t0.value.match(/^\[!(\w+)\][ \t]*/);
      if (!m) return;
      const type = m[1].toUpperCase();
      t0.value = t0.value.slice(m[0].length);
      const titleNodes = [];
      const rest = [];
      let done = false;
      for (const c of first.children) {
        if (done) { rest.push(c); continue; }
        if (c.type === 'text' && c.value.includes('\n')) {
          const i = c.value.indexOf('\n');
          if (c.value.slice(0, i)) titleNodes.push({ type: 'text', value: c.value.slice(0, i) });
          if (c.value.slice(i + 1)) rest.push({ type: 'text', value: c.value.slice(i + 1) });
          done = true;
        } else if (c.type === 'break') {
          done = true;
        } else {
          titleNodes.push(c);
        }
      }
      const hasTitle = titleNodes.some((n) => toString(n).trim());
      const title = {
        type: 'paragraph',
        children: hasTitle ? titleNodes : [{ type: 'text', value: CALLOUT_NAMES[type] || type }],
        data: { hName: 'div', hProperties: { className: ['callout-title'] } },
      };
      const kids = [title];
      if (rest.some((n) => toString(n).trim() || n.type !== 'text')) kids.push({ type: 'paragraph', children: rest });
      node.children = [...kids, ...node.children.slice(1)];
      node.data = { hName: 'aside', hProperties: { className: ['callout', `callout-${type.toLowerCase()}`], 'data-type': type } };
    });
  };
}

// $$…$$ alene på en linje skal vises som blokkformel.
export function remarkDisplayMath() {
  return (tree, file) => {
    const src = String(file.value || '');
    visit(tree, 'paragraph', (node, index, parent) => {
      if (!parent || node.children.length !== 1) return;
      const c = node.children[0];
      if (c.type !== 'inlineMath' || !c.position) return;
      const raw = src.slice(c.position.start.offset, c.position.end.offset);
      if (!raw.startsWith('$$')) return;
      parent.children[index] = { type: 'math', value: c.value, data: { hName: 'div', hProperties: { className: ['math', 'math-display'] }, hChildren: [{ type: 'text', value: c.value }] } };
    });
  };
}

// Samme slugs som i byggesteget (vite.config.js): bare overskrifter på toppnivå.
export function remarkHeadingIds() {
  return (tree) => {
    const slug = makeSlugger();
    for (const node of tree.children) {
      if (node.type === 'heading') {
        node.data = node.data || {};
        node.data.hProperties = { ...(node.data.hProperties || {}), id: slug(toString(node)) };
      }
    }
  };
}

// Aktiv-lave signaler skrives /SS, /WR osv. i kildeteksten og vises med strek over (S̅S̅).
// Gjelder bare vanlig tekst, ikke kode eller formler. Krever at skråstreken ikke står inne i et ord (PB4/SS, TX/RX).
const ACTIVE_LOW = /(^|[^\w/])\/(SS|CS|WR|RD|INT|OE|WE|CE|RESET|RST|IRQ|EN|CS_[A-Z0-9]+)(?![\w])/g;
export function remarkActiveLow() {
  return (tree) => {
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || index == null || !ACTIVE_LOW.test(node.value)) return undefined;
      ACTIVE_LOW.lastIndex = 0;
      const out = [];
      let last = 0;
      for (const m of node.value.matchAll(ACTIVE_LOW)) {
        const start = m.index + m[1].length;
        if (start > last) out.push({ type: 'text', value: node.value.slice(last, start) });
        out.push({ type: 'activeLow', data: { hName: 'span', hProperties: { className: ['ovl'], title: 'Aktiv lav' } }, children: [{ type: 'text', value: m[2] }] });
        last = start + 1 + m[2].length;
      }
      if (last < node.value.length) out.push({ type: 'text', value: node.value.slice(last) });
      parent.children.splice(index, 1, ...out);
      return index + out.length;
    });
  };
}
