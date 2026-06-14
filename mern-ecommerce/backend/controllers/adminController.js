const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const Order   = require('../models/Order');
const User    = require('../models/User');
const Contact = require('../models/Contact');
const sendEmail = require('../utils/sendEmail');
const { cloudinary, upload } = require('../config/cloudinary');

// ─── PRODUCTS ───
const createProduct = asyncHandler(async (req, res) => {
  // Parse JSON strings and convert types if necessary
  const body = { ...req.body };
  if (typeof body.sizes === 'string' && body.sizes.startsWith('[')) {
    body.sizes = JSON.parse(body.sizes);
  }
  if (typeof body.colors === 'string' && body.colors.startsWith('[')) {
    body.colors = JSON.parse(body.colors);
  }
  if (body.featured === 'true') body.featured = true;
  else if (body.featured === 'false') body.featured = false;
  if (body.price) body.price = parseFloat(body.price);
  if (body.salePrice) body.salePrice = parseFloat(body.salePrice);
  if (body.stock) body.stock = parseFloat(body.stock);
  
  const images = req.files?.map(f => ({ public_id: f.filename, url: f.path })) || [];
  const product = await Product.create({ ...body, images });
  res.status(201).json({ success: true, product });
});

const updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }
  
  // Parse JSON strings and convert types if necessary
  const body = { ...req.body };
  if (typeof body.sizes === 'string' && body.sizes.startsWith('[')) {
    body.sizes = JSON.parse(body.sizes);
  }
  if (typeof body.colors === 'string' && body.colors.startsWith('[')) {
    body.colors = JSON.parse(body.colors);
  }
  if (body.featured === 'true') body.featured = true;
  else if (body.featured === 'false') body.featured = false;
  if (body.price) body.price = parseFloat(body.price);
  if (body.salePrice) body.salePrice = parseFloat(body.salePrice);
  if (body.stock) body.stock = parseFloat(body.stock);
  
  // Handle image updates
  if (req.files && req.files.length > 0) {
    // Delete old images from Cloudinary
    for (const img of product.images) {
      await cloudinary.uploader.destroy(img.public_id);
    }
    // Add new images
    const images = req.files.map(f => ({ public_id: f.filename, url: f.path }));
    body.images = images;
  }
  
  product = await Product.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true });
  res.json({ success: true, product });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }
  for (const img of product.images) await cloudinary.uploader.destroy(img.public_id);
  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted successfully' });
});

// ─── ORDERS ───
const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('user', 'name email phone').sort('-createdAt');
  const totalAmount = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  res.json({ success: true, orders, totalAmount });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  order.orderStatus = req.body.orderStatus;
  if (req.body.trackingNumber) order.trackingNumber = req.body.trackingNumber;
  if (req.body.orderStatus === 'delivered') order.deliveredAt = Date.now();
  await order.save();
  res.json({ success: true, order });
});

const updatePaymentStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  order.paymentStatus = req.body.paymentStatus;
  if (req.body.paymentStatus === 'paid') order.paymentDetails.paidAt = Date.now();
  await order.save();
  res.json({ success: true, order });
});

// ─── USERS ───
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort('-createdAt');
  res.json({ success: true, users });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select('-password');
  if (!user) { res.status(404); throw new Error('User not found'); }
  res.json({ success: true, user });
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  await user.deleteOne();
  res.json({ success: true, message: 'User deleted successfully' });
});

// ─── DASHBOARD ───
const getDashboardStats = asyncHandler(async (req, res) => {
  const totalUsers    = await User.countDocuments({ role: 'user' });
  const totalProducts = await Product.countDocuments();
  const totalOrders   = await Order.countDocuments();
  const pendingOrders = await Order.countDocuments({ orderStatus: 'pending' });
  const paidOrders    = await Order.find({ paymentStatus: 'paid' });
  const totalRevenue  = paidOrders.reduce((sum, o) => sum + o.totalPrice, 0);
  const lowStock      = await Product.find({ stock: { $lte: 5 } }).select('name stock');
  const recentOrders  = await Order.find().populate('user', 'name').sort('-createdAt').limit(5);

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const monthlyRevenue = await Order.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo }, paymentStatus: 'paid' } },
    { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, revenue: { $sum: '$totalPrice' }, count: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  res.json({ success: true, stats: { totalUsers, totalProducts, totalOrders, pendingOrders, totalRevenue }, lowStock, recentOrders, monthlyRevenue });
});

// ─── CONTACTS ───
const getContacts = asyncHandler(async (req, res) => {
  const contacts = await Contact.find().sort('-createdAt');
  res.json({ success: true, contacts });
});

const replyContact = asyncHandler(async (req, res) => {
  const { reply } = req.body;
  if (!reply || !reply.trim()) {
    res.status(400);
    throw new Error('Reply message is required');
  }

  const contact = await Contact.findById(req.params.id);
  if (!contact) {
    res.status(404);
    throw new Error('Contact message not found');
  }

  let emailSent = false;
  let emailError = '';
  try {
    await sendEmail({
      to: contact.email,
      subject: `Reply from Glamour Store: ${contact.subject}`,
      html: `
        <h2>Hello ${contact.name},</h2>
        <p>Thank you for contacting Glamour Store.</p>
        <p><strong>Your message:</strong> ${contact.message}</p>
        <p><strong>Our reply:</strong> ${reply}</p>
        <p>Best regards,<br/>Glamour Store Support Team</p>
      `,
    });
    emailSent = true;
  } catch (e) {
    emailError = e.message || 'Failed to send reply email';
    console.log('Reply email error:', emailError);
  }

  contact.status = 'replied';
  contact.reply = reply.trim();
  contact.repliedAt = new Date();
  contact.replyEmailSent = emailSent;
  contact.replyEmailError = emailError;
  await contact.save();

  res.json({
    success: true,
    message: emailSent ? 'Reply sent successfully' : 'Reply saved, but email delivery failed',
    emailSent,
    contact,
  });
});

module.exports = {
  createProduct, updateProduct, deleteProduct,
  getAllOrders, updateOrderStatus, updatePaymentStatus,
  getAllUsers, updateUserRole, deleteUser,
  getDashboardStats, getContacts, replyContact,
};
