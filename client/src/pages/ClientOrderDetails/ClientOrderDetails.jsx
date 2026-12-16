
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import {
  FiArrowLeft,
  FiPackage,
  FiUser,
  FiCalendar,
  FiClock,
  FiDollarSign,
  FiMessageCircle,
  FiRefreshCw,
  FiCheckCircle,
  FiExternalLink,
  FiDownload,
  FiFileText,
  FiStar,
  FiX,
  FiAlertCircle,
  FiShield,
} from "react-icons/fi";
import request from "../../utils/request.utils";
import "./ClientOrderDetails.scss";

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

const getStatusClass = (status) =>
  (status || "Pending Payment")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const getProgress = (order) => {
  const status = order?.status || "";

  if (status === "Completed") return 100;

  const progress = Number(order?.progress);
  if (Number.isFinite(progress) && progress > 0) {
    return Math.min(100, Math.max(0, progress));
  }

  if (["Delivered", "Delivered Again"].includes(status)) return 100;
  if (status === "Revision Requested") return 75;
  if (status === "In Progress") return 50;
  if (status === "Paid") return 10;

  return 0;
};

const ClientOrderDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [revisionOpen, setRevisionOpen] = useState(false);
  const [revisionMessage, setRevisionMessage] = useState("");

  const [review, setReview] = useState(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  // const [reviewError, setReviewError] = useState("");

  const currentUser = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const fetchOrder = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError("");

      const response = await request.get("/orders");
      const orders = Array.isArray(response.data?.data)
        ? response.data.data
        : [];

      const selectedOrder = orders.find(
        (item) => String(item._id) === String(id)
      );

      if (!selectedOrder) {
        setOrder(null);
        toast.error("The requested order could not be found.");
        return;
      }

      setOrder(selectedOrder);
    } catch (err) {
      console.error("Error fetching order:", err);

      // Only show an error during the initial page load.
      // Don't interrupt the page during background updates.
      if (showLoader) {
        toast.error(
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to load order details."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchReview = useCallback(async () => {
    try {
      setReviewLoading(true);

      const response = await request.get(`/reviews/order/${id}`);
      setReview(response.data?.data || null);
    } catch (err) {
      // A missing review is normal when the client has not reviewed yet.
      if (err.response?.status === 404) {
        setReview(null);
      } else {
        console.error("Unable to fetch order review:", err);
        toast.error(
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to fetch order review."
        );
      }
    } finally {
      setReviewLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login", { replace: true });
      return;
    }

    if (localStorage.getItem("role") !== "Client") {
      navigate("/marketplace", { replace: true });
      return;
    }

    fetchOrder();
  }, [navigate, fetchOrder]);
  // Automatically check for order status updates every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrder(false);
    }, 3000);

    return () => clearInterval(interval);
  }, [fetchOrder]);

  useEffect(() => {
    if (order?.status === "Completed") {
      fetchReview();
    }
  }, [order?.status, fetchReview]);

  const service =
    order?.serviceId && typeof order.serviceId === "object"
      ? order.serviceId
      : {};

  const freelancer =
    order?.freelancerId && typeof order.freelancerId === "object"
      ? order.freelancerId
      : {};

  const status = order?.status || "Pending Payment";
  const progress = order ? getProgress(order) : 0;

  const handleOrderChat = () => {
    const clientId = currentUser?._id || currentUser?.id;
    const freelancerId =
      freelancer._id || freelancer.id || order?.freelancerId;

    if (!clientId || !freelancerId || !order?._id) {
      toast.error("Unable to open chat. Order information is missing.");
      return;
    }

    navigate("/message", {
      state: {
        clientId: String(clientId),
        freelancerId: String(freelancerId),
        orderId: String(order._id),
        contact: {
          name: freelancer.name || "Freelancer",
          profileImage: freelancer.profileImage || "",
        },
        orderTitle: service.title || "Order",
      },
    });
  };

  const handleRequestRevision = async (e) => {
    e.preventDefault();

    if (revisionMessage.trim().length < 5) {
      toast.warning("Please enter at least 5 characters of revision feedback.");
      return;
    }

    try {
      setActionLoading(true);

      await request.post(`/orders/${id}/revision`, {
        message: revisionMessage.trim(),
      });

      setRevisionOpen(false);
      setRevisionMessage("");
      toast.success("Revision requested successfully!");

      await fetchOrder(false);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to request revision."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // const handleCompleteOrder = async () => {
  //   const confirmed = window.confirm(
  //     "Are you sure you want to accept this delivery and complete the order?"
  //   );

  //   if (!confirmed) return;

  //   try {
  //     setActionLoading(true);

  //     await request.patch(`/orders/${id}/complete`);

  //     toast.success("Order completed successfully!");
  //     await fetchOrder(false);
  //     await fetchReview();
  //   } catch (err) {
  //     toast.error(
  //       err.response?.data?.message ||
  //       err.response?.data?.error ||
  //       "Unable to complete the order."
  //     );
  //   } finally {
  //     setActionLoading(false);
  //   }
  // };

  const handleCompleteOrder = () => {
    toast("Complete this order?", {
      description:
        "Are you sure you want to accept the delivery and mark this order as completed?",
      duration: Infinity,

      style: {
        background: "#F0FDF4",
        border: "1px solid #86EFAC",
        color: "#166534",
        borderRadius: "12px",
        padding: "16px",
      },

      action: {
        label: "Confirm",
        onClick: async () => {
          try {
            setActionLoading(true);

            await request.patch(`/orders/${id}/complete`);

            toast.success("Order completed successfully!", {
              style: {
                background: "#DCFCE7",
                border: "1px solid #86EFAC",
                color: "#166534",
              },
            });

            await fetchOrder(false);
            await fetchReview();
          } catch (err) {
            toast.error(
              err.response?.data?.message ||
              err.response?.data?.error ||
              "Unable to complete the order."
            );
          } finally {
            setActionLoading(false);
          }
        },
      },

      cancel: {
        label: "Cancel",
        onClick: () => { },
      },
    });
  };
  const openReviewForm = () => {
    setRating(review?.rating || 5);
    setComment(review?.comment || "");
    // setReviewError("");
    setReviewOpen(true);
  };

  const handleSubmitReview = async (e) => {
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
      setReviewLoading(true);
      // setReviewError("");

      const payload = {
        rating,
        comment: comment.trim(),
      };

      const response = review
        ? await request.put(`/reviews/${id}`, payload)
        : await request.post(`/reviews/${id}`, payload);

      setReview(response.data?.data || payload);
      setReviewOpen(false);

      toast.success(
        review
          ? "Review updated successfully!"
          : "Review submitted successfully!"
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to save your review."
      );
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="client-order-details-page">
        <div className="client-order-details-container">
          <div className="client-order-state">
            <FiRefreshCw className="client-order-spinner" />
            <p>Loading order details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="client-order-details-page">
        <div className="client-order-details-container">
          <div className="client-order-error-state">
            <FiAlertCircle />
            <h2>Unable to display order</h2>
            <p>The requested order could not be found or loaded.</p>
            <button type="button" onClick={() => navigate("/my-orders")}>
              <FiArrowLeft /> Back to My Orders
            </button>
          </div>
        </div>
      </div>
    );
  }

  const canRequestRevision = ["Delivered", "Delivered Again"].includes(status);
  const canCompleteOrder = ["Delivered", "Delivered Again"].includes(status);
  const isCompleted = status === "Completed";

  return (
    <div className="client-order-details-page">
      <div className="client-order-details-container">
        <button
          type="button"
          className="client-order-back"
          onClick={() => navigate("/my-orders")}
        >
          <FiArrowLeft /> Back to My Orders
        </button>

        <header className="client-order-header">
          <div>
            <span className="client-order-eyebrow">ORDER MANAGEMENT</span>
            <h1>Order Details</h1>
            <p>Review your order, track progress, and manage delivery.</p>
          </div>

          <span
            className={`client-order-status status-${getStatusClass(status)}`}
          >
            <span className="client-order-status-dot" />
            {status}
          </span>
        </header>

        <section className="client-order-overview">
          <div className="client-order-overview-main">
            {service.images?.[0] ? (
              <img
                src={getImageUrl(service.images[0])}
                alt={service.title || "Ordered service"}
                className="client-order-service-image"
              />
            ) : (
              <div className="client-order-service-image client-order-image-placeholder">
                <FiPackage />
              </div>
            )}

            <div className="client-order-service-info">
              <span>ORDER #{String(order._id).slice(-8).toUpperCase()}</span>
              <h2>{service.title || "Service order"}</h2>
              <p>
                <FiUser /> {freelancer.name || "Freelancer not available"}
              </p>
            </div>
          </div>

          <div className="client-order-overview-price">
            <small>Total order amount</small>
            <strong>
              ₹{Number(order.amount || 0).toLocaleString("en-IN")}
            </strong>
          </div>
        </section>

        <div className="client-order-details-grid">
          <main className="client-order-main-column">
            <section className="client-order-panel">
              <div className="client-order-section-heading">
                <div className="client-order-heading-icon">
                  <FiActivityFallback />
                </div>
                <div>
                  <h2>Order Progress</h2>
                  <p>Track the current status of your service.</p>
                </div>
              </div>

              <div className="client-order-progress-info">
                <strong>
                  {isCompleted
                    ? "Order completed"
                    : canRequestRevision
                      ? "Delivery submitted"
                      : status === "Revision Requested"
                        ? "Revision requested"
                        : status === "In Progress"
                          ? "Work in progress"
                          : status}
                </strong>
                <span>{progress}%</span>
              </div>

              <div className="client-order-progress-track">
                <div
                  className="client-order-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="client-order-progress-description">
                {isCompleted
                  ? "This order has been successfully completed."
                  : canRequestRevision
                    ? "The freelancer has submitted the delivery. Review the work below."
                    : status === "Revision Requested"
                      ? "Your revision request has been sent to the freelancer."
                      : status === "In Progress"
                        ? "The freelancer is currently working on your order."
                        : status === "Paid"
                          ? "Your payment is complete. The freelancer can now start working."
                          : "Your order is waiting for the next step."}
              </p>
            </section>

            <section className="client-order-panel">
              <div className="client-order-section-heading">
                <div className="client-order-heading-icon">
                  <FiPackage />
                </div>
                <div>
                  <h2>Delivery Details</h2>
                  <p>Files and information submitted by the freelancer.</p>
                </div>
              </div>

              {canRequestRevision || isCompleted ? (
                <div className="client-delivery-content">
                  <div className="client-delivery-message">
                    <strong>Freelancer's Message</strong>
                    <p>
                      {order.deliveryMessage ||
                        "No delivery message was provided."}
                    </p>
                  </div>

                  {order.liveProjectUrl && (
                    <a
                      href={order.liveProjectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="client-delivery-link"
                    >
                      <FiExternalLink />
                      View Live Project
                    </a>
                  )}

                  {order.deliveryFiles?.length > 0 ? (
                    <div className="client-delivery-file-list">
                      <h3>Submitted Files</h3>

                      {order.deliveryFiles.map((file, index) => {
                        const fileUrl = getImageUrl(file);

                        return (
                          <a
                            href={fileUrl}
                            key={`${file}-${index}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="client-delivery-file"
                            download
                          >
                            <span className="client-delivery-file-icon">
                              <FiFileText />
                            </span>
                            <span>Delivery File {index + 1}</span>
                            <FiDownload className="client-delivery-download" />
                          </a>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="client-delivery-no-files">
                      No delivery files attached.
                    </p>
                  )}
                </div>
              ) : (
                <div className="client-order-pending-delivery">
                  <FiClock />
                  <div>
                    <strong>Delivery not submitted yet</strong>
                    <p>
                      Delivery details will appear here once the freelancer
                      submits the completed work.
                    </p>
                  </div>
                </div>
              )}
            </section>

            {canRequestRevision && (
              <section className="client-order-action-panel">
                <div>
                  <h2>Review the Delivery</h2>
                  <p>
                    If everything looks good, complete your order. Otherwise,
                    request the changes you need.
                  </p>
                </div>

                <div className="client-order-action-buttons">
                  <button
                    type="button"
                    className="client-order-revision-btn"
                    onClick={() => {
                      setRevisionMessage("");
                      setRevisionOpen(true);
                    }}
                    disabled={actionLoading}
                  >
                    <FiRefreshCw /> Request Revision
                  </button>

                  <button
                    type="button"
                    className="client-order-complete-btn"
                    onClick={handleCompleteOrder}
                    disabled={actionLoading}
                  >
                    <FiCheckCircle />
                    {actionLoading ? "Processing..." : "Accept & Complete"}
                  </button>
                </div>
              </section>
            )}

            {isCompleted && (
              <section className="client-order-panel client-order-review-panel">
                <div className="client-order-section-heading">
                  <div className="client-order-heading-icon review-icon">
                    <FiStar />
                  </div>
                  <div>
                    <h2>Your Review</h2>
                    <p>Share feedback about your experience.</p>
                  </div>
                </div>

                {reviewLoading ? (
                  <p className="client-order-muted">Checking your review...</p>
                ) : review ? (
                  <div className="client-order-existing-review">
                    <div className="client-order-existing-stars">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FiStar
                          key={star}
                          className={star <= review.rating ? "active" : ""}
                        />
                      ))}
                      <strong>{review.rating}/5</strong>
                    </div>
                    <p>{review.comment}</p>
                    <button
                      type="button"
                      onClick={openReviewForm}
                      className="client-order-edit-review"
                    >
                      <FiStar /> Edit Review
                    </button>
                  </div>
                ) : (
                  <div className="client-order-write-review">
                    <p>You haven't reviewed this order yet.</p>
                    <button type="button" onClick={openReviewForm}>
                      <FiStar /> Write a Review
                    </button>
                  </div>
                )}
              </section>
            )}
          </main>

          <aside className="client-order-side-column">
            <section className="client-order-panel">
              <div className="client-order-section-heading">
                <div className="client-order-heading-icon">
                  <FiUser />
                </div>
                <div>
                  <h2>Freelancer</h2>
                  <p>Your service provider.</p>
                </div>
              </div>

              <div className="client-order-freelancer">
                {freelancer.profileImage ? (
                  <img
                    src={getImageUrl(freelancer.profileImage)}
                    alt={freelancer.name || "Freelancer"}
                  />
                ) : (
                  <div className="client-order-freelancer-placeholder">
                    <FiUser />
                  </div>
                )}

                <div>
                  <strong>{freelancer.name || "Freelancer"}</strong>
                  <span>Service Provider</span>
                </div>
              </div>

              <button
                type="button"
                className="client-order-chat-btn"
                onClick={handleOrderChat}
              >
                <FiMessageCircle /> Chat with Freelancer
              </button>
            </section>

            <section className="client-order-panel">
              <div className="client-order-section-heading">
                <div className="client-order-heading-icon">
                  <FiCalendar />
                </div>
                <div>
                  <h2>Order Information</h2>
                  <p>Important order dates and details.</p>
                </div>
              </div>

              <div className="client-order-information">
                <div>
                  <span>Order ID</span>
                  <strong className="client-order-id">{order._id}</strong>
                </div>
                <div>
                  <span>Order date</span>
                  <strong>
                    {formatDate(order.orderDate || order.createdAt)}
                  </strong>
                </div>
                <div>
                  <span>Expected delivery</span>
                  <strong>{formatDate(order.deliveryDate)}</strong>
                </div>
                <div>
                  <span>Order amount</span>
                  <strong className="client-order-information-price">
                    <FiDollarSign />
                    ₹{Number(order.amount || 0).toLocaleString("en-IN")}
                  </strong>
                </div>
                <div>
                  <span>Current status</span>
                  <strong>{status}</strong>
                </div>
              </div>
            </section>

            <div className="client-order-safe-note">
              <FiShield />
              <p>
                Keep all order-related communication and delivery details
                connected to this order.
              </p>
            </div>
          </aside>
        </div>

        <button
          type="button"
          className="client-order-bottom-back"
          onClick={() => navigate("/my-orders")}
        >
          <FiArrowLeft /> Back to My Orders
        </button>
      </div>

      {revisionOpen && (
        <div
          className="client-order-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !actionLoading) {
              setRevisionOpen(false);
            }
          }}
        >
          <form
            className="client-order-modal"
            onSubmit={handleRequestRevision}
          >
            <button
              type="button"
              className="client-order-modal-close"
              onClick={() => setRevisionOpen(false)}
              disabled={actionLoading}
            >
              <FiX />
            </button>

            <div className="client-order-modal-icon revision-modal-icon">
              <FiRefreshCw />
            </div>

            <h2>Request a Revision</h2>
            <p>
              Explain clearly what changes you need the freelancer to make.
            </p>

            <label htmlFor="client-revision-message">
              Revision Instructions
            </label>
            <textarea
              id="client-revision-message"
              rows="5"
              minLength={5}
              maxLength={1000}
              placeholder="Describe the changes you want..."
              value={revisionMessage}
              onChange={(e) => setRevisionMessage(e.target.value)}
              disabled={actionLoading}
            />

            <small>{revisionMessage.length}/1000 characters</small>

            <button
              type="submit"
              className="client-order-modal-submit revision-modal-submit"
              disabled={actionLoading || revisionMessage.trim().length < 5}
            >
              {actionLoading ? "Submitting..." : "Submit Revision Request"}
            </button>
          </form>
        </div>
      )}

      {reviewOpen && (
        <div
          className="client-order-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !reviewLoading) {
              setReviewOpen(false);
            }
          }}
        >
          <form className="client-order-modal" onSubmit={handleSubmitReview}>
            <button
              type="button"
              className="client-order-modal-close"
              onClick={() => setReviewOpen(false)}
              disabled={reviewLoading}
            >
              <FiX />
            </button>

            <div className="client-order-modal-icon review-modal-icon">
              <FiStar />
            </div>

            <h2>{review ? "Edit Your Review" : "Write a Review"}</h2>
            <p>
              Share your experience with{" "}
              <strong>{freelancer.name || "the freelancer"}</strong>.
            </p>

            <label>Your Rating</label>
            <div className="client-order-rating-stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={star <= rating ? "active" : ""}
                  onClick={() => setRating(star)}
                  disabled={reviewLoading}
                  aria-label={`${star} star${star > 1 ? "s" : ""}`}
                >
                  <FiStar />
                </button>
              ))}
              <span>{rating} out of 5</span>
            </div>

            <label htmlFor="client-review-comment">Your Feedback</label>
            <textarea
              id="client-review-comment"
              rows="5"
              maxLength={1000}
              placeholder="Tell others about your experience..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              disabled={reviewLoading}
            />

            <small>{comment.length}/1000 characters</small>

            {/* {reviewError && (
              <p className="client-order-modal-error">{reviewError}</p>
            )} */}

            <button
              type="submit"
              className="client-order-modal-submit"
              disabled={reviewLoading}
            >
              {reviewLoading
                ? "Saving..."
                : review
                  ? "Update Review"
                  : "Submit Review"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

// Keeps the section-heading icon consistent without adding another dependency.
const FiActivityFallback = () => <FiCheckCircle />;

export default ClientOrderDetails;
