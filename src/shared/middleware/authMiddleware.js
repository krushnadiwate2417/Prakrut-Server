const { verifyToken } = require('../utils/tokenUtils');
const AppError = require('../utils/AppError');

/**
 * Authenticate any user (candidate or organization)
 * Attaches { id, role } to req.user
 */
exports.authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authorization token missing. Please login.', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Token expired. Please login again.', 401));
    }
    if (error.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid token.', 401));
    }
    next(error);
  }
};

/**
 * Optional auth — sets req.user if token present, otherwise continues
 */
exports.optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = verifyToken(token);
      req.user = { id: decoded.id, role: decoded.role };
    }
  } catch (e) {
    // Silently continue without auth
  }
  next();
};

/**
 * Role-based access control
 * Usage: requireRole('organization') or requireRole('candidate', 'organization')
 */
exports.requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401));
  }
  if (!roles.includes(req.user.role)) {
    return next(new AppError(`Access denied. Required role: ${roles.join(' or ')}`, 403));
  }
  next();
};

/**
 * Credit check middleware — deducts atomically
 */
exports.requireCredits = (cost) => async (req, res, next) => {
  const Candidate = require('../../modules/user/candidateModel');

  const updated = await Candidate.findOneAndUpdate(
    { _id: req.user.id, credits: { $gte: cost } },
    { $inc: { credits: -cost } },
    { new: true }
  );

  if (!updated) {
    const user = await Candidate.findById(req.user.id).select('credits');
    return next(new AppError(
      `Insufficient credits. Need ${cost}, have ${user?.credits || 0}.`, 402
    ));
  }

  req.user.credits = updated.credits;
  next();
};
