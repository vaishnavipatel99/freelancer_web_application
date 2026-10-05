const Message = require("../models/message.model");
const createError = require("../utils/createError");

exports.createMessage = async (req, res, next) => {
  try {
    const {
      clientId,
      freelancerId,
      orderId,
      message,
      attachment,
    } = req.body;

    if (!message) {
      return next(createError(400, "Message is required"));
    }

    const newMessage = await Message.create({
      clientId,
      freelancerId,
      orderId: orderId || null,
      senderType: req.user.role.toUpperCase(),
      message,
      attachment: attachment || "",
      isRead: false,
    });

    res.status(201).json({
      success: true,
      data: newMessage,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMessages = async (req, res, next) => {
  try {
    const { clientId, freelancerId, orderId } = req.query;

    const filters = {
      clientId,
      freelancerId,
    };

    if (orderId) {
      filters.orderId = orderId;
    }

    const messages = await Message.find(filters)
      .sort({ createdAt: 1 })
      .populate("clientId", "name email profileImage")
      .populate(
        "freelancerId",
        "name email profileImage"
      );

    res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (err) {
    next(err);
  }
};

exports.markMessagesAsRead = async (req, res, next) => {
  try {
    const { clientId, freelancerId, orderId } = req.body;

    await Message.updateMany(
      {
        clientId,
        freelancerId,
        ...(orderId ? { orderId } : {}),
        isRead: false,
        senderType:
          req.user.role === "Client"
            ? "FREELANCER"
            : "CLIENT",
      },
      {
        isRead: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Messages marked as read",
    });
  } catch (err) {
    next(err);
  }
};