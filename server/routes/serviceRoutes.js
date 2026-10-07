const express = require("express");

const {
  addService,
  getAllServices,
  getService,
  updateService,
  deleteService,
  // searchServices,
} = require("../controllers/serviceController");

const isAuth = require("../middleware/jwt");
const isRole = require("../middleware/middleware-role");

const router = express.Router();

// Search services
// router.get("/search", searchServices);

// Get all services
router.get("/", getAllServices);

// Get single service
router.get("/:id", getService);

// Freelancer creates service
router.post(
  "/",
  isAuth,
  isRole("Freelancer"),
  addService
);

// Freelancer updates service
router.put(
  "/:id",
  isAuth,
  isRole("Freelancer"),
  updateService
);

// Freelancer deletes service
router.delete(
  "/:id",
  isAuth,
  isRole("Freelancer"),
  deleteService
);

module.exports = router;