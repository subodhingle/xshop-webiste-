const router = require('express').Router();
const express = require('express');
const { initiatePayment, confirmStripePayment, verifyRazorpayPayment, refundPayment } = require('../controllers/paymentController');

router.post('/initiate',           initiatePayment);
router.post('/webhook/stripe',     express.raw({ type: 'application/json' }), confirmStripePayment);
router.post('/verify/razorpay',    verifyRazorpayPayment);
router.post('/refund',             refundPayment);

module.exports = router;
