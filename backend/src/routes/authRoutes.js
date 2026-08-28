const express = require('express');
const rateLimit = require('express-rate-limit');
const { login, register, me } = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();
const loginLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: 10,
	standardHeaders: 'draft-7',
	legacyHeaders: false,
	message: { message: 'Too many login attempts. Please try again later.' },
});

router.post('/login', loginLimiter, login);
router.post('/register', register);
router.get('/me', requireAuth, me);

module.exports = router;
