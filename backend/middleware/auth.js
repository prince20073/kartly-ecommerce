const asyncHandler = require('../utils/asyncHandler');
const { verifyToken } = require('../utils/token');
const User = require('../models/User');

exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401);
    throw new Error('Not authorised: please log in');
  }
  let decoded;
  try {
    decoded = verifyToken(header.split(' ')[1]);
  } catch {
    res.status(401);
    throw new Error('Session expired or invalid: please log in again');
  }
  const user = await User.findById(decoded.id);
  if (!user) {
    res.status(401);
    throw new Error('Account no longer exists');
  }
  req.user = user;
  next();
});

exports.admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  res.status(403);
  next(new Error('Admin access required'));
};
