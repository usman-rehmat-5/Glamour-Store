const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderItems: [{
    product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name:     String,
    image:    String,
    price:    Number,
    quantity: { type: Number, required: true, min: 1 },
    size:     String,
    color:    String,
  }],
  shippingAddress: {
    name:     { type: String, required: true },
    phone:    { type: String, required: true },
    street:   { type: String, required: true },
    city:     { type: String, required: true },
    province: { type: String, required: true },
    zipCode:  String,
  },
  paymentMethod:  { type: String, required: true, enum: ['jazzcash', 'easypaisa', 'bank_transfer', 'cod'] },
  paymentStatus:  { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  paymentDetails: {
    transactionId: String,
    paidAt:        Date,
    screenshot:    String,
  },
  itemsPrice:    { type: Number, required: true },
  shippingPrice: { type: Number, default: 200 },
  totalPrice:    { type: Number, required: true },
  orderStatus:   { type: String, enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  trackingNumber: String,
  notes:          String,
  deliveredAt:    Date,
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
