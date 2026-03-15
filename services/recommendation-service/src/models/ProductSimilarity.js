const mongoose = require('mongoose');

const productSimilaritySchema = new mongoose.Schema({
  productId: { type: String, required: true, index: true },
  similar: [{
    productId: String,
    score: Number,
    reason: String
  }],
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ProductSimilarity', productSimilaritySchema);
