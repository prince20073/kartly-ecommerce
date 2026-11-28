const asyncHandler = require('../utils/asyncHandler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, ORDER_STATUSES } = require('../utils/constants');
const mysql = require('../config/mysql');

const makeOrderNumber = () => 'ORD' + Date.now().toString().slice(-8) + Math.floor(10 + Math.random() * 90);

async function restoreStock(order) {
  for (const l of order.products) {
    if (l.product) await Product.updateOne({ _id: l.product }, { $inc: { stock: l.quantity, sold: -l.quantity } });
  }
}

exports.createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;

  // merge duplicate lines
  const merged = new Map();
  items.forEach((i) => merged.set(String(i.product), (merged.get(String(i.product)) || 0) + parseInt(i.quantity, 10)));

  const products = await Product.find({ _id: { $in: [...merged.keys()] } });
  const byId = new Map(products.map((p) => [String(p._id), p]));
  const lines = [];
  let subtotal = 0;
  let mrp = 0;
  for (const [id, qty] of merged) {
    const p = byId.get(id);
    if (!p) { res.status(400); throw new Error('One of the products in your cart no longer exists'); }
    if (!qty || qty < 1) { res.status(400); throw new Error('Invalid quantity'); }
    if (p.stock < qty) { res.status(400); throw new Error(`${p.name}: only ${p.stock} left in stock`); }
    lines.push({ product: p._id, name: p.name, image: p.image, price: p.price, quantity: qty });
    subtotal += p.price * qty;
    mrp += p.originalPrice * qty;
  }
  const discount = mrp - subtotal;
  const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const totalAmount = subtotal + shippingCost;

  // Reserve stock atomically; roll back if any line fails
  const reserved = [];
  try {
    for (const l of lines) {
      const r = await Product.updateOne(
        { _id: l.product, stock: { $gte: l.quantity } },
        { $inc: { stock: -l.quantity, sold: l.quantity } }
      );
      if (!r.modifiedCount) {
        const err = new Error(`${l.name} just went out of stock`);
        err.status = 400;
        throw err;
      }
      reserved.push(l);
    }
  } catch (e) {
    for (const l of reserved) await Product.updateOne({ _id: l.product }, { $inc: { stock: l.quantity, sold: -l.quantity } });
    res.status(e.status || 500);
    throw e;
  }

  const demoPaid = paymentMethod === 'DEMO_ONLINE'; // simulated: no real payment is processed
  const order = await Order.create({
    orderNumber: makeOrderNumber(),
    user: req.user._id,
    products: lines,
    shippingAddress,
    subtotal,
    discount,
    shippingCost,
    totalAmount,
    paymentMethod,
    paymentStatus: demoPaid ? 'Paid' : 'Pending',
    orderStatus: 'Pending',
    statusHistory: [{ status: 'Pending' }],
  });
  mysql.syncOrder(order); // optional, fire-and-forget
  res.status(201).json({ order });
});

exports.getOrders = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
  if (req.query.status && ORDER_STATUSES.includes(req.query.status)) filter.orderStatus = req.query.status;
  const orders = await Order.find(filter).sort({ createdAt: -1 }).populate('user', 'name email phone');
  res.json({ orders });
});

exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (req.user.role !== 'admin' && String(order.user._id) !== String(req.user._id)) {
    res.status(403);
    throw new Error('You cannot view this order');
  }
  res.json({ order });
});

async function applyStatus(order, status) {
  if (order.orderStatus === status) return;
  if (status === 'Cancelled') {
    await restoreStock(order);
    if (order.paymentStatus === 'Paid') order.paymentStatus = 'Refunded';
  }
  if (status === 'Delivered' && order.paymentMethod === 'COD') order.paymentStatus = 'Paid';
  order.orderStatus = status;
  order.statusHistory.push({ status });
  await order.save();
  mysql.syncOrder(order);
}

exports.updateStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (['Cancelled', 'Delivered'].includes(order.orderStatus)) {
    res.status(400);
    throw new Error(`This order is already ${order.orderStatus.toLowerCase()} and can no longer be changed`);
  }
  await applyStatus(order, req.body.status);
  await order.populate('user', 'name email phone');
  res.json({ order });
});

exports.cancelOwnOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (String(order.user) !== String(req.user._id)) { res.status(403); throw new Error('You cannot cancel this order'); }
  if (!['Pending', 'Processing'].includes(order.orderStatus)) {
    res.status(400);
    throw new Error('Only orders that have not shipped can be cancelled');
  }
  await applyStatus(order, 'Cancelled');
  res.json({ order });
});
