// orderRoutes.js
const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getOrder, submitPaymentProof } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

router.post('/',           protect, createOrder);
router.get('/my',          protect, getMyOrders);
router.get('/:id',         protect, getOrder);
router.put('/:id/payment', protect, submitPaymentProof);

module.exports = router;
