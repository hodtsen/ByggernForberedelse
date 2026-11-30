import { memo, lazy, Suspense } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Link } from 'react-router-dom';
import { remarkCallouts, remarkDisplayMath, remarkHeadingIds, remarkActiveLow } from '../lib/remark.js';
import CodeBlock from './CodeBlock.jsx';
import QuizBlock from './quiz/QuizBlock.jsx';
import WidgetBlock from './widgets/WidgetBlock.jsx';

function textOf(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value;
  return (node.children || []).map(textOf).join('');
}

function Pre({ node, children }) {
  const code = node?.children?.[0];
  const cls = code?.properties?.className || [];
  const lang = (cls.find((c) => String(c).startsWith('language-')) || '').replace('language-', '');
  const value = textOf(code).replace(/\n$/, '');
  if (lang === 'quiz') return <QuizBlock spec={value} />;
  if (lang === 'widget') return <WidgetBlock spec={value} />;
  if (lang === 'math') return <pre>{children}</pre>;
  return <CodeBlock code={value} lang={lang} />;
}

function A({ href = '', children, ...rest }) {
  if (href.startsWith('/')) return <Link to={href}>{children}</Link>;
  if (href.startsWith('#')) return <a href={href} onClick={(e) => { e.preventDefault(); document.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView({ behavior: 'smooth' }); }}>{children}</a>;
  return <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;
}

const components = {
  pre: Pre,
  a: A,
  table: ({ children }) => <div className="table-wrap"><table>{children}</table></div>,
};

const remarkPlugins = [remarkGfm, remarkMath, remarkDisplayMath, remarkCallouts, remarkHeadingIds, remarkActiveLow];
const rehypePlugins = [[rehypeKatex, { throwOnError: false, strict: false }]];
const inlineRemark = [remarkGfm, remarkMath, remarkDisplayMath, remarkActiveLow];

function Markdown({ children, inline = false, className }) {
  if (inline) {
    return (
      <span className={className}>
        <ReactMarkdown remarkPlugins={inlineRemark} rehypePlugins={rehypePlugins}
          components={{ a: A, p: ({ children: c }) => <>{c}</>, pre: Pre, table: components.table }}>
          {String(children ?? '')}
        </ReactMarkdown>
      </span>
    );
  }
  return (
    <div className={className ? `prose ${className}` : 'prose'}>
      <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} components={components}>
        {String(children ?? '')}
      </ReactMarkdown>
    </div>
  );
}

export default memo(Markdown);

// Kort markdown (forklaringer, spørsmålstekst) uten overskrifts-IDer.
export const Md = memo(function Md({ children, className }) {
  return (
    <div className={className ? `prose prose-small ${className}` : 'prose prose-small'}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath, remarkDisplayMath, remarkCallouts, remarkActiveLow]} rehypePlugins={rehypePlugins} components={components}>
        {String(children ?? '')}
      </ReactMarkdown>
    </div>
  );
});

// Inline (én linje, uten <p>)
export const MdInline = memo(function MdInline({ children }) {
  return (
    <ReactMarkdown remarkPlugins={inlineRemark} rehypePlugins={rehypePlugins} components={{ a: A, p: ({ children: c }) => <>{c}</> }}>
      {String(children ?? '')}
    </ReactMarkdown>
  );
});
