
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  FiStar,
  FiUser,
  FiCalendar,
  FiPackage,
  FiEdit2,
  FiRefreshCw,
  FiMessageSquare,
  FiX,
  FiCheck,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./ClientReviews.scss";

const API_SERVER = "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_SERVER}/${image.replace(/^\/+/, "")}`;
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const ClientReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  // const [error, setError] = useState("");
  const [editingReview, setEditingReview] = useState(null);
  const [saving, setSaving] = useState(false);
  // const [successMessage, setSuccessMessage] = useState("");

  const [editForm, setEditForm] = useState({
    rating: 5,
    comment: "",
  });

  const fetchReviews = async () => {
    try {
      setLoading(true);
      // setError("");

      const response = await request.get("/reviews/my-reviews");

      setReviews(response.data?.data || []);
    } catch (err) {
      console.error("Client Reviews Error:", err);

      // setError(
      //   err.response?.data?.message ||
      //   "Unable to load your reviews. Please try again."
      // );
      toast.error(
      err.response?.data?.message ||
      err.response?.data?.error ||
      "Unable to load your reviews. Please try again."
    );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const totalReviews = reviews.length;

  const averageRating =
    totalReviews > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0
          ) / totalReviews
        ).toFixed(1)
      : "0.0";

  const ratingCounts = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter(
      (review) => Number(review.rating) === rating
    ).length,
  }));

  const openEditForm = (review) => {
    setEditingReview(review);

    setEditForm({
      rating: Number(review.rating),
      comment: review.comment || "",
    });

    // setSuccessMessage("");
  };

  const closeEditForm = () => {
    setEditingReview(null);

    setEditForm({
      rating: 5,
      comment: "",
    });
  };

  const handleUpdateReview = async (e) => {
    e.preventDefault();

    if (!editingReview) return;

    const orderId =
      editingReview.orderId?._id || editingReview.orderId;

    if (!orderId) {
      toast.error("Order information is missing for this review.");
      return;
    }

    if (!editForm.comment.trim()) {
      toast.warning("Please enter your review comment.");
      return;
    }

    try {
      setSaving(true);
      // setError("");

      await request.put(`/reviews/${orderId}`, {
        rating: Number(editForm.rating),
        comment: editForm.comment.trim(),
      });

      setReviews((previousReviews) =>
        previousReviews.map((review) =>
          review._id === editingReview._id
            ? {
                ...review,
                rating: Number(editForm.rating),
                comment: editForm.comment.trim(),
              }
            : review
        )
      );

      toast.success("Review updated successfully.");
      closeEditForm();
    } catch (err) {
      console.error("Update Review Error:", err);

      toast.error(
        err.response?.data?.message || err.response?.data?.error ||
        "Unable to update your review."
      );
    } finally {
      setSaving(false);
    }
  };

  const getReviewStatus = (status) => {
    if (status === "Hidden") return "Hidden";
    if (status === "Reported") return "Reported";
    return "Active";
  };

  return (
    <main className="client-reviews-page">
      {/* PAGE HEADER */}
      <section className="client-reviews-header">
        <div>
          <span className="client-reviews-eyebrow">
            YOUR FEEDBACK
          </span>

          <h1>My Reviews</h1>

          <p>
            View and manage the feedback you have shared with
            freelancers.
          </p>
        </div>

        <button
          type="button"
          className="client-reviews-refresh"
          onClick={fetchReviews}
          disabled={loading}
        >
          <FiRefreshCw className={loading ? "spinning" : ""} />
          Refresh
        </button>
      </section>

      {/* ERROR AND SUCCESS MESSAGES */}
      {/* {error && (
        <div className="client-reviews-message error">
          {error}
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Close error"
          >
            <FiX />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="client-reviews-message success">
          <FiCheck />
          {successMessage}
        </div>
      )} */}

      {/* SUMMARY */}
      {!loading && (
        <section className="client-reviews-summary">
          <article className="client-review-summary-card">
            <div className="client-review-summary-icon">
              <FiMessageSquare />
            </div>

            <div>
              <span>Total Reviews</span>
              <h2>{totalReviews}</h2>
              <p>Feedback submitted</p>
            </div>
          </article>

          <article className="client-review-summary-card">
            <div className="client-review-summary-icon rating-icon">
              <FiStar />
            </div>

            <div>
              <span>Average Rating</span>
              <h2>{averageRating} / 5</h2>
              <p>Your overall feedback rating</p>
            </div>
          </article>
        </section>
      )}

      {/* RATING BREAKDOWN */}
      {!loading && reviews.length > 0 && (
        <section className="client-rating-breakdown">
          <div className="client-reviews-section-title">
            <h2>Rating Breakdown</h2>
            <p>Your submitted ratings by star level.</p>
          </div>

          <div className="client-rating-rows">
            {ratingCounts.map((item) => (
              <div className="client-rating-row" key={item.rating}>
                <span>{item.rating} Stars</span>

                <div className="client-rating-track">
                  <div
                    className="client-rating-fill"
                    style={{
                      width: `${
                        totalReviews
                          ? (item.count / totalReviews) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* LOADING */}
      {loading && (
        <div className="client-reviews-state">
          <div className="client-reviews-loader" />
          <p>Loading your reviews...</p>
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && reviews.length === 0 && (
        <div className="client-reviews-empty">
          <div className="client-reviews-empty-icon">
            <FiMessageSquare />
          </div>

          <h2>No Reviews Yet</h2>

          <p>
            You haven't submitted any reviews yet. Once you complete
            an order and share your feedback, it will appear here.
          </p>
        </div>
      )}

      {/* REVIEW LIST */}
      {!loading && reviews.length > 0 && (
        <section className="client-reviews-list-section">
          <div className="client-reviews-section-title">
            <h2>Your Submitted Reviews</h2>
            <p>
              {totalReviews} review{totalReviews !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="client-reviews-list">
            {reviews.map((review) => {
              const freelancer = review.freelancerId;
              const order = review.orderId;

              return (
                <article
                  className="client-review-card"
                  key={review._id}
                >
                  <div className="client-review-card-top">
                    <div className="client-review-freelancer">
                      <div className="client-review-avatar">
                        {freelancer?.profileImage ? (
                          <img
                            src={getImageUrl(freelancer.profileImage)}
                            alt={freelancer.name || "Freelancer"}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <FiUser />
                        )}
                      </div>

                      <div>
                        <span className="client-review-label">
                          REVIEW FOR
                        </span>

                        <h3>
                          {freelancer?.name || "Freelancer"}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`client-review-status ${
                        review.status?.toLowerCase() || "active"
                      }`}
                    >
                      {getReviewStatus(review.status)}
                    </span>
                  </div>

                  <div className="client-review-meta">
                    <span>
                      <FiCalendar />
                      {formatDate(review.createdAt)}
                    </span>

                    {order?.amount !== undefined && (
                      <span>
                        <FiPackage />
                        Order Amount: ₹{Number(order.amount).toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>

                  <div className="client-review-stars">
                    {Array.from({ length: 5 }, (_, index) => (
                      <FiStar
                        key={index}
                        className={
                          index < Number(review.rating)
                            ? "filled"
                            : ""
                        }
                      />
                    ))}

                    <strong>{review.rating}.0</strong>
                  </div>

                  <p className="client-review-comment">
                    {review.comment}
                  </p>

                  <div className="client-review-card-footer">
                    <span>
                      <FiCheck />
                      Feedback submitted
                    </span>

                    <button
                      type="button"
                      onClick={() => openEditForm(review)}
                    >
                      <FiEdit2 />
                      Edit Review
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* EDIT REVIEW MODAL */}
      {editingReview && (
        <div
          className="client-review-modal-overlay"
          onClick={closeEditForm}
        >
          <div
            className="client-review-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="client-review-modal-header">
              <div>
                <span>UPDATE FEEDBACK</span>
                <h2>Edit Your Review</h2>
              </div>

              <button
                type="button"
                onClick={closeEditForm}
                aria-label="Close"
              >
                <FiX />
              </button>
            </div>

            <form onSubmit={handleUpdateReview}>
              <label>Rating</label>

              <div className="client-review-rating-picker">
                {Array.from({ length: 5 }, (_, index) => {
                  const rating = index + 1;

                  return (
                    <button
                      type="button"
                      key={rating}
                      className={
                        rating <= editForm.rating ? "selected" : ""
                      }
                      onClick={() =>
                        setEditForm((previous) => ({
                          ...previous,
                          rating,
                        }))
                      }
                    >
                      <FiStar />
                    </button>
                  );
                })}
              </div>

              <label htmlFor="client-review-comment">
                Your Review
              </label>

              <textarea
                id="client-review-comment"
                rows="5"
                maxLength="1000"
                value={editForm.comment}
                onChange={(e) =>
                  setEditForm((previous) => ({
                    ...previous,
                    comment: e.target.value,
                  }))
                }
                placeholder="Share your experience..."
                required
              />

              <div className="client-review-character-count">
                {editForm.comment.length}/1000 characters
              </div>

              <div className="client-review-modal-actions">
                <button
                  type="button"
                  className="client-review-cancel-btn"
                  onClick={closeEditForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="client-review-save-btn"
                  disabled={saving || !editForm.comment.trim()}
                >
                  <FiCheck />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default ClientReviews;
