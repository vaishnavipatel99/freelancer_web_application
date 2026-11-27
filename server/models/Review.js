// const mongoose = require("mongoose");

// const ReviewSchema = new mongoose.Schema(
//   {
//     orderId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Order",
//       required: true,
//     },

//     clientId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Client",
//       required: true,
//     },

//     freelancerId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Freelancer",
//       required: true,
//     },

//     rating: {
//       type: Number,
//       required: true,
//       min: 1,
//       max: 5,
//     },

//     comment: {
//       type: String,
//       required: true,
//     },

//     status: {
//       type: String,
//       enum: ["Active", "Hidden", "Reported"],
//       default: "Active",
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// module.exports = mongoose.model("Review", ReviewSchema);


const mongoose = require("mongoose");

const ReviewSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      unique: true,
    },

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

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole number between 1 and 5",
      },
    },

    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: ["Active", "Hidden", "Reported"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

// One review per order
ReviewSchema.index({ orderId: 1 }, { unique: true });

module.exports = mongoose.model("Review", ReviewSchema);
