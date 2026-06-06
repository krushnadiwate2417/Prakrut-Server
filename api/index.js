const dotenv = require('dotenv');
// Note: on Vercel, env variables are injected from Dashboard.
// Locally or in custom setups, config.env might still be used.
dotenv.config({ path: './config.env' });

const { validateEnv } = require('../src/shared/config/envValidator');
validateEnv();

const connectDB = require('../src/shared/config/db');
const app = require('../src/app');

// Wrap Express app so DB connects BEFORE any route handler runs.
// Using app.use() would append the middleware after all routes
// already registered in app.js, causing the buffering timeout.
let isConnected = false;

module.exports = async (req, res) => {
  if (!isConnected) {
    try {
      await connectDB();
      isConnected = true;
    } catch (err) {
      console.error('❌ Failed to connect to database in Vercel function:', err.message);
      return res.status(500).json({ status: 'error', message: 'Database connection failed' });
    }
  }
  return app(req, res);
};
