const express = require("express");

const {
  postReview,
  getReviews,
  getClientReviews,
  getOrderReview,
  updateReview,
  getAdminReviews,
  updateReviewStatus,
} = require("../controllers/reviewController");

const isAuth = require("../middleware/jwt");

const router = express.Router();

// Admin routes
router.get("/admin/all", isAuth, getAdminReviews);
router.patch("/admin/:reviewId/status", isAuth, updateReviewStatus);

// Submit review
router.post("/:orderId", isAuth, postReview);

// Update review
router.put("/:orderId", isAuth, updateReview);

// Check whether client reviewed an order
router.get("/order/:orderId", isAuth, getOrderReview);

router.get("/my-reviews", isAuth, getClientReviews);

// Get reviews for a freelancer
router.get("/:freelancerId", getReviews);




module.exports = router;