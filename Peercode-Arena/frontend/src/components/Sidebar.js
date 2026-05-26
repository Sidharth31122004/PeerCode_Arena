import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const DIFFICULTY_COLORS = { Easy: '#00d4aa', Medium: '#ffa116', Hard: '#ef4743' };

// Always works even if slug is missing
const problemLink = (p) => `/problem/${p.slug || p.number}`;

export default function Sidebar() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [solvedIds, setSolvedIds] = useState(new Set());
  const { user } = useAuth();
  const { slug } = useParams();

  useEffect(() => { fetchProblems(); }, [difficulty]);

  useEffect(() => {
    if (user) {
      api.get('/users/profile').then(res => {
        const ids = new Set(res.data.user.solvedProblems.map(p => p._id));
        setSolvedIds(ids);
      }).catch(() => {});
    }
  }, [user]);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const params = { limit: 50 };
      if (difficulty) params.difficulty = difficulty;
      const res = await api.get('/problems', { params });
      setProblems(res.data.problems);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = problems.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    String(p.number).includes(search)
  );

  return (
    <div style={{
      width: 320, minWidth: 320,
      background: '#111111',
      borderRight: '1px solid #1e1e1e',
      display: 'flex', flexDirection: 'column',
      height: 'calc(100vh - 56px)',
      overflow: 'hidden',
    }}>
      <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid #1e1e1e' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', marginBottom: 12 }}>
          Problems <span style={{ color: '#606060', fontWeight: 400 }}>({filtered.length})</span>
        </div>

        <div style={{ position: 'relative', marginBottom: 8 }}>
          <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }}
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            placeholder="Search problems..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', background: '#1a1a1a',
              border: '1px solid #2a2a2a', borderRadius: 6,
              padding: '7px 10px 7px 30px',
              color: '#fff', fontSize: 12, outline: 'none',
            }}
            onFocus={e => e.target.style.borderColor = '#00d4aa'}
            onBlur={e => e.target.style.borderColor = '#2a2a2a'}
          />
        </div>

        <div style={{ display: 'flex', gap: 4 }}>
          {['', 'Easy', 'Medium', 'Hard'].map(d => (
            <button key={d} onClick={() => setDifficulty(d)} style={{
              flex: 1, padding: '4px 0', borderRadius: 5, fontSize: 11, fontWeight: 600,
              border: '1px solid',
              borderColor: difficulty === d ? (DIFFICULTY_COLORS[d] || '#00d4aa') : '#2a2a2a',
              background: difficulty === d ? (d ? `${DIFFICULTY_COLORS[d]}18` : 'rgba(0,212,170,0.1)') : 'transparent',
              color: difficulty === d ? (DIFFICULTY_COLORS[d] || '#00d4aa') : '#606060',
              cursor: 'pointer', transition: 'all 0.15s',
            }}>
              {d || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {loading ? (
          <div style={{ padding: 24, textAlign: 'center' }}>
            <div className="loading-spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 24, textAlign: 'center', color: '#606060', fontSize: 13 }}>
            No problems found
          </div>
        ) : (
          filtered.map(problem => {
            // Active if current slug matches this problem's slug OR number
            const isActive = slug === problem.slug || slug === String(problem.number);
            const isSolved = solvedIds.has(problem._id);
            return (
              <Link key={problem._id} to={problemLink(problem)} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 16px',
                background: isActive ? 'rgba(0,212,170,0.07)' : 'transparent',
                borderLeft: `2px solid ${isActive ? '#00d4aa' : 'transparent'}`,
                transition: 'all 0.1s',
                textDecoration: 'none',
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
              >
                <div style={{
                  width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
                  border: `1.5px solid ${isSolved ? '#00d4aa' : '#333'}`,
                  background: isSolved ? 'rgba(0,212,170,0.15)' : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {isSolved && (
                    <svg width="8" height="8" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6l3 3 5-5" stroke="#00d4aa" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  )}
                </div>
                <span style={{ color: '#505050', fontSize: 11, width: 26, flexShrink: 0, fontFamily: 'var(--font-code)' }}>
                  {problem.number}.
                </span>
                <span style={{
                  flex: 1, fontSize: 12.5, fontWeight: 500,
                  color: isActive ? '#fff' : '#c0c0c0',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                  {problem.title}
                </span>
                <span style={{ fontSize: 10, fontWeight: 600, flexShrink: 0, color: DIFFICULTY_COLORS[problem.difficulty] }}>
                  {problem.difficulty}
                </span>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
