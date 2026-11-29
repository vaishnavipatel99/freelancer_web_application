const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },

    freelancerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Freelancer",
      required: true,
    },

    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      default: null,

      // required: true,
    },
    
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    requirements: {
      type: [String],
      default: [],
    },

    status: {
      type: String,
      enum: [
        "Pending Payment",
        "Paid",
        "In Progress",
        "Delivered",
        "Revision Requested",
        "Delivered Again", 
        "Completed",
        "Cancelled",
      ],
      default: "Pending Payment",
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    liveProjectUrl: {
      type: String,
      trim: true,
      default: "",
    },

     // Freelancer's delivery details
    deliveryMessage: {
      type: String,
      default: "",
    },

    deliveryFiles: {
      type: [String],
      default: [],
    },
    deliveryHistory: {
      type: [
        {
          message: { type: String, required: true },
          files: { type: [String], default: [] },
          submittedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },

    // Client's revision request details
    revisionMessage: {
      type: String,
      default: "",
    },

    revisionCount: {
      type: Number,
      default: 0,
    },

    lastRevisionAt: {
      type: Date,
      default: null,
    },

    orderDate: {
      type: Date,
      default: Date.now,
    },

    deliveryDate: {
      type: Date,
      default: null,
    },

    deliveredAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Order", OrderSchema);