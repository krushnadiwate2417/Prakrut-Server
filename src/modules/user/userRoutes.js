const express = require('express');
const router = express.Router();
const { 
  getProfile, 
  updateProfile, 
  getCredits, 
  getMySubmissions, 
  getMySubmissionDetail,
  getMyInvitations 
} = require('./userController');

router.get('/me', getProfile);
router.put('/me', updateProfile);
router.get('/me/credits', getCredits);
router.get('/me/submissions', getMySubmissions);
router.get('/me/submissions/:id', getMySubmissionDetail);
router.get('/me/invitations', getMyInvitations);

module.exports = router;
