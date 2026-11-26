const express = require("express");

const {
  getFreelancer,
  updateFreelancer,
} = require("../controllers/freelancerController");
const {
  getFreelancerDashboardStats,
} = require("../controllers/dashboardController");

const isAuth = require("../middleware/jwt");
const isRole = require("../middleware/middleware-role");

const router = express.Router();


// Freelancer dashboard statistics
// IMPORTANT: Keep this route before "/:id"
router.get(
  "/dashboard/stats",
  isAuth,
  isRole("Freelancer"),
  getFreelancerDashboardStats
);


// Get freelancer profile
router.get("/:id", isAuth, getFreelancer);

// Update freelancer profile
router.put("/:id", isAuth, isRole("Freelancer"), updateFreelancer);

module.exports = router;