const express = require('express');
const router = express.Router();
const { createReview, getProductReviews, deleteReview, getAllReviews } = require('../controllers/reviewController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/:productId',  protect, createReview);
router.get('/:productId',   getProductReviews);
router.get('/admin/all',    protect, adminOnly, getAllReviews);
router.delete('/:id',       protect, deleteReview);

module.exports = router;
