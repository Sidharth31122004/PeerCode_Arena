const express = require('express');
const Submission = require('../models/Submission');
const Problem = require('../models/Problem');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { evaluateCode } = require('../middleware/evaluator');
const router = express.Router();

// POST /api/submissions/run
router.post('/run', auth, async (req, res) => {
  try {
    const { problemId, code, language = 'javascript' } = req.body;
    if (!problemId || !code) return res.status(400).json({ message: 'problemId and code required' });

    const problem = await Problem.findById(problemId);
    if (!problem) return res.status(404).json({ message: 'Problem not found' });

    const sampleCases = problem.testCases.slice(0, 3);
    const result = evaluateCode(code, language, sampleCases);

    res.json({ ...result, mode: 'run' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/submissions/submit
router.post('/submit', auth, async (req, res) => {
  try {
    const { problemId, code, language = 'javascript' } = req.body;
    if (!problemId || !code) return res.status(400).json({ message: 'problemId and code required' });

    const problem = await Problem.findById(problemId);
    if (!problem) return res.status(404).json({ message: 'Problem not found' });

    const result = evaluateCode(code, language, problem.testCases);
    const avgRuntime = result.testResults.reduce((a, b) => a + (b.runtime || 0), 0) / result.testResults.length;

    const submission = await Submission.create({
      user: req.user._id,
      problem: problem._id,
      code,
      language,
      status: result.status,
      testResults: result.testResults,
      runtime: Math.round(avgRuntime),
      memory: Math.floor(Math.random() * 10 + 35),
      passedCount: result.passedCount,
      totalCount: result.totalCount
    });

    await Problem.findByIdAndUpdate(problem._id, {
      $inc: {
        totalSubmissions: 1,
        acceptedSubmissions: result.status === 'Accepted' ? 1 : 0
      }
    });

    if (result.status === 'Accepted') {
      await User.findByIdAndUpdate(req.user._id, {
        $addToSet: { solvedProblems: problem._id }
      });
    }
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { attemptedProblems: problem._id }
    });

    res.json({ ...result, submissionId: submission._id, mode: 'submit' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/submissions/problem/:problemId
router.get('/problem/:problemId', auth, async (req, res) => {
  try {
    const submissions = await Submission.find({
      user: req.user._id,
      problem: req.params.problemId
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('-code -testResults');
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/submissions/my
router.get('/my', auth, async (req, res) => {
  try {
    const submissions = await Submission.find({ user: req.user._id })
      .populate('problem', 'title slug number difficulty')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/submissions/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('problem', 'title slug number');
    if (!submission) return res.status(404).json({ message: 'Submission not found' });
    if (submission.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Access denied' });
    res.json(submission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
