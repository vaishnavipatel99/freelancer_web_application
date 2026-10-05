const Notification = require("../models/notification.model");
const createError = require("../utils/createError");

exports.getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({
      recipientId: req.user.id,
      recipientType: req.user.role.toUpperCase(),
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: notifications,
    });
  } catch (err) {
    next(err);
  }
};

exports.markNotificationAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipientId: req.user.id,
      },
      {
        isRead: true,
      },
      {
        new: true,
      }
    );

    if (!notification) {
      return next(
        createError(404, "Notification not found")
      );
    }

    res.status(200).json({
      success: true,
      data: notification,
    });
  } catch (err) {
    next(err);
  }
};

exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      {
        recipientId: req.user.id,
        recipientType: req.user.role.toUpperCase(),
        isRead: false,
      },
      {
        isRead: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (err) {
    next(err);
  }
};