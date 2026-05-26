import React, { useState } from 'react';

const STATUS_STYLES = {
  'Accepted': { color: '#00d4aa', bg: 'rgba(0,212,170,0.08)', border: '#00d4aa30', icon: '✓' },
  'Wrong Answer': { color: '#ef4743', bg: 'rgba(239,71,67,0.08)', border: '#ef474330', icon: '✗' },
  'Runtime Error': { color: '#ffa116', bg: 'rgba(255,161,22,0.08)', border: '#ffa11630', icon: '!' },
  'Time Limit Exceeded': { color: '#ffa116', bg: 'rgba(255,161,22,0.08)', border: '#ffa11630', icon: '⏱' },
  'Compilation Error': { color: '#ef4743', bg: 'rgba(239,71,67,0.08)', border: '#ef474330', icon: '✗' },
};

export default function TestResults({ results, loading, mode }) {
  const [activeTab, setActiveTab] = useState(0);

  if (loading) {
    return (
      <div style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 12, color: '#a0a0a0' }}>
        <div className="loading-spinner" />
        <span style={{ fontSize: 13 }}>
          {mode === 'submit' ? 'Submitting solution...' : 'Running code...'}
        </span>
      </div>
    );
  }

  if (!results) {
    return (
      <div style={{ padding: 24, color: '#404040', fontSize: 13, textAlign: 'center' }}>
        <div style={{ fontSize: 28, marginBottom: 8 }}>▶</div>
        Run your code or submit to see results
      </div>
    );
  }

  const statusStyle = STATUS_STYLES[results.status] || STATUS_STYLES['Runtime Error'];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Status banner */}
      <div style={{
        padding: '12px 16px',
        background: statusStyle.bg,
        border: `1px solid ${statusStyle.border}`,
        borderRadius: 8,
        margin: '12px 16px 0',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{
            width: 24, height: 24, borderRadius: '50%',
            background: statusStyle.color,
            color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700, flexShrink: 0,
          }}>
            {statusStyle.icon}
          </span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: statusStyle.color }}>
              {results.status}
            </div>
            <div style={{ fontSize: 11, color: '#606060' }}>
              {results.passedCount}/{results.totalCount} test cases passed
              {mode === 'run' && results.passedCount === results.totalCount && ' (sample only)'}
            </div>
          </div>
        </div>
        {results.runtime !== undefined && (
          <div style={{ textAlign: 'right', fontSize: 11, color: '#606060' }}>
            <div>Runtime: <span style={{ color: '#a0a0a0' }}>{results.runtime}ms</span></div>
            {results.memory && <div>Memory: <span style={{ color: '#a0a0a0' }}>{results.memory}MB</span></div>}
          </div>
        )}
      </div>

      {/* Test case tabs */}
      {results.testResults?.length > 0 && (
        <>
          <div style={{ display: 'flex', gap: 4, padding: '10px 16px 0', overflowX: 'auto' }}>
            {results.testResults.map((tc, i) => (
              <button key={i} onClick={() => setActiveTab(i)} style={{
                padding: '5px 12px', borderRadius: 5, fontSize: 12, fontWeight: 500,
                border: '1px solid',
                borderColor: activeTab === i ? (tc.passed ? '#00d4aa' : '#ef4743') : '#2a2a2a',
                background: activeTab === i
                  ? (tc.passed ? 'rgba(0,212,170,0.1)' : 'rgba(239,71,67,0.1)')
                  : 'transparent',
                color: activeTab === i ? (tc.passed ? '#00d4aa' : '#ef4743') : '#606060',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
                whiteSpace: 'nowrap',
              }}>
                <span style={{
                  width: 6, height: 6, borderRadius: '50%',
                  background: tc.passed ? '#00d4aa' : '#ef4743',
                  display: 'inline-block'
                }} />
                Case {i + 1}
              </button>
            ))}
          </div>

          {/* Active test case detail */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
            {results.testResults[activeTab] && (
              <TestCaseDetail tc={results.testResults[activeTab]} />
            )}
          </div>
        </>
      )}
    </div>
  );
}

function TestCaseDetail({ tc }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {tc.error && (
        <div style={{
          background: 'rgba(239,71,67,0.08)', border: '1px solid rgba(239,71,67,0.2)',
          borderRadius: 6, padding: '10px 12px',
        }}>
          <div style={{ fontSize: 11, color: '#ef4743', fontWeight: 600, marginBottom: 4 }}>ERROR</div>
          <pre style={{ fontSize: 12, color: '#ffa0a0', fontFamily: 'var(--font-code)', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
            {tc.error}
          </pre>
        </div>
      )}

      <ResultField label="Input" value={tc.input} />
      <ResultField label="Expected" value={tc.expected} color="#00d4aa" />
      <ResultField
        label="Output"
        value={tc.actual !== null && tc.actual !== undefined ? tc.actual : '(no output)'}
        color={tc.passed ? '#00d4aa' : '#ef4743'}
      />
    </div>
  );
}

function ResultField({ label, value, color }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: '#505050', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {label}
      </div>
      <div style={{
        background: '#0d0d0d', border: '1px solid #2a2a2a',
        borderRadius: 6, padding: '8px 12px',
        fontFamily: 'var(--font-code)', fontSize: 13,
        color: color || '#c0c0c0',
        whiteSpace: 'pre-wrap', wordBreak: 'break-all', lineHeight: 1.5,
      }}>
        {String(value)}
      </div>
    </div>
  );
}
