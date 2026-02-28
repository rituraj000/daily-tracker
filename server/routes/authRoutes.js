const express = require('express');
const router = express.Router();
const { login, register, getMe, updatePhoto } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/login', login);
router.post('/register', register);
router.get('/me', protect, getMe);
router.patch('/photo', protect, updatePhoto);

module.exports = router;
