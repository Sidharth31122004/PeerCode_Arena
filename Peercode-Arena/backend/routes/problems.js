const express = require('express');
const Problem = require('../models/Problem');
const { optionalAuth } = require('../middleware/auth');
const router = express.Router();

// GET /api/problems
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { difficulty, tag, search, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (difficulty) filter.difficulty = difficulty;
    if (tag) filter.tags = tag;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const problems = await Problem.find(filter)
      .select('number title slug difficulty tags acceptanceRate totalSubmissions')
      .sort({ number: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Problem.countDocuments(filter);
    res.json({ problems, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/problems/:slug
router.get('/:slug', optionalAuth, async (req, res) => {
  try {
    const problem = await Problem.findOne({
      $or: [
        { slug: req.params.slug },
        { number: parseInt(req.params.slug) || -1 }
      ]
    });
    if (!problem) return res.status(404).json({ message: 'Problem not found' });
    res.json(problem);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
