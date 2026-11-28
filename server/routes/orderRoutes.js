const express = require("express");

const {
  createOrder,
  getOrders,
  startOrder,
  submitDelivery,
  requestRevision,
  resubmitDelivery,
  completeOrder,
  updateOrderProgress,
  updateOrderStatus,
  intentPayment,
  verifyPayment,
} = require("../controllers/orderController");

const isAuth = require("../middleware/jwt");
const deliveryUpload = require("../middleware/deliveryUpload");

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
// router.put(
//   "/:id/status",
//   isAuth,
//   updateOrderStatus
// );

// ======================================================
// ORDER WORKFLOW
// ======================================================

// Freelancer starts work
router.patch("/:id/start", isAuth, startOrder);

router.patch("/:id/progress", isAuth, updateOrderProgress);

// Freelancer submits delivery with message and files
router.post(
  "/:id/delivery",
  isAuth,
  deliveryUpload.array("files", 5),
  submitDelivery
);

// Client requests revision
router.post("/:id/revision", isAuth, requestRevision);

// Freelancer resubmits revised delivery
router.post(
  "/:id/resubmit",
  isAuth,
  deliveryUpload.array("files", 5),
  resubmitDelivery
);

// Client accepts delivery and completes order
router.patch("/:id/complete", isAuth, completeOrder);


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