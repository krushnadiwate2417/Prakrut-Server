const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../config.env') });

const mongoose = require('mongoose');
const connectDB = require('../src/shared/config/db');
const Candidate = require('../src/modules/user/candidateModel');
const Organization = require('../src/modules/user/organizationModel');

async function migrate() {
  await connectDB();
  console.log('Connected to database.');

  // Access the legacy collection directly
  const usersCollection = mongoose.connection.db.collection('users');
  const users = await usersCollection.find({}).toArray();
  console.log(`Found ${users.length} users in the legacy collection.`);

  let candidatesCount = 0;
  let orgsCount = 0;

  for (const user of users) {
    if (user.role === 'candidate') {
      const existing = await Candidate.findById(user._id);
      if (!existing) {
        await Candidate.collection.insertOne(user);
        candidatesCount++;
      }
    } else if (user.role === 'organization') {
      const existing = await Organization.findById(user._id);
      if (!existing) {
        if (!user.companyName) {
          user.companyName = user.name || 'Unknown Company';
        }
        await Organization.collection.insertOne(user);
        orgsCount++;
      }
    }
  }

  console.log(`Migration complete. Copied ${candidatesCount} candidates and ${orgsCount} organizations.`);
  await mongoose.disconnect();
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
