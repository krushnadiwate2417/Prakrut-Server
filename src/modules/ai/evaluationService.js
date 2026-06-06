const { GoogleGenerativeAI } = require('@google/generative-ai');
const Submission = require('../submission/submissionModel');
const AppError = require('../../shared/utils/AppError');

// Initialize Gemini
let genAI = null;
let model = null;

if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
}

/**
 * Builds the prompt for evaluating a single answer
 */
const buildEvaluationPrompt = (question, answer, role, questionType) => `
You are an expert technical interviewer evaluating a candidate's answer.

**Interview Role:** ${role || 'Software Engineer'}
**Question Type:** ${questionType || 'technical'}
**Question:** "${question}"
**Candidate's Answer:** "${answer}"

Evaluate this answer on 3 dimensions (score 0-100 each):
1. **Technical Accuracy** - Correctness, depth, relevance of technical content (if behavioral, grade on logic and structure).
2. **Communication** - Clarity, structure, articulation of thoughts.
3. **Confidence** - Completeness, conviction, ability to elaborate.

Also provide:
- 2-3 key topics the candidate covered well.
- 2-3 key topics the candidate missed or got wrong.
- A brief feedback paragraph (2-3 sentences) for the candidate.

Respond ONLY in this exact JSON format, nothing else, no markdown formatting:
{
  "technicalScore": 0,
  "communicationScore": 0,
  "confidenceScore": 0,
  "overallScore": 0,
  "topicsCovered": ["topic1", "topic2"],
  "topicsMissed": ["topic1", "topic2"],
  "feedback": "Your brief feedback here"
}
`;

/**
 * Evaluates an entire submission using Gemini
 * This is meant to be run asynchronously and not block the HTTP response
 */
exports.evaluateSubmission = async (submissionId) => {
  if (!model) {
    console.warn('⚠️ GEMINI_API_KEY not configured. Skipping evaluation.');
    return;
  }

  try {
    const submission = await Submission.findById(submissionId).populate('interviewId');
    if (!submission) throw new Error('Submission not found');

    const interview = submission.interviewId;
    const perQuestion = [];
    let totalTech = 0, totalComm = 0, totalConf = 0;

    for (const answer of submission.answers) {
      const question = interview.questions && interview.questions.length > answer.questionIndex 
        ? interview.questions[answer.questionIndex] 
        : { questionText: answer.questionText, type: 'technical', expectedTopics: [] };

      // Skip empty or placeholder answers
      if (!answer.answerText || answer.answerText.trim() === '' || answer.answerText === 'No answer provided') {
        perQuestion.push({
          questionIndex: answer.questionIndex,
          score: 0,
          feedback: 'No answer provided.',
          keyTopicsCovered: [],
          keyTopicsMissed: question.expectedTopics || [],
        });
        continue;
      }

      const prompt = buildEvaluationPrompt(
        question.questionText,
        answer.answerText,
        interview.role,
        question.type
      );

      try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        
        // Extract JSON using regex in case model wraps it in markdown
        const match = text.match(/\{[\s\S]*\}/);
        if (!match) {
          throw new Error('Failed to parse JSON from AI response: ' + text);
        }
        
        const evaluation = JSON.parse(match[0]);

        perQuestion.push({
          questionIndex: answer.questionIndex,
          score: evaluation.overallScore || 0,
          feedback: evaluation.feedback || 'Evaluated successfully.',
          keyTopicsCovered: evaluation.topicsCovered || [],
          keyTopicsMissed: evaluation.topicsMissed || [],
        });

        totalTech += evaluation.technicalScore || 0;
        totalComm += evaluation.communicationScore || 0;
        totalConf += evaluation.confidenceScore || 0;

      } catch (err) {
        console.error(`Error evaluating question ${answer.questionIndex}:`, err);
        perQuestion.push({
          questionIndex: answer.questionIndex,
          score: 0,
          feedback: 'Error during AI evaluation for this question.',
          keyTopicsCovered: [],
          keyTopicsMissed: [],
        });
      }
    }

    const count = submission.answers.length || 1;
    const overallScore = Math.round((totalTech + totalComm + totalConf) / (count * 3));
    const technicalScore = Math.round(totalTech / count);
    const communicationScore = Math.round(totalComm / count);
    const confidenceScore = Math.round(totalConf / count);

    // Determine recommendation
    let recommendation = 'Hold';
    if (overallScore >= 80) recommendation = 'Strong Hire';
    else if (overallScore >= 60) recommendation = 'Hire';
    else if (overallScore >= 40) recommendation = 'Hold';
    else recommendation = 'Reject';

    // Extract overall strengths and weaknesses
    const strengthsSet = new Set();
    const weaknessesSet = new Set();
    perQuestion.forEach(q => {
      q.keyTopicsCovered.forEach(t => strengthsSet.add(t));
      q.keyTopicsMissed.forEach(t => weaknessesSet.add(t));
    });

    // Update submission with evaluation results
    await Submission.findByIdAndUpdate(submissionId, {
      status: 'evaluated',
      evaluation: {
        overallScore,
        technicalScore,
        communicationScore,
        confidenceScore,
        strengths: Array.from(strengthsSet).slice(0, 5), // top 5
        weaknesses: Array.from(weaknessesSet).slice(0, 5), // top 5
        recommendation,
        perQuestion,
        evaluatedAt: new Date(),
        modelUsed: 'gemini-2.5-flash',
      },
    });

    console.log(`✅ Evaluated submission ${submissionId}. Score: ${overallScore}`);

  } catch (err) {
    console.error('❌ Evaluation Service Error:', err);
    // Mark as failed? We can just keep it as 'submitted' for now or add 'failed'
  }
};
