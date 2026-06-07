const jwt = require('jsonwebtoken');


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


exports.verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};


exports.generateInviteToken = (email, interviewId) => {
  return jwt.sign({ email, interviewId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};


exports.verifyInviteToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};
