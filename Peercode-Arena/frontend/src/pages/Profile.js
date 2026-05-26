import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = {
  'Accepted': '#00d4aa', 'Wrong Answer': '#ef4743',
  'Runtime Error': '#ffa116', 'Time Limit Exceeded': '#ffa116',
  'Compilation Error': '#ef4743',
};

// Safe link — never produces /problem/undefined
const problemLink = (p) => p ? `/problem/${p.slug || p.number}` : '/';

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/profile')
      .then(res => setProfile(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 56px)' }}>
      <div className="loading-spinner" style={{ width: 32, height: 32 }} />
    </div>
  );

  if (!profile) return null;

  const { stats, recentSubmissions } = profile;
  const totalProblems = 50;
  const solvedPercent = Math.round((stats.solved / totalProblems) * 100);

  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', background: '#0a0a0a', padding: '32px 24px' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>

        {/* Profile header */}
        <div style={{
          background: '#111', border: '1px solid #1e1e1e', borderRadius: 16,
          padding: '28px 32px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 24,
          animation: 'fadeIn 0.3s ease',
        }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg, #00d4aa, #1976d2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, fontWeight: 800, color: '#000', flexShrink: 0,
          }}>
            {user.username[0].toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 4 }}>{user.username}</h1>
            <div style={{ color: '#505050', fontSize: 13 }}>{user.email}</div>
            <div style={{ color: '#404040', fontSize: 12, marginTop: 4 }}>
              Joined {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
          </div>

          {/* Progress ring */}
          <div style={{ textAlign: 'center' }}>
            <svg width="90" height="90" viewBox="0 0 90 90">
              <circle cx="45" cy="45" r="38" fill="none" stroke="#1a1a1a" strokeWidth="7"/>
              <circle cx="45" cy="45" r="38" fill="none" stroke="#00d4aa" strokeWidth="7"
                strokeDasharray={`${2 * Math.PI * 38 * solvedPercent / 100} ${2 * Math.PI * 38 * (1 - solvedPercent / 100)}`}
                strokeLinecap="round"
                strokeDashoffset={2 * Math.PI * 38 * 0.25}
              />
              <text x="45" y="42" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="700">{stats.solved}</text>
              <text x="45" y="56" textAnchor="middle" fill="#505050" fontSize="9">/ {totalProblems}</text>
            </svg>
            <div style={{ fontSize: 11, color: '#505050', marginTop: 2 }}>Solved</div>
          </div>
        </div>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Easy Solved', value: stats.easy, total: 50, color: '#00d4aa' },
            { label: 'Medium Solved', value: stats.medium, total: 0, color: '#ffa116' },
            { label: 'Hard Solved', value: stats.hard, total: 0, color: '#ef4743' },
          ].map(s => (
            <div key={s.label} style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 12, padding: '18px 20px' }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: '#505050', marginTop: 4 }}>{s.label}</div>
              {s.total > 0 && (
                <div style={{ marginTop: 8, background: '#1a1a1a', borderRadius: 4, height: 4, overflow: 'hidden' }}>
                  <div style={{
                    width: `${Math.min(100, (s.value / s.total) * 100)}%`,
                    height: '100%', background: s.color, borderRadius: 4,
                    transition: 'width 0.5s ease',
                  }} />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Recent submissions */}
        <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 12, padding: '20px', marginBottom: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 16 }}>Recent Submissions</h3>
          {recentSubmissions.length === 0 ? (
            <div style={{ color: '#404040', fontSize: 13, padding: '12px 0' }}>
              No submissions yet. <Link to="/" style={{ color: '#00d4aa' }}>Start solving!</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {recentSubmissions.map(sub => (
                <Link
                  key={sub._id}
                  to={problemLink(sub.problem)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '10px 14px', background: '#0d0d0d',
                    border: '1px solid #1a1a1a', borderRadius: 8,
                    transition: 'border-color 0.15s', textDecoration: 'none',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#2a2a2a'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#1a1a1a'}
                >
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                    background: STATUS_COLORS[sub.status] || '#606060',
                  }} />
                  <span style={{
                    flex: 1, fontSize: 13, fontWeight: 500, color: '#d0d0d0',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {sub.problem?.number}. {sub.problem?.title}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: STATUS_COLORS[sub.status] || '#606060', flexShrink: 0 }}>
                    {sub.status}
                  </span>
                  <span style={{ fontSize: 11, color: '#404040', flexShrink: 0 }}>
                    {new Date(sub.createdAt).toLocaleDateString()}
                  </span>
                  <span style={{ fontSize: 11, color: '#404040', flexShrink: 0, textTransform: 'capitalize' }}>
                    {sub.language}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Solved problems */}
        {profile.user.solvedProblems?.length > 0 && (
          <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 12, padding: '20px' }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 16 }}>
              Solved Problems ({profile.user.solvedProblems.length})
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {profile.user.solvedProblems.map(p => (
                <Link key={p._id} to={problemLink(p)} style={{
                  padding: '5px 10px', borderRadius: 6, fontSize: 12,
                  background: 'rgba(0,212,170,0.08)', border: '1px solid rgba(0,212,170,0.2)',
                  color: '#00d4aa', textDecoration: 'none', transition: 'all 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,170,0.15)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,212,170,0.08)'}
                >
                  #{p.number} {p.title}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
