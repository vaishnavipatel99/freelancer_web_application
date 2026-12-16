const Order = require("../models/Order");
const Service = require("../models/Service");
const Project = require("../models/Project");
const createError = require("../utils/createError");
const Payment = require("../models/Payment");
const crypto = require("crypto");
const mongoose = require("mongoose");
const Razorpay = require("razorpay");

const createNotification = require("../utils/createNotification");

// const stripe = require("stripe")(
//   process.env.STRIPE_SECRET
// );

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});


const getOrderForParticipant = async (orderId, user) => {
  if (!mongoose.isValidObjectId(orderId)) {
    throw createError(400, "Invalid order ID");
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw createError(404, "Order not found");
  }

  const isClient = order.clientId.toString() === user.id.toString();
  const isFreelancer =
    order.freelancerId.toString() === user.id.toString();

  if (!isClient && !isFreelancer) {
    throw createError(403, "You are not authorized to access this order");
  }

  return { order, isClient, isFreelancer };
};

exports.createOrder = async (req, res, next) => {
  try {
    if (req.user.role !== "Client") {
      return next(createError(403, "Only clients can create orders"));
    }

    const { serviceId, requirements } = req.body;

    // if (!serviceId || !require("mongoose").isValidObjectId(serviceId)) {
    if (!serviceId || !mongoose.isValidObjectId(serviceId)) {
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

    await createNotification({
      recipientType: "FREELANCER",
      recipientId: service.freelancerId,
      type: "NEW_ORDER",
      title: "New Order Received",
      message: "A client has placed a new order for your service. Payment is pending.",
      relatedId: order._id,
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
// exports.getOrders = async (req, res, next) => {
//   try {
//     let filters = {};

//     if (req.user.role === "Client") {
//       filters.clientId = req.user.id;
//     } else if (req.user.role === "Freelancer") {
//       filters.freelancerId = req.user.id;
//     } else if (req.user.role === "Admin") {
//       filters = {};
//     } else {
//       return next(createError(403, "Access denied"));
//     }

//     const orders = await Order.find(filters)
//       .populate(
//         "clientId",
//         "name email profileImage location"
//       )
//       .populate(
//         "freelancerId",
//         "name email profileImage skills"
//       )
//       .populate(
//         "serviceId",
//         "title description price deliveryTime"
//       )
//       .sort({ createdAt: -1 });

//     res.status(200).json({
//       success: true,
//       data: orders,
//     });
//   } catch (err) {
//     next(err);
//   }
// };


// Get orders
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
      .populate("clientId", "name email profileImage location")
      .populate("freelancerId", "name email profileImage skills")
      .populate("serviceId", "title description price deliveryTime")
      .populate("projectId", "title")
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
// exports.updateOrderStatus = async (req, res, next) => {
//   try {
//     const { status } = req.body;

//     const allowedStatuses = [
//       "Pending Payment",
//       "Paid",
//       "In Progress",
//       "Delivered",
//       "Revision Requested",
//       "Delivered Again",
//       "Completed",
//       "Cancelled",
//     ];

//     if (!allowedStatuses.includes(status)) {
//       return next(createError(400, "Invalid order status"));
//     }

//     const order = await Order.findById(req.params.id);

//     if (!order) {
//       return next(createError(404, "Order not found"));
//     }

//     const isClient =
//       order.clientId.toString() === req.user.id.toString();

//     const isFreelancer =
//       order.freelancerId.toString() === req.user.id.toString();

//     const isAdmin = req.user.role === "Admin";

//     if (!isClient && !isFreelancer && !isAdmin) {
//       return next(createError(403, "Access denied"));
//     }

//     order.status = status;

//     // Payment statuses can only be changed by verified payment logic.
//     if (status === "Paid" || status === "Pending Payment") {
//       return next(
//         createError(
//           400,
//           "Payment status can only be changed by the payment system"
//         )
//       );
//     }

//     // An unpaid order cannot start work.
//     if (order.status === "Pending Payment" && status !== "Cancelled") {
//       return next(
//         createError(400, "This order must be paid before work can begin")
//       );
//     }

//     if (
//       status === "Completed" &&
//       (!isClient || !["Delivered", "Delivered Again"].includes(order.status))
//     ) {
//       return next(
//         createError(400, "Only the client can complete a delivered order")
//       );
//     }

//     order.status = status;

//     if (status === "Delivered" || status === "Delivered Again") {
//       order.deliveredAt = new Date();
//     }

//     if (status === "Completed") {
//       order.completedAt = new Date();
//     }



//     await order.save();

//     res.status(200).json({
//       success: true,
//       data: order,
//     });
//   } catch (err) {
//     next(err);
//   }
// };


exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return next(createError(400, "Status is required"));
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(createError(404, "Order not found"));
    }

    const isClient =
      order.clientId.toString() === req.user.id.toString();

    const isFreelancer =
      order.freelancerId.toString() === req.user.id.toString();

    if (!isClient && !isFreelancer) {
      return next(
        createError(403, "You are not authorized to update this order")
      );
    }

    // Keep the ORIGINAL status before changing it.
    const currentStatus = order.status;

    // Payment-related statuses must only be changed
    // by the verified Razorpay payment process.
    if (
      status === "Pending Payment" ||
      status === "Paid"
    ) {
      return next(
        createError(
          400,
          "Payment status can only be changed by the payment system"
        )
      );
    }

    // Define which role can perform each transition.
    const allowedTransitions = {
      "Paid": {
        role: "Freelancer",
        nextStatus: "In Progress",
      },

      "In Progress": {
        role: "Freelancer",
        nextStatus: "Delivered",
      },

      "Delivered": {
        role: "Client",
        nextStatuses: ["Completed", "Revision Requested"],
      },

      "Revision Requested": {
        role: "Freelancer",
        nextStatus: "Delivered Again",
      },

      "Delivered Again": {
        role: "Client",
        nextStatuses: ["Completed", "Revision Requested"],
      },
    };

    const transition = allowedTransitions[currentStatus];

    if (!transition) {
      return next(
        createError(
          400,
          `The order cannot be updated from ${currentStatus}`
        )
      );
    }

    // Check the correct user role for the transition.
    const correctRole =
      transition.role === "Client" ? isClient : isFreelancer;

    if (!correctRole) {
      return next(
        createError(
          403,
          `Only the ${transition.role.toLowerCase()} can perform this action`
        )
      );
    }

    // Validate the requested next status.
    const validNextStatus = transition.nextStatus
      ? status === transition.nextStatus
      : transition.nextStatuses.includes(status);

    if (!validNextStatus) {
      return next(
        createError(
          400,
          `Invalid transition from ${currentStatus} to ${status}`
        )
      );
    }

    // Update timestamps.
    if (status === "Delivered" || status === "Delivered Again") {
      order.deliveredAt = new Date();
    }

    if (status === "Completed") {
      order.completedAt = new Date();
    }

    // Change status only after all checks pass.
    order.status = status;

    await order.save();

    const recipientType = isClient ? "FREELANCER" : "CLIENT";
    const recipientId = isClient
      ? order.freelancerId
      : order.clientId;

    await createNotification({
      recipientType,
      recipientId,
      type: "ORDER_STATUS_UPDATED",
      title: "Order Status Updated",
      message: `Your order status has been updated to ${status}.`,
      relatedId: order._id,
    });

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};



// ======================================================
// START ORDER
// Freelancer: Paid -> In Progress
// ======================================================

exports.startOrder = async (req, res, next) => {
  try {
    const { order, isFreelancer } =
      await getOrderForParticipant(req.params.id, req.user);

    if (!isFreelancer) {
      return next(createError(403, "Only the freelancer can start this order"));
    }

    if (order.status !== "Paid") {
      return next(createError(400, "Only paid orders can be started"));
    }

    order.status = "In Progress";
    order.progress = 10;
    await order.save();

    await createNotification({
      recipientType: "CLIENT",
      recipientId: order.clientId,
      type: "ORDER_STARTED",
      title: "Work Started",
      message: "The freelancer has started working on your order.",
      relatedId: order._id,
    });

    return res.status(200).json({
      success: true,
      message: "Work started successfully",
      data: order,
    });
  } catch (err) {
    next(err);
  }
};


exports.updateOrderProgress = async (req, res, next) => {
  try {
    const { order, isFreelancer } =
      await getOrderForParticipant(req.params.id, req.user);

    if (!isFreelancer) {
      return next(
        createError(403, "Only the assigned freelancer can update progress.")
      );
    }

    if (order.status !== "In Progress") {
      return next(
        createError(400, "Progress can only be updated while work is in progress.")
      );
    }

    const progress = Number(req.body.progress);

    // Allow progress from 10% to 100%.
    if (
      !Number.isInteger(progress) ||
      progress < 10 ||
      progress > 100
    ) {
      return next(
        createError(400, "Progress must be between 10 and 100.")
      );
    }

    // Progress cannot decrease.
    if (progress < (order.progress || 10)) {
      return next(
        createError(400, "Progress cannot be decreased.")
      );
    }

    order.progress = progress;

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order progress updated successfully.",
      data: order,
    });
  } catch (err) {
    next(err);
  }
};





// ======================================================
// SUBMIT DELIVERY
// Freelancer: In Progress -> Delivered
// ======================================================

exports.submitDelivery = async (req, res, next) => {
  try {
    const { order, isFreelancer } =
      await getOrderForParticipant(req.params.id, req.user);

    if (!isFreelancer) {
      return next(createError(403, "Only the freelancer can submit delivery"));
    }

    if (order.status !== "In Progress") {
      return next(createError(400, "Order must be In Progress before delivery"));
    }

    const message = req.body.message?.trim();

    if (!message || message.length < 10) {
      return next(
        createError(400, "Please provide a delivery message of at least 10 characters")
      );
    }

    // Validate optional Live Project URL
    const liveProjectUrl = req.body.liveProjectUrl?.trim() || "";

    if (liveProjectUrl) {
      if (liveProjectUrl.length > 2048) {
        return next(createError(400, "Project URL is too long."));
      }

      let parsedUrl;

      try {
        parsedUrl = new URL(liveProjectUrl);
      } catch {
        return next(createError(400, "Please provide a valid project URL."));
      }

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return next(
          createError(400, "Only HTTP and HTTPS project URLs are allowed.")
        );
      }
    }

    const files = (req.files || []).map(
      (file) => `/uploads/deliveries/${file.filename}`
    );

    if (files.length === 0) {
      return next(createError(400, "Please attach at least one delivery file"));
    }

    const submittedAt = new Date();

    order.deliveryMessage = message;
    order.deliveryFiles = files;

    if (liveProjectUrl) {
      order.liveProjectUrl = new URL(liveProjectUrl).toString();
    }

    order.deliveryHistory.push({
      message,
      files,
      submittedAt,
    });
    order.deliveredAt = submittedAt;
    order.status = "Delivered";

    await order.save();

    await createNotification({
      recipientType: "CLIENT",
      recipientId: order.clientId,
      type: "ORDER_DELIVERED",
      title: "Order Delivered",
      message: "The freelancer has submitted your order delivery. Please review it.",
      relatedId: order._id,
    });

    return res.status(200).json({
      success: true,
      message: "Delivery submitted successfully",
      data: order,
    });
  } catch (err) {
    next(err);
  }
};


// ======================================================
// REQUEST REVISION
// Client: Delivered / Delivered Again -> Revision Requested
// ======================================================

exports.requestRevision = async (req, res, next) => {
  try {
    const { order, isClient } =
      await getOrderForParticipant(req.params.id, req.user);

    if (!isClient) {
      return next(createError(403, "Only the client can request revisions"));
    }

    if (!["Delivered", "Delivered Again"].includes(order.status)) {
      return next(
        createError(400, "Revision can only be requested after delivery")
      );
    }

    const message = req.body.message?.trim();

    if (!message || message.length < 5) {
      return next(
        createError(400, "Please explain the required changes")
      );
    }

    order.revisionMessage = message;
    order.revisionCount += 1;
    order.lastRevisionAt = new Date();
    order.status = "Revision Requested";

    await order.save();
    await createNotification({
      recipientType: "FREELANCER",
      recipientId: order.freelancerId,
      type: "REVISION_REQUESTED",
      title: "Revision Requested",
      message: "The client has requested changes to your delivery.",
      relatedId: order._id,
    });

    return res.status(200).json({
      success: true,
      message: "Revision requested successfully",
      data: order,
    });
  } catch (err) {
    next(err);
  }
};


// ======================================================
// RESUBMIT DELIVERY
// Freelancer: Revision Requested -> Delivered Again
// ======================================================

exports.resubmitDelivery = async (req, res, next) => {
  try {
    const { order, isFreelancer } =
      await getOrderForParticipant(req.params.id, req.user);

    if (!isFreelancer) {
      return next(createError(403, "Only the freelancer can resubmit delivery"));
    }

    if (order.status !== "Revision Requested") {
      return next(
        createError(400, "This order is not awaiting a revised delivery")
      );
    }

    const message = req.body.message?.trim();

    if (!message || message.length < 10) {
      return next(
        createError(400, "Please provide an updated delivery message")
      );
    }


    // Validate optional Live Project URL
    const liveProjectUrl = req.body.liveProjectUrl?.trim() || "";

    if (liveProjectUrl) {
      if (liveProjectUrl.length > 2048) {
        return next(createError(400, "Project URL is too long."));
      }

      let parsedUrl;

      try {
        parsedUrl = new URL(liveProjectUrl);
      } catch {
        return next(createError(400, "Please provide a valid project URL."));
      }

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return next(
          createError(400, "Only HTTP and HTTPS project URLs are allowed.")
        );
      }
    }

    const files = (req.files || []).map(
      (file) => `/uploads/deliveries/${file.filename}`
    );

    if (files.length === 0) {
      return next(
        createError(400, "Please attach at least one revised delivery file")
      );
    }

    const submittedAt = new Date();

    order.deliveryMessage = message;
    order.deliveryFiles = files;

    if (liveProjectUrl) {
      order.liveProjectUrl = new URL(liveProjectUrl).toString();
    }

    order.deliveryHistory.push({
      message,
      files,
      submittedAt,
    });
    order.deliveredAt = submittedAt;
    order.status = "Delivered Again";

    await order.save();
    await createNotification({
      recipientType: "CLIENT",
      recipientId: order.clientId,
      type: "ORDER_REDELIVERED",
      title: "Revised Delivery Submitted",
      message: "The freelancer has submitted the revised delivery. Please review it.",
      relatedId: order._id,
    });

    return res.status(200).json({
      success: true,
      message: "Revised delivery submitted successfully",
      data: order,
    });
  } catch (err) {
    next(err);
  }
};


// ======================================================
// COMPLETE ORDER
// Client: Delivered / Delivered Again -> Completed
// ======================================================

exports.completeOrder = async (req, res, next) => {
  try {
    const { order, isClient } =
      await getOrderForParticipant(req.params.id, req.user);

    if (!isClient) {
      return next(createError(403, "Only the client can complete this order"));
    }

    if (!["Delivered", "Delivered Again"].includes(order.status)) {
      return next(
        createError(400, "Only a delivered order can be completed")
      );
    }

    order.status = "Completed";
    order.completedAt = new Date();

    await order.save();

    // Also complete the linked client project
    if (order.projectId) {
      await Project.findByIdAndUpdate(
        order.projectId,
        { $set: { status: "Completed" } },
        { new: true }
      );
    }
    await createNotification({
      recipientType: "FREELANCER",
      recipientId: order.freelancerId,
      type: "ORDER_COMPLETED",
      title: "Order Completed",
      message: "The client has marked your order as completed.",
      relatedId: order._id,
    });

    return res.status(200).json({
      success: true,
      message: "Order completed successfully",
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

    // Reuse an existing pending gateway order for this Skillora order.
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
        SkilloraOrderId: order._id.toString(),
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

    // payment.razorpayPaymentId = razorpay_payment_id;
    // payment.transactionId = razorpay_payment_id;
    // payment.paymentStatus = "Success";
    // payment.paymentDate = new Date();

    // await payment.save();
    const isFirstPaymentConfirmation =
      order.status === "Pending Payment";

    payment.razorpayPaymentId = razorpay_payment_id;
    payment.transactionId = razorpay_payment_id;
    payment.paymentStatus = "Success";
    payment.paymentDate = new Date();

    await payment.save();

    // Update the order only on its first successful payment verification.
    if (isFirstPaymentConfirmation) {
      order.status = "Paid";
      await order.save();

      // Notify the freelancer.
      await createNotification({
        recipientType: "FREELANCER",
        recipientId: order.freelancerId,
        type: "PAYMENT_RECEIVED",
        title: "Payment Received",
        message: "The client has successfully paid for your order. You can now start working.",
        relatedId: order._id,
      });

      // Confirm payment to the client.
      await createNotification({
        recipientType: "CLIENT",
        recipientId: order.clientId,
        type: "PAYMENT_SUCCESS",
        title: "Payment Successful",
        message: "Your payment was successful and your order is now confirmed.",
        relatedId: order._id,
      });
    }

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
