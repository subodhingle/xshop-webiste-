const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  parent_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  image_url: String,
  description: String,
  is_active: { type: Boolean, default: true },
  sort_order: { type: Number, default: 0 },
  meta_title: String,
  meta_description: String
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);
