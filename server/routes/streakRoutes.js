const express = require('express');
const router = express.Router();
const { getStreak } = require('../controllers/streakController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getStreak);

module.exports = router;
