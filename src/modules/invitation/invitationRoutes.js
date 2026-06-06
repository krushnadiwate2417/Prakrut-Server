const express = require('express');
const router = express.Router();
const ctrl = require('./invitationController');

// Public route - accessed via email link
router.get('/validate/:token', ctrl.validateInvitation);

module.exports = router;
