const REQUIRED = ['MONGO_CONN_STR', 'JWT_SECRET'];
const OPTIONAL = ['SENDING_EMAIL', 'SENDING_EMAIL_PASSWORD', 'GEMINI_API_KEY', 'FRONTEND_URL'];

exports.validateEnv = () => {
  const missing = REQUIRED.filter(v => !process.env[v]);
  if (missing.length > 0) {
    console.error(`❌ Missing required env vars: ${missing.join(', ')}`);
    console.error('   Copy config.env.example → config.env and fill in values.');
    process.exit(1);
  }

  const missingOptional = OPTIONAL.filter(v => !process.env[v]);
  if (missingOptional.length > 0) {
    console.warn(`⚠️  Optional env vars not set: ${missingOptional.join(', ')}`);
  }
};
