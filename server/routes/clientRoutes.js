const express = require("express");

const {
  getClient,
  updateClient,
  deleteClient,
} = require("../controllers/clientController");

const isAuth = require("../middleware/jwt");
const isRole = require("../middleware/middleware-role");

const router = express.Router();

// Get client profile
router.get("/:id", isAuth, getClient);

// Update client profile
router.put("/:id", isAuth, isRole("Client"), updateClient);

// Delete client
router.delete("/:id", isAuth, isRole("Client"), deleteClient);

module.exports = router;