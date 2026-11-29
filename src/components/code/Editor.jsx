import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { EditorView } from '@codemirror/view';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';

const theme = EditorView.theme({
  '&': { backgroundColor: 'var(--code-bg)', color: 'var(--text)', fontSize: '14px' },
  '.cm-content': { fontFamily: 'var(--font-mono)', caretColor: 'var(--cyan)' },
  '.cm-gutters': { backgroundColor: 'var(--code-bg)', color: 'var(--faint)', border: 'none', borderRight: '1px solid var(--line)' },
  '.cm-activeLine': { backgroundColor: 'rgba(69, 212, 240, 0.05)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--muted)' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: 'rgba(69, 212, 240, 0.22) !important' },
  '.cm-cursor': { borderLeftColor: 'var(--cyan)' },
  '&.cm-focused': { outline: '2px solid var(--focus)', outlineOffset: '-2px' },
}, { dark: true });

const hl = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.modifier], color: '#c4a7ff' },
  { tag: [t.typeName, t.standard(t.typeName)], color: '#62d5c4' },
  { tag: [t.number, t.bool], color: '#f0b54a' },
  { tag: [t.string, t.character], color: '#9fe08a' },
  { tag: [t.comment, t.lineComment, t.blockComment], color: '#7d8ca3', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#45d4f0' },
  { tag: [t.processingInstruction, t.macroName], color: '#f08a7e' },
  { tag: [t.operator], color: '#b9c6d8' },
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
