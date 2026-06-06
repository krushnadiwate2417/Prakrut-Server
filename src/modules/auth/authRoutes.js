const express = require('express');
const router = express.Router();
const { register, login, refreshToken } = require('./authController');

router.post('/register', register);
router.post('/signup', register); // Alias for signup
router.post('/login', login);
router.post('/refresh-token', refreshToken);
router.post('/refreshToken', refreshToken); // Alias for camelCase

module.exports = router;
