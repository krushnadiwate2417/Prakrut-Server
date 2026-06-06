const Candidate = require('./candidateModel');
const Organization = require('./organizationModel');
const { asyncHandler } = require('../../shared/middleware/errorHandler');
const AppError = require('../../shared/utils/AppError');

const getModel = (role) => {
  return role === 'candidate' ? Candidate : Organization;
};

/** GET /api/v1/users/me */
exports.getProfile = asyncHandler(async (req, res) => {
  const Model = getModel(req.user.role);
  const user = await Model.findById(req.user.id);
  if (!user) throw new AppError('User not found.', 404);
  res.status(200).json({ status: 'success', data: { user } });
});

/** PUT /api/v1/users/me */
exports.updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'companyName', 'industry', 'website', 'contactPerson', 'phoneNumber', 'description'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  const Model = getModel(req.user.role);
  const user = await Model.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
  res.status(200).json({ status: 'success', data: { user } });
});

/** GET /api/v1/users/me/credits */
exports.getCredits = asyncHandler(async (req, res) => {
  if (req.user.role !== 'candidate') {
    throw new AppError('Only candidates have credits.', 400);
  }
  const user = await Candidate.findById(req.user.id).select('credits');
  if (!user) throw new AppError('Candidate not found.', 404);
  res.status(200).json({ status: 'success', data: { credits: user.credits } });
});

/** GET /api/v1/users/me/submissions */
exports.getMySubmissions = asyncHandler(async (req, res) => {
  const Submission = require('../submission/submissionModel');
  const submissions = await Submission.find({ candidateId: req.user.id })
    .populate('interviewId', 'title role')
    .sort({ createdAt: -1 });

  res.status(200).json({ status: 'success', data: { submissions } });
});

/** GET /api/v1/users/me/submissions/:id */
exports.getMySubmissionDetail = asyncHandler(async (req, res) => {
  const Submission = require('../submission/submissionModel');
  const submission = await Submission.findOne({ _id: req.params.id, candidateId: req.user.id })
    .populate('interviewId', 'title role questions');

  if (!submission) throw new AppError('Submission not found.', 404);
  res.status(200).json({ status: 'success', data: { submission } });
});

/** GET /api/v1/users/me/invitations */
exports.getMyInvitations = asyncHandler(async (req, res) => {
  if (req.user.role !== 'candidate') {
    throw new AppError('Only candidates can have invitations.', 400);
  }
  
  const Invitation = require('../invitation/invitationModel');
  const user = await Candidate.findById(req.user.id);
  if (!user) throw new AppError('Candidate not found.', 404);
  
  const invitations = await Invitation.find({ 
    candidateEmail: user.email.toLowerCase(),
    status: { $in: ['pending', 'started'] } 
  })
    .populate({
      path: 'interviewId',
      populate: {
        path: 'organizationId',
        select: 'companyName email'
      }
    })
    .sort({ createdAt: -1 });

  res.status(200).json({ status: 'success', data: { invitations } });
});
