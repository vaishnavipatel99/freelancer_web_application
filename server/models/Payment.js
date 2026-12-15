// const mongoose = require("mongoose");

// const PaymentSchema = new mongoose.Schema(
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

//     amount: {
//       type: Number,
//       required: true,
//       min: 0,
//     },

//     paymentMethod: {
//       type: String,
//       default: "Stripe",
//     },

//     transactionId: {
//       type: String,
//       required: true,
//       unique: true,
//     },

//     paymentStatus: {
//       type: String,
//       enum: ["Pending", "Success", "Failed", "Refunded"],
//       default: "Pending",
//     },

//     paymentDate: {
//       type: Date,
//       default: null,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// module.exports = mongoose.model("Payment", PaymentSchema);

const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },

    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    currency: {
      type: String,
      default: "INR",
      enum: ["INR"],
    },

    paymentMethod: {
      type: String,
      default: "Razorpay",
    },

    // The Razorpay order created by your backend.
    razorpayOrderId: {
      type: String,
      required: true,
      sparse: true,
    },

    // Set after Razorpay returns a payment ID.
    // razorpayPaymentId: {
    //   type: String,
    //   default: null,
    //   unique: true,
    //   sparse: true,
    // },

        razorpayPaymentId: {
          type: String,
          default: undefined,
        },


    // Keep this field for compatibility with your existing model.
    transactionId: {
      type: String,
      default: undefined,
      unique: true,
      sparse: true,
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Success", "Failed", "Refunded"],
      default: "Pending",
    },

    paymentDate: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);


PaymentSchema.index(
  { razorpayPaymentId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      razorpayPaymentId: { $type: "string" },
    },
  }
);


module.exports = mongoose.model("Payment", PaymentSchema);
