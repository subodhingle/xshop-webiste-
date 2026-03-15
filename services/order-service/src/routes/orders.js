const router = require('express').Router();
const { createOrder, getOrders, getOrder, updateOrderStatus, cancelOrder } = require('../controllers/orderController');

router.post('/',                    createOrder);
router.get('/',                     getOrders);
router.get('/:id',                  getOrder);
router.patch('/:id/status',         updateOrderStatus);
router.post('/:id/cancel',          cancelOrder);

module.exports = router;
