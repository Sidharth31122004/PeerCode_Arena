import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import CodeEditor from '../components/CodeEditor';
import TestResults from '../components/TestResults';
import ProblemDescription from '../components/ProblemDescription';
import Sidebar from '../components/Sidebar';

const DIFFICULTY_COLORS = { Easy: '#00d4aa', Medium: '#ffa116', Hard: '#ef4743' };

export default function ProblemPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [results, setResults] = useState(null);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [mode, setMode] = useState(null);
  const [activePanel, setActivePanel] = useState('description'); // description | submissions
  const [submissions, setSubmissions] = useState([]);
  const [descTab, setDescTab] = useState('description'); // description | hints
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    fetchProblem();
  }, [slug]);

  useEffect(() => {
    if (problem && user && activePanel === 'submissions') {
      fetchSubmissions();
    }
  }, [activePanel, problem, user]);

  const fetchProblem = async () => {
    setLoading(true);
    setResults(null);
    try {
      const res = await api.get(`/problems/${slug}`);
      setProblem(res.data);
      setCode(res.data.codeTemplates?.javascript || '// Write your solution here\n');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissions = async () => {
    try {
      const res = await api.get(`/submissions/problem/${problem._id}`);
      setSubmissions(res.data);
    } catch (err) {}
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    if (problem) {
      setCode(problem.codeTemplates?.[lang] || `// Write your ${lang} solution here\n`);
    }
  };

  const handleRun = async () => {
    if (!user) { alert('Please login to run code'); return; }
    if (!problem || !code.trim()) return;
    setRunning(true);
    setMode('run');
    setResults(null);
    try {
      const res = await api.post('/submissions/run', {
        problemId: problem._id, code, language
      });
      setResults(res.data);
    } catch (err) {
      setResults({
        status: 'Runtime Error',
        testResults: [{ input: '', expected: '', actual: null, passed: false, error: err.response?.data?.message || err.message }],
        passedCount: 0, totalCount: 1,
      });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!user) { alert('Please login to submit'); return; }
    if (!problem || !code.trim()) return;
    setSubmitting(true);
    setMode('submit');
    setResults(null);
    try {
      const res = await api.post('/submissions/submit', {
        problemId: problem._id, code, language
      });
      setResults(res.data);
      if (res.data.status === 'Accepted') {
        setProblem(p => ({ ...p, _solved: true }));
      }
    } catch (err) {
      setResults({
        status: 'Runtime Error',
        testResults: [{ input: '', expected: '', actual: null, passed: false, error: err.response?.data?.message || err.message }],
        passedCount: 0, totalCount: 1,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', height: 'calc(100vh - 56px)', alignItems: 'center', justifyContent: 'center' }}>
        <div className="loading-spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  if (!problem) {
    return (
      <div style={{ display: 'flex', height: 'calc(100vh - 56px)', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 48 }}>404</div>
        <div style={{ color: '#606060' }}>Problem not found</div>
        <Link to="/" className="btn-teal">Back to Problems</Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 56px)', overflow: 'hidden', background: '#0a0a0a' }}>
      {/* Collapsible sidebar */}
      {sidebarOpen && <Sidebar />}

      {/* Toggle sidebar button */}
      <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
        width: 20, background: '#161616', border: 'none', borderRight: '1px solid #1e1e1e',
        cursor: 'pointer', color: '#404040', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'color 0.15s',
      }}
      onMouseEnter={e => e.currentTarget.style.color = '#00d4aa'}
      onMouseLeave={e => e.currentTarget.style.color = '#404040'}
      >
        {sidebarOpen ? '‹' : '›'}
      </button>

      {/* Main layout: description + editor */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minWidth: 0 }}>

        {/* LEFT: Problem description */}
        <div style={{
          width: '40%', minWidth: 320, maxWidth: 520,
          display: 'flex', flexDirection: 'column',
          borderRight: '1px solid #1e1e1e',
          overflow: 'hidden',
        }}>
          {/* Problem header */}
          <div style={{ padding: '14px 20px 0', borderBottom: '1px solid #1e1e1e' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ color: '#404040', fontSize: 13, fontFamily: 'var(--font-code)' }}>#{problem.number}</span>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#fff', flex: 1, lineHeight: 1.3 }}>{problem.title}</h2>
              <span style={{
                fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 4,
                color: DIFFICULTY_COLORS[problem.difficulty],
                background: `${DIFFICULTY_COLORS[problem.difficulty]}15`,
                border: `1px solid ${DIFFICULTY_COLORS[problem.difficulty]}30`,
              }}>
                {problem.difficulty}
              </span>
            </div>

            {/* Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>
              {(problem.tags || []).map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 0 }}>
              {[
                { id: 'description', label: 'Description' },
                { id: 'hints', label: `Hints (${problem.hints?.length || 0})` },
                { id: 'submissions', label: 'Submissions' },
              ].map(tab => (
                <button key={tab.id} onClick={() => { setDescTab(tab.id); if (tab.id === 'submissions') { setActivePanel('submissions'); fetchSubmissions(); } }}
                  style={{
                    padding: '8px 14px', fontSize: 12.5, fontWeight: 500,
                    background: 'transparent', border: 'none', cursor: 'pointer',
                    color: descTab === tab.id ? '#fff' : '#505050',
                    borderBottom: `2px solid ${descTab === tab.id ? '#00d4aa' : 'transparent'}`,
                    transition: 'all 0.15s',
                  }}>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
            {descTab === 'description' && (
              <ProblemDescription text={problem.description} />
            )}

            {descTab === 'hints' && (
              <div>
                {problem.hints?.length > 0 ? problem.hints.map((hint, i) => (
                  <HintBox key={i} index={i} hint={hint} />
                )) : (
                  <div style={{ color: '#404040', fontSize: 13 }}>No hints available for this problem.</div>
                )}
              </div>
            )}

            {descTab === 'submissions' && (
              <SubmissionHistory submissions={submissions} user={user} />
            )}
          </div>
        </div>

        {/* RIGHT: Editor + Results */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

          {/* Editor toolbar */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '10px 16px', background: '#111', borderBottom: '1px solid #1e1e1e',
            flexShrink: 0,
          }}>
            <div style={{ display: 'flex', gap: 4 }}>
              {['javascript', 'python'].map(lang => (
                <button key={lang} onClick={() => handleLanguageChange(lang)} style={{
                  padding: '5px 12px', borderRadius: 5, fontSize: 12, fontWeight: 500,
                  border: '1px solid',
                  borderColor: language === lang ? '#00d4aa' : '#2a2a2a',
                  background: language === lang ? 'rgba(0,212,170,0.1)' : 'transparent',
                  color: language === lang ? '#00d4aa' : '#606060',
                  cursor: 'pointer', textTransform: 'capitalize',
                }}>
                  {lang === 'javascript' ? 'JavaScript' : 'Python'}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={handleRun}
                disabled={running || submitting}
                className="btn-ghost"
                style={{ padding: '6px 14px', fontSize: 12 }}
              >
                {running ? <><span className="loading-spinner" style={{ width: 12, height: 12 }} /> Running...</> : '▶ Run'}
              </button>
              <button
                onClick={handleSubmit}
                disabled={running || submitting}
                className="btn-teal"
                style={{ padding: '6px 16px', fontSize: 12 }}
              >
                {submitting ? <><span className="loading-spinner" style={{ width: 12, height: 12 }} /> Submitting...</> : 'Submit'}
              </button>
            </div>
          </div>

          {/* Code editor */}
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <CodeEditor
              code={code}
              onChange={setCode}
              language={language}
            />
          </div>

          {/* Results panel */}
          <div style={{
            height: 220, borderTop: '1px solid #1e1e1e', background: '#0d0d0d',
            overflow: 'hidden', display: 'flex', flexDirection: 'column',
          }}>
            <div style={{ padding: '8px 16px', borderBottom: '1px solid #1a1a1a', fontSize: 11, color: '#404040', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {mode === 'submit' ? 'Submission Result' : mode === 'run' ? 'Run Result (Sample Cases)' : 'Output'}
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <TestResults results={results} loading={running || submitting} mode={mode} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HintBox({ index, hint }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ marginBottom: 10, border: '1px solid #2a2a2a', borderRadius: 8, overflow: 'hidden' }}>
      <button onClick={() => setOpen(!open)} style={{
        width: '100%', padding: '10px 14px', background: '#161616',
        border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', color: '#a0a0a0', fontSize: 13, fontWeight: 500,
      }}>
        <span>💡 Hint {index + 1}</span>
        <span style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▾</span>
      </button>
      {open && (
        <div style={{ padding: '12px 14px', fontSize: 13, color: '#b0b0b0', background: '#0d0d0d', lineHeight: 1.6 }}>
          {hint}
        </div>
      )}
    </div>
  );
}

function SubmissionHistory({ submissions, user }) {
  if (!user) return (
    <div style={{ color: '#404040', fontSize: 13 }}>
      <Link to="/login" style={{ color: '#00d4aa' }}>Login</Link> to see your submissions.
    </div>
  );

  if (submissions.length === 0) return (
    <div style={{ color: '#404040', fontSize: 13 }}>No submissions yet for this problem.</div>
  );

  const STATUS_COLORS = {
    'Accepted': '#00d4aa', 'Wrong Answer': '#ef4743',
    'Runtime Error': '#ffa116', 'Time Limit Exceeded': '#ffa116',
  };

  return (
    <div>
      {submissions.map(sub => (
        <div key={sub._id} style={{
          padding: '10px 12px', marginBottom: 8,
          background: '#111', border: '1px solid #1e1e1e', borderRadius: 8,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: STATUS_COLORS[sub.status] || '#a0a0a0' }}>
              {sub.status}
            </span>
            <span style={{ fontSize: 11, color: '#404040' }}>
              {new Date(sub.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div style={{ fontSize: 11, color: '#505050', marginTop: 4 }}>
            {sub.passedCount}/{sub.totalCount} tests · {sub.runtime}ms · {sub.language}
          </div>
        </div>
      ))}
    </div>
  );
}
