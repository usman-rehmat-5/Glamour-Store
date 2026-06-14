const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const ApiFeatures = require('../utils/ApiFeatures');

// @GET /api/products
const getProducts = asyncHandler(async (req, res) => {
  const resPerPage = 12;
  const totalProducts = await Product.countDocuments({ isActive: true });
  const features = new ApiFeatures(Product.find({ isActive: true }), req.query)
    .search().filter().sort().paginate(resPerPage);
  const products = await features.query;
  res.json({ success: true, totalProducts, resPerPage, products });
});

// @GET /api/products/featured
const getFeatured = asyncHandler(async (req, res) => {
  const products = await Product.find({ featured: true, isActive: true }).limit(8);
  res.json({ success: true, products });
});

// @GET /api/products/:id
const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product nahi mila'); }
  res.json({ success: true, product });
});

// @GET /api/products/category/:category
const getByCategory = asyncHandler(async (req, res) => {
  const products = await Product.find({ category: req.params.category, isActive: true });
  res.json({ success: true, products });
});

module.exports = { getProducts, getFeatured, getProduct, getByCategory };
