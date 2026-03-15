const mongoose = require('mongoose');

const userBehaviorSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  events: [{
    type: { type: String, enum: ['view', 'cart', 'purchase', 'wishlist', 'search', 'rating'] },
    productId: String,
    category: String,
    brand: String,
    price: Number,
    rating: Number,
    searchQuery: String,
    timestamp: { type: Date, default: Date.now },
    weight: { type: Number, default: 1 }
  }],
  preferences: {
    categories: { type: Map, of: Number, default: {} },
    brands: { type: Map, of: Number, default: {} },
    priceRange: { min: Number, max: Number }
  },
  purchasedProducts: [String],
  viewedProducts: [String],
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('UserBehavior', userBehaviorSchema);
