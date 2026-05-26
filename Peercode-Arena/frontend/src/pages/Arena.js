import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const MODE_INFO = {
  '1v1': {
    label: '1v1 Duel',
    icon: '⚔️',
    desc: 'Face off against one opponent. First to solve wins.',
    players: 2,
    color: '#00d4aa',
    bg: 'rgba(0,212,170,0.06)',
    border: 'rgba(0,212,170,0.2)',
  },
  '4v4': {
    label: '4v4 Battle',
    icon: '🏟️',
    desc: 'Compete in a group of 4. Highest score wins.',
    players: 4,
    color: '#1976d2',
    bg: 'rgba(25,118,210,0.06)',
    border: 'rgba(25,118,210,0.2)',
  },
};

export default function Arena() {
  const { user } = useAuth();
  const { socket, connected, on, off, emit } = useSocket();
  const navigate = useNavigate();
  const [inQueue, setInQueue] = useState(false);
  const [queueMode, setQueueMode] = useState(null);
  const [queueTime, setQueueTime] = useState(0);
  const [queueCount, setQueueCount] = useState({ '1v1': 0, '4v4': 0 });
  const [statusMsg, setStatusMsg] = useState('');
  const timerRef = useRef(null);

  useEffect(() => {
    if (!socket) return;

    on('queue_joined', ({ mode, position }) => {
      setInQueue(true);
      setQueueMode(mode);
      setStatusMsg(`Searching for ${MODE_INFO[mode].players} players...`);
      startTimer();
    });

    on('queue_left', () => {
      setInQueue(false);
      setQueueMode(null);
      stopTimer();
    });

    on('match_found', ({ roomId, room }) => {
      stopTimer();
      setInQueue(false);
      setStatusMsg('Match found! Loading battle...');
      setTimeout(() => navigate(`/battle/${roomId}`), 500);
    });

    on('match_error', ({ message }) => {
      setInQueue(false);
      setQueueMode(null);
      stopTimer();
      setStatusMsg(`Error: ${message}`);
    });

    return () => {
      off('queue_joined');
      off('queue_left');
      off('match_found');
      off('match_error');
    };
  }, [socket]);

  // Poll queue counts
  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/battles/queue-status');
        const data = await res.json();
        setQueueCount(data);
      } catch {}
    };
    poll();
    const id = setInterval(poll, 3000);
    return () => clearInterval(id);
  }, []);

  const startTimer = () => {
    setQueueTime(0);
    timerRef.current = setInterval(() => setQueueTime(t => t + 1), 1000);
  };

  const stopTimer = () => {
    clearInterval(timerRef.current);
    setQueueTime(0);
  };

  const joinQueue = (mode) => {
    if (!connected) { setStatusMsg('Not connected to server. Please refresh.'); return; }
    if (inQueue) return;
    emit('join_queue', { mode });
  };

  const leaveQueue = () => {
    emit('leave_queue');
    stopTimer();
    setInQueue(false);
    setQueueMode(null);
    setStatusMsg('');
  };

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  if (!user) {
    return (
      <div style={{ minHeight: 'calc(100vh - 56px)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>⚔️</div>
          <h2 style={{ color: '#fff', marginBottom: 8 }}>Login to Enter the Arena</h2>
          <p style={{ color: '#606060', marginBottom: 20 }}>You need an account to battle other coders.</p>
          <a href="/login" style={{ padding: '10px 24px', background: '#00d4aa', color: '#000', borderRadius: 8, fontWeight: 700, textDecoration: 'none' }}>
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', background: '#0a0a0a', padding: '40px 24px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48, animation: 'fadeIn 0.4s ease' }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>⚔️</div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: '#fff', letterSpacing: '-0.5px', marginBottom: 8 }}>
            Coding <span style={{ color: '#00d4aa' }}>Arena</span>
          </h1>
          <p style={{ color: '#606060', fontSize: 15 }}>
            Real-time competitive coding battles. Choose your mode and fight.
          </p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 10, padding: '4px 12px', borderRadius: 20, background: connected ? 'rgba(0,212,170,0.1)' : 'rgba(239,71,67,0.1)', border: `1px solid ${connected ? 'rgba(0,212,170,0.3)' : 'rgba(239,71,67,0.3)'}` }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: connected ? '#00d4aa' : '#ef4743', animation: connected ? 'pulse 2s infinite' : 'none' }} />
            <span style={{ fontSize: 12, color: connected ? '#00d4aa' : '#ef4743', fontWeight: 600 }}>
              {connected ? 'Connected to Arena' : 'Disconnected — refresh page'}
            </span>
          </div>
        </div>

        {/* Matchmaking in progress */}
        {inQueue && (
          <div style={{
            background: '#111', border: '1px solid #00d4aa30',
            borderRadius: 16, padding: '32px',
            textAlign: 'center', marginBottom: 32,
            animation: 'fadeIn 0.3s ease',
          }}>
            <div style={{ position: 'relative', width: 80, height: 80, margin: '0 auto 20px' }}>
              <div style={{
                width: 80, height: 80, borderRadius: '50%',
                border: '3px solid #1a1a1a',
                borderTopColor: '#00d4aa',
                animation: 'spin 1s linear infinite',
                position: 'absolute',
              }} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                {MODE_INFO[queueMode]?.icon}
              </div>
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 6 }}>
              {statusMsg || `Finding ${queueMode} match...`}
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#00d4aa', fontFamily: 'var(--font-code)', marginBottom: 16 }}>
              {formatTime(queueTime)}
            </div>
            <div style={{ color: '#505050', fontSize: 13, marginBottom: 20 }}>
              {queueCount[queueMode] || 0} player{queueCount[queueMode] !== 1 ? 's' : ''} in queue
            </div>
            <button onClick={leaveQueue} style={{
              padding: '10px 28px', background: 'transparent',
              border: '1px solid #ef4743', borderRadius: 8,
              color: '#ef4743', fontSize: 13, fontWeight: 600,
              cursor: 'pointer', transition: 'all 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,71,67,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              Leave Queue
            </button>
          </div>
        )}

        {/* Mode cards */}
        {!inQueue && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {Object.entries(MODE_INFO).map(([mode, info]) => (
              <ModeCard
                key={mode}
                mode={mode}
                info={info}
                queueCount={queueCount[mode]}
                onJoin={() => joinQueue(mode)}
                disabled={!connected}
              />
            ))}
          </div>
        )}

        {/* How it works */}
        {!inQueue && (
          <div style={{ marginTop: 48, background: '#111', border: '1px solid #1e1e1e', borderRadius: 16, padding: '28px 32px' }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 20 }}>How It Works</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
              {[
                { icon: '🎯', step: '1', title: 'Join Queue', desc: 'Pick 1v1 or 4v4 and enter matchmaking' },
                { icon: '⚡', step: '2', title: 'Get Matched', desc: 'Auto-matched with players of similar skill' },
                { icon: '💻', step: '3', title: 'Code & Submit', desc: 'Solve the same problem in real time' },
                { icon: '🏆', step: '4', title: 'Win!', desc: 'Most test cases passed, fastest time wins' },
              ].map(item => (
                <div key={item.step} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{item.icon}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#00d4aa', marginBottom: 4 }}>STEP {item.step}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', marginBottom: 4 }}>{item.title}</div>
                  <div style={{ fontSize: 12, color: '#505050', lineHeight: 1.4 }}>{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes spin { to { transform: rotate(360deg) } }
      `}</style>
    </div>
  );
}

function ModeCard({ mode, info, queueCount, onJoin, disabled }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: hover ? info.bg : '#111',
        border: `1px solid ${hover ? info.border : '#1e1e1e'}`,
        borderRadius: 16, padding: '28px 24px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.2s',
        transform: hover && !disabled ? 'translateY(-2px)' : 'none',
        opacity: disabled ? 0.6 : 1,
      }}
      onClick={!disabled ? onJoin : undefined}
    >
      <div style={{ fontSize: 40, marginBottom: 14 }}>{info.icon}</div>
      <div style={{ fontSize: 20, fontWeight: 800, color: '#fff', marginBottom: 6 }}>{info.label}</div>
      <div style={{ fontSize: 13, color: '#606060', lineHeight: 1.5, marginBottom: 20 }}>{info.desc}</div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: '#404040' }}>
          <span style={{ color: info.color, fontWeight: 700 }}>{queueCount || 0}</span> in queue
        </div>
        <div style={{ fontSize: 12, color: '#404040' }}>
          {info.players} players
        </div>
      </div>

      <div style={{
        width: '100%', padding: '10px',
        background: hover ? info.color : 'transparent',
        border: `1px solid ${info.color}`,
        borderRadius: 8, textAlign: 'center',
        color: hover ? '#000' : info.color,
        fontSize: 13, fontWeight: 700,
        transition: 'all 0.2s',
      }}>
        Find Match
      </div>
    </div>
  );
}
