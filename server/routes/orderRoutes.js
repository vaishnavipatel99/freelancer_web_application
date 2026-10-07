const express = require("express");

const {
  createOrder,
  getOrders,
  updateOrderStatus,
  intentPayment,
  verifyPayment,
} = require("../controllers/orderController");

const isAuth = require("../middleware/jwt");

const router = express.Router();


// ======================================================
// CREATE ORDER
// ======================================================

// Client creates order
router.post(
  "/",
  isAuth,
  createOrder
);


// ======================================================
// GET ORDERS
// ======================================================

// Client / Freelancer / Admin get orders
router.get(
  "/",
  isAuth,
  getOrders
);


// ======================================================
// UPDATE ORDER STATUS
// ======================================================

// Client / Freelancer / Admin update order status
router.put(
  "/:id/status",
  isAuth,
  updateOrderStatus
);


// ======================================================
// PAYMENT
// ======================================================

// Create Stripe payment intent
router.post(
  "/:orderId/payment-intent",
  isAuth,
  intentPayment
);


// Verify payment
router.post(
  "/:orderId/verify-payment",
  isAuth,
  verifyPayment
);


module.exports = router;