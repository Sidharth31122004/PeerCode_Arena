import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const DIFFICULTY_COLORS = { Easy: '#00d4aa', Medium: '#ffa116', Hard: '#ef4743' };
const DIFFICULTY_BG = { Easy: 'rgba(0,212,170,0.08)', Medium: 'rgba(255,161,22,0.08)', Hard: 'rgba(239,71,67,0.08)' };

// Safe link helper - always works even if slug is missing
const problemLink = (p) => `/problem/${p.slug || p.number}`;

export default function Home() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [solvedSet, setSolvedSet] = useState(new Set());
  const { user } = useAuth();

  useEffect(() => {
    fetchProblems();
  }, [difficulty]);

  useEffect(() => {
    if (user) {
      api.get('/users/profile').then(res => {
        setSolvedSet(new Set(res.data.user.solvedProblems.map(p => p._id)));
      }).catch(() => {});
    }
  }, [user]);

  const fetchProblems = async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (difficulty) params.difficulty = difficulty;
      const res = await api.get('/problems', { params });
      setProblems(res.data.problems);
    } finally {
      setLoading(false);
    }
  };

  const filtered = problems.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    String(p.number).includes(search)
  );

  const stats = {
    total: problems.length,
    easy: problems.filter(p => p.difficulty === 'Easy').length,
    solved: solvedSet.size,
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', background: '#0a0a0a' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>

        <div style={{ marginBottom: 32, animation: 'fadeIn 0.4s ease' }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#fff', marginBottom: 6, letterSpacing: '-0.5px' }}>
            Practice <span style={{ color: '#00d4aa' }}>Coding</span> Problems
          </h1>
          <p style={{ color: '#606060', fontSize: 14 }}>
            {stats.total} problems to master your skills
            {user && ` · ${stats.solved} solved`}
          </p>
        </div>

        {user && (
          <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
            {[
              { label: 'Solved', value: stats.solved, color: '#00d4aa' },
              { label: 'Easy', value: stats.easy, color: '#00d4aa' },
              { label: 'Total', value: stats.total, color: '#a0a0a0' },
            ].map(s => (
              <div key={s.label} style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 10, padding: '14px 20px', flex: 1 }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 12, color: '#505050', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 10, padding: '14px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }}
              width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Search by title or number..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', background: '#0d0d0d', border: '1px solid #2a2a2a',
                borderRadius: 6, padding: '8px 10px 8px 32px',
                color: '#fff', fontSize: 13, outline: 'none', transition: 'border-color 0.15s',
              }}
              onFocus={e => e.target.style.borderColor = '#00d4aa'}
              onBlur={e => e.target.style.borderColor = '#2a2a2a'}
            />
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {['', 'Easy', 'Medium', 'Hard'].map(d => (
              <button key={d} onClick={() => setDifficulty(d)} style={{
                padding: '7px 14px', borderRadius: 6, fontSize: 12, fontWeight: 600,
                border: '1px solid',
                borderColor: difficulty === d ? (DIFFICULTY_COLORS[d] || '#00d4aa') : '#2a2a2a',
                background: difficulty === d ? (d ? DIFFICULTY_BG[d] : 'rgba(0,212,170,0.08)') : 'transparent',
                color: difficulty === d ? (DIFFICULTY_COLORS[d] || '#00d4aa') : '#606060',
                cursor: 'pointer', transition: 'all 0.15s',
              }}>
                {d || 'All'}
              </button>
            ))}
          </div>
        </div>

        <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 10, overflow: 'hidden' }}>
          <div style={{
            display: 'grid', gridTemplateColumns: '48px 1fr 100px 80px 80px',
            padding: '10px 20px', borderBottom: '1px solid #1a1a1a',
            fontSize: 11, fontWeight: 600, color: '#404040', textTransform: 'uppercase', letterSpacing: '0.5px',
          }}>
            <span>#</span><span>Title</span><span>Tags</span>
            <span style={{ textAlign: 'center' }}>Difficulty</span>
            <span style={{ textAlign: 'center' }}>Status</span>
          </div>

          {loading ? (
            <div style={{ padding: 40, textAlign: 'center' }}>
              <div className="loading-spinner" style={{ width: 24, height: 24 }} />
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#404040', fontSize: 14 }}>
              No problems match your search
            </div>
          ) : (
            filtered.map((problem, idx) => {
              const isSolved = solvedSet.has(problem._id);
              return (
                <Link key={problem._id} to={problemLink(problem)} style={{
                  display: 'grid', gridTemplateColumns: '48px 1fr 100px 80px 80px',
                  padding: '13px 20px',
                  borderBottom: idx < filtered.length - 1 ? '1px solid #161616' : 'none',
                  background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                  textDecoration: 'none', transition: 'background 0.1s',
                  alignItems: 'center',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,170,0.04)'}
                onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'}
                >
                  <span style={{ color: '#404040', fontSize: 12, fontFamily: 'var(--font-code)' }}>{problem.number}</span>
                  <span style={{ fontSize: 13.5, fontWeight: 500, color: '#d0d0d0' }}>{problem.title}</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                    {(problem.tags || []).slice(0, 1).map(tag => (
                      <span key={tag} className="tag" style={{ fontSize: 10 }}>{tag}</span>
                    ))}
                  </div>
                  <span style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, color: DIFFICULTY_COLORS[problem.difficulty] }}>
                    {problem.difficulty}
                  </span>
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    {isSolved ? (
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <circle cx="8" cy="8" r="7" fill="rgba(0,212,170,0.15)" stroke="#00d4aa" strokeWidth="1.5"/>
                        <path d="M5 8l2 2 4-4" stroke="#00d4aa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    ) : (
                      <div style={{ width: 16, height: 16, borderRadius: '50%', border: '1.5px solid #333' }} />
                    )}
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
