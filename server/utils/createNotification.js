
const Notification = require("../models/Notification");

const createNotification = async ({
  recipientType,
  recipientId,
  type,
  title,
  message,
  relatedId = null,
}) => {
  try {
    if (!recipientType || !recipientId || !type || !title || !message) {
      console.error("Missing required notification details.");
      return null;
    }

    const notification = await Notification.create({
      recipientType: recipientType.toUpperCase(),
      recipientId,
      type,
      title,
      message,
      relatedId,
    });

    return notification;
  } catch (error) {
    // A notification failure should not cancel the main activity.
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

module.exports = createNotification;
