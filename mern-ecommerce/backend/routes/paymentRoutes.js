const express = require('express');
const router = express.Router();
const { getPaymentInfo } = require('../controllers/paymentController');

router.get('/info', getPaymentInfo);

module.exports = router;
