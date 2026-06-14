const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');

// @GET /api/payment/info
const getPaymentInfo = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    methods: {
      jazzcash: {
        name: 'JazzCash',
        accountNumber: '0302-7293877',
        accountTitle: 'Glamour Store',
        instructions: '1. Open JazzCash app\n2. Go to Send Money\n3. Enter this number\n4. Send the amount\n5. Save the Transaction ID',
      },
      easypaisa: {
        name: 'EasyPaisa',
        accountNumber: '0371-4320584',
        accountTitle: 'Glamour Store',
        instructions: '1. Open EasyPaisa app\n2. Go to Send Money\n3. Enter this number\n4. Send the amount\n5. Save the Transaction ID',
      },
      bank_transfer: {
        name: 'Bank Transfer',
        bankName: 'Meezan Bank',
        accountNumber: '00300114738818',
        iban: 'PK36MEZN0001234567890100',
        accountTitle: 'Glamour Store Pvt Ltd',
        instructions: 'Transfer the amount and upload the payment slip',
      },
      cod: {
        name: 'Cash on Delivery',
        instructions: 'Pay cash when your order is delivered. Rs. 50 extra COD charges apply.',
        extraCharge: 50,
      },
    },
  });
});

module.exports = { getPaymentInfo };
