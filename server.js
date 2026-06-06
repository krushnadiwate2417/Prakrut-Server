const dotenv = require('dotenv');
dotenv.config({ path: './config.env' });

const { validateEnv } = require('./src/shared/config/envValidator');
validateEnv();

const connectDB = require('./src/shared/config/db');
const app = require('./src/app');

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`✅ AI Interviewer Server running on port ${PORT}`);
    console.log(`📄 Swagger docs: http://localhost:${PORT}/api-docs`);
    console.log(`🏥 Health check: http://localhost:${PORT}/health`);
  });
}).catch((err) => {
  console.error('❌ Failed to connect to database:', err.message);
  process.exit(1);
});
