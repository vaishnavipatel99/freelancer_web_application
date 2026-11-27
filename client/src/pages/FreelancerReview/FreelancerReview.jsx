
import React, { useEffect, useState } from "react";
import {
    FiStar,
    FiArrowLeft,
    FiMessageSquare,
    FiRefreshCw,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import request from "../../utils/request.utils";
import "./FreelancerReview.scss";

const FreelancerReview = () => {
    const navigate = useNavigate();

    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Get freelancer reviews
    const fetchReviews = async () => {
        try {
            setLoading(true);
            setError("");

            const savedUser = JSON.parse(
                localStorage.getItem("currentUser") || "null"
            );

            const freelancerId = savedUser?._id || savedUser?.id;

            if (!freelancerId) {
                throw new Error("Freelancer ID not found.");
            }

            const response = await request.get(
                `/reviews/${freelancerId}`
            );

            setReviews(response.data?.data || []);
        } catch (err) {
            console.error("Error fetching reviews:", err);

            setError(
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

    // Calculate average rating
    const averageRating =
        reviews.length > 0
            ? (
                reviews.reduce(
                    (total, review) => total + Number(review.rating || 0),
                    0
                ) / reviews.length
            ).toFixed(1)
            : "0.0";

    // Format review date
    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    // Profile image URL
    const getProfileImage = (image) => {
        if (!image) return null;

        return image.startsWith("http")
            ? image
            : `http://localhost:5000${image}`;
    };

    return (
        <div className="freelancer-review-page">
            <div className="freelancer-review-container">

                {/* Page Header */}
                {/* <div className="review-page-header">
          <div>
            <button
              className="review-back-btn"
              onClick={() => navigate(-1)}
            >
              <FiArrowLeft />
              Back
            </button>

            <h1>Client Reviews</h1>

            <p>
              See what clients are saying about your services
              and track your performance.
            </p>
          </div>

          <button
            className="review-refresh-btn"
            onClick={fetchReviews}
            disabled={loading}
          >
            <FiRefreshCw className={loading ? "spinning" : ""} />
            Refresh
          </button>
        </div> */}

                <div className="review-page-header">
                    <div>
                        <h1>Client Reviews</h1>
                        <p>
                            See what clients are saying about your services
                            and track your performance.
                        </p>
                    </div>

                    <div className="review-header-actions">
                        <button
                            className="review-back-btn"
                            onClick={() => navigate(-1)}
                        >
                            <FiArrowLeft />
                            Back
                        </button>

                        <button
                            className="review-refresh-btn"
                            onClick={fetchReviews}
                            disabled={loading}
                        >
                            <FiRefreshCw className={loading ? "spinning" : ""} />
                            Refresh
                        </button>
                    </div>
                </div>


                {/* Review Summary */}
                {!loading && !error && (
                    <div className="review-summary-card">
                        <div className="review-summary-icon">
                            <FiStar />
                        </div>

                        <div className="review-summary-details">
                            <h2>{averageRating} / 5</h2>

                            <div className="summary-stars">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <FiStar
                                        key={star}
                                        className={
                                            star <= Math.round(Number(averageRating))
                                                ? "filled"
                                                : ""
                                        }
                                    />
                                ))}
                            </div>

                            <p>Average Rating</p>
                        </div>

                        <div className="review-summary-divider"></div>

                        <div className="review-total">
                            <h2>{reviews.length}</h2>
                            <p>
                                {reviews.length === 1
                                    ? "Client Review"
                                    : "Client Reviews"}
                            </p>
                        </div>
                    </div>
                )}

                {/* Reviews Section */}
                <div className="all-reviews-section">
                    <div className="all-reviews-heading">
                        <h2>All Reviews</h2>
                        <span>{reviews.length} Reviews</span>
                    </div>

                    {/* Loading */}
                    {loading && (
                        <div className="review-message">
                            <div className="review-loader"></div>
                            <p>Loading reviews...</p>
                        </div>
                    )}

                    {/* Error */}
                    {!loading && error && (
                        <div className="review-message error">
                            <p>{error}</p>

                            <button onClick={fetchReviews}>
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* Empty Reviews */}
                    {!loading && !error && reviews.length === 0 && (
                        <div className="review-empty-state">
                            <div className="empty-review-icon">
                                <FiMessageSquare />
                            </div>

                            <h3>No Reviews Yet</h3>

                            <p>
                                You haven't received any client reviews yet.
                                Once clients review your completed orders,
                                their feedback will appear here.
                            </p>
                        </div>
                    )}

                    {/* Review Cards */}
                    {!loading && !error && reviews.length > 0 && (
                        <div className="all-reviews-list">
                            {reviews.map((review) => {
                                const client = review.clientId || {};
                                const image = getProfileImage(client.profileImage);

                                return (
                                    <article
                                        className="freelancer-review-card"
                                        key={review._id}
                                    >
                                        <div className="review-card-header">
                                            <div className="review-client-info">
                                                {image ? (
                                                    <img
                                                        src={image}
                                                        alt={client.name || "Client"}
                                                        className="review-client-image"
                                                    />
                                                ) : (
                                                    <div className="review-client-placeholder">
                                                        {client.name?.charAt(0)?.toUpperCase() || "C"}
                                                    </div>
                                                )}

                                                <div>
                                                    <h3>{client.name || "Client"}</h3>
                                                    <span>
                                                        {formatDate(review.createdAt)}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="review-rating">
                                                <div className="review-stars">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <FiStar
                                                            key={star}
                                                            className={
                                                                star <= Number(review.rating)
                                                                    ? "filled"
                                                                    : ""
                                                            }
                                                        />
                                                    ))}
                                                </div>

                                                <span>{review.rating}/5</span>
                                            </div>
                                        </div>

                                        <div className="review-comment">
                                            <p>{review.comment}</p>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FreelancerReview;
