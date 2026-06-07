const express = require('express');
const router = express.Router();
const { authenticate, requireRole } = require('../../shared/middleware/authMiddleware');
const {
  getStats,
  getCandidates,
  getOrganizations,
  getRecentActivity,
  getCandidateDetail,
  getOrganizationDetail,
} = require('./adminController');


router.use(authenticate, requireRole('admin'));

router.get('/stats', getStats);
router.get('/candidates', getCandidates);
router.get('/candidates/:id', getCandidateDetail);
router.get('/organizations', getOrganizations);
router.get('/organizations/:id', getOrganizationDetail);
router.get('/recent-activity', getRecentActivity);

module.exports = router;
