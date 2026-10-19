
const express = require("express");
const router = express.Router();

const isAuth = require("../middleware/jwt");
const isRole = require("../middleware/middleware-role");
const { getPayments } = require("../controllers/paymentController");

router.get("/", isAuth, isRole("Admin"), getPayments);

module.exports = router;
