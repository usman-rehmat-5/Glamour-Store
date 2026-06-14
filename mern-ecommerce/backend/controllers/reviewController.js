const asyncHandler = require('express-async-handler');
const Review  = require('../models/Review');
const Product = require('../models/Product');

// @POST /api/reviews/:productId
const createReview = asyncHandler(async (req, res) => {
  const { rating, title, comment } = req.body;
  const existing = await Review.findOne({ product: req.params.productId, user: req.user._id });
  if (existing) { res.status(400); throw new Error('You have already reviewed this product'); }

  const review = await Review.create({ product: req.params.productId, user: req.user._id, rating, title, comment });

  const reviews  = await Review.find({ product: req.params.productId });
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  await Product.findByIdAndUpdate(req.params.productId, { ratings: avgRating.toFixed(1), numReviews: reviews.length });

  res.status(201).json({ success: true, review });
});

// @GET /api/reviews/:productId
const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate('user', 'name avatar').sort('-createdAt');
  res.json({ success: true, reviews });
});

// @DELETE /api/reviews/:id
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) { res.status(404); throw new Error('Review not found'); }
  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Access denied');
  }
  await review.deleteOne();
  res.json({ success: true, message: 'Review deleted successfully' });
});

// @GET /api/reviews/admin/all (admin only)
const getAllReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const reviews = await Review.find()
    .populate('user', 'name email')
    .populate('product', 'name images')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));
  const total = await Review.countDocuments();
  res.json({ success: true, reviews, total, pages: Math.ceil(total / limit) });
});

module.exports = { createReview, getProductReviews, deleteReview, getAllReviews };
