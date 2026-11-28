const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');

exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ role: 'user' }).sort({ createdAt: -1 }).lean();
  const stats = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    { $group: { _id: '$user', orders: { $sum: 1 }, spent: { $sum: '$totalAmount' } } },
  ]);
  const map = new Map(stats.map((s) => [String(s._id), s]));
  res.json({
    users: users.map((u) => ({
      _id: u._id, name: u.name, email: u.email, phone: u.phone, createdAt: u.createdAt,
      orderCount: map.get(String(u._id))?.orders || 0,
      totalSpent: map.get(String(u._id))?.spent || 0,
    })),
  });
});

exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).lean();
  if (!user) { res.status(404); throw new Error('User not found'); }
  const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 }).limit(20);
  res.json({ user: { _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, addresses: user.addresses, createdAt: user.createdAt }, orders });
});

exports.getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({ path: 'wishlist', select: '-reviews', populate: { path: 'category', select: 'name slug' } });
  res.json({ products: user.wishlist });
});

exports.toggleWishlist = asyncHandler(async (req, res) => {
  const exists = await Product.exists({ _id: req.params.productId });
  if (!exists) { res.status(404); throw new Error('Product not found'); }
  const id = String(req.params.productId);
  const has = req.user.wishlist.map(String).includes(id);
  req.user.wishlist = has ? req.user.wishlist.filter((w) => String(w) !== id) : [...req.user.wishlist, id];
  await req.user.save();
  res.json({ wishlist: req.user.wishlist.map(String), added: !has });
});

exports.updateAddresses = asyncHandler(async (req, res) => {
  const list = (req.body.addresses || []).map((a, i, arr) => ({
    label: a.label || 'Home', fullName: a.fullName, phone: a.phone, address: a.address,
    city: a.city, state: a.state, pincode: a.pincode,
    isDefault: arr.some((x) => x.isDefault) ? !!a.isDefault : i === 0,
  }));
  req.user.addresses = list;
  await req.user.save();
  res.json({ addresses: req.user.addresses });
});
