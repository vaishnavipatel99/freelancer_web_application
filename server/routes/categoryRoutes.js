const express = require("express");

const {
  createCategory,
  getCategories,
  getCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const isAuth = require("../middleware/jwt");
const isRole = require("../middleware/middleware-role");

const router = express.Router();

// Get all categories
router.get("/", getCategories);

// Get single category
router.get("/:id", getCategory);

// Admin creates category
router.post(
  "/",
  isAuth,
  isRole("Admin"),
  createCategory
);

// Admin updates category
router.put(
  "/:id",
  isAuth,
  isRole("Admin"),
  updateCategory
);

// Admin deletes category
router.delete(
  "/:id",
  isAuth,
  isRole("Admin"),
  deleteCategory
);

module.exports = router;