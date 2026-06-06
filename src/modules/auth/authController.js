const Candidate = require('../user/candidateModel');
const Organization = require('../user/organizationModel');
const { generateTokens } = require('../../shared/utils/tokenUtils');
const { asyncHandler } = require('../../shared/middleware/errorHandler');
const AppError = require('../../shared/utils/AppError');

/**
 * POST /api/v1/auth/register
 * Body: { name, email, password, role, companyName? }
 */
exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, companyName } = req.body;

  if (!email || !password || !role) {
    throw new AppError('Email, password, and role are required.', 400);
  }

  if (!['candidate', 'organization'].includes(role)) {
    throw new AppError('Role must be "candidate" or "organization".', 400);
  }

  if (role === 'candidate' && !name) {
    throw new AppError('Name is required for candidates.', 400);
  }

  if (role === 'organization' && !companyName) {
    throw new AppError('Company name is required for organizations.', 400);
  }

  const existingCandidate = await Candidate.findOne({ email });
  const existingOrg = await Organization.findOne({ email });
  if (existingCandidate || existingOrg) {
    throw new AppError('Email already registered. Please login instead.', 409);
  }

  let user;
  if (role === 'candidate') {
    user = await Candidate.create({ name, email, password, credits: 15 });
  } else {
    user = await Organization.create({ name: companyName, email, password, companyName });
  }

  const Model = role === 'candidate' ? Candidate : Organization;
  const userObj = await Model.findById(user._id);
  const { accessToken, refreshToken } = generateTokens(user._id, role);

  res.status(201).json({
    status: 'success',
    message: `${role === 'organization' ? 'Organization' : 'User'} registered successfully`,
    data: { user: userObj },
    tokens: { accessToken, refreshToken },
  });
});

/**
 * POST /api/v1/auth/login
 * Body: { email, password }
 */
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  let user = await Candidate.findOne({ email }).select('+password');
  let role = 'candidate';

  if (!user) {
    user = await Organization.findOne({ email }).select('+password');
    role = 'organization';
  }

  if (!user) {
    throw new AppError('Email is not registered. Please sign up first.', 404);
  }

  if (!(await user.comparePassword(password))) {
    throw new AppError('Incorrect password. Please try again.', 401);
  }

  const Model = role === 'candidate' ? Candidate : Organization;
  const userObj = await Model.findById(user._id);
  const { accessToken, refreshToken } = generateTokens(user._id, role);

  res.status(200).json({
    status: 'success',
    message: 'Login successful',
    data: { user: userObj },
    tokens: { accessToken, refreshToken },
  });
});

/**
 * POST /api/v1/auth/refresh-token
 * Headers: refresh-token
 */
exports.refreshToken = asyncHandler(async (req, res, next) => {
  const incomingToken = req.headers['refresh-token'] || req.body.refreshToken;

  if (!incomingToken) {
    throw new AppError('Refresh token is required.', 400);
  }

  const { verifyToken } = require('../../shared/utils/tokenUtils');
  let decoded;
  try {
    decoded = verifyToken(incomingToken);
  } catch (e) {
    throw new AppError('Invalid or expired refresh token. Please login again.', 401);
  }

  let user;
  if (decoded.role === 'candidate') {
    user = await Candidate.findById(decoded.id);
  } else if (decoded.role === 'organization') {
    user = await Organization.findById(decoded.id);
  }

  if (!user) {
    throw new AppError('User not found.', 401);
  }

  const { accessToken, refreshToken } = generateTokens(user._id, decoded.role);

  res.status(200).json({
    status: 'success',
    tokens: { accessToken, refreshToken },
  });
});
