const jwt = require('jsonwebtoken');

const secret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET must be set in production');
  return 'dev-only-secret-do-not-use-in-production';
};

exports.signToken = (id) => jwt.sign({ id }, secret(), { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
exports.verifyToken = (token) => jwt.verify(token, secret());

exports.publicUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  addresses: u.addresses || [],
  wishlist: (u.wishlist || []).map((w) => String(w._id || w)),
  createdAt: u.createdAt,
});
