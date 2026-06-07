const Invitation = require('./invitationModel');
const Interview = require('../interview/interviewModel');
const { asyncHandler } = require('../../shared/middleware/errorHandler');
const AppError = require('../../shared/utils/AppError');


exports.validateInvitation = asyncHandler(async (req, res) => {
  const { token } = req.params;

  
  const invitation = await Invitation.findOne({ inviteToken: token });
  
  if (!invitation) {
    throw new AppError('Invalid or expired invitation token.', 404);
  }

  
  if (invitation.expiresAt && invitation.expiresAt < Date.now()) {
    invitation.status = 'expired';
    await invitation.save();
    throw new AppError('This invitation has expired.', 400);
  }

  if (invitation.status === 'completed') {
    throw new AppError('This interview has already been completed.', 400);
  }

  
  const interview = await Interview.findById(invitation.interviewId)
    .populate('organizationId', 'companyName');

  if (!interview || !interview.isActive) {
    throw new AppError('The associated interview is no longer active.', 404);
  }

  const now = new Date();
  if (interview.startDate && now < new Date(interview.startDate)) {
    throw new AppError(`This interview has not started yet. It will be available from ${new Date(interview.startDate).toLocaleString()}.`, 403);
  }
  if (interview.endDate && now > new Date(interview.endDate)) {
    throw new AppError('This interview has ended and is no longer accepting submissions.', 403);
  }

  
  if (invitation.status === 'pending') {
    invitation.status = 'started';
    await invitation.save();
  }

  res.status(200).json({
    status: 'success',
    data: {
      invitationId: invitation._id,
      candidateEmail: invitation.candidateEmail,
      interview: {
        _id: interview._id,
        title: interview.title,
        role: interview.role,
        duration: interview.duration,
        companyName: interview.organizationId?.companyName || 'Unknown Company',
        questions: interview.questions.map(q => ({
          questionText: q.questionText,
          type: q.type,
          difficulty: q.difficulty
        }))
      }
    }
  });
});
