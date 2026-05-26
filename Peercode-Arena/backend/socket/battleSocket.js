const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const Battle = require('../models/Battle');
const Problem = require('../models/Problem');
const { evaluateCode } = require('../middleware/evaluator');

let io;

// Single source of truth for JWT secret - must match auth.js exactly
const getSecret = () => process.env.JWT_SECRET || 'fallback_secret_change_in_production';

// In-memory room state for fast access
const rooms = {}; // roomId -> room state
const userSockets = {}; // userId -> socketId

// Matchmaking queues
const queues = { '1v1': [], '4v4': [] };

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Auth middleware for socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required'));

      let decoded;
      try {
        decoded = jwt.verify(token, getSecret());
      } catch (jwtErr) {
        console.error('Socket JWT verify failed:', jwtErr.message);
        return next(new Error('Invalid token'));
      }

      const User = require('../models/User');
      const user = await User.findById(decoded.id).select('-password');
      if (!user) return next(new Error('User not found'));

      socket.user = user;
      next();
    } catch (err) {
      console.error('Socket auth error:', err.message);
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    userSockets[userId] = socket.id;
    console.log(`⚡ ${socket.user.username} connected [${socket.id}]`);

    // ─── MATCHMAKING ────────────────────────────────────────
    socket.on('join_queue', ({ mode }) => {
      if (!['1v1', '4v4'].includes(mode)) return;

      // Remove from any existing queue first
      removeFromQueues(userId);

      const entry = { userId, username: socket.user.username, socketId: socket.id };
      queues[mode].push(entry);

      socket.emit('queue_joined', { mode, position: queues[mode].length });
      console.log(`🎮 ${socket.user.username} joined ${mode} queue (${queues[mode].length} waiting)`);

      // Try to match
      tryMatch(mode);
    });

    socket.on('leave_queue', () => {
      removeFromQueues(userId);
      socket.emit('queue_left');
    });

    // ─── REQUEST ROOM STATE (called when BattleRoom component mounts) ──
    socket.on('request_room', ({ roomId }) => {
      const room = rooms[roomId];
      if (!room) {
        socket.emit('room_not_found', { roomId });
        return;
      }

      // Rejoin the socket.io room channel (in case of page refresh or redirect)
      socket.join(roomId);

      // Update socket ID for this participant
      const p = room.participants.find(p => p.userId === userId);
      if (p) {
        p.connected = true;
        p.socketId = socket.id;
      }

      // Send full room state back to this socket
      socket.emit('room_state', sanitizeRoom(room));
      console.log(`📡 ${socket.user.username} requested room ${roomId} — state sent`);

      // If battle already started, also send the timer info
      if (room.status === 'active' && room.startedAt) {
        socket.emit('battle_started', {
          room: sanitizeRoom(room),
          startedAt: room.startedAt,
          duration: room.duration,
        });
      }

      // If battle already ended
      if (room.status === 'finished' && room.endData) {
        socket.emit('battle_ended', room.endData);
      }

      // Notify others this player reconnected
      socket.to(roomId).emit('room_update', sanitizeRoom(room));
    });

    // ─── ROOM ACTIONS ────────────────────────────────────────
    socket.on('player_ready', async ({ roomId }) => {
      const room = rooms[roomId];
      if (!room) return;

      const p = room.participants.find(p => p.userId === userId);
      if (p) p.ready = true;

      io.to(roomId).emit('room_update', sanitizeRoom(room));

      // Start countdown if all ready
      const allReady = room.participants.every(p => p.ready);
      if (allReady && room.status === 'waiting') {
        startCountdown(roomId);
      }
    });

    socket.on('code_update', ({ roomId, code, language }) => {
      const room = rooms[roomId];
      if (!room || room.status !== 'active') return;
      const p = room.participants.find(p => p.userId === userId);
      if (p) {
        p.code = code;
        p.language = language;
      }
      // Broadcast typing indicator (not full code for privacy)
      socket.to(roomId).emit('opponent_typing', { userId, username: socket.user.username });
    });

    socket.on('battle_submit', async ({ roomId, code, language }) => {
      const room = rooms[roomId];
      if (!room || room.status !== 'active') return;

      const p = room.participants.find(p => p.userId === userId);
      if (!p || p.status === 'submitted') return;

      try {
        const problem = await Problem.findById(room.problemId);
        if (!problem) return;

        const result = evaluateCode(code, language, problem.testCases);
        const now = Date.now();
        const finishTime = now - room.startedAt;

        p.code = code;
        p.language = language;
        p.status = 'submitted';
        p.passedCount = result.passedCount;
        p.totalCount = result.totalCount;
        p.submittedAt = now;
        p.finishTime = finishTime;
        p.score = calculateScore(result.passedCount, result.totalCount, finishTime, room.duration);

        // Notify room of submission
        io.to(roomId).emit('player_submitted', {
          userId,
          username: socket.user.username,
          passedCount: result.passedCount,
          totalCount: result.totalCount,
          status: result.status,
          score: p.score,
        });

        io.to(roomId).emit('room_update', sanitizeRoom(room));

        // Check if battle should end
        checkBattleEnd(roomId);

        // Send private result to submitter
        socket.emit('submit_result', {
          ...result,
          score: p.score,
          finishTime,
        });

      } catch (err) {
        socket.emit('submit_error', { message: err.message });
      }
    });

    socket.on('leave_room', ({ roomId }) => {
      handleLeaveRoom(socket, roomId, userId);
    });

    socket.on('disconnect', () => {
      console.log(`💤 ${socket.user.username} disconnected`);
      delete userSockets[userId];
      removeFromQueues(userId);

      // Mark as disconnected in any active room
      Object.keys(rooms).forEach(roomId => {
        const room = rooms[roomId];
        const p = room.participants.find(p => p.userId === userId);
        if (p) {
          p.connected = false;
          io.to(roomId).emit('player_disconnected', { userId, username: p.username });
          io.to(roomId).emit('room_update', sanitizeRoom(room));
        }
      });
    });
  });

  return io;
}

// ─── MATCHMAKING LOGIC ─────────────────────────────────────
function tryMatch(mode) {
  const maxPlayers = mode === '1v1' ? 2 : 4;
  if (queues[mode].length < maxPlayers) return;

  const players = queues[mode].splice(0, maxPlayers);
  createRoom(mode, players);
}

async function createRoom(mode, players) {
  const roomId = uuidv4().slice(0, 8).toUpperCase();
  const maxPlayers = mode === '1v1' ? 2 : 4;

  // Pick a random easy problem
  const count = await Problem.countDocuments({ difficulty: 'Easy' });
  const skip = Math.floor(Math.random() * count);
  const problem = await Problem.findOne({ difficulty: 'Easy' }).skip(skip);

  if (!problem) {
    players.forEach(p => {
      const sock = io.sockets.sockets.get(p.socketId);
      if (sock) sock.emit('match_error', { message: 'No problems available' });
    });
    return;
  }

  const room = {
    roomId,
    mode,
    maxPlayers,
    status: 'waiting',
    problemId: problem._id.toString(),
    problem: {
      _id: problem._id,
      number: problem.number,
      title: problem.title,
      description: problem.description,
      difficulty: problem.difficulty,
      tags: problem.tags,
      testCases: problem.testCases.slice(0, 3), // show only sample cases
      codeTemplates: problem.codeTemplates,
    },
    participants: players.map(p => ({
      userId: p.userId,
      username: p.username,
      status: 'waiting',
      code: problem.codeTemplates?.javascript || '',
      language: 'javascript',
      passedCount: 0,
      totalCount: problem.testCases.length,
      score: 0,
      ready: false,
      connected: true,
    })),
    startedAt: null,
    duration: 1800000, // 30 min
    createdAt: Date.now(),
  };

  rooms[roomId] = room;

  // Save to DB
  try {
    await Battle.create({
      roomId,
      mode,
      maxPlayers,
      problem: problem._id,
      participants: players.map(p => ({
        user: p.userId,
        username: p.username,
      })),
    });
  } catch (e) {
    console.error('Battle DB save error:', e.message);
  }

  // Join all players to room
  players.forEach(p => {
    const sock = io.sockets.sockets.get(p.socketId);
    if (sock) {
      sock.join(roomId);
      sock.emit('match_found', { roomId, room: sanitizeRoom(room) });
    }
  });

  console.log(`🏟️  Room ${roomId} created for ${mode} battle`);
}

// ─── COUNTDOWN & GAME FLOW ─────────────────────────────────
function startCountdown(roomId) {
  const room = rooms[roomId];
  if (!room) return;
  room.status = 'countdown';

  let count = 3;
  io.to(roomId).emit('countdown_start', { count });

  const interval = setInterval(() => {
    count--;
    if (count > 0) {
      io.to(roomId).emit('countdown_tick', { count });
    } else {
      clearInterval(interval);
      startBattle(roomId);
    }
  }, 1000);
}

function startBattle(roomId) {
  const room = rooms[roomId];
  if (!room) return;

  room.status = 'active';
  room.startedAt = Date.now();
  room.participants.forEach(p => p.status = 'coding');

  io.to(roomId).emit('battle_started', {
    room: sanitizeRoom(room),
    startedAt: room.startedAt,
    duration: room.duration,
  });

  console.log(`⚔️  Battle ${roomId} started!`);

  // Auto-end after duration
  setTimeout(() => {
    if (rooms[roomId]?.status === 'active') {
      endBattle(roomId, 'timeout');
    }
  }, room.duration);
}

function checkBattleEnd(roomId) {
  const room = rooms[roomId];
  if (!room || room.status !== 'active') return;

  const allSubmitted = room.participants
    .filter(p => p.connected)
    .every(p => p.status === 'submitted');

  // For 1v1: end when both submit OR one gets 100%
  if (room.mode === '1v1') {
    const perfect = room.participants.find(p => p.passedCount === p.totalCount && p.status === 'submitted');
    if (perfect || allSubmitted) {
      setTimeout(() => endBattle(roomId, 'completed'), 1500);
    }
  } else {
    // 4v4: end when all submit
    if (allSubmitted) {
      setTimeout(() => endBattle(roomId, 'completed'), 1500);
    }
  }
}

function endBattle(roomId, reason) {
  const room = rooms[roomId];
  if (!room || room.status === 'finished') return;

  room.status = 'finished';
  room.finishedAt = Date.now();

  // Calculate winner (highest score, then fastest time)
  const submitted = room.participants.filter(p => p.status === 'submitted');
  submitted.sort((a, b) => b.score - a.score || a.finishTime - b.finishTime);

  const winner = submitted[0] || room.participants[0];
  room.winner = winner;

  const endData = {
    reason,
    winner: { userId: winner.userId, username: winner.username, score: winner.score },
    participants: room.participants.map(p => ({
      userId: p.userId,
      username: p.username,
      score: p.score,
      passedCount: p.passedCount,
      totalCount: p.totalCount,
      finishTime: p.finishTime,
      status: p.status,
    })),
  };

  // Store endData on room for rejoining players
  room.endData = endData;

  io.to(roomId).emit('battle_ended', endData);

  // Update DB
  Battle.findOneAndUpdate({ roomId }, {
    status: 'finished',
    winner: winner.userId,
    winnerUsername: winner.username,
    finishedAt: room.finishedAt,
    'participants.$[].status': 'finished',
  }).catch(console.error);

  // Cleanup room after 5 minutes
  setTimeout(() => { delete rooms[roomId]; }, 300000);

  console.log(`🏆 Battle ${roomId} ended. Winner: ${winner.username}`);
}

// ─── HELPERS ───────────────────────────────────────────────
function handleLeaveRoom(socket, roomId, userId) {
  const room = rooms[roomId];
  if (!room) return;
  socket.leave(roomId);
  const p = room.participants.find(p => p.userId === userId);
  if (p) {
    p.connected = false;
    io.to(roomId).emit('player_left', { userId, username: p.username });
    io.to(roomId).emit('room_update', sanitizeRoom(room));
  }
}

function removeFromQueues(userId) {
  ['1v1', '4v4'].forEach(mode => {
    queues[mode] = queues[mode].filter(p => p.userId !== userId);
  });
}

function calculateScore(passed, total, finishTime, duration) {
  if (total === 0) return 0;
  const accuracy = passed / total;
  const timeBonus = Math.max(0, 1 - finishTime / duration);
  return Math.round(accuracy * 800 + timeBonus * 200);
}

function sanitizeRoom(room) {
  return {
    roomId: room.roomId,
    mode: room.mode,
    maxPlayers: room.maxPlayers,
    status: room.status,
    problem: room.problem,
    participants: room.participants.map(p => ({
      userId: p.userId,
      username: p.username,
      status: p.status,
      passedCount: p.passedCount,
      totalCount: p.totalCount,
      score: p.score,
      ready: p.ready,
      connected: p.connected,
      finishTime: p.finishTime,
      language: p.language,
    })),
    startedAt: room.startedAt,
    duration: room.duration,
    winner: room.winner,
  };
}

function getQueueStatus() {
  return {
    '1v1': queues['1v1'].length,
    '4v4': queues['4v4'].length,
  };
}

module.exports = { initSocket, getQueueStatus };
