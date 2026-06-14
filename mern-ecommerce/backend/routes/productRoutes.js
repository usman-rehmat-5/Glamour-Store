const express = require('express');
const router = express.Router();
const { getProducts, getFeatured, getProduct, getByCategory } = require('../controllers/productController');

router.get('/',                     getProducts);
router.get('/featured',             getFeatured);
router.get('/category/:category',   getByCategory);
router.get('/:id',                  getProduct);

module.exports = router;
