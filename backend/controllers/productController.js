const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');
const Product = require('../models/Product');
const Category = require('../models/Category');

const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SORTS = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  popularity: { sold: -1, numReviews: -1 },
  newest: { createdAt: -1 },
  discount: { discountPercent: -1 },
  rating: { rating: -1 },
};

exports.getProducts = asyncHandler(async (req, res) => {
  const { search, category, minPrice, maxPrice, rating, sort, featured } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 100);
  const filter = {};

  if (search && search.trim()) {
    const rx = new RegExp(escapeRx(search.trim()), 'i');
    filter.$or = [{ name: rx }, { description: rx }, { brand: rx }];
  }
  if (category) {
    if (mongoose.isValidObjectId(category)) filter.category = category;
    else {
      const c = await Category.findOne({ slug: category });
      filter.category = c ? c._id : new mongoose.Types.ObjectId();
    }
  }
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (rating) filter.rating = { $gte: Number(rating) };
  if (featured === 'true') filter.featured = true;

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .select('-reviews')
    .populate('category', 'name slug')
    .sort(SORTS[sort] || SORTS.newest)
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ products, page, pages: Math.max(Math.ceil(total / limit), 1), total });
});

exports.getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) { res.status(404); throw new Error('Product not found'); }
  res.json({ product });
});

exports.getRelated = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }
  const products = await Product.find({ category: product.category, _id: { $ne: product._id } })
    .select('-reviews').populate('category', 'name slug').sort({ sold: -1 }).limit(4);
  res.json({ products });
});

function readBody(req) {
  const b = req.body;
  const data = {};
  ['name', 'brand', 'description', 'category'].forEach((k) => { if (b[k] !== undefined) data[k] = b[k]; });
  ['price', 'originalPrice', 'stock', 'rating'].forEach((k) => { if (b[k] !== undefined && b[k] !== '') data[k] = Number(b[k]); });
  if (b.featured !== undefined) data.featured = b.featured === true || b.featured === 'true';
  if (b.specifications !== undefined) {
    try {
      const s = typeof b.specifications === 'string' ? JSON.parse(b.specifications) : b.specifications;
      data.specifications = (Array.isArray(s) ? s : []).filter((x) => x && x.key && x.value);
    } catch { data.specifications = []; }
  }
  if (req.file) data.image = `/uploads/${req.file.filename}`;
  else if (b.image !== undefined) data.image = b.image;
  return data;
}

function removeLocalImage(img) {
  if (img && img.startsWith('/uploads/')) {
    fs.unlink(path.join(__dirname, '..', img), () => {});
  }
}

exports.createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(readBody(req));
  res.status(201).json({ product });
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }
  const oldImage = product.image;
  const data = readBody(req);
  Object.assign(product, data);
  await product.save(); // save() so pricing hooks run
  if (data.image && data.image !== oldImage) removeLocalImage(oldImage);
  res.json({ product });
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }
  removeLocalImage(product.image);
  await product.deleteOne();
  res.json({ message: 'Product deleted' });
});

exports.addReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }
  if (product.reviews.some((r) => String(r.user) === String(req.user._id))) {
    res.status(400);
    throw new Error('You have already reviewed this product');
  }
  const rating = Number(req.body.rating);
  product.reviews.unshift({ user: req.user._id, name: req.user.name, rating, comment: req.body.comment });
  // Running average that also respects the catalogue's existing rating count
  product.rating = Math.round(((product.rating * product.numReviews + rating) / (product.numReviews + 1)) * 10) / 10;
  product.numReviews += 1;
  await product.save();
  res.status(201).json({ product });
});
