const Review = require("../models/review.model");
const Order = require("../models/order.model");
const createError = require("../utils/createError");

exports.getReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({
      freelancerId: req.params.freelancerId,
      status: "Active",
    })
      .populate(
        "clientId",
        "name profileImage"
      )
      .populate(
        "freelancerId",
        "name profileImage"
      );

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (err) {
    next(err);
  }
};

exports.postReview = async (req, res, next) => {
  try {
    if (req.user.role !== "Client") {
      return next(
        createError(403, "Only clients can submit reviews")
      );
    }

    const { rating, comment } = req.body;

    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return next(createError(404, "Order not found"));
    }

    if (
      order.clientId.toString() !==
      req.user.id.toString()
    ) {
      return next(
        createError(
          403,
          "You are not authorized to review this order"
        )
      );
    }

    if (order.status !== "Completed") {
      return next(
        createError(
          400,
          "Review can be submitted only after order completion"
        )
      );
    }

    const existingReview = await Review.findOne({
      orderId: order._id,
    });

    if (existingReview) {
      return next(
        createError(
          400,
          "Review already submitted for this order"
        )
      );
    }

    const review = await Review.create({
      orderId: order._id,
      clientId: order.clientId,
      freelancerId: order.freelancerId,
      rating,
      comment,
    });

    res.status(201).json({
      success: true,
      data: review,
    });
  } catch (err) {
    next(err);
  }
};