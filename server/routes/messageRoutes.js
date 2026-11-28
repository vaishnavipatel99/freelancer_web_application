
const express = require("express");

const {
  createMessage,
  getMessages,
  markMessagesAsRead,
    getConversations,
    getMessageConversation
    
} = require("../controllers/messageController");

const isAuth = require("../middleware/jwt");
const isRole = require("../middleware/middleware-role");

const router = express.Router();

router.use(isAuth);
router.use(isRole("Client", "Freelancer"));

// Send message
router.post("/", createMessage);

// Get conversation messages
router.get("/", getMessages);

// Mark conversation messages as read
router.put("/read", markMessagesAsRead);

router.get("/conversations", getConversations);

router.get(
  "/notification-conversation/:messageId",
  getMessageConversation
);
module.exports = router;



// const express = require("express");

// const {
//   createMessage,
//   getMessages,
//   markMessagesAsRead,
// } = require("../controllers/messageController");

// const isAuth = require("../middleware/jwt");

// const router = express.Router();

// // Send message
// router.post("/", isAuth, createMessage);

// // Get messages
// router.get("/", isAuth, getMessages);

// // Mark message as read
// router.put("/:id/read", isAuth, markMessagesAsRead);

// module.exports = router;