
const mongoose = require("mongoose");
const Message = require("../models/Message");
const Client = require("../models/Client");
const Freelancer = require("../models/Freelancer");
const Order = require("../models/Order");
const createError = require("../utils/createError");
const createNotification = require("../utils/createNotification");

// Get authenticated user's ID
// const getUserId = (req) => req.user.id || req.user._id;
const getUserId = (req) => String(req.user.id || req.user._id);

// Validate conversation participants
const validateParticipants = async (req, clientId, freelancerId, orderId) => {
  if (!mongoose.Types.ObjectId.isValid(clientId) ||
    !mongoose.Types.ObjectId.isValid(freelancerId)) {
    throw createError(400, "Invalid conversation participants");
  }

  const userId = getUserId(req);
  const role = req.user.role;

  if (
    role === "Client" &&
    userId !== clientId.toString()
  ) {
    throw createError(403, "You cannot access this conversation");
  }

  if (
    role === "Freelancer" &&
    userId !== freelancerId.toString()
  ) {
    throw createError(403, "You cannot access this conversation");
  }

  if (!["Client", "Freelancer"].includes(role)) {
    throw createError(403, "Only clients and freelancers can chat");
  }

  const [client, freelancer] = await Promise.all([
    Client.findById(clientId),
    Freelancer.findById(freelancerId),
  ]);

  if (!client || !freelancer) {
    throw createError(404, "Client or freelancer not found");
  }

  if (orderId) {
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      throw createError(400, "Invalid order ID");
    }

    const order = await Order.findOne({
      _id: orderId,
      clientId,
      freelancerId,
    });

    if (!order) {
      throw createError(403, "Order does not belong to this conversation");
    }
  }

  return true;
};

// Send message
exports.createMessage = async (req, res, next) => {
  try {
    const { clientId, freelancerId, orderId, message, attachment } = req.body;

    if (!message?.trim() && !attachment) {
      return next(createError(400, "Message or attachment is required"));
    }

    await validateParticipants(req, clientId, freelancerId, orderId);

    const newMessage = await Message.create({
      clientId,
      freelancerId,
      orderId: orderId || null,
      senderType: req.user.role.toUpperCase(),
      message: message?.trim() || "",
      attachment: attachment || "",
      isRead: false,
    });

    const populatedMessage = await Message.findById(newMessage._id)
      .populate("clientId", "name email profileImage")
      .populate("freelancerId", "name email profileImage");

    const io = req.app.get("io");

    const roomId = orderId
      ? `${clientId}_${freelancerId}_${orderId}`
      : `${clientId}_${freelancerId}`;

    io?.to(roomId).emit("receive_message", populatedMessage);
    // Create notification for the receiver
    const isClientSender = req.user.role === "Client";

    await createNotification({
      recipientType: isClientSender ? "FREELANCER" : "CLIENT",
      recipientId: isClientSender ? freelancerId : clientId,
      type: "NEW_MESSAGE",
      title: "New Message",
      message: isClientSender
        ? `${populatedMessage.clientId.name} sent you a message.`
        : `${populatedMessage.freelancerId.name} sent you a message.`,
      relatedId: newMessage._id,
    });

    res.status(201).json({
      success: true,
      data: populatedMessage,
    });
  } catch (err) {
    next(err);
  }
};

// Get conversation messages
exports.getMessages = async (req, res, next) => {
  try {
    const { clientId, freelancerId, orderId } = req.query;

    await validateParticipants(req, clientId, freelancerId, orderId);

    const messages = await Message.find({
      clientId,
      freelancerId,
      orderId: orderId || null,
    })
      .sort({ createdAt: 1 })
      .populate("clientId", "name email profileImage")
      .populate("freelancerId", "name email profileImage");

    res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (err) {
    next(err);
  }
};

// Mark received messages as read
exports.markMessagesAsRead = async (req, res, next) => {
  try {
    const { clientId, freelancerId, orderId } = req.body;

    await validateParticipants(req, clientId, freelancerId, orderId);

    const result = await Message.updateMany(
      {
        clientId,
        freelancerId,
        orderId: orderId || null,
        senderType: req.user.role === "Client" ? "FREELANCER" : "CLIENT",
        isRead: false,
      },
      {
        $set: { isRead: true },
      }
    );

    const io = req.app.get("io");

    const roomId = orderId
      ? `${clientId}_${freelancerId}_${orderId}`
      : `${clientId}_${freelancerId}`;

    io?.to(roomId).emit("messages_read", {
      clientId,
      freelancerId,
      orderId: orderId || null,
      readBy: req.user.role,
    });

    res.status(200).json({
      success: true,
      message: "Messages marked as read",
      modifiedCount: result.modifiedCount,
    });
  } catch (err) {
    next(err);
  }
};



// Get all conversations for logged-in Client or Freelancer
exports.getConversations = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const role = req.user.role;

    let filter = {};

    if (role === "Client") {
      filter.clientId = userId;
    } else if (role === "Freelancer") {
      filter.freelancerId = userId;
    } else {
      return next(createError(403, "Only clients and freelancers can view conversations"));
    }

    // Get all messages belonging to the logged-in user
    const messages = await Message.find(filter)
      .sort({ createdAt: -1 })
      .populate("clientId", "name email profileImage")
      .populate("freelancerId", "name email profileImage")
      .populate("orderId", "status");

    // Keep only the latest message for each conversation
    const conversationMap = new Map();

    messages.forEach((msg) => {
      const conversationKey = `${msg.clientId._id}_${msg.freelancerId._id}_${msg.orderId?._id || "general"}`;

      if (!conversationMap.has(conversationKey)) {
        conversationMap.set(conversationKey, {
          client: msg.clientId,
          freelancer: msg.freelancerId,
          order: msg.orderId,
          orderId: msg.orderId?._id || null,
          lastMessage: msg,
          updatedAt: msg.createdAt,
          unreadCount: 0,
        });
      }
    });

    // Count unread messages received by the logged-in user
    for (const conversation of conversationMap.values()) {
      const unreadFilter = {
        clientId: conversation.client._id,
        freelancerId: conversation.freelancer._id,
        orderId: conversation.orderId || null,
        isRead: false,
        senderType: role === "Client" ? "FREELANCER" : "CLIENT",
      };

      conversation.unreadCount = await Message.countDocuments(unreadFilter);
    }

    res.status(200).json({
      success: true,
      count: conversationMap.size,
      data: Array.from(conversationMap.values()),
    });
  } catch (err) {
    next(err);
  }
};


// Get conversation details using a message ID
exports.getMessageConversation = async (req, res, next) => {
  try {
    const { messageId } = req.params;

    if (!mongoose.isValidObjectId(messageId)) {
      return next(createError(400, "Invalid message ID"));
    }

    const message = await Message.findById(messageId).select(
      "clientId freelancerId orderId"
    );

    if (!message) {
      return next(createError(404, "Message not found"));
    }

    const userId = getUserId(req);
    const role = req.user.role;

    // Only the participants can access this conversation
    if (
      (role === "Client" &&
        userId !== String(message.clientId)) ||
      (role === "Freelancer" &&
        userId !== String(message.freelancerId))
    ) {
      return next(
        createError(403, "You cannot access this conversation")
      );
    }

    if (!["Client", "Freelancer"].includes(role)) {
      return next(
        createError(403, "Only clients and freelancers can access chats")
      );
    }

    res.status(200).json({
      success: true,
      data: {
        clientId: String(message.clientId),
        freelancerId: String(message.freelancerId),
        orderId: message.orderId
          ? String(message.orderId)
          : null,
      },
    });
  } catch (err) {
    next(err);
  }
};



// const Message = require("../models/Message");
// const createError = require("../utils/createError");

// exports.createMessage = async (req, res, next) => {
//   try {
//     const {
//       clientId,
//       freelancerId,
//       orderId,
//       message,
//       attachment,
//     } = req.body;

//     if (!message) {
//       return next(createError(400, "Message is required"));
//     }

//     const newMessage = await Message.create({
//       clientId,
//       freelancerId,
//       orderId: orderId || null,
//       senderType: req.user.role.toUpperCase(),
//       message,
//       attachment: attachment || "",
//       isRead: false,
//     });

//     res.status(201).json({
//       success: true,
//       data: newMessage,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// exports.getMessages = async (req, res, next) => {
//   try {
//     const { clientId, freelancerId, orderId } = req.query;

//     const filters = {
//       clientId,
//       freelancerId,
//     };

//     if (orderId) {
//       filters.orderId = orderId;
//     }

//     const messages = await Message.find(filters)
//       .sort({ createdAt: 1 })
//       .populate("clientId", "name email profileImage")
//       .populate(
//         "freelancerId",
//         "name email profileImage"
//       );

//     res.status(200).json({
//       success: true,
//       data: messages,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// exports.markMessagesAsRead = async (req, res, next) => {
//   try {
//     const { clientId, freelancerId, orderId } = req.body;

//     await Message.updateMany(
//       {
//         clientId,
//         freelancerId,
//         ...(orderId ? { orderId } : {}),
//         isRead: false,
//         senderType:
//           req.user.role === "Client"
//             ? "FREELANCER"
//             : "CLIENT",
//       },
//       {
//         isRead: true,
//       }
//     );

//     res.status(200).json({
//       success: true,
//       message: "Messages marked as read",
//     });
//   } catch (err) {
//     next(err);
//   }
// };