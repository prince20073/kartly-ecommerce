const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true, maxlength: 1000 },
  createdAt: { type: Date, default: Date.now },
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Product name is required'], trim: true },
  brand: { type: String, trim: true, default: '' },
  description: { type: String, required: [true, 'Description is required'] },
  price: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be at least 1'] },
  originalPrice: { type: Number, min: 0 },
  discountPercent: { type: Number, default: 0 },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: [true, 'Category is required'] },
  image: { type: String, default: '' },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  numReviews: { type: Number, default: 0 },
  reviews: [reviewSchema],
  specifications: [{ key: String, value: String, _id: false }],
  stock: { type: Number, required: true, min: [0, 'Stock cannot be negative'], default: 0 },
  sold: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

productSchema.pre('validate', function () {
  if (!this.originalPrice || this.originalPrice < this.price) this.originalPrice = this.price;
  this.discountPercent = Math.round((1 - this.price / this.originalPrice) * 100);
});

productSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Product', productSchema);
