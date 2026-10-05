const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
  {
    recipientType: {
      type: String,
      enum: ["CLIENT", "FREELANCER", "ADMIN"],
      required: true,
    },

    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    type: {
      type: String,
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Notification", NotificationSchema);