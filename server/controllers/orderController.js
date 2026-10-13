const Order = require("../models/Order");
const Service = require("../models/Service");
const createError = require("../utils/createError");
const Payment = require("../models/Payment");

const stripe = require("stripe")(
  process.env.STRIPE_SECRET
);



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
exports.intentPayment = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return next(createError(404, "Order not found"));
    }

    if (
      order.clientId.toString() !==
      req.user.id.toString()
    ) {
      return next(
        createError(403, "You are not authorized")
      );
    }

    if (order.status !== "Pending Payment") {
      return next(
        createError(400, "Payment is not required")
      );
    }

    const paymentIntent =
      await stripe.paymentIntents.create({
        amount: order.amount * 100,
        currency: "inr",
        metadata: {
          orderId: order._id.toString(),
        },
      });

    res.status(200).json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const {
      orderId,
      transactionId,
    } = req.body;

    const order = await Order.findById(orderId);

    if (!order) {
      return next(createError(404, "Order not found"));
    }

    if (
      order.clientId.toString() !==
      req.user.id.toString()
    ) {
      return next(createError(403, "Access denied"));
    }

    const payment = await Payment.create({
      orderId: order._id,
      clientId: req.user.id,
      amount: order.amount,
      paymentMethod: "Stripe",
      transactionId,
      paymentStatus: "Success",
      paymentDate: new Date(),
    });

    order.status = "Paid";
    await order.save();

    res.status(200).json({
      success: true,
      data: {
        payment,
        order,
      },
    });
  } catch (err) {
    next(err);
  }
};