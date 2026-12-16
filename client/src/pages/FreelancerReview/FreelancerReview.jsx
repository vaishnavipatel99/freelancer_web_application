import React, { useEffect, useState } from "react";
import {
  FiStar,
  FiArrowLeft,
  FiMessageSquare,
  FiRefreshCw,
  FiUsers,
  FiAward,
} from "react-icons/fi";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import request from "../../utils/request.utils";
import "./FreelancerReview.scss";

const FreelancerReview = () => {
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const savedUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );

      const freelancerId = savedUser?._id || savedUser?.id;

      if (!freelancerId) {
        toast.error("Freelancer ID not found. Please log in again.");
      }

      const response = await request.get(`/reviews/${freelancerId}`);

      setReviews(response.data?.data || []);
    } catch (err) {
      console.error("Error fetching reviews:", err);

      toast.error(
        err.response?.data?.message ||
        err.message ||
        "Unable to load reviews."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getProfileImage = (image) => {
    if (!image) return null;

    return image.startsWith("http")
      ? image
      : `http://localhost:5000${image}`;
  };

  const renderStars = (rating) => {
    return [1, 2, 3, 4, 5].map((star) => (
      <FiStar
        key={star}
        className={star <= Number(rating) ? "filled" : ""}
      />
    ));
  };

  return (
    <div className="freelancer-review-page">
      <div className="freelancer-review-container">

        {/* Page Header */}
        <div className="review-page-header">
          <div className="review-heading-content">
            <div className="review-heading-icon">
              <FiAward />
            </div>

            <div>
              <h1>Client Reviews</h1>
              <p>
                Discover what clients think about your work and track
                your service performance.
              </p>
            </div>
          </div>

          <div className="review-header-actions">
            <button
              type="button"
              className="review-back-btn"
              onClick={() => navigate(-1)}
            >
              <FiArrowLeft />
              Back
            </button>

            <button
              type="button"
              className="review-refresh-btn"
              onClick={fetchReviews}
              disabled={loading}
            >
              <FiRefreshCw className={loading ? "spinning" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {/* Rating Summary */}
        {!loading && (
          <div className="review-overview">

            <div className="rating-overview-card">
              <div className="overview-icon">
                <FiStar />
              </div>

              <div className="overview-content">
                <span className="overview-label">Overall Rating</span>

                <div className="rating-value">
                  <h2>{averageRating}</h2>
                  <span>/ 5.0</span>
                </div>

                <div className="overview-stars">
                  {renderStars(Math.round(Number(averageRating)))}
                </div>

                <p>Based on client feedback</p>
              </div>
            </div>

            <div className="rating-overview-card total-reviews-card">
              <div className="overview-icon">
                <FiUsers />
              </div>

              <div className="overview-content">
                <span className="overview-label">Total Reviews</span>

                <h2>{reviews.length}</h2>

                <p>
                  {reviews.length === 1
                    ? "Review received from a client"
                    : "Reviews received from clients"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div className="all-reviews-section">

          <div className="all-reviews-heading">
            <div>
              <h2>All Reviews</h2>
              <p>Feedback shared by your clients</p>
            </div>

            {!loading && (
              <span className="review-count">
                {reviews.length} {reviews.length === 1 ? "Review" : "Reviews"}
              </span>
            )}
          </div>

          {/* Loading */}
          {loading && (
            <div className="review-state">
              <div className="review-loader" />
              <p>Loading client reviews...</p>
            </div>
          )}

          {/* Error */}
          {/* {!loading && error && (
            <div className="review-state error">
              <FiMessageSquare />
              <h3>Unable to load reviews</h3>
              <p>{error}</p>

              <button type="button" onClick={fetchReviews}>
                <FiRefreshCw />
                Try Again
              </button>
            </div>
          )} */}

          {/* Empty State */}
          {!loading && reviews.length === 0 && (
            <div className="review-empty-state">
              <div className="empty-review-icon">
                <FiMessageSquare />
              </div>

              <h3>No Reviews Yet</h3>

              <p>
                You haven't received any client reviews yet. Once clients
                review your completed orders, their feedback will appear here.
              </p>
            </div>
          )}

          {/* Review Cards */}
          {!loading && reviews.length > 0 && (
            <div className="all-reviews-list">
              {reviews.map((review) => {
                const client = review.clientId || {};
                const image = getProfileImage(client.profileImage);

                return (
                  <article
                    className="freelancer-review-card"
                    key={review._id}
                  >
                    {/* Review Header */}
                    <div className="review-card-header">

                      <div className="review-client-info">
                        {image ? (
                          <img
                            src={image}
                            alt={client.name || "Client"}
                            className="review-client-image"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              e.currentTarget.nextSibling.style.display = "flex";
                            }}
                          />
                        ) : null}

                        <div
                          className="review-client-placeholder"
                          style={{ display: image ? "none" : "flex" }}
                        >
                          {client.name?.charAt(0)?.toUpperCase() || "C"}
                        </div>

                        <div className="client-details">
                          <h3>{client.name || "Client"}</h3>
                          <span>{formatDate(review.createdAt)}</span>
                        </div>
                      </div>

                      <div className="review-rating">
                        <div className="review-stars">
                          {renderStars(review.rating)}
                        </div>

                        <span>{Number(review.rating || 0).toFixed(1)}/5</span>
                      </div>
                    </div>

                    {/* Review Comment */}
                    <div className="review-comment">
                      <FiMessageSquare />
                      <p>{review.comment || "No written feedback provided."}</p>
                    </div>

                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {!loading && reviews.length > 0 && (
          <div className="review-footer">
            <FiAward />
            <span>
              Every review helps you build trust and grow your freelancing profile.
            </span>
          </div>
        )}

      </div>
    </div>
  );
};

export default FreelancerReview;
