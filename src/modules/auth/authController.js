const Candidate = require('../user/candidateModel');
const Organization = require('../user/organizationModel');
const Admin = require('../user/adminModel');
const { generateTokens } = require('../../shared/utils/tokenUtils');
const { asyncHandler } = require('../../shared/middleware/errorHandler');
const AppError = require('../../shared/utils/AppError');


exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, companyName, employeeId } = req.body;

  if (!email || !password || !role) {
    throw new AppError('Email, password, and role are required.', 400);
  }

  if (!['candidate', 'organization', 'admin'].includes(role)) {
    throw new AppError('Role must be "candidate", "organization", or "admin".', 400);
  }

  if (role === 'candidate' && !name) {
    throw new AppError('Name is required for candidates.', 400);
  }

  if (role === 'organization' && !companyName) {
    throw new AppError('Company name is required for organizations.', 400);
  }

  if (role === 'admin') {
    if (!name) {
      throw new AppError('Name is required for admins.', 400);
    }
    if (!employeeId) {
      throw new AppError('Employee ID is required for admins.', 400);
    }
    if (!/^PRA\d{4}$/.test(employeeId.toUpperCase())) {
      throw new AppError('Employee ID must be in format PRA followed by 4 digits (e.g., PRA0001).', 400);
    }
    
    const existingAdmin = await Admin.findOne({ employeeId: employeeId.toUpperCase() });
    if (existingAdmin) {
      throw new AppError('This Employee ID is already registered.', 409);
    }
  }

  
  const existingCandidate = await Candidate.findOne({ email });
  const existingOrg = await Organization.findOne({ email });
  const existingAdminEmail = await Admin.findOne({ email });
  if (existingCandidate || existingOrg || existingAdminEmail) {
    throw new AppError('Email already registered. Please login instead.', 409);
  }

  let user;
  if (role === 'candidate') {
    user = await Candidate.create({ name, email, password, credits: 15 });
  } else if (role === 'organization') {
    user = await Organization.create({ name: companyName, email, password, companyName });
  } else if (role === 'admin') {
    user = await Admin.create({ name, email, password, employeeId: employeeId.toUpperCase() });
  }

  const Model = role === 'candidate' ? Candidate : role === 'organization' ? Organization : Admin;
  const userObj = await Model.findById(user._id);
  const { accessToken, refreshToken } = generateTokens(user._id, role);

  res.status(201).json({
    status: 'success',
    message: `${role === 'organization' ? 'Organization' : role === 'admin' ? 'Admin' : 'User'} registered successfully`,
    data: { user: userObj },
    tokens: { accessToken, refreshToken },
  });
});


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
    user = await Admin.findOne({ email }).select('+password');
    role = 'admin';
  }

  if (!user) {
    throw new AppError('Email is not registered. Please sign up first.', 404);
  }

  if (!(await user.comparePassword(password))) {
    throw new AppError('Incorrect password. Please try again.', 401);
  }

  const Model = role === 'candidate' ? Candidate : role === 'organization' ? Organization : Admin;
  const userObj = await Model.findById(user._id);
  const { accessToken, refreshToken } = generateTokens(user._id, role);

  res.status(200).json({
    status: 'success',
    message: 'Login successful',
    data: { user: userObj },
    tokens: { accessToken, refreshToken },
  });
});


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
  } else if (decoded.role === 'admin') {
    user = await Admin.findById(decoded.id);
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
