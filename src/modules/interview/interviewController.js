const Interview = require('./interviewModel');
const Submission = require('../submission/submissionModel');
const Invitation = require('../invitation/invitationModel');
const { generateInviteToken } = require('../../shared/utils/tokenUtils');
const { sendInterviewInvite } = require('../../shared/utils/emailService');
const { evaluateSubmission } = require('../ai/evaluationService');
const { asyncHandler } = require('../../shared/middleware/errorHandler');
const AppError = require('../../shared/utils/AppError');


exports.createInterview = asyncHandler(async (req, res) => {
  const { title, description, role, scheduledAt, duration, accessType, questions, startDate, endDate } = req.body;

  if (!title || !role) throw new AppError('Title and role are required.', 400);

  const interview = await Interview.create({
    organizationId: req.user.id,
    title, description, role, scheduledAt, duration, accessType, startDate, endDate,
    questions: questions || [],
  });

  res.status(201).json({
    status: 'success',
    message: 'Interview created successfully',
    data: { interview },
  });
});


exports.getInterviews = asyncHandler(async (req, res) => {
  let filter = {};

  if (req.user.role === 'organization') {
    filter.organizationId = req.user.id;
  } else {
    filter.accessType = 'public';
    filter.isActive = true;
  }

  const interviews = await Interview.find(filter)
    .populate('organizationId', 'companyName email')
    .sort({ createdAt: -1 });

  res.status(200).json({
    status: 'success',
    data: { interviews, total: interviews.length },
  });
});


exports.getInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.id)
    .populate('organizationId', 'companyName email');
  if (!interview) throw new AppError('Interview not found.', 404);

  if (req.user.role === 'candidate') {
    const now = new Date();
    if (interview.startDate && now < new Date(interview.startDate)) {
      throw new AppError(`This interview has not started yet. It will be available from ${new Date(interview.startDate).toLocaleString()}.`, 403);
    }
    let deadline = interview.endDate;
    if (!deadline) {
      const Candidate = require('../user/candidateModel');
      const candidate = await Candidate.findById(req.user.id);
      if (candidate) {
        const invitation = await Invitation.findOne({
          interviewId: interview._id,
          candidateEmail: candidate.email.toLowerCase(),
        });
        if (invitation) {
          deadline = invitation.expiresAt;
        }
      }
    }
    if (deadline && now > new Date(deadline)) {
      throw new AppError('This interview has ended and is no longer accepting submissions.', 403);
    }
  }

  res.status(200).json({ status: 'success', data: { interview } });
});


exports.updateInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOneAndUpdate(
    { _id: req.params.id, organizationId: req.user.id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!interview) throw new AppError('Interview not found or unauthorized.', 404);

  res.status(200).json({ status: 'success', data: { interview } });
});


exports.inviteCandidates = asyncHandler(async (req, res) => {
  const { emails } = req.body;
  if (!emails || !Array.isArray(emails) || emails.length === 0) {
    throw new AppError('Provide an array of candidate emails.', 400);
  }

  const interview = await Interview.findOne({ _id: req.params.id, organizationId: req.user.id })
    .populate('organizationId', 'companyName');
  if (!interview) throw new AppError('Interview not found or unauthorized.', 404);

  const results = [];
  for (const email of emails) {
    try {
      const token = generateInviteToken(email, interview._id.toString());
      const inviteLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/interview/join/${token}`;

      await Invitation.findOneAndUpdate(
        { interviewId: interview._id, candidateEmail: email.toLowerCase() },
        {
          inviteToken: token,
          status: 'pending',
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
        { upsert: true, new: true }
      );

      await sendInterviewInvite(email, email, interview.organizationId.companyName, interview.title, inviteLink);
      results.push({ email, status: 'sent' });
    } catch (err) {
      results.push({ email, status: 'failed', error: err.message });
    }
  }

  res.status(200).json({ status: 'success', data: { results } });
});


exports.submitInterview = asyncHandler(async (req, res) => {
  const { answers } = req.body;
  if (!answers || answers.length === 0) throw new AppError('Answers are required.', 400);

  const interview = await Interview.findById(req.params.id);
  if (!interview) throw new AppError('Interview not found.', 404);

  const now = new Date();
  if (interview.startDate && now < new Date(interview.startDate)) {
    throw new AppError('This interview has not started yet.', 403);
  }

  const Candidate = require('../user/candidateModel');
  const candidate = await Candidate.findById(req.user.id);
  if (!candidate) throw new AppError('Candidate not found.', 404);

  const invitation = await Invitation.findOne({
    interviewId: interview._id,
    candidateEmail: candidate.email.toLowerCase(),
  });

  const deadline = interview.endDate || (invitation && invitation.expiresAt);
  if (deadline && now > new Date(deadline)) {
    throw new AppError('This interview has ended and is no longer accepting submissions.', 403);
  }

  if (invitation && invitation.status === 'completed') {
    throw new AppError('You have already completed this interview.', 400);
  }

  const submission = await Submission.create({
    interviewId: interview._id,
    candidateId: req.user.id,
    organizationId: interview.organizationId,
    answers,
    status: 'submitted',
    submittedAt: new Date(),
  });

  
  if (invitation) {
    invitation.status = 'completed';
    await invitation.save();
  }

  
  evaluateSubmission(submission._id).catch(console.error);

  res.status(201).json({
    status: 'success',
    message: 'Interview submitted successfully',
    data: { submissionId: submission._id, credits: req.user.credits },
  });
});


exports.getResults = asyncHandler(async (req, res) => {
  const results = await Submission.find({
    interviewId: req.params.id,
    organizationId: req.user.id,
  })
    .populate('candidateId', 'name email')
    .sort({ submittedAt: -1 });

  res.status(200).json({
    status: 'success',
    data: { results, total: results.length },
  });
});


exports.getResultDetail = asyncHandler(async (req, res) => {
  const result = await Submission.findOne({
    _id: req.params.submissionId,
    interviewId: req.params.id,
    organizationId: req.user.id,
  })
    .populate('candidateId', 'name email')
    .populate('interviewId', 'title role questions');

  if (!result) throw new AppError('Submission not found.', 404);

  res.status(200).json({ status: 'success', data: { result } });
});


exports.triggerEvaluation = asyncHandler(async (req, res) => {
  const submission = await Submission.findOne({
    _id: req.params.submissionId,
    interviewId: req.params.id,
    organizationId: req.user.id,
  });

  if (!submission) throw new AppError('Submission not found.', 404);

  
  evaluateSubmission(submission._id).catch(console.error);

  res.status(200).json({
    status: 'success',
    message: 'Evaluation queued successfully',
  });
});


exports.getAnalytics = asyncHandler(async (req, res) => {
  const organizationId = req.user.id;

  
  const submissions = await Submission.find({ organizationId });

  const totalInterviews = await Interview.countDocuments({ organizationId });
  const totalSubmissions = submissions.length;

  
  const evaluatedSubmissions = submissions.filter(s => s.status === 'evaluated');

  let avgScore = 0;
  let recommendationDist = { 'Strong Hire': 0, 'Hire': 0, 'Hold': 0, 'Reject': 0 };
  let performanceOverTime = []; 

  if (evaluatedSubmissions.length > 0) {
    const totalScore = evaluatedSubmissions.reduce((sum, s) => sum + (s.evaluation.overallScore || 0), 0);
    avgScore = Math.round(totalScore / evaluatedSubmissions.length);

    evaluatedSubmissions.forEach(s => {
      const rec = s.evaluation.recommendation;
      if (recommendationDist[rec] !== undefined) {
        recommendationDist[rec]++;
      }
    });

    
    const grouped = {};
    evaluatedSubmissions.forEach(s => {
      const date = s.submittedAt ? s.submittedAt.toISOString().split('T')[0] : 'Unknown';
      if (!grouped[date]) grouped[date] = { sum: 0, count: 0 };
      grouped[date].sum += s.evaluation.overallScore || 0;
      grouped[date].count++;
    });

    performanceOverTime = Object.keys(grouped).sort().map(date => ({
      date,
      avgScore: Math.round(grouped[date].sum / grouped[date].count)
    }));
  }

  res.status(200).json({
    status: 'success',
    data: {
      totalInterviews,
      totalSubmissions,
      avgScore,
      recommendationDist,
      performanceOverTime
    }
  });
});


exports.generateAdaptiveQuestion = asyncHandler(async (req, res) => {
  const { role, previousQuestion, previousAnswer, history } = req.body;
  
  if (!role) throw new AppError('Role is required for adaptive questioning.', 400);

  const { GoogleGenerativeAI } = require('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const historyStr = history && Array.isArray(history) 
    ? history.map(h => `Q: ${h.question}\nA: ${h.answer}`).join('\n\n')
    : '';

  const prompt = `
    You are an adaptive AI interviewer for a ${role} position.
    
    CONVERSATION HISTORY:
    ${historyStr}
    
    LAST QUESTION: "${previousQuestion}"
    LAST ANSWER: "${previousAnswer}"
    
    Based on the last answer, decide the next logical question.
    - If the candidate performed well, move to a more advanced or deeper topic.
    - If the candidate struggled or gave a shallow answer, ask a clarifying question or a simpler foundational one.
    - Keep the question concise and natural.
    
    Return ONLY JSON in this format:
    {
      "questionText": "...",
      "feedbackOnPrevious": "Short 1-sentence feedback or transition",
      "difficulty": "easy|medium|hard"
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('AI response was not valid JSON');
    
    const nextQ = JSON.parse(match[0]);
    
    res.status(200).json({
      status: 'success',
      data: nextQ
    });
  } catch (err) {
    console.error('Adaptive AI Error:', err);
    throw new AppError('Failed to generate adaptive question.', 500);
  }
});



