const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const sendEmail = require('../utils/sendEmail');

// @POST /api/orders
const createOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod, paymentDetails, itemsPrice, shippingPrice, totalPrice, notes } = req.body;
  if (!orderItems?.length) { res.status(400); throw new Error('Order items are empty'); }

  const defaultPaymentDetails = { transactionId: '', screenshot: '' };
  const order = await Order.create({
    user: req.user._id,
    orderItems, shippingAddress, paymentMethod,
    paymentDetails: paymentDetails || defaultPaymentDetails,
    itemsPrice, shippingPrice: shippingPrice || 200, totalPrice, notes,
  });

  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity, sold: item.quantity }
    });
  }

  try {
    await sendEmail({
      to: req.user.email,
      subject: 'Order Confirmed - Glamour Store',
      html: `<h2>Thank you, ${req.user.name}!</h2>
             <p>Your order #${order._id} has been placed successfully.</p>
             <p>Total: Rs. ${totalPrice}</p>
             <p>Payment Method: ${paymentMethod}</p>
             <p>We will process your order shortly.</p>`,
    });
  } catch (e) { console.log('Email error:', e.message); }

  res.status(201).json({ success: true, order });
});

// @GET /api/orders/my
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate('orderItems.product', 'name images')
    .sort('-createdAt');
  res.json({ success: true, orders });
});

// @GET /api/orders/:id
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email')
    .populate('orderItems.product', 'name images');
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Access denied');
  }
  res.json({ success: true, order });
});

// @PUT /api/orders/:id/payment
const submitPaymentProof = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Access denied');
  }
  order.paymentDetails.transactionId = req.body.transactionId || order.paymentDetails.transactionId;
  order.paymentDetails.screenshot    = req.body.screenshot || order.paymentDetails.screenshot;
  order.orderStatus = 'confirmed';
  order.paymentStatus = 'pending';
  await order.save();
  res.json({ success: true, order });
});

module.exports = { createOrder, getMyOrders, getOrder, submitPaymentProof };
