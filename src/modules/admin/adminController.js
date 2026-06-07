const Candidate = require('../user/candidateModel');
const Organization = require('../user/organizationModel');
const Interview = require('../interview/interviewModel');
const Submission = require('../submission/submissionModel');
const { asyncHandler } = require('../../shared/middleware/errorHandler');


exports.getStats = asyncHandler(async (req, res) => {
  const [
    totalCandidates,
    totalOrganizations,
    totalInterviews,
    totalSubmissions,
    avgScoreResult,
  ] = await Promise.all([
    Candidate.countDocuments(),
    Organization.countDocuments(),
    Interview.countDocuments(),
    Submission.countDocuments(),
    Submission.aggregate([
      { $match: { 'evaluation.overallScore': { $exists: true, $ne: null } } },
      { $group: { _id: null, avgScore: { $avg: '$evaluation.overallScore' } } },
    ]),
  ]);

  const avgScore = avgScoreResult.length > 0
    ? Math.round(avgScoreResult[0].avgScore * 10) / 10
    : 0;

  
  const evaluatedSubmissions = await Submission.countDocuments({
    status: 'evaluated',
  });

  res.status(200).json({
    status: 'success',
    data: {
      totalCandidates,
      totalOrganizations,
      totalInterviews,
      totalSubmissions,
      evaluatedSubmissions,
      avgScore,
    },
  });
});


exports.getCandidates = asyncHandler(async (req, res) => {
  const candidates = await Candidate.find().sort({ createdAt: -1 }).lean();

  
  const submissionStats = await Submission.aggregate([
    {
      $group: {
        _id: '$candidateId',
        totalSubmissions: { $sum: 1 },
        avgScore: { $avg: '$evaluation.overallScore' },
        lastSubmission: { $max: '$createdAt' },
        evaluatedCount: {
          $sum: { $cond: [{ $eq: ['$status', 'evaluated'] }, 1, 0] },
        },
      },
    },
  ]);

  
  const statsMap = {};
  submissionStats.forEach((s) => {
    statsMap[s._id.toString()] = {
      totalSubmissions: s.totalSubmissions,
      avgScore: s.avgScore ? Math.round(s.avgScore * 10) / 10 : null,
      lastSubmission: s.lastSubmission,
      evaluatedCount: s.evaluatedCount,
    };
  });

  
  const enrichedCandidates = candidates.map((c) => ({
    _id: c._id,
    name: c.name,
    email: c.email,
    credits: c.credits,
    createdAt: c.createdAt,
    ...statsMap[c._id.toString()] || {
      totalSubmissions: 0,
      avgScore: null,
      lastSubmission: null,
      evaluatedCount: 0,
    },
  }));

  res.status(200).json({
    status: 'success',
    data: { candidates: enrichedCandidates },
  });
});


exports.getOrganizations = asyncHandler(async (req, res) => {
  const organizations = await Organization.find().sort({ createdAt: -1 }).lean();

  
  const interviewStats = await Interview.aggregate([
    {
      $group: {
        _id: '$organizationId',
        totalInterviews: { $sum: 1 },
        activeInterviews: {
          $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] },
        },
      },
    },
  ]);

  
  const submissionStats = await Submission.aggregate([
    {
      $group: {
        _id: '$organizationId',
        totalSubmissions: { $sum: 1 },
        evaluatedSubmissions: {
          $sum: { $cond: [{ $eq: ['$status', 'evaluated'] }, 1, 0] },
        },
        avgScore: { $avg: '$evaluation.overallScore' },
      },
    },
  ]);

  
  const interviewMap = {};
  interviewStats.forEach((s) => {
    interviewMap[s._id.toString()] = {
      totalInterviews: s.totalInterviews,
      activeInterviews: s.activeInterviews,
    };
  });

  const submissionMap = {};
  submissionStats.forEach((s) => {
    submissionMap[s._id.toString()] = {
      totalSubmissions: s.totalSubmissions,
      evaluatedSubmissions: s.evaluatedSubmissions,
      avgScore: s.avgScore ? Math.round(s.avgScore * 10) / 10 : null,
    };
  });

  
  const enrichedOrgs = organizations.map((o) => ({
    _id: o._id,
    name: o.name,
    companyName: o.companyName,
    email: o.email,
    industry: o.industry,
    website: o.website,
    createdAt: o.createdAt,
    ...interviewMap[o._id.toString()] || {
      totalInterviews: 0,
      activeInterviews: 0,
    },
    ...submissionMap[o._id.toString()] || {
      totalSubmissions: 0,
      evaluatedSubmissions: 0,
      avgScore: null,
    },
  }));

  res.status(200).json({
    status: 'success',
    data: { organizations: enrichedOrgs },
  });
});


exports.getRecentActivity = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 20;

  const recentSubmissions = await Submission.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('candidateId', 'name email')
    .populate('interviewId', 'title role')
    .populate('organizationId', 'companyName')
    .lean();

  const activity = recentSubmissions.map((s) => ({
    _id: s._id,
    candidateName: s.candidateId?.name || 'Unknown',
    candidateEmail: s.candidateId?.email || '',
    interviewTitle: s.interviewId?.title || 'Unknown',
    interviewRole: s.interviewId?.role || '',
    organizationName: s.organizationId?.companyName || 'N/A',
    status: s.status,
    overallScore: s.evaluation?.overallScore ?? null,
    recommendation: s.evaluation?.recommendation || null,
    submittedAt: s.submittedAt,
    createdAt: s.createdAt,
  }));

  res.status(200).json({
    status: 'success',
    data: { activity },
  });
});


exports.getCandidateDetail = asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id).lean();
  if (!candidate) {
    return res.status(404).json({ status: 'fail', message: 'Candidate not found' });
  }

  
  const submissions = await Submission.find({ candidateId: req.params.id })
    .sort({ createdAt: -1 })
    .populate('interviewId', 'title role duration questions accessType')
    .populate('organizationId', 'companyName')
    .lean();

  
  const enrichedSubmissions = submissions.map((s) => ({
    _id: s._id,
    interviewTitle: s.interviewId?.title || 'Unknown',
    interviewRole: s.interviewId?.role || '',
    interviewDuration: s.interviewId?.duration || null,
    questionCount: s.interviewId?.questions?.length || 0,
    organizationName: s.organizationId?.companyName || 'N/A',
    status: s.status,
    overallScore: s.evaluation?.overallScore ?? null,
    technicalScore: s.evaluation?.technicalScore ?? null,
    communicationScore: s.evaluation?.communicationScore ?? null,
    confidenceScore: s.evaluation?.confidenceScore ?? null,
    recommendation: s.evaluation?.recommendation || null,
    strengths: s.evaluation?.strengths || [],
    weaknesses: s.evaluation?.weaknesses || [],
    submittedAt: s.submittedAt,
    createdAt: s.createdAt,
  }));

  
  const evaluated = enrichedSubmissions.filter((s) => s.status === 'evaluated');
  const avgScore = evaluated.length > 0
    ? Math.round(evaluated.reduce((sum, s) => sum + (s.overallScore || 0), 0) / evaluated.length * 10) / 10
    : null;

  res.status(200).json({
    status: 'success',
    data: {
      candidate: {
        _id: candidate._id,
        name: candidate.name,
        email: candidate.email,
        credits: candidate.credits,
        createdAt: candidate.createdAt,
      },
      summary: {
        totalSubmissions: submissions.length,
        evaluatedCount: evaluated.length,
        avgScore,
      },
      submissions: enrichedSubmissions,
    },
  });
});


exports.getOrganizationDetail = asyncHandler(async (req, res) => {
  const organization = await Organization.findById(req.params.id).lean();
  if (!organization) {
    return res.status(404).json({ status: 'fail', message: 'Organization not found' });
  }

  
  const interviews = await Interview.find({ organizationId: req.params.id })
    .sort({ createdAt: -1 })
    .lean();

  
  const submissionStats = await Submission.aggregate([
    { $match: { organizationId: organization._id } },
    {
      $group: {
        _id: '$interviewId',
        totalSubmissions: { $sum: 1 },
        evaluatedCount: {
          $sum: { $cond: [{ $eq: ['$status', 'evaluated'] }, 1, 0] },
        },
        avgScore: { $avg: '$evaluation.overallScore' },
      },
    },
  ]);

  const subStatsMap = {};
  submissionStats.forEach((s) => {
    subStatsMap[s._id.toString()] = {
      totalSubmissions: s.totalSubmissions,
      evaluatedCount: s.evaluatedCount,
      avgScore: s.avgScore ? Math.round(s.avgScore * 10) / 10 : null,
    };
  });

  
  const enrichedInterviews = interviews.map((i) => ({
    _id: i._id,
    title: i.title,
    description: i.description || '',
    role: i.role,
    duration: i.duration,
    accessType: i.accessType,
    isActive: i.isActive,
    createdAt: i.createdAt,
    questions: (i.questions || []).map((q) => ({
      questionText: q.questionText,
      type: q.type,
      difficulty: q.difficulty,
      expectedTopics: q.expectedTopics || [],
    })),
    ...subStatsMap[i._id.toString()] || {
      totalSubmissions: 0,
      evaluatedCount: 0,
      avgScore: null,
    },
  }));

  
  const totalInterviews = interviews.length;
  const activeInterviews = interviews.filter((i) => i.isActive).length;
  const totalSubmissions = submissionStats.reduce((sum, s) => sum + s.totalSubmissions, 0);
  const allEvaluated = submissionStats.reduce((sum, s) => sum + s.evaluatedCount, 0);

  res.status(200).json({
    status: 'success',
    data: {
      organization: {
        _id: organization._id,
        name: organization.name,
        companyName: organization.companyName,
        email: organization.email,
        industry: organization.industry,
        website: organization.website,
        createdAt: organization.createdAt,
      },
      summary: {
        totalInterviews,
        activeInterviews,
        totalSubmissions,
        evaluatedSubmissions: allEvaluated,
      },
      interviews: enrichedInterviews,
    },
  });
});
