const express = require("express");

const {
  register,
  login,
  logout,
} = require("../controllers/authController");

const router = express.Router();


// Register Client / Freelancer
router.post("/register", register);


// Login Client / Freelancer / Admin
router.post("/login", login);


// Logout
router.post("/logout", logout);


module.exports = router;