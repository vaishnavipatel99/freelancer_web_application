const express = require("express");

const {
  postReview,
  getReviews,
} = require("../controllers/reviewController");

const isAuth = require("../middleware/jwt");

const router = express.Router();

// Create review
router.post("/", isAuth, postReview);

// Get reviews
router.get("/", getReviews);

module.exports = router;