import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiPackage, FiEye, FiRefreshCw, FiMessageCircle, FiStar, FiX } from "react-icons/fi";
import request from "../../utils/request.utils";
import { toast } from "sonner";
import "./MyOrders.scss";

const API_SERVER = "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  return `${API_SERVER}${image.startsWith("/") ? "" : "/"}${image}`;
};

const formatDate = (date) => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime())
    ? "N/A"
    : parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
};

const MyOrders = () => {
  const navigate = useNavigate();

  // Chat
  const currentUser = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const handleOrderChat = (order) => {
    const clientId =
      currentUser?._id || currentUser?.id;

    const freelancer =
      order.freelancerId && typeof order.freelancerId === "object"
        ? order.freelancerId
        : {};

    const freelancerId =
      freelancer._id ||
      freelancer.id ||
      order.freelancerId;

    if (!clientId || !freelancerId || !order._id) {
      toast.error("Unable to open this order's chat. Order information is missing.");
      return;
    }

    console.log("Client opening order chat:", {
      clientId,
      freelancerId,
      orderId: String(order._id),
    });

    navigate("/message", {
      state: {
        clientId: String(clientId),
        freelancerId: String(freelancerId),
        orderId: String(order._id),
        contact: {
          name: freelancer.name || "Freelancer",
          profileImage: freelancer.profileImage || "",
        },
        orderTitle: order.serviceId?.title || "Order",
      },
    });
  };

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Client order workflow states
  const [actionLoading, setActionLoading] = useState("");
  const [revisionMessages, setRevisionMessages] = useState({});
  const [revisionOrder, setRevisionOrder] = useState(null);


  const [reviewedOrders, setReviewedOrders] = useState({});
  const [reviewOrder, setReviewOrder] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewCheckErrors, setReviewCheckErrors] = useState({});
  const [existingReviews, setExistingReviews] = useState({});

  const fetchOrders = async () => {
    try {
      setLoading(true);
      // setError("");

      const response = await request.get("/orders");
      const fetchedOrders = Array.isArray(response.data?.data)
        ? response.data.data
        : [];

      setOrders(fetchedOrders);

      // Get completed orders
      const completedOrders = fetchedOrders.filter(
        (order) => order.status === "Completed"
      );

      // Fetch existing reviews
      const reviewResults = await Promise.all(
        completedOrders.map(async (order) => {
          try {
            const reviewResponse = await request.get(
              `/reviews/order/${order._id}`
            );

            return {
              id: order._id,
              review: reviewResponse.data?.data || null,
              error: false,
            };
          } catch (err) {
            console.error(
              `Error checking review for order ${order._id}:`,
              err
            );

            return {
              id: order._id,
              review: null,
              error: true,
            };
          }
        })
      );

      // Prepare review states
      const reviewed = {};
      const reviewDetails = {};
      const checkErrors = {};

      reviewResults.forEach((result) => {
        reviewed[result.id] = Boolean(result.review);
        reviewDetails[result.id] = result.review;
        checkErrors[result.id] = result.error;
      });

      setReviewedOrders(reviewed);
      setExistingReviews(reviewDetails);
      setReviewCheckErrors(checkErrors);

    } catch (err) {
      toast.error(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Unable to load your orders."
      );
    } finally {
      setLoading(false);
    }
  };
  const openReviewForm = (order) => {
    setReviewOrder(order);
    setRating(5);
    setComment("");
    setReviewError("");
  };
  const editReview = (order) => {
    const existingReview = existingReviews[order._id];

    if (!existingReview) return;

    setReviewOrder(order);
    setRating(existingReview.rating);
    setComment(existingReview.comment);
    setReviewError("");
  };

  // Request a revision from the freelancer
  const handleRequestRevision = async (orderId) => {
    const message = revisionMessages[orderId]?.trim();

    if (!message || message.length < 5) {
      toast.warning("Please enter revision feedback with at least 5 characters.");
      return;
    }

    try {
      setActionLoading(orderId);

      await request.post(`/orders/${orderId}/revision`, {
        message,
      });

      toast.success("Revision requested successfully!");

      setRevisionMessages((prev) => ({
        ...prev,
        [orderId]: "",
      }));

      setRevisionOrder(null);

      await fetchOrders();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to request revision."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Accept delivery and complete the order
  const handleCompleteOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to accept this delivery and complete the order?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(orderId);

      await request.patch(`/orders/${orderId}/complete`);

      toast.success("Order completed successfully!");

      await fetchOrders();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to complete the order."
      );
    } finally {
      setActionLoading("");
    }
  };

  // const submitReview = async () => {

  //   if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
  //     setReviewError("Please select a valid rating.");
  //     return;
  //   }

  //   if (!comment.trim()) {
  //     setReviewError("Please enter your review comment.");
  //     return;
  //   }

  //   if (comment.trim().length > 1000) {
  //     setReviewError("Review cannot exceed 1000 characters.");
  //     return;
  //   }
  //   if (!reviewOrder) return;

  //   if (!comment.trim()) {
  //     setReviewError("Please enter your review comment.");
  //     return;
  //   }

  //   try {
  //     setSubmittingReview(true);
  //     setReviewError("");

  //     await request.post(`/reviews/${reviewOrder._id}`, {
  //       rating,
  //       comment: comment.trim(),
  //     });

  //     // Hide the review button after successful submission
  //     setReviewedOrders((prev) => ({
  //       ...prev,
  //       [reviewOrder._id]: true,
  //     }));

  //     setReviewOrder(null);
  //     setComment("");
  //     setRating(5);

  //     alert("Your review has been submitted successfully!");
  //   } catch (err) {
  //     setReviewError(
  //       err.response?.data?.error ||
  //       err.response?.data?.message ||
  //       "Unable to submit your review."
  //     );
  //   } finally {
  //     setSubmittingReview(false);
  //   }
  // };

  const submitReview = async (e) => {
    e.preventDefault();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      toast.warning("Please select a valid rating.");
      return;
    }

    if (!comment.trim()) {
      toast.warning("Please enter your review comment.");
      return;
    }

    if (comment.trim().length > 1000) {
      toast.warning("Review cannot exceed 1000 characters.");
      return;
    }

    try {
      setSubmittingReview(true);
      // setReviewError("");

      const orderId = reviewOrder._id;
      const isEditing = Boolean(existingReviews[orderId]);

      let response;

      if (isEditing) {
        // Update existing review
        response = await request.put(`/reviews/${orderId}`, {
          rating,
          comment: comment.trim(),
        });
      } else {
        // Submit new review
        response = await request.post(`/reviews/${orderId}`, {
          rating,
          comment: comment.trim(),
        });
      }

      // Update local review data
      setExistingReviews((prev) => ({
        ...prev,
        [orderId]: response.data.data,
      }));

      setReviewedOrders((prev) => ({
        ...prev,
        [orderId]: true,
      }));

      setReviewOrder(null);
      setRating(5);
      setComment("");

      toast.success(isEditing
        ? "Review updated successfully!"
        : "Review submitted successfully!"
      );

    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to save review. Please try again."
      );
    } finally {
      setSubmittingReview(false);
    }
  };
  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login", { replace: true });
      return;
    }

    if (localStorage.getItem("role") !== "Client") {
      navigate("/marketplace", { replace: true });
      return;
    }

    fetchOrders();
  }, [navigate]);

  // Automatically refresh order progress every 5 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await request.get("/orders");

        const fetchedOrders = Array.isArray(response.data?.data)
          ? response.data.data
          : [];

        setOrders(fetchedOrders);
      } catch (err) {
        console.error("Unable to refresh order progress:", err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusClass = (status) =>
    (status || "Pending Payment")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  if (loading) {
    return (
      <div className="my-orders-page">
        <div className="my-orders-state">Loading your orders...</div>
      </div>
    );
  }

  return (
    <div className="my-orders-page">
      <div className="my-orders-container">
        <div className="my-orders-header">
          <div>
            <span className="my-orders-eyebrow">Skillora</span>
            <h1>My Orders</h1>
            <p>Track your service orders and their current progress.</p>
          </div>

          <button
            type="button"
            className="my-orders-refresh"
            onClick={fetchOrders}
          >
            <FiRefreshCw /> Refresh
          </button>
        </div>

        {/* {error && (
          <div className="my-orders-error" role="alert">
            {error}
            <button type="button" onClick={fetchOrders}>
              Try again
            </button>
          </div>
        )} */}

        {orders.length === 0 && (
          <div className="my-orders-empty">
            <FiPackage size={42} />
            <h2>No orders yet</h2>
            <p>
              Orders you place with freelancers will appear here.
            </p>
            <button
              type="button"
              onClick={() => navigate("/marketplace")}
            >
              Explore Services
            </button>
          </div>
        )}

        {orders.length > 0 && (
          <>
            <div className="my-orders-count">
              Total orders: <strong>{orders.length}</strong>
            </div>


              <div className="my-orders-list">
                {orders.map((order) => {
                  const service =
                    order.serviceId && typeof order.serviceId === "object"
                      ? order.serviceId
                      : {};

                    const project =
                      order.projectId && typeof order.projectId === "object"
                        ? order.projectId
                        : {};

                    const orderTitle =
                      project.title ||
                      service.title ||
                      "Service order";

                  const freelancer =
                    order.freelancerId && typeof order.freelancerId === "object"
                      ? order.freelancerId
                      : {};

                  const status = order.status || "Pending Payment";
                  const isPaymentPending =
                    ["pending", "pending payment"].includes(
                      String(order.paymentStatus || order.status || "").toLowerCase()
                    );
                  return (
                    <article className="my-order-card" key={order._id}>
                      {/* Service information */}
                      <div className="my-order-main">
                        {service.images?.[0] ? (
                          <img
                            className="my-order-image"
                            src={getImageUrl(service.images[0])}
                            alt={service.title || "Ordered service"}
                          />
                        ) : (
                          <div className="my-order-image my-order-placeholder">
                            <FiPackage size={28} />
                          </div>
                        )}

                        <div className="my-order-info">
                          <span className="my-order-reference">
                            ORDER #{String(order._id).slice(-8).toUpperCase()}
                          </span>

                          {/* <h2>{service.title || "Service order"}</h2> */}
                          <h2>{orderTitle}</h2>

                          <p>
                            Freelancer: {freelancer.name || "Not available"}
                          </p>

                          <p>
                            Ordered on:{" "}
                            {formatDate(order.orderDate || order.createdAt)}
                          </p>

                          <p>
                            Expected delivery: {formatDate(order.deliveryDate)}
                          </p>
                        </div>
                      </div>

                      {/* Order amount and status */}
                      <div className="my-order-footer">
                        <div className="my-order-price">
                          <span>Order Amount</span>
                          <strong>
                            ₹{Number(order.amount || 0).toLocaleString("en-IN")}
                          </strong>
                        </div>

                        <span
                          className={`my-order-status status-${getStatusClass(status)}`}
                        >
                          {status}
                        </span>

                        {/* Open complete order details page */}
                        <button
                            type="button"
                            className="my-order-details-btn"
                            onClick={() => {
                              if (isPaymentPending) {
                                navigate(`/order-confirmation/${order._id}`);
                              } else {
                                navigate(`/client-order-details/${order._id}`);
                              }
                            }}
                          >
                            <FiEye />
                            {isPaymentPending ? "Complete Payment" : "View Details"}
                          </button>
                        {/* <button
                          type="button"
                          className="my-order-details-btn"
                          onClick={() =>
                            navigate(`/client-order-details/${order._id}`)
                          }
                        >
                          <FiEye /> View Details
                        </button> */}

                        {/* Chat */}
                        <button
                          type="button"
                          className="my-order-chat-btn"
                          onClick={() => handleOrderChat(order)}
                        >
                          <FiMessageCircle /> Chat
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

          </>
        )}

        <button
          type="button"
          className="my-orders-back"
          onClick={() => navigate("/client-dashboard")}
        >
          ← Back to Dashboard
        </button>

        {reviewOrder && (
          <div className="review-modal-overlay">
            {/* <div className="review-modal"> */}
            <form
              className="review-modal"
              onSubmit={submitReview}
            >
              <button
                type="button"
                className="review-modal-close"
                onClick={() => setReviewOrder(null)}
                disabled={submittingReview}
              >
                <FiX />
              </button>

              {/* <h2>Write a Review</h2> */}
              <h2>
                {existingReviews[reviewOrder._id] ? "Edit Your Review" : "Write a Review"}
              </h2>

              <p>
                Share your experience with{" "}
                <strong>
                  {reviewOrder.freelancerId?.name || "the freelancer"}
                </strong>
              </p>

              <div className="review-rating">
                <label>Your Rating</label>

                <div className="review-stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={star <= rating ? "active" : ""}
                      onClick={() => setRating(star)}
                      disabled={submittingReview}
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    >
                      <FiStar />
                    </button>
                  ))}
                </div>

                <span>{rating} out of 5</span>
              </div>

              <div className="review-comment">
                <label htmlFor="review-comment">
                  Your Feedback
                </label>

                <textarea
                  id="review-comment"
                  rows="5"
                  maxLength={1000}
                  placeholder="Tell others about your experience..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  disabled={submittingReview}
                />

                <small>{comment.length}/1000 characters</small>
              </div>

              {/* {reviewError && (
                <p className="review-error">{reviewError}</p>
              )} */}

              <button
                type="submit"
                className="review-submit-btn"
                disabled={submittingReview}
              >
                {submittingReview
                  ? "Saving..."
                  : existingReviews[reviewOrder._id]
                    ? "Update Review"
                    : "Submit Review"}
              </button>
              {/* </div> */}
            </form>
          </div>
        )}
        {/* Request Revision Modal */}
        {revisionOrder && (
          <div
            className="review-modal-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget && !actionLoading) {
                setRevisionOrder(null);
              }
            }}
          >
            <form
              className="review-modal revision-modal"
              onSubmit={(e) => {
                e.preventDefault();
                handleRequestRevision(revisionOrder);
              }}
            >
              <button
                type="button"
                className="review-modal-close"
                onClick={() => setRevisionOrder(null)}
                disabled={actionLoading === revisionOrder}
              >
                <FiX />
              </button>

              <h2>Request a Revision</h2>

              <p>
                Explain what changes you need the freelancer to make.
              </p>

              <div className="review-comment">
                <label htmlFor="revision-message">
                  Revision Instructions
                </label>

                <textarea
                  id="revision-message"
                  rows="5"
                  minLength={5}
                  maxLength={1000}
                  placeholder="Describe the changes you want..."
                  value={revisionMessages[revisionOrder] || ""}
                  onChange={(e) =>
                    setRevisionMessages((prev) => ({
                      ...prev,
                      [revisionOrder]: e.target.value,
                    }))
                  }
                  disabled={actionLoading === revisionOrder}
                />

                <small>
                  {(revisionMessages[revisionOrder] || "").length}/1000 characters
                </small>
              </div>

              <button
                type="submit"
                className="review-submit-btn revision-submit-btn"
                disabled={
                  actionLoading === revisionOrder ||
                  (revisionMessages[revisionOrder] || "").trim().length < 5
                }
              >
                {actionLoading === revisionOrder
                  ? "Submitting..."
                  : "Submit Revision Request"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;