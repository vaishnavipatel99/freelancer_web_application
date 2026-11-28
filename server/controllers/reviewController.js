// const Review = require("../models/Review");
// const Order = require("../models/Order");
// const createError = require("../utils/createError");

// exports.getReviews = async (req, res, next) => {
//   try {
//     const reviews = await Review.find({
//       freelancerId: req.params.freelancerId,
//       status: "Active",
//     })
//       .populate(
//         "clientId",
//         "name profileImage"
//       )
//       .populate(
//         "freelancerId",
//         "name profileImage"
//       );

//     res.status(200).json({
//       success: true,
//       data: reviews,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// exports.postReview = async (req, res, next) => {
//   try {
//     if (req.user.role !== "Client") {
//       return next(
//         createError(403, "Only clients can submit reviews")
//       );
//     }

//     const { rating, comment } = req.body;

//     const order = await Order.findById(req.params.orderId);

//     if (!order) {
//       return next(createError(404, "Order not found"));
//     }

//     if (
//       order.clientId.toString() !==
//       req.user.id.toString()
//     ) {
//       return next(
//         createError(
//           403,
//           "You are not authorized to review this order"
//         )
//       );
//     }

//     if (order.status !== "Completed") {
//       return next(
//         createError(
//           400,
//           "Review can be submitted only after order completion"
//         )
//       );
//     }

//     const existingReview = await Review.findOne({
//       orderId: order._id,
//     });

//     if (existingReview) {
//       return next(
//         createError(
//           400,
//           "Review already submitted for this order"
//         )
//       );
//     }

//     const review = await Review.create({
//       orderId: order._id,
//       clientId: order.clientId,
//       freelancerId: order.freelancerId,
//       rating,
//       comment,
//     });

//     res.status(201).json({
//       success: true,
//       data: review,
//     });
//   } catch (err) {
//     next(err);
//   }
// };


const Review = require("../models/Review");
const Order = require("../models/Order");
const createError = require("../utils/createError");
const mongoose = require("mongoose");
const createNotification = require("../utils/createNotification");

// ======================================================
// GET FREELANCER REVIEWS
// ======================================================

exports.getReviews = async (req, res, next) => {
  try {
    const { freelancerId } = req.params;

    if (!mongoose.isValidObjectId(freelancerId)) {
      return next(createError(400, "Invalid freelancer ID"));
    }

    const reviews = await Review.find({
      freelancerId,
      status: "Active",
    })
      .populate("clientId", "name profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });

  } catch (err) {
    next(err);
  }
};


// ======================================================
// CREATE REVIEW
// ======================================================

exports.postReview = async (req, res, next) => {
  try {

    // Only clients can submit reviews
    if (req.user.role !== "Client") {
      return next(
        createError(403, "Only clients can submit reviews")
      );
    }

    const { orderId } = req.params;
    const { rating, comment } = req.body;

    // Validate order ID
    if (!mongoose.isValidObjectId(orderId)) {
      return next(createError(400, "Invalid order ID"));
    }

    // Validate rating
    if (
      rating === undefined ||
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      return next(
        createError(400, "Rating must be between 1 and 5")
      );
    }

    // Validate comment
    if (!comment || !comment.trim()) {
      return next(
        createError(400, "Review comment is required")
      );
    }

    if (comment.trim().length > 1000) {
      return next(
        createError(400, "Review comment cannot exceed 1000 characters")
      );
    }

    // Find order
    const order = await Order.findById(orderId);

    if (!order) {
      return next(createError(404, "Order not found"));
    }

    // Verify client ownership
    if (
      order.clientId.toString() !== req.user.id.toString()
    ) {
      return next(
        createError(
          403,
          "You are not authorized to review this order"
        )
      );
    }

    // Review only completed orders
    if (order.status !== "Completed") {
      return next(
        createError(
          400,
          "Review can be submitted only after order completion"
        )
      );
    }

    // Check existing review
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

    // Create review
    const review = await Review.create({
      orderId: order._id,
      clientId: order.clientId,
      freelancerId: order.freelancerId,
      rating: Number(rating),
      comment: comment.trim(),
    });

    // Notify freelancer about the new review
    await createNotification({
      recipientType: "FREELANCER",
      recipientId: order.freelancerId,
      type: "NEW_REVIEW",
      title: "New Review Received",
      message: `You received a new ${Number(rating)}-star review from a client.`,
      relatedId: review._id,
    });

    res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      data: review,
    });

  } catch (err) {

    // Handle duplicate order review
    if (err.code === 11000) {
      return next(
        createError(
          400,
          "Review already submitted for this order"
        )
      );
    }

    next(err);
  }
};

// CHECK WHETHER CLIENT HAS REVIEWED AN ORDER
exports.getOrderReview = async (req, res, next) => {
  try {
    if (req.user.role !== "Client") {
      return next(createError(403, "Only clients can access this review"));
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
      return next(createError(403, "You are not authorized to access this order"));
    }

    const review = await Review.findOne({
      orderId: order._id,
      clientId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      data: review,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateReview = async (req, res, next) => {
  try {
    // Only clients can update reviews
    if (req.user.role !== "Client") {
      return next(createError(403, "Only clients can update reviews"));
    }

    const { orderId } = req.params;
    const { rating, comment } = req.body;

    if (!mongoose.isValidObjectId(orderId)) {
      return next(createError(400, "Invalid order ID"));
    }

    // Validate rating
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return next(createError(400, "Rating must be between 1 and 5"));
    }

    // Validate comment
    if (!comment || !comment.trim()) {
      return next(createError(400, "Review comment is required"));
    }

    if (comment.trim().length > 1000) {
      return next(createError(400, "Review cannot exceed 1000 characters"));
    }

    // Check whether the order exists and belongs to this client
    const order = await Order.findById(orderId);

    if (!order) {
      return next(createError(404, "Order not found"));
    }

    if (order.clientId.toString() !== req.user.id.toString()) {
      return next(createError(403, "You are not authorized to update this review"));
    }

    if (order.status !== "Completed") {
      return next(createError(400, "You can update a review only for a completed order"));
    }

    // Find this client's review for this order
    const review = await Review.findOne({
      orderId: order._id,
      clientId: req.user.id,
    });

    if (!review) {
      return next(createError(404, "Review not found"));
    }

    // Update review
    review.rating = rating;
    review.comment = comment.trim();

    await review.save();

    res.status(200).json({
      success: true,
      message: "Review updated successfully",
      data: review,
    });
  } catch (err) {
    next(err);
  }
};

// ======================================================
// GET ALL REVIEWS (ADMIN)
// ======================================================

exports.getAdminReviews = async (req, res, next) => {
  try {
    // Only admin can access all reviews
    if (req.user.role !== "Admin") {
      return next(
        createError(403, "Only admins can access all reviews")
      );
    }

    const reviews = await Review.find()
      .populate("clientId", "name profileImage")
      .populate("freelancerId", "name profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (err) {
    next(err);
  }
};


// ======================================================
// UPDATE REVIEW STATUS (ADMIN)
// ======================================================

exports.updateReviewStatus = async (req, res, next) => {
  try {
    // Only admin can update review status
    if (req.user.role !== "Admin") {
      return next(
        createError(403, "Only admins can manage reviews")
      );
    }

    const { reviewId } = req.params;
    const { status } = req.body;

    // Validate review ID
    if (!mongoose.isValidObjectId(reviewId)) {
      return next(createError(400, "Invalid review ID"));
    }

    // Validate status
    const allowedStatuses = ["Active", "Hidden", "Reported"];

    if (!allowedStatuses.includes(status)) {
      return next(createError(400, "Invalid review status"));
    }

    const review = await Review.findById(reviewId);

    if (!review) {
      return next(createError(404, "Review not found"));
    }

    review.status = status;

    await review.save();

    res.status(200).json({
      success: true,
      message: "Review status updated successfully",
      data: review,
    });
  } catch (err) {
    next(err);
  }
};
