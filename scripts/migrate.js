const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../config.env') });

const User = require('../src/modules/user/userModel');
const Interview = require('../src/modules/interview/interviewModel');
const Submission = require('../src/modules/submission/submissionModel');

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGO_CONN_STR);
    console.log('✅ Connected to MongoDB');

    // Mongoose doesn't load old schemas automatically, we interact via raw collections or dynamic models
    const db = mongoose.connection.db;

    // 1. Migrate Users
    console.log('⏳ Migrating Candidates (Users)...');
    const oldUsers = await db.collection('users').find({}).toArray();
    for (const oldUser of oldUsers) {
      const existing = await User.findById(oldUser._id);
      if (!existing) {
        await User.create({
          _id: oldUser._id,
          name: oldUser.name,
          email: oldUser.email,
          password: oldUser.password, // Keep existing hash
          role: 'candidate',
          credits: oldUser.credits !== undefined ? oldUser.credits : 15,
          createdAt: oldUser.createdAt || new Date(),
        });
      }
    }
    console.log(`✅ Migrated ${oldUsers.length} candidates`);

    // 2. Migrate Organizations
    console.log('⏳ Migrating Organizations...');
    let oldOrgs = [];
    try {
      oldOrgs = await db.collection('organizations').find({}).toArray();
    } catch (e) {
      console.log('No organizations collection found, skipping.');
    }
    
    for (const oldOrg of oldOrgs) {
      const existing = await User.findById(oldOrg._id);
      if (!existing) {
        await User.create({
          _id: oldOrg._id,
          name: oldOrg.contactPerson || oldOrg.companyName,
          email: oldOrg.companyEmail,
          password: oldOrg.password,
          role: 'organization',
          companyName: oldOrg.companyName,
          industry: oldOrg.industry,
          website: oldOrg.website,
          contactPerson: oldOrg.contactPerson,
          phoneNumber: oldOrg.phoneNumber,
          description: oldOrg.description,
          credits: 0,
          createdAt: oldOrg.createdAt || new Date(),
        });
      }
    }
    console.log(`✅ Migrated ${oldOrgs.length} organizations`);

    // 3. Migrate Company Interviews
    console.log('⏳ Migrating Organization Interviews...');
    let oldInterviews = [];
    try {
      oldInterviews = await db.collection('orginterviewschemas').find({}).toArray();
    } catch (e) {
      console.log('No org interviews found.');
    }

    for (const oldInt of oldInterviews) {
      const existing = await Interview.findById(oldInt._id);
      if (!existing) {
        await Interview.create({
          _id: oldInt._id,
          organizationId: oldInt.organizationId,
          title: oldInt.title,
          description: oldInt.description,
          role: oldInt.role,
          scheduledAt: oldInt.scheduledAt,
          accessType: oldInt.accessType,
          duration: oldInt.duration,
          isActive: oldInt.isActive,
          createdAt: oldInt.createdAt,
          // Note: Old schema didn't have embedded questions, they were tied via results or just offline
          questions: [], 
        });
      }
    }
    console.log(`✅ Migrated ${oldInterviews.length} organization interviews`);

    // 4. Migrate Submissions/Results
    console.log('⏳ Migrating Submissions (InterviewResults)...');
    let oldResults = [];
    try {
      oldResults = await db.collection('interviewresults').find({}).toArray();
    } catch (e) {
      console.log('No interview results found.');
    }

    for (const res of oldResults) {
      const existing = await Submission.findById(res._id);
      if (!existing) {
        // Find existing candidate answers
        const mappedAnswers = (res.answers || []).map((ans, idx) => ({
          questionIndex: idx,
          questionText: ans.questionText,
          answerText: ans.answerText,
        }));

        await Submission.create({
          _id: res._id,
          interviewId: res.interviewId,
          candidateId: res.candidateId,
          organizationId: res.organizationId,
          answers: mappedAnswers,
          evaluation: {
            overallScore: res.aiScore,
            strengths: res.strengths,
            weaknesses: res.weaknesses,
            recommendation: res.recommendation,
          },
          status: res.status ? res.status.toLowerCase() : 'submitted',
          submittedAt: res.completedAt || res.createdAt,
          createdAt: res.createdAt,
        });
      }
    }
    console.log(`✅ Migrated ${oldResults.length} submissions`);

    console.log('🎉 Migration Complete!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
