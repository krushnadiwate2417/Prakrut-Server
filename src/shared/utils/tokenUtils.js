const jwt = require('jsonwebtoken');

/**
 * Generate access + refresh tokens with role embedded
 */
exports.generateTokens = (userId, role) => {
  const payload = { id: userId, role };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRY || '3d',
  });

  const refreshToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRY || '30d',
  });

  return { accessToken, refreshToken };
};

/**
 * Verify and decode any token
 */
exports.verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

/**
 * Generate short-lived invite token for interview invitations
 */
exports.generateInviteToken = (email, interviewId) => {
  return jwt.sign({ email, interviewId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

/**
 * Verify invite token
 */
exports.verifyInviteToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};
