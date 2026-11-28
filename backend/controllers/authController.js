const asyncHandler = require('../utils/asyncHandler');
const { signToken, publicUser } = require('../utils/token');
const User = require('../models/User');

exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (await User.findOne({ email: email.toLowerCase() })) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }
  const user = await User.create({ name, email, phone, password }); // role is always "user" here
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Incorrect email or password');
  }
  res.json({ token: signToken(user._id), user: publicUser(user) });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  req.user.name = name;
  req.user.phone = phone;
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) {
    res.status(400);
    throw new Error('Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated successfully' });
});
