const express = require('express');
const router = express.Router();
const { asyncHandler } = require('../../shared/middleware/errorHandler');
const AppError = require('../../shared/utils/AppError');
const path = require('path');


let practiceData;
try {
  practiceData = require(path.join(__dirname, '../../../data/questions.json'));
} catch (e) {
  practiceData = [];
}


router.get('/companies', asyncHandler(async (req, res) => {
  
  const mongoose = require('mongoose');
  let companies = [];

  
  try {
    const Company = mongoose.model('Company');
    companies = await Company.find({});
  } catch (e) {
    
    companies = [
      { companyName: 'TCS', role: 'Frontend Developer', slug: 'tcs-frontend' },
      { companyName: 'Infosys', role: 'Backend Developer', slug: 'infosys-backend' },
      { companyName: 'Accenture', role: 'Full Stack Developer', slug: 'accenture-fullstack' },
      { companyName: 'Wipro', role: 'UI/UX Designer', slug: 'wipro-uiux' },
      { companyName: 'Cognizant', role: 'Data Analyst', slug: 'cognizant-data' },
    ];
  }

  res.status(200).json({
    status: 'success',
    companyData: companies,
  });
}));


router.get('/:slug/questions', asyncHandler(async (req, res) => {
  const { slug } = req.params;

  
  const mongoose = require('mongoose');
  try {
    const Question = mongoose.model('Question');
    const questionsSet = await Question.findOne({ slug });
    if (questionsSet) {
      return res.status(200).json({
        status: 'success',
        questionsSet,
      });
    }
  } catch (e) {
    
  }

  
  if (practiceData && practiceData.length > 0) {
    return res.status(200).json({
      status: 'success',
      questionsSet: { slug, questions: practiceData },
    });
  }

  throw new AppError(`No questions found for: ${slug}`, 404);
}));


router.post('/submitInterview', require('../../shared/middleware/authMiddleware').authenticate, require('../../shared/middleware/authMiddleware').requireCredits(5), asyncHandler(async (req, res) => {
  const { candidate, interviews } = req.body;
  if (!interviews || interviews.length === 0) {
    throw new AppError('Interviews array is required.', 400);
  }

  const Submission = require('../submission/submissionModel');
  const { evaluateSubmission } = require('../ai/evaluationService');
  const mongoose = require('mongoose');

  
  const interviewData = interviews[0];
  const mappedAnswers = interviewData.candidateAnswers.map((ans, idx) => ({
    questionIndex: idx,
    questionText: ans.question,
    answerText: ans.answer,
  }));

  
  
  const practiceOrgId = candidate;

  
  const Interview = require('../interview/interviewModel');
  let practiceInterview = await Interview.findOne({ title: `Practice: ${interviewData.companyName}`, organizationId: practiceOrgId });
  
  if (!practiceInterview) {
    practiceInterview = await Interview.create({
      organizationId: practiceOrgId,
      title: `Practice: ${interviewData.companyName}`,
      role: interviewData.companyRole,
      accessType: 'practice',
    });
  }

  const submission = await Submission.create({
    interviewId: practiceInterview._id,
    candidateId: candidate,
    organizationId: practiceOrgId,
    answers: mappedAnswers,
    status: 'submitted',
    submittedAt: new Date(),
  });

  
  evaluateSubmission(submission._id).catch(console.error);

  res.status(201).json({
    status: 'success',
    message: 'Practice interview submitted successfully',
    data: { submissionId: submission._id, credits: req.user.credits },
  });
}));


router.get('/practice-interviews', require('../../shared/middleware/authMiddleware').authenticate, asyncHandler(async (req, res) => {
  const PracticeInterview = require('./practiceInterviewModel');
  const list = await PracticeInterview.find({}).sort({ role: 1 });
  res.status(200).json({
    status: 'success',
    data: list,
  });
}));


router.get('/practice-interviews/:id', require('../../shared/middleware/authMiddleware').authenticate, asyncHandler(async (req, res) => {
  const PracticeInterview = require('./practiceInterviewModel');
  const interview = await PracticeInterview.findById(req.params.id);
  if (!interview) {
    throw new AppError('Practice interview not found.', 404);
  }
  res.status(200).json({
    status: 'success',
    data: interview,
  });
}));

module.exports = router;
