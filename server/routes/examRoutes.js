const express = require('express');
const router = express.Router();
const { getExams, createExam, deleteExam } = require('../controllers/examController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getExams);
router.post('/', protect, createExam);
router.delete('/:id', protect, deleteExam);

module.exports = router;
