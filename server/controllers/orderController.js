const Order = require("../models/Order");
const Service = require("../models/Service");
const createError = require("../utils/createError");
const Payment = require("../models/Payment");
const crypto = require("crypto");
const mongoose = require("mongoose");
const Razorpay = require("razorpay");

// const stripe = require("stripe")(
//   process.env.STRIPE_SECRET
// );

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

exports.createOrder = async (req, res, next) => {
  try {
    if (req.user.role !== "Client") {
      return next(createError(403, "Only clients can create orders"));
    }

    const { serviceId, requirements } = req.body;

    if (!serviceId || !require("mongoose").isValidObjectId(serviceId)) {
      return next(createError(400, "Please select a valid service"));
    }

    if (!Array.isArray(requirements) || requirements.length === 0) {
      return next(
        createError(400, "Please provide your project requirements")
      );
    }

    const cleanRequirements = requirements
      .filter((item) => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);

    if (
      cleanRequirements.length === 0 ||
      cleanRequirements.some((item) => item.length < 3)
    ) {
      return next(
        createError(400, "Each requirement must contain at least 3 characters")
      );
    }

    if (cleanRequirements.length > 20) {
      return next(createError(400, "You can provide up to 20 requirements"));
    }

    if (cleanRequirements.some((item) => item.length > 500)) {
      return next(
        createError(400, "Each requirement must be 500 characters or fewer")
      );
    }

    const service = await Service.findById(serviceId);

    if (!service || service.status !== "Active") {
      return next(createError(404, "This service is unavailable"));
    }

    if (service.freelancerId.toString() === req.user.id.toString()) {
      return next(
        createError(400, "You cannot place an order for your own service")
      );
    }

    const deliveryDays = Number(service.deliveryTime);

    if (!Number.isFinite(deliveryDays) || deliveryDays < 1) {
      return next(
        createError(400, "This service has an invalid delivery time")
      );
    }

    const deliveryDate = new Date(
      Date.now() + deliveryDays * 24 * 60 * 60 * 1000
    );

    const order = await Order.create({
      clientId: req.user.id,
      freelancerId: service.freelancerId,
      serviceId: service._id,
      amount: service.price,
      requirements: cleanRequirements,
      status: "Pending Payment",
      orderDate: new Date(),
      deliveryDate,
    });

    const populatedOrder = await Order.findById(order._id)
      .populate("serviceId", "title description price deliveryTime images")
      .populate("freelancerId", "name profileImage");

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: populatedOrder,
    });
  } catch (err) {
    next(err);
  }
};


// get order
exports.getOrders = async (req, res, next) => {
  try {
    let filters = {};

    if (req.user.role === "Client") {
      filters.clientId = req.user.id;
    } else if (req.user.role === "Freelancer") {
      filters.freelancerId = req.user.id;
    } else if (req.user.role === "Admin") {
      filters = {};
    } else {
      return next(createError(403, "Access denied"));
    }

    const orders = await Order.find(filters)
      .populate(
        "clientId",
        "name email profileImage location"
      )
      .populate(
        "freelancerId",
        "name email profileImage skills"
      )
      .populate(
        "serviceId",
        "title description price deliveryTime"
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

//update order status
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending Payment",
      "Paid",
      "In Progress",
      "Delivered",
      "Revision Requested",
      "Delivered Again",
      "Completed",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return next(createError(400, "Invalid order status"));
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(createError(404, "Order not found"));
    }

    const isClient =
      order.clientId.toString() === req.user.id.toString();

    const isFreelancer =
      order.freelancerId.toString() === req.user.id.toString();

    const isAdmin = req.user.role === "Admin";

    if (!isClient && !isFreelancer && !isAdmin) {
      return next(createError(403, "Access denied"));
    }

    order.status = status;

    // Payment statuses can only be changed by verified payment logic.
    if (status === "Paid" || status === "Pending Payment") {
      return next(
        createError(
          400,
          "Payment status can only be changed by the payment system"
        )
      );
    }

    // An unpaid order cannot start work.
    if (order.status === "Pending Payment" && status !== "Cancelled") {
      return next(
        createError(400, "This order must be paid before work can begin")
      );
    }

    if (
      status === "Completed" &&
      (!isClient || !["Delivered", "Delivered Again"].includes(order.status))
    ) {
      return next(
        createError(400, "Only the client can complete a delivered order")
      );
    }

    order.status = status;

    if (status === "Delivered" || status === "Delivered Again") {
      order.deliveredAt = new Date();
    }

    if (status === "Completed") {
      order.completedAt = new Date();
    }



    await order.save();

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};



// payment confirmation
// exports.intentPayment = async (req, res, next) => {
//   try {
//     const order = await Order.findById(req.params.orderId);

//     if (!order) {
//       return next(createError(404, "Order not found"));
//     }

//     if (
//       order.clientId.toString() !==
//       req.user.id.toString()
//     ) {
//       return next(
//         createError(403, "You are not authorized")
//       );
//     }

//     if (order.status !== "Pending Payment") {
//       return next(
//         createError(400, "Payment is not required")
//       );
//     }

//     const paymentIntent =
//       await stripe.paymentIntents.create({
//         amount: order.amount * 100,
//         currency: "inr",
//         metadata: {
//           orderId: order._id.toString(),
//         },
//       });

//     res.status(200).json({
//       success: true,
//       data: {
//         clientSecret: paymentIntent.client_secret,
//         paymentIntentId: paymentIntent.id,
//       },
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// exports.verifyPayment = async (req, res, next) => {
//   try {
//     const {
//       orderId,
//       transactionId,
//     } = req.body;

//     const order = await Order.findById(orderId);

//     if (!order) {
//       return next(createError(404, "Order not found"));
//     }

//     if (
//       order.clientId.toString() !==
//       req.user.id.toString()
//     ) {
//       return next(createError(403, "Access denied"));
//     }

//     const payment = await Payment.create({
//       orderId: order._id,
//       clientId: req.user.id,
//       amount: order.amount,
//       paymentMethod: "Stripe",
//       transactionId,
//       paymentStatus: "Success",
//       paymentDate: new Date(),
//     });

//     order.status = "Paid";
//     await order.save();

//     res.status(200).json({
//       success: true,
//       data: {
//         payment,
//         order,
//       },
//     });
//   } catch (err) {
//     next(err);
//   }
// };

exports.intentPayment = async (req, res, next) => {
  try {
    if (req.user.role !== "Client") {
      return next(createError(403, "Only clients can make payments"));
    }

    const { orderId } = req.params;

    if (!mongoose.isValidObjectId(orderId)) {
      return next(createError(400, "Invalid order ID"));
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return next(createError(404, "Order not found"));
    }

    if (order.clientId.toString() !== req.user.id.toString()) {
      return next(createError(403, "You do not own this order"));
    }

    if (order.status !== "Pending Payment") {
      return next(createError(400, "This order is not awaiting payment"));
    }

    // Use the amount saved in MongoDB, never an amount from the browser.
    const amountInPaise = Math.round(order.amount * 100);

    if (!Number.isSafeInteger(amountInPaise) || amountInPaise < 100) {
      return next(
        createError(400, "The order amount must be at least ₹1")
      );
    }

    // Reuse an existing pending gateway order for this SkillBridge order.
    const existingPayment = await Payment.findOne({
      orderId: order._id,
      clientId: req.user.id,
      paymentStatus: "Pending",
    }).sort({ createdAt: -1 });

    if (existingPayment?.razorpayOrderId) {
      return res.status(200).json({
        success: true,
        data: {
          key: process.env.RAZORPAY_KEY_ID,
          razorpayOrderId: existingPayment.razorpayOrderId,
          amount: amountInPaise,
          currency: "INR",
          paymentRecordId: existingPayment._id,
        },
      });
    }

    const gatewayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `sb_${order._id.toString()}`,
      notes: {
        skillBridgeOrderId: order._id.toString(),
        clientId: req.user.id.toString(),
      },
    });

    const payment = await Payment.create({
      orderId: order._id,
      clientId: req.user.id,
      amount: order.amount,
      currency: "INR",
      paymentMethod: "Razorpay",
      razorpayOrderId: gatewayOrder.id,
      paymentStatus: "Pending",
    });

    return res.status(201).json({
      success: true,
      data: {
        key: process.env.RAZORPAY_KEY_ID,
        razorpayOrderId: gatewayOrder.id,
        amount: gatewayOrder.amount,
        currency: gatewayOrder.currency,
        paymentRecordId: payment._id,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    if (req.user.role !== "Client") {
      return next(createError(403, "Only clients can verify payments"));
    }

    const { orderId } = req.params;
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!mongoose.isValidObjectId(orderId)) {
      return next(createError(400, "Invalid order ID"));
    }

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return next(createError(400, "Missing Razorpay verification details"));
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return next(createError(404, "Order not found"));
    }

    if (order.clientId.toString() !== req.user.id.toString()) {
      return next(createError(403, "You do not own this order"));
    }

    const payment = await Payment.findOne({
      orderId: order._id,
      clientId: req.user.id,
      razorpayOrderId: razorpay_order_id,
    });

    if (!payment) {
      return next(createError(404, "Payment record not found"));
    }

    // Idempotent response for an already verified payment.
    if (
      payment.paymentStatus === "Success" &&
      payment.razorpayPaymentId === razorpay_payment_id &&
      order.status !== "Pending Payment"
    ) {
      return res.status(200).json({
        success: true,
        message: "Payment was already verified",
        data: { payment, order },
      });
    }

    // Build the signature using the gateway order ID saved in our database.
    const signaturePayload =
      `${payment.razorpayOrderId}|${razorpay_payment_id}`;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(signaturePayload)
      .digest();

    let receivedSignature;

    try {
      receivedSignature = Buffer.from(razorpay_signature, "hex");
    } catch {
      return next(createError(400, "Invalid payment signature"));
    }

    if (
      receivedSignature.length !== expectedSignature.length ||
      !crypto.timingSafeEqual(receivedSignature, expectedSignature)
    ) {
      return next(createError(400, "Payment signature verification failed"));
    }

    // Signature alone does not establish that the payment was captured.
    const gatewayPayment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      gatewayPayment.order_id !== payment.razorpayOrderId ||
      gatewayPayment.amount !== Math.round(order.amount * 100) ||
      gatewayPayment.currency !== "INR"
    ) {
      return next(createError(400, "Payment details do not match this order"));
    }

    if (gatewayPayment.status !== "captured") {
      return next(
        createError(
          409,
          "Payment has not been captured yet. Please check again shortly."
        )
      );
    }

    if (
      order.status !== "Pending Payment" &&
      order.status !== "Paid"
    ) {
      return next(
        createError(409, "This order can no longer be paid")
      );
    }

    payment.razorpayPaymentId = razorpay_payment_id;
    payment.transactionId = razorpay_payment_id;
    payment.paymentStatus = "Success";
    payment.paymentDate = new Date();

    await payment.save();

    // Do not overwrite later delivery/completion statuses on a retry.
    if (order.status === "Pending Payment") {
      order.status = "Paid";
      await order.save();
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      data: { payment, order },
    });
  } catch (err) {
    next(err);
  }
};
