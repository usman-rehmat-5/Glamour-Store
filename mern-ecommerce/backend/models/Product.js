const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price:       { type: Number, required: true, min: 0 },
  salePrice:   { type: Number, default: 0 },
  category:    { type: String, required: true, enum: ['clothing', 'beauty', 'hair-care', 'skin-care', 'accessories', 'other'] },
  subCategory: { type: String },
  brand:       { type: String, default: 'Glamour Store' },
  images:      [{ public_id: String, url: String }],
  stock:       { type: Number, required: true, default: 0 },
  sold:        { type: Number, default: 0 },
  sizes:       [{ type: String }],
  colors:      [{ type: String }],
  tags:        [{ type: String }],
  ratings:     { type: Number, default: 0 },
  numReviews:  { type: Number, default: 0 },
  featured:    { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
  weight:      { type: Number },
  sku:         { type: String, unique: true, sparse: true },
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Product', productSchema);
