const asyncHandler = require('../utils/asyncHandler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');
const mysql = require('../config/mysql');

exports.getDashboard = asyncHandler(async (req, res) => {
  const [revAgg, totalOrders, totalProducts, totalCustomers] = await Promise.all([
    Order.aggregate([{ $match: { orderStatus: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    Order.countDocuments(),
    Product.countDocuments(),
    User.countDocuments({ role: 'user' }),
  ]);

  const since = new Date();
  since.setDate(1);
  since.setHours(0, 0, 0, 0);
  since.setMonth(since.getMonth() - 5);

  const [monthly, orderStats, categorySales, recentOrders, lowStock, topProducts] = await Promise.all([
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' }, createdAt: { $gte: since } } },
      { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, revenue: { $sum: '$totalAmount' }, orders: { $sum: 1 } } },
    ]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $unwind: '$products' },
      { $lookup: { from: Product.collection.name, localField: 'products.product', foreignField: '_id', as: 'p' } },
      { $unwind: '$p' },
      { $lookup: { from: Category.collection.name, localField: 'p.category', foreignField: '_id', as: 'c' } },
      { $unwind: '$c' },
      { $group: { _id: '$c.name', revenue: { $sum: { $multiply: ['$products.price', '$products.quantity'] } } } },
      { $sort: { revenue: -1 } },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(6).populate('user', 'name email'),
    Product.find({ stock: { $lte: 5 } }).select('name stock image').sort({ stock: 1 }).limit(5),
    Product.find().select('name sold price image').sort({ sold: -1 }).limit(5),
  ]);

  const monthlyRevenue = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(since.getFullYear(), since.getMonth() + i, 1);
    const hit = monthly.find((m) => m._id.y === d.getFullYear() && m._id.m === d.getMonth() + 1);
    monthlyRevenue.push({
      month: `${d.toLocaleString('en-US', { month: 'short' })} ${String(d.getFullYear()).slice(2)}`,
      revenue: hit ? hit.revenue : 0,
      orders: hit ? hit.orders : 0,
    });
  }

  res.json({
    stats: { revenue: revAgg[0]?.total || 0, orders: totalOrders, products: totalProducts, customers: totalCustomers },
    monthlyRevenue,
    orderStats: orderStats.map((s) => ({ status: s._id, count: s.count })),
    categorySales: categorySales.map((c) => ({ category: c._id, revenue: c.revenue })),
    recentOrders,
    lowStock,
    topProducts,
    mysql: await mysql.getAnalytics(),
  });
});
