import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import CodeEditor from '../components/CodeEditor';
import ProblemDescription from '../components/ProblemDescription';

const STATUS_COLORS = {
  waiting: '#606060', coding: '#ffa116',
  submitted: '#00d4aa', finished: '#00d4aa',
};

const centerStyle = {
  height: 'calc(100vh - 56px)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: '#0a0a0a',
};

export default function BattleRoom() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const { socket, connected, emit } = useSocket();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [countdown, setCountdown] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [battleEnded, setBattleEnded] = useState(false);
  const [endData, setEndData] = useState(null);
  const [opponentTyping, setOpponentTyping] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [notifications, setNotifications] = useState([]);

  const timerRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const codeInitialized = useRef(false);

  const myId = user?._id?.toString();

  const addNotification = useCallback((msg, type = 'info') => {
    const id = Date.now();
    setNotifications(n => [...n, { id, msg, type }]);
    setTimeout(() => setNotifications(n => n.filter(x => x.id !== id)), 3000);
  }, []);

  const updateRoom = useCallback((newRoom) => {
    setRoom(newRoom);
    if (!codeInitialized.current && newRoom.problem?.codeTemplates?.javascript) {
      setCode(newRoom.problem.codeTemplates.javascript);
      codeInitialized.current = true;
    }
  }, []);

  const startTimer = useCallback((startedAt, duration) => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, duration - elapsed);
      setTimeLeft(remaining);
      if (remaining === 0) clearInterval(timerRef.current);
    }, 500);
  }, []);

  const requestRoom = useCallback(() => {
    if (socket?.connected) {
      console.log('📡 Requesting room state:', roomId);
      socket.emit('request_room', { roomId });
      setConnectionStatus('loading');
    }
  }, [socket, roomId]);

  // Register socket events
  useEffect(() => {
    if (!socket) return;

    const onRoomState = (roomData) => {
      console.log('📦 room_state received, status:', roomData.status);
      setConnectionStatus('connected');
      updateRoom(roomData);
      if (roomData.status === 'active' && roomData.startedAt) {
        startTimer(roomData.startedAt, roomData.duration);
      }
    };

    const onRoomUpdate = (roomData) => { updateRoom(roomData); };
    const onRoomNotFound = () => { setConnectionStatus('not_found'); };
    const onCountdownStart = ({ count }) => { setCountdown(count); };
    const onCountdownTick = ({ count }) => { setCountdown(count); };

    const onBattleStarted = ({ room: r, startedAt, duration }) => {
      setCountdown(null);
      updateRoom(r);
      startTimer(startedAt, duration);
    };

    const onPlayerSubmitted = ({ username, passedCount, totalCount }) => {
      addNotification(`${username} submitted — ${passedCount}/${totalCount} tests`, 'info');
    };

    const onSubmitResult = (result) => {
      setSubmitResult(result);
      setSubmitting(false);
    };

    const onSubmitError = ({ message }) => {
      setSubmitting(false);
      addNotification('Error: ' + message, 'error');
    };

    const onBattleEnded = (data) => {
      clearInterval(timerRef.current);
      setBattleEnded(true);
      setEndData(data);
    };

    const onOpponentTyping = () => {
      setOpponentTyping(true);
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => setOpponentTyping(false), 2000);
    };

    const onPlayerDisconnected = ({ username }) => addNotification(`${username} disconnected`, 'warning');
    const onPlayerLeft = ({ username }) => addNotification(`${username} left`, 'warning');

    socket.on('room_state', onRoomState);
    socket.on('room_update', onRoomUpdate);
    socket.on('room_not_found', onRoomNotFound);
    socket.on('countdown_start', onCountdownStart);
    socket.on('countdown_tick', onCountdownTick);
    socket.on('battle_started', onBattleStarted);
    socket.on('player_submitted', onPlayerSubmitted);
    socket.on('submit_result', onSubmitResult);
    socket.on('submit_error', onSubmitError);
    socket.on('battle_ended', onBattleEnded);
    socket.on('opponent_typing', onOpponentTyping);
    socket.on('player_disconnected', onPlayerDisconnected);
    socket.on('player_left', onPlayerLeft);

    // Request room immediately after registering listeners
    requestRoom();

    return () => {
      socket.off('room_state', onRoomState);
      socket.off('room_update', onRoomUpdate);
      socket.off('room_not_found', onRoomNotFound);
      socket.off('countdown_start', onCountdownStart);
      socket.off('countdown_tick', onCountdownTick);
      socket.off('battle_started', onBattleStarted);
      socket.off('player_submitted', onPlayerSubmitted);
      socket.off('submit_result', onSubmitResult);
      socket.off('submit_error', onSubmitError);
      socket.off('battle_ended', onBattleEnded);
      socket.off('opponent_typing', onOpponentTyping);
      socket.off('player_disconnected', onPlayerDisconnected);
      socket.off('player_left', onPlayerLeft);
      clearInterval(timerRef.current);
      clearTimeout(typingTimeoutRef.current);
    };
  }, [socket, requestRoom, updateRoom, startTimer, addNotification]);

  // Re-request if socket reconnects and room is still null
  useEffect(() => {
    if (connected && !room && connectionStatus !== 'not_found') {
      requestRoom();
    }
  }, [connected, room, connectionStatus, requestRoom]);

  const handleReady = () => {
    setIsReady(true);
    emit('player_ready', { roomId });
  };

  const handleCodeChange = (val) => {
    setCode(val);
    if (room?.status === 'active') {
      emit('code_update', { roomId, code: val, language });
    }
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    if (room?.problem?.codeTemplates?.[lang]) {
      setCode(room.problem.codeTemplates[lang]);
    }
  };

  const handleSubmit = () => {
    if (submitting || !code.trim()) return;
    setSubmitting(true);
    setSubmitResult(null);
    emit('battle_submit', { roomId, code, language });
  };

  const handleLeave = () => {
    emit('leave_room', { roomId });
    navigate('/arena');
  };

  const formatTime = (ms) => {
    if (ms === null || ms === undefined) return '--:--';
    const s = Math.ceil(ms / 1000);
    return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  };

  const myParticipant = room?.participants?.find(p => p.userId === myId);
  const hasSubmitted = myParticipant?.status === 'submitted';
  const timeIsLow = timeLeft !== null && timeLeft < 60000;
  const timeIsWarning = timeLeft !== null && timeLeft < 300000;

  // ── SCREENS ────────────────────────────────────────────────

  if (connectionStatus === 'not_found') {
    return (
      <div style={centerStyle}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🚫</div>
          <h2 style={{ color: '#fff', marginBottom: 8 }}>Room Not Found</h2>
          <p style={{ color: '#606060', marginBottom: 20 }}>This battle room has expired or doesn't exist.</p>
          <button onClick={() => navigate('/arena')} className="btn-teal">Back to Arena</button>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div style={centerStyle}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 48, height: 48, margin: '0 auto 16px',
            border: '3px solid #1a1a1a', borderTopColor: '#00d4aa',
            borderRadius: '50%', animation: 'spin 0.8s linear infinite',
          }} />
          <div style={{ color: '#606060', fontSize: 14 }}>
            {connected ? 'Loading battle room...' : 'Connecting to server...'}
          </div>
          <button onClick={requestRoom} style={{
            marginTop: 16, padding: '8px 20px', background: 'transparent',
            border: '1px solid #2a2a2a', borderRadius: 6, color: '#606060',
            cursor: 'pointer', fontSize: 13,
          }}>
            Retry
          </button>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (room.status === 'countdown' || (countdown !== null && room.status !== 'active')) {
    return (
      <div style={centerStyle}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 12, color: '#505050', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '3px' }}>
            Battle starts in
          </div>
          <div style={{
            fontSize: 140, fontWeight: 900, lineHeight: 1,
            color: '#00d4aa', fontFamily: 'var(--font-code)',
            textShadow: '0 0 80px rgba(0,212,170,0.4)',
            animation: 'pop 0.5s ease',
          }}>
            {countdown}
          </div>
          <div style={{ color: '#404040', marginTop: 16, fontSize: 13 }}>
            {room.problem?.title}
          </div>
        </div>
        <style>{`@keyframes pop { 0%{transform:scale(0.4);opacity:0} 70%{transform:scale(1.1)} 100%{transform:scale(1);opacity:1} }`}</style>
      </div>
    );
  }

  if (room.status === 'waiting') {
    return (
      <div style={centerStyle}>
        <WaitingRoom room={room} myId={myId} isReady={isReady} onReady={handleReady} onLeave={handleLeave} />
      </div>
    );
  }

  if (battleEnded && endData) {
    return <BattleEndScreen endData={endData} myId={myId} onLeave={handleLeave} />;
  }

  // ── ACTIVE BATTLE ───────────────────────────────────────────
  return (
    <div style={{ height: 'calc(100vh - 56px)', display: 'flex', flexDirection: 'column', background: '#0a0a0a', overflow: 'hidden', position: 'relative' }}>

      {/* Toasts */}
      <div style={{ position: 'fixed', top: 68, right: 16, zIndex: 999, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {notifications.map(n => (
          <div key={n.id} style={{
            padding: '8px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600,
            background: n.type === 'error' ? '#ef4743' : n.type === 'warning' ? '#ffa116' : '#00d4aa',
            color: '#000', boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
            animation: 'fadeIn 0.2s ease',
          }}>{n.msg}</div>
        ))}
      </div>

      {/* Topbar */}
      <div style={{
        height: 48, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px', background: '#111', borderBottom: '1px solid #1e1e1e', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 11, fontWeight: 800, color: '#00d4aa', background: 'rgba(0,212,170,0.1)', padding: '3px 10px', borderRadius: 4, letterSpacing: '1px' }}>
            {room.mode}
          </span>
          <span style={{ fontSize: 10, color: '#2a2a2a', fontFamily: 'var(--font-code)' }}>#{roomId}</span>
        </div>

        <div style={{
          fontFamily: 'var(--font-code)', fontSize: 22, fontWeight: 900, letterSpacing: '3px',
          color: timeIsLow ? '#ef4743' : timeIsWarning ? '#ffa116' : '#fff',
        }}>
          {formatTime(timeLeft)}
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {room.participants.map(p => (
            <div key={p.userId} style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 6,
              background: p.userId === myId ? 'rgba(0,212,170,0.08)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${p.userId === myId ? 'rgba(0,212,170,0.2)' : '#1e1e1e'}`,
            }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: STATUS_COLORS[p.status] || '#333' }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: p.userId === myId ? '#00d4aa' : '#808080' }}>{p.username}</span>
              <span style={{ fontSize: 11, color: '#333', fontFamily: 'var(--font-code)' }}>{p.passedCount}/{p.totalCount}</span>
              {p.status === 'submitted' && <span style={{ fontSize: 10, color: '#00d4aa' }}>✓</span>}
            </div>
          ))}
          {opponentTyping && <span style={{ fontSize: 11, color: '#ffa116' }}>✍️</span>}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>

        {/* Problem pane */}
        <div style={{ width: '38%', minWidth: 280, borderRight: '1px solid #1e1e1e', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '8px 16px', borderBottom: '1px solid #1a1a1a', fontSize: 11, color: '#404040', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
            Problem
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px' }}>
            {room.problem && (
              <>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 8 }}>
                  #{room.problem.number} {room.problem.title}
                </div>
                <div style={{ marginBottom: 10 }}>
                  {(room.problem.tags || []).map(t => <span key={t} className="tag" style={{ marginRight: 4, fontSize: 10 }}>{t}</span>)}
                </div>
                <ProblemDescription text={room.problem.description} />
              </>
            )}
          </div>
        </div>

        {/* Editor pane */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

          {/* Editor toolbar */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '6px 14px', background: '#111', borderBottom: '1px solid #1e1e1e', flexShrink: 0,
          }}>
            <div style={{ display: 'flex', gap: 4 }}>
              {['javascript', 'python'].map(lang => (
                <button key={lang} onClick={() => handleLanguageChange(lang)} style={{
                  padding: '4px 12px', borderRadius: 5, fontSize: 12, fontWeight: 500, cursor: 'pointer',
                  border: '1px solid', transition: 'all 0.15s',
                  borderColor: language === lang ? '#00d4aa' : '#2a2a2a',
                  background: language === lang ? 'rgba(0,212,170,0.1)' : 'transparent',
                  color: language === lang ? '#00d4aa' : '#505050',
                }}>
                  {lang === 'javascript' ? 'JavaScript' : 'Python'}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {hasSubmitted && (
                <span style={{ fontSize: 12, color: '#00d4aa', fontWeight: 600 }}>
                  ✓ {myParticipant?.passedCount}/{myParticipant?.totalCount} passed
                </span>
              )}
              <button onClick={handleSubmit} disabled={submitting || hasSubmitted} style={{
                padding: '7px 22px', borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: hasSubmitted || submitting ? 'not-allowed' : 'pointer',
                border: `1px solid ${hasSubmitted ? '#00d4aa' : 'transparent'}`,
                background: hasSubmitted ? 'rgba(0,212,170,0.1)' : submitting ? 'rgba(0,212,170,0.5)' : '#00d4aa',
                color: hasSubmitted ? '#00d4aa' : '#000',
                display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.15s',
              }}>
                {submitting ? <><span className="loading-spinner" style={{ width: 12, height: 12 }} /> Checking...</>
                  : hasSubmitted ? '✓ Submitted' : '⚡ Submit'}
              </button>
              <button onClick={handleLeave} style={{
                padding: '7px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer',
                background: 'transparent', border: '1px solid #2a2a2a', color: '#505050',
              }}>Leave</button>
            </div>
          </div>

          {/* Monaco */}
          <div style={{ flex: 1, overflow: 'hidden', minHeight: 200 }}>
            <CodeEditor code={code} onChange={handleCodeChange} language={language} />
          </div>

          {/* Result panel */}
          {submitResult && (
            <div style={{
              borderTop: '1px solid #1e1e1e', background: '#0d0d0d',
              padding: '10px 16px', maxHeight: 160, overflowY: 'auto',
              animation: 'fadeIn 0.3s ease', flexShrink: 0,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: submitResult.status === 'Accepted' ? '#00d4aa' : '#ef4743' }}>
                  {submitResult.status}
                </span>
                <span style={{ fontSize: 12, color: '#505050' }}>
                  {submitResult.passedCount}/{submitResult.totalCount} tests
                </span>
                {submitResult.score !== undefined && (
                  <span style={{ fontSize: 12, color: '#ffa116', marginLeft: 'auto', fontWeight: 700 }}>+{submitResult.score} pts</span>
                )}
              </div>
              {submitResult.testResults?.slice(0, 5).map((tc, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, fontSize: 11, padding: '3px 0', color: '#505050' }}>
                  <span style={{ color: tc.passed ? '#00d4aa' : '#ef4743', fontWeight: 700 }}>{tc.passed ? '✓' : '✗'}</span>
                  <span>Case {i + 1}:</span>
                  {!tc.passed && <span style={{ color: '#404040' }}>expected <code style={{ color: '#a0a0a0' }}>{tc.expected}</code> got <code style={{ color: '#ef4743' }}>{tc.actual ?? 'null'}</code></span>}
                  {tc.error && <span style={{ color: '#ef4743' }}>{tc.error}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── WAITING ROOM ────────────────────────────────────────────
function WaitingRoom({ room, myId, isReady, onReady, onLeave }) {
  const allJoined = room.participants.length >= room.maxPlayers;
  return (
    <div style={{ maxWidth: 500, width: '100%', padding: 16 }}>
      <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 16, padding: '32px 28px', textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 10 }}>{room.mode === '1v1' ? '⚔️' : '🏟️'}</div>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#fff', marginBottom: 4 }}>{room.mode} Battle Room</h2>
        <div style={{ fontSize: 11, color: '#2a2a2a', fontFamily: 'var(--font-code)', marginBottom: 24 }}>#{room.roomId}</div>

        {room.problem && (
          <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 8, padding: '10px 14px', marginBottom: 24, textAlign: 'left' }}>
            <div style={{ fontSize: 10, color: '#404040', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Problem</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#c0c0c0' }}>#{room.problem.number} {room.problem.title}</div>
            <div style={{ fontSize: 11, color: '#00d4aa', marginTop: 2 }}>{room.problem.difficulty}</div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 20 }}>
          {Array.from({ length: room.maxPlayers }).map((_, i) => {
            const p = room.participants[i];
            const isMe = p?.userId === myId;
            return (
              <div key={i} style={{
                width: 90, padding: '12px 8px', borderRadius: 10, textAlign: 'center',
                background: p ? (isMe ? 'rgba(0,212,170,0.08)' : 'rgba(255,255,255,0.03)') : '#0a0a0a',
                border: `1px solid ${p ? (p.ready ? '#00d4aa' : isMe ? 'rgba(0,212,170,0.3)' : '#2a2a2a') : '#111'}`,
                transition: 'all 0.2s',
              }}>
                <div style={{
                  width: 38, height: 38, borderRadius: '50%', margin: '0 auto 8px',
                  background: p ? (isMe ? 'linear-gradient(135deg,#00d4aa,#1976d2)' : '#333') : '#111',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: p ? 16 : 20, fontWeight: 700, color: p ? (isMe ? '#000' : '#fff') : '#1a1a1a',
                }}>
                  {p ? p.username[0].toUpperCase() : '?'}
                </div>
                <div style={{ fontSize: 11, fontWeight: 600, color: p ? (isMe ? '#00d4aa' : '#c0c0c0') : '#1e1e1e', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 3 }}>
                  {p ? (isMe ? 'You' : p.username) : 'Waiting...'}
                </div>
                {p && <div style={{ fontSize: 10, fontWeight: 700, color: p.ready ? '#00d4aa' : '#303030' }}>{p.ready ? '✓ Ready' : 'Not ready'}</div>}
              </div>
            );
          })}
        </div>

        <div style={{ fontSize: 13, color: '#505050', marginBottom: 20 }}>
          {!allJoined ? `Waiting for ${room.maxPlayers - room.participants.length} more player(s)...`
            : isReady ? 'Waiting for others to ready up...'
            : 'All players joined! Press Ready when set.'}
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button onClick={onLeave} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid #2a2a2a', borderRadius: 8, color: '#606060', fontSize: 13, cursor: 'pointer' }}>
            Leave
          </button>
          {!isReady ? (
            <button onClick={onReady} disabled={!allJoined} style={{
              padding: '10px 28px', borderRadius: 8, fontSize: 13, fontWeight: 700,
              background: allJoined ? '#00d4aa' : '#111', color: allJoined ? '#000' : '#333',
              border: `1px solid ${allJoined ? '#00d4aa' : '#2a2a2a'}`,
              cursor: allJoined ? 'pointer' : 'not-allowed', transition: 'all 0.2s',
            }}>Ready!</button>
          ) : (
            <div style={{ padding: '10px 28px', borderRadius: 8, fontSize: 13, fontWeight: 700, background: 'rgba(0,212,170,0.1)', border: '1px solid #00d4aa', color: '#00d4aa' }}>
              ✓ Ready!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── END SCREEN ──────────────────────────────────────────────
function BattleEndScreen({ endData, myId, onLeave }) {
  const isWinner = endData.winner?.userId === myId;
  const sorted = [...(endData.participants || [])].sort((a, b) => b.score - a.score);
  return (
    <div style={{ ...centerStyle, padding: 24 }}>
      <div style={{ maxWidth: 500, width: '100%' }}>
        <div style={{
          background: '#111', border: `1px solid ${isWinner ? 'rgba(0,212,170,0.3)' : '#1e1e1e'}`,
          borderRadius: 16, padding: '36px 32px', textAlign: 'center', animation: 'fadeIn 0.4s ease',
        }}>
          <div style={{ fontSize: 60, marginBottom: 12 }}>{isWinner ? '🏆' : '💪'}</div>
          <h2 style={{ fontSize: 26, fontWeight: 900, color: isWinner ? '#00d4aa' : '#fff', marginBottom: 6 }}>
            {isWinner ? 'You Won!' : `${endData.winner?.username} Wins!`}
          </h2>
          <p style={{ color: '#505050', fontSize: 13, marginBottom: 28 }}>
            {endData.reason === 'timeout' ? '⏱ Time ran out' : '⚔️ Battle complete'}
          </p>
          <div style={{ marginBottom: 28 }}>
            {sorted.map((p, i) => (
              <div key={p.userId} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', marginBottom: 8,
                background: p.userId === myId ? 'rgba(0,212,170,0.05)' : '#0d0d0d',
                border: `1px solid ${i === 0 ? 'rgba(0,212,170,0.2)' : '#1a1a1a'}`, borderRadius: 10,
              }}>
                <div style={{ fontSize: 20, width: 28 }}>{['🥇','🥈','🥉'][i] || `${i+1}.`}</div>
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: p.userId === myId ? '#00d4aa' : '#d0d0d0' }}>
                    {p.username} {p.userId === myId && <span style={{ fontSize: 11, color: '#404040' }}>(you)</span>}
                  </div>
                  <div style={{ fontSize: 11, color: '#404040' }}>
                    {p.passedCount}/{p.totalCount} tests{p.finishTime ? ` · ${Math.round(p.finishTime/1000)}s` : ''}{p.status !== 'submitted' ? ' · Did not submit' : ''}
                  </div>
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: i === 0 ? '#00d4aa' : '#404040' }}>
                  {p.score}<span style={{ fontSize: 11, fontWeight: 400, color: '#333' }}>pts</span>
                </div>
              </div>
            ))}
          </div>
          <button onClick={onLeave} className="btn-teal" style={{ padding: '12px 32px', fontSize: 14 }}>
            Back to Arena
          </button>
        </div>
      </div>
    </div>
  );
}
