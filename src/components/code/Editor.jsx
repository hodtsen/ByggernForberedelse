import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { EditorView } from '@codemirror/view';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';

const theme = EditorView.theme({
  '&': { backgroundColor: 'var(--code-bg)', color: 'var(--text)', fontSize: '14px' },
  '.cm-content': { fontFamily: 'var(--font-mono)', caretColor: 'var(--cyan)' },
  '.cm-gutters': { backgroundColor: 'var(--code-bg)', color: 'var(--faint)', border: 'none', borderRight: '1px solid var(--line)' },
  '.cm-activeLine': { backgroundColor: 'color-mix(in srgb, var(--cyan) 6%, transparent)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--muted)' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: 'color-mix(in srgb, var(--cyan) 24%, transparent) !important' },
  '.cm-cursor': { borderLeftColor: 'var(--cyan)' },
  '&.cm-focused': { outline: '2px solid var(--focus)', outlineOffset: '-2px' },
});

const hl = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.modifier], color: 'var(--tok-keyword)' },
  { tag: [t.typeName, t.standard(t.typeName)], color: 'var(--tok-type)' },
  { tag: [t.number, t.bool], color: 'var(--tok-number)' },
  { tag: [t.string, t.character], color: 'var(--tok-string)' },
  { tag: [t.comment, t.lineComment, t.blockComment], color: 'var(--tok-comment)', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: 'var(--tok-func)' },
  { tag: [t.processingInstruction, t.macroName], color: 'var(--tok-meta)' },
  { tag: [t.operator], color: 'var(--tok-op)' },
]);

export default function Editor({ value, onChange, readOnly = false, height = 'auto', minHeight = '220px', label }) {
  return (
    <div className="editor" aria-label={label}>
      <CodeMirror value={value} onChange={onChange} readOnly={readOnly} editable={!readOnly} height={height} minHeight={minHeight}
        theme="none" extensions={[cpp(), theme, syntaxHighlighting(hl), EditorView.lineWrapping]}
        basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: !readOnly, autocompletion: false, searchKeymap: true }} />
    </div>
  );
}
