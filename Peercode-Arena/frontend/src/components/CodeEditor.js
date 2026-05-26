import React, { useState, useEffect } from 'react';

export default function CodeEditor({ code, onChange, language }) {
  const [MonacoEditor, setMonacoEditor] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    import('@monaco-editor/react')
      .then(mod => setMonacoEditor(() => mod.default))
      .catch(() => setFailed(true));
  }, []);

  if (failed || !MonacoEditor) {
    return (
      <div style={{ width: '100%', height: '100%', minHeight: 400, background: '#0d0d0d', display: 'flex', flexDirection: 'column' }}>
        {!failed && (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#404040', fontSize: 13, gap: 10 }}>
            <div style={{ width: 18, height: 18, border: '2px solid #333', borderTopColor: '#00d4aa', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
            Loading editor...
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
          </div>
        )}
        {failed && (
          <textarea
            value={code}
            onChange={e => onChange(e.target.value)}
            spellCheck={false}
            style={{
              flex: 1, width: '100%', minHeight: 400,
              background: '#0d0d0d', color: '#e0e0e0',
              border: 'none', outline: 'none', resize: 'none',
              padding: '16px', caretColor: '#00d4aa',
              fontFamily: "'JetBrains Mono', 'Fira Code', 'Courier New', monospace",
              fontSize: 14, lineHeight: 1.6,
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100%', minHeight: 400, background: '#0d0d0d' }}>
      <MonacoEditor
        height="100%"
        language={language === 'python' ? 'python' : 'javascript'}
        value={code}
        onChange={val => onChange(val || '')}
        theme="vs-dark"
        onMount={(editor, monaco) => {
          monaco.editor.defineTheme('arena-dark', {
            base: 'vs-dark', inherit: true, rules: [],
            colors: {
              'editor.background': '#0d0d0d',
              'editor.foreground': '#e0e0e0',
              'editor.lineHighlightBackground': '#1a1a1a',
              'editorCursor.foreground': '#00d4aa',
              'editorLineNumber.foreground': '#3a3a3a',
              'editorLineNumber.activeForeground': '#606060',
              'editor.selectionBackground': '#1976d240',
            }
          });
          monaco.editor.setTheme('arena-dark');
          editor.focus();
        }}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          lineHeight: 22,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
          padding: { top: 16, bottom: 16 },
          scrollbar: { verticalScrollbarSize: 6, horizontalScrollbarSize: 6 },
          renderLineHighlight: 'line',
          cursorBlinking: 'smooth',
        }}
      />
    </div>
  );
}