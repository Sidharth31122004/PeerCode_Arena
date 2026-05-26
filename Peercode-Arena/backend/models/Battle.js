const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: String,
  status: { type: String, enum: ['waiting', 'coding', 'submitted', 'finished'], default: 'waiting' },
  code: { type: String, default: '' },
  language: { type: String, default: 'javascript' },
  passedCount: { type: Number, default: 0 },
  totalCount: { type: Number, default: 0 },
  submittedAt: Date,
  finishTime: Number, // ms from battle start
  score: { type: Number, default: 0 },
  ready: { type: Boolean, default: false },
});

const battleSchema = new mongoose.Schema({
  roomId: { type: String, required: true, unique: true },
  mode: { type: String, enum: ['1v1', '4v4'], required: true },
  maxPlayers: { type: Number, required: true },
  status: {
    type: String,
    enum: ['waiting', 'countdown', 'active', 'finished'],
    default: 'waiting'
  },
  problem: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem' },
  participants: [participantSchema],
  winner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  winnerUsername: String,
  startedAt: Date,
  finishedAt: Date,
  duration: { type: Number, default: 1800000 }, // 30 min in ms
  isPublic: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Battle', battleSchema);
