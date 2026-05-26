const express = require('express');
const User = require('../models/User');
const Submission = require('../models/Submission');
const { auth } = require('../middleware/auth');
const router = express.Router();

// GET /api/users/profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('solvedProblems', 'title slug number difficulty')
      .populate('attemptedProblems', 'title slug number difficulty');

    const recentSubmissions = await Submission.find({ user: req.user._id })
      .populate('problem', 'title slug number difficulty')
      .sort({ createdAt: -1 })
      .limit(10)
      .select('-code -testResults');

    const stats = {
      solved: user.solvedProblems.length,
      attempted: user.attemptedProblems.length,
      easy: user.solvedProblems.filter(p => p.difficulty === 'Easy').length,
      medium: user.solvedProblems.filter(p => p.difficulty === 'Medium').length,
      hard: user.solvedProblems.filter(p => p.difficulty === 'Hard').length,
    };

    res.json({ user, stats, recentSubmissions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
