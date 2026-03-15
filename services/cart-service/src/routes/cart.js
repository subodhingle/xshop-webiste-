const router = require('express').Router();
const { getCart, addToCart, updateCartItem, removeFromCart, clearCart, applyCoupon } = require('../controllers/cartController');

router.get('/',                  getCart);
router.post('/items',            addToCart);
router.put('/items/:productId',  updateCartItem);
router.delete('/items/:productId', removeFromCart);
router.delete('/',               clearCart);
router.post('/coupon',           applyCoupon);

module.exports = router;
