const express = require('express');
const router = express.Router();
const {
  createProduct, updateProduct, deleteProduct,
  getAllOrders, updateOrderStatus, updatePaymentStatus,
  getAllUsers, updateUserRole, deleteUser,
  getDashboardStats, getContacts, replyContact,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);

router.post('/products',        upload.array('images', 5), createProduct);
router.put('/products/:id',     upload.array('images', 5), updateProduct);
router.delete('/products/:id',  deleteProduct);

router.get('/orders',                   getAllOrders);
router.put('/orders/:id/status',        updateOrderStatus);
router.put('/orders/:id/payment',       updatePaymentStatus);

router.get('/users',              getAllUsers);
router.put('/users/:id/role',     updateUserRole);
router.delete('/users/:id',       deleteUser);

router.get('/contacts',           getContacts);
router.put('/contacts/:id',       replyContact);

module.exports = router;
