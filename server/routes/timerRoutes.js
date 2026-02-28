const express = require('express');
const router = express.Router();
const { getTimer, startTimer, pauseTimer, resetTimer } = require('../controllers/timerController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getTimer);
router.post('/start', protect, startTimer);
router.post('/pause', protect, pauseTimer);
router.post('/reset', protect, resetTimer);

module.exports = router;
