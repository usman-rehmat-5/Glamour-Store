const asyncHandler = require('express-async-handler');
const Contact = require('../models/Contact');
const sendEmail = require('../utils/sendEmail');

// @POST /api/contact
const submitContact = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  const contact = await Contact.create({ name, email, phone, subject, message });

  try {
    await sendEmail({
      to: process.env.EMAIL_USER,
      subject: `New Contact Message: ${subject}`,
      html: `<h3>New message from ${name}</h3>
             <p>Email: ${email}</p>
             <p>Phone: ${phone || 'N/A'}</p>
             <p>Message: ${message}</p>`,
    });
    await sendEmail({
      to: email,
      subject: 'We received your message - Glamour Store',
      html: `<h2>Thank you, ${name}!</h2>
             <p>We have received your message and will get back to you shortly.</p>`,
    });
  } catch (e) { console.log('Email error:', e.message); }

  res.status(201).json({ success: true, message: 'Message sent successfully', contact });
});

module.exports = { submitContact };
