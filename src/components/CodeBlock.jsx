import { useMemo, useState } from 'react';
import hljs from 'highlight.js/lib/core';
import c from 'highlight.js/lib/languages/c';

hljs.registerLanguage('c', c);

export function highlightC(code) {
  return hljs.highlight(code, { language: 'c', ignoreIllegals: true }).value;
}

export default function CodeBlock({ code, lang, title }) {
  const [copied, setCopied] = useState(false);
  const html = useMemo(() => (lang === 'c' ? highlightC(code) : null), [code, lang]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ingen tilgang */ }
  };
  return (
    <div className={`codeblock ${lang === 'c' ? 'codeblock-c' : 'codeblock-plain'}`}>
      <div className="codeblock-bar">
        <span>{title || (lang === 'c' ? 'C' : 'Tekst')}</span>
        <button type="button" className="btn-ghost btn-xs" onClick={copy}>{copied ? 'Kopiert' : 'Kopier'}</button>
      </div>
      <pre>{html ? <code className="hljs" dangerouslySetInnerHTML={{ __html: html }} /> : <code>{code}</code>}</pre>
    </div>
  );
}
