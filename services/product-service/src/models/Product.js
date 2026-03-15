const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  name: String,
  value: String,
  price_modifier: { type: Number, default: 0 },
  stock: { type: Number, default: 0 },
  sku: String
});

const reviewSummarySchema = new mongoose.Schema({
  average_rating: { type: Number, default: 0 },
  total_reviews: { type: Number, default: 0 },
  rating_distribution: { type: Map, of: Number, default: {} }
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, index: true },
  slug: { type: String, unique: true, index: true },
  description: { type: String, required: true },
  short_description: String,
  sku: { type: String, unique: true, sparse: true },
  brand: { type: String, index: true },
  category: { type: String, required: true, index: true },
  subcategory: String,
  tags: [{ type: String, index: true }],
  price: { type: Number, required: true, min: 0 },
  compare_price: Number,
  cost_price: Number,
  currency: { type: String, default: 'USD' },
  images: [{ url: String, alt: String, is_primary: Boolean }],
  variants: [variantSchema],
  attributes: { type: Map, of: mongoose.Schema.Types.Mixed },
  stock_quantity: { type: Number, default: 0, min: 0 },
  low_stock_threshold: { type: Number, default: 10 },
  weight: Number,
  dimensions: { length: Number, width: Number, height: Number },
  is_active: { type: Boolean, default: true, index: true },
  is_featured: { type: Boolean, default: false },
  is_digital: { type: Boolean, default: false },
  seller_id: { type: String, index: true },
  warehouse_ids: [String],
  review_summary: reviewSummarySchema,
  view_count: { type: Number, default: 0 },
  purchase_count: { type: Number, default: 0 },
  search_keywords: [String],
  meta_title: String,
  meta_description: String
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', tags: 'text', brand: 'text' });
productSchema.index({ price: 1, category: 1, is_active: 1 });
productSchema.index({ 'review_summary.average_rating': -1 });

module.exports = mongoose.model('Product', productSchema);
