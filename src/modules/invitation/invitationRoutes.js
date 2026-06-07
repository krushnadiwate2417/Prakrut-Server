const express = require('express');
const router = express.Router();
const ctrl = require('./invitationController');


router.get('/validate/:token', ctrl.validateInvitation);

module.exports = router;
