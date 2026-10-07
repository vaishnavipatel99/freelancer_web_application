const express = require("express");

const {
  getNotifications,
  markNotificationAsRead,
  markAllAsRead,
} = require("../controllers/notificationController");

const isAuth = require("../middleware/jwt");

const router = express.Router();


// ======================================================
// NOTIFICATIONS
// ======================================================

// Get logged-in user's notifications
router.get(
  "/",
  isAuth,
  getNotifications
);

// Mark single notification as read
router.put(
  "/:id/read",
  isAuth,
  markNotificationAsRead
);

// Mark all notifications as read
router.put(
  "/read-all",
  isAuth,
  markAllAsRead
);


module.exports = router;