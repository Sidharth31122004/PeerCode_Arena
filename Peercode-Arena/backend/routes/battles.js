const express = require('express');
const Battle = require('../models/Battle');
const { auth } = require('../middleware/auth');
const { getQueueStatus } = require('../socket/battleSocket');
const router = express.Router();

// GET /api/battles/queue-status
router.get('/queue-status', (req, res) => {
  res.json(getQueueStatus());
});

// GET /api/battles/my
router.get('/my', auth, async (req, res) => {
  try {
    const battles = await Battle.find({
      'participants.user': req.user._id,
      status: 'finished',
    })
      .populate('problem', 'title slug number difficulty')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(battles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/battles/:roomId
router.get('/:roomId', auth, async (req, res) => {
  try {
    const battle = await Battle.findOne({ roomId: req.params.roomId })
      .populate('problem', 'title slug number difficulty')
      .populate('participants.user', 'username');
    if (!battle) return res.status(404).json({ message: 'Battle not found' });
    res.json(battle);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
