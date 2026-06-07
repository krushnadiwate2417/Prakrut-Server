const express = require('express');
const router = express.Router();
const { authenticate, requireRole, requireCredits } = require('../../shared/middleware/authMiddleware');
const ctrl = require('./interviewController');


router.use(authenticate);


router.get('/analytics',   requireRole('organization'), ctrl.getAnalytics);
router.post('/',           requireRole('organization'), ctrl.createInterview);
router.put('/:id',         requireRole('organization'), ctrl.updateInterview);
router.post('/:id/invite', requireRole('organization'), ctrl.inviteCandidates);
router.get('/:id/results', requireRole('organization'), ctrl.getResults);
router.get('/:id/results/:submissionId', requireRole('organization'), ctrl.getResultDetail);
router.post('/:id/results/:submissionId/evaluate', requireRole('organization'), ctrl.triggerEvaluation);


router.post('/adaptive/next', requireRole('candidate'), ctrl.generateAdaptiveQuestion);
router.post('/:id/submit', requireRole('candidate'), ctrl.submitInterview);


router.get('/',    ctrl.getInterviews);
router.get('/:id', ctrl.getInterview);

module.exports = router;
