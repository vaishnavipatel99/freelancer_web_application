const express = require("express");

const {
  getFreelancer,
  updateFreelancer,
} = require("../controllers/freelancerController");

const isAuth = require("../middleware/jwt");
const isRole = require("../middleware/middleware-role");

const router = express.Router();

// Get freelancer profile
router.get("/:id", isAuth, getFreelancer);

// Update freelancer profile
router.put("/:id", isAuth, isRole("Freelancer"), updateFreelancer);

module.exports = router;