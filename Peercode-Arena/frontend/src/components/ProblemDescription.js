import React from 'react';

// Lightweight markdown-like renderer (no external deps)
export default function ProblemDescription({ text }) {
  if (!text) return null;

  const lines = text.split('\n');
  const elements = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code block
    if (line.trim().startsWith('```')) {
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      elements.push(
        <pre key={key++} style={{
          background: '#0d0d0d', border: '1px solid #2a2a2a',
          borderRadius: 8, padding: '14px 16px',
          fontFamily: 'var(--font-code)', fontSize: 13,
          color: '#c0c0c0', overflowX: 'auto', lineHeight: 1.6,
          margin: '10px 0',
        }}>
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      i++;
      continue;
    }

    // Heading **Bold**
    if (line.startsWith('**') && line.endsWith('**') && line.length > 4) {
      elements.push(
        <div key={key++} style={{ fontWeight: 700, color: '#fff', margin: '14px 0 6px', fontSize: 14 }}>
          {line.slice(2, -2)}
        </div>
      );
      i++;
      continue;
    }

    // Empty line
    if (line.trim() === '') {
      elements.push(<div key={key++} style={{ height: 8 }} />);
      i++;
      continue;
    }

    // Constraints list item (starts with -)
    if (line.trim().startsWith('- ')) {
      elements.push(
        <div key={key++} style={{ display: 'flex', gap: 8, margin: '3px 0' }}>
          <span style={{ color: '#00d4aa', flexShrink: 0 }}>•</span>
          <span style={{ color: '#c0c0c0', fontSize: 13 }}>{renderInline(line.trim().slice(2))}</span>
        </div>
      );
      i++;
      continue;
    }

    // Regular paragraph
    elements.push(
      <p key={key++} style={{ color: '#c0c0c0', lineHeight: 1.7, margin: '4px 0', fontSize: 13.5 }}>
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return <div>{elements}</div>;
}

function renderInline(text) {
  // Handle `code` and **bold** inline
  const parts = [];
  let remaining = text;
  let key = 0;

  const patterns = [
    { regex: /`([^`]+)`/g, render: (m, g1) => <code key={key++} style={{ background: '#1a1a1a', padding: '1px 6px', borderRadius: 4, fontFamily: 'var(--font-code)', fontSize: '0.9em', color: '#00d4aa' }}>{g1}</code> },
    { regex: /\*\*([^*]+)\*\*/g, render: (m, g1) => <strong key={key++} style={{ color: '#fff', fontWeight: 600 }}>{g1}</strong> },
  ];

  // Simple sequential replacement using split
  const segments = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return segments.map((seg, i) => {
    if (seg.startsWith('`') && seg.endsWith('`') && seg.length > 2) {
      return <code key={i} style={{ background: '#1a1a1a', padding: '1px 6px', borderRadius: 4, fontFamily: 'var(--font-code)', fontSize: '0.9em', color: '#00d4aa' }}>{seg.slice(1, -1)}</code>;
    }
    if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
      return <strong key={i} style={{ color: '#fff', fontWeight: 600 }}>{seg.slice(2, -2)}</strong>;
    }
    return seg;
  });
}
