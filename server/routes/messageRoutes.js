const express = require("express");

const {
  createMessage,
  getMessages,
  markMessagesAsRead,
} = require("../controllers/messageController");

const isAuth = require("../middleware/jwt");

const router = express.Router();

// Send message
router.post("/", isAuth, createMessage);

// Get messages
router.get("/", isAuth, getMessages);

// Mark message as read
router.put("/:id/read", isAuth, markMessagesAsRead);

module.exports = router;