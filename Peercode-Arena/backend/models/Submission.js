const mongoose = require('mongoose');

const testResultSchema = new mongoose.Schema({
  input: String,
  expected: String,
  actual: String,
  passed: Boolean,
  error: String,
  runtime: Number
});

const submissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  problem: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
  code: { type: String, required: true },
  language: { type: String, enum: ['javascript', 'python'], default: 'javascript' },
  status: { type: String, enum: ['Accepted', 'Wrong Answer', 'Runtime Error', 'Time Limit Exceeded', 'Compilation Error'], required: true },
  testResults: [testResultSchema],
  runtime: { type: Number },
  memory: { type: Number },
  passedCount: { type: Number, default: 0 },
  totalCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Submission', submissionSchema);
