const router = require('express').Router();
const { getProducts, getProduct, createProduct, updateProduct, deleteProduct, updateStock } = require('../controllers/productController');
const { search, autocomplete } = require('../controllers/searchController');
const { adminOnly } = require('../middleware/adminOnly');

router.get('/',          getProducts);
router.get('/search',    search);
router.get('/suggest',   autocomplete);
router.get('/:id',       getProduct);
router.post('/',         adminOnly, createProduct);
router.put('/:id',       adminOnly, updateProduct);
router.delete('/:id',    adminOnly, deleteProduct);
router.patch('/:id/stock', adminOnly, updateStock);

module.exports = router;
