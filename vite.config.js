import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { toString } from 'mdast-util-to-string';
import { makeSlugger } from './src/lib/slug.js';

const CONTENT = path.resolve(__dirname, 'src/content');
const VIRTUAL = 'virtual:content';

function readMd(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?/);
  const meta = m ? parseYaml(m[1]) : {};
  const body = m ? raw.slice(m[0].length) : raw;
  return { meta, body };
}

const mdParser = unified().use(remarkParse).use(remarkGfm).use(remarkMath);

// Overskrifter (TOC) og søkeseksjoner fra markdown. Slugs må matche remark-pluginen i nettleseren.
function analyse(body) {
  const tree = mdParser.parse(body);
  const slug = makeSlugger();
  const toc = [];
  const sections = [];
  let cur = { heading: null, id: null, text: [] };
  const flush = () => {
    const text = cur.text.join(' ').replace(/\s+/g, ' ').trim();
    if (text || cur.heading) sections.push({ heading: cur.heading, id: cur.id, text });
  };
  for (const node of tree.children) {
    if (node.type === 'heading') {
      const text = toString(node);
      const id = slug(text);
      if (node.depth === 2 || node.depth === 3) toc.push({ depth: node.depth, text, id });
      if (node.depth <= 3) { flush(); cur = { heading: text, id, text: [] }; continue; }
      cur.text.push(text);
    } else if (node.type === 'code') {
      if (node.lang !== 'quiz' && node.lang !== 'widget') cur.text.push(node.value);
    } else {
      cur.text.push(toString(node).replace(/\[!\w+\]/g, ''));
    }
  }
  flush();
  return { toc, sections };
}

function loadYamlDir(dir) {
  return fs.readdirSync(dir).filter((f) => f.endsWith('.yaml')).sort()
    .map((f) => ({ file: f, data: parseYaml(fs.readFileSync(path.join(dir, f), 'utf8')) }));
}

function buildContent() {
  const chapters = [];
  const search = [];
  for (const del of ['teori', 'lab']) {
    for (const f of fs.readdirSync(path.join(CONTENT, del)).filter((x) => x.endsWith('.md'))) {
      const { meta, body } = readMd(path.join(CONTENT, del, f));
      const { toc, sections } = analyse(body);
      chapters.push({ ...meta, toc, body });
      for (const s of sections) {
        search.push({
          id: `${meta.id}#${s.id || ''}`, kind: del, ref: meta.id, anchor: s.id,
          title: s.heading ? `${meta.id} ${meta.tittel} – ${s.heading}` : `${meta.id} ${meta.tittel}`,
          text: s.text.slice(0, 4000),
        });
      }
    }
  }
  chapters.sort((a, b) => (a.del === b.del ? a.nr - b.nr : a.del === 'teori' ? -1 : 1));

  const quiz = {};
  for (const { file, data } of loadYamlDir(path.join(CONTENT, 'quiz'))) {
    const key = file.replace('.yaml', '');
    quiz[key] = data;
    for (const q of data) {
      const t = (q.sporsmal || q.generator || '').replace(/[*`$]/g, '');
      search.push({ id: `quiz:${q.id}`, kind: 'quiz', ref: q.id, chapter: key, title: `${q.id}: ${t.slice(0, 110)}`, text: t });
    }
  }
  const kode = loadYamlDir(path.join(CONTENT, 'kode')).flatMap((x) => x.data);
  for (const k of kode) {
    search.push({ id: `kode:${k.id}`, kind: 'kode', ref: k.id, title: `${k.id} ${k.tittel}`, text: `${(k.tema || []).join(' ')} ${k.oppgave || ''}` });
  }
  const eksamen = loadYamlDir(path.join(CONTENT, 'eksamen')).map((x) => x.data);
  const dokumenter = parseYaml(fs.readFileSync(path.join(CONTENT, 'dokumenter.yaml'), 'utf8'));
  for (const d of dokumenter) {
    const sider = (d.sider || []).map((s) => s.tema).join(' ');
    search.push({ id: `dok:${d.id}`, kind: 'dok', ref: d.id, title: d.navn, text: `${d.beskrivelse || ''} ${sider}` });
  }
  const fm = readMd(path.join(CONTENT, 'formler.md'));
  const fa = analyse(fm.body);
  const formler = { ...fm.meta, body: fm.body, toc: fa.toc };
  for (const s of fa.sections) {
    if (s.heading) search.push({ id: `formler#${s.id}`, kind: 'formler', ref: 'formler', anchor: s.id, title: `Formelark – ${s.heading}`, text: s.text });
  }
  return { chapters, quiz, kode, eksamen, dokumenter, formler, search, bygget: new Date().toISOString() };
}

function contentPlugin() {
  const resolved = '\0' + VIRTUAL;
  return {
    name: 'byggern-content',
    resolveId(id) { if (id === VIRTUAL) return resolved; },
    load(id) {
      if (id !== resolved) return;
      const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
      for (const f of walk(CONTENT)) this.addWatchFile(f);
      const json = JSON.stringify(buildContent());
      return `export default JSON.parse(${JSON.stringify(json)});`;
    },
    handleHotUpdate(ctx) {
      if (ctx.file.startsWith(CONTENT)) {
        const mod = ctx.server.moduleGraph.getModuleById(resolved);
        if (mod) { ctx.server.moduleGraph.invalidateModule(mod); ctx.server.ws.send({ type: 'full-reload' }); }
        return [];
      }
    },
  };
}

export default defineConfig({
  base: '/ByggernForberedelse/',
  plugins: [react(), contentPlugin()],
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          markdown: ['react-markdown', 'remark-gfm', 'remark-math', 'rehype-katex', 'katex'],
        },
      },
    },
  },
});
