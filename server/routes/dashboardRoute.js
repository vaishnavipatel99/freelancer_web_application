const express = require("express");

const {
  getDashboardStats,
  
} = require("../controllers/dashboardController");

const isAuth = require("../middleware/jwt");
const isRole = require("../middleware/middleware-role");

const router = express.Router();

router.get(
  "/stats",
  isAuth,
  isRole("Admin"),
  getDashboardStats
);

module.exports = router;