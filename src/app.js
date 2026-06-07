const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');
const { errorHandler } = require('./shared/middleware/errorHandler');
const { authenticate, optionalAuth } = require('./shared/middleware/authMiddleware');

const app = express();


app.use(helmet());
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:3000',
    process.env.FRONTEND_URL,
  ].filter(Boolean),
  credentials: true,
}));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(mongoSanitize());


if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}


app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'AI Interviewer API is running',
    timestamp: new Date().toISOString(),
  });
});


const authRoutes      = require('./modules/auth/authRoutes');
const userRoutes      = require('./modules/user/userRoutes');
const interviewRoutes = require('./modules/interview/interviewRoutes');
const practiceRoutes  = require('./modules/practice/practiceRoutes');
const invitationRoutes = require('./modules/invitation/invitationRoutes');
const adminRoutes     = require('./modules/admin/adminRoutes');


app.use('/api/v1/auth', authRoutes);


app.use('/api/v1/users', authenticate, userRoutes);


app.use('/api/v1/interviews', interviewRoutes);


app.use('/api/v1/practice', optionalAuth, practiceRoutes);


app.use('/api/v1/invitations', invitationRoutes);


app.use('/api/v1/admin', adminRoutes);


app.use('/api/v1/company', optionalAuth, practiceRoutes);
app.use('/api/v1/questions', optionalAuth, practiceRoutes);
app.use('/api/v1/interview', authenticate, interviewRoutes);


app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'AI Interviewer Unified API v1',
    routes: {
      auth:       '/api/v1/auth',
      users:      '/api/v1/users',
      interviews: '/api/v1/interviews',
      practice:   '/api/v1/practice',
      invitations: '/api/v1/invitations',
      admin:      '/api/v1/admin',
      health:     '/health',
    },
  });
});


app.use((req, res) => {
  res.status(404).json({ status: 'fail', message: `Route not found: ${req.originalUrl}` });
});


app.use(errorHandler);

module.exports = app;
