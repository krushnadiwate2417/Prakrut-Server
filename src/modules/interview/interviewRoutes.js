const express = require('express');
const router = express.Router();
const { authenticate, requireRole, requireCredits } = require('../../shared/middleware/authMiddleware');
const ctrl = require('./interviewController');

// All interview routes require authentication
router.use(authenticate);

// Org-only routes
router.get('/analytics',   requireRole('organization'), ctrl.getAnalytics);
router.post('/',           requireRole('organization'), ctrl.createInterview);
router.put('/:id',         requireRole('organization'), ctrl.updateInterview);
router.post('/:id/invite', requireRole('organization'), ctrl.inviteCandidates);
router.get('/:id/results', requireRole('organization'), ctrl.getResults);
router.get('/:id/results/:submissionId', requireRole('organization'), ctrl.getResultDetail);
router.post('/:id/results/:submissionId/evaluate', requireRole('organization'), ctrl.triggerEvaluation);

// Candidate-only routes
router.post('/adaptive/next', requireRole('candidate'), ctrl.generateAdaptiveQuestion);
router.post('/:id/submit', requireRole('candidate'), requireCredits(5), ctrl.submitInterview);

// Shared routes
router.get('/',    ctrl.getInterviews);
router.get('/:id', ctrl.getInterview);

module.exports = router;
