const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name:    { type: String, required: true },
  email:   { type: String, required: true },
  phone:   { type: String },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  status:  { type: String, enum: ['new', 'read', 'replied'], default: 'new' },
  reply:   { type: String },
  repliedAt: { type: Date },
  replyEmailSent: { type: Boolean, default: false },
  replyEmailError: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Contact', contactSchema);
