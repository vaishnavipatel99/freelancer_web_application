
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import {
  FiStar,
  FiRefreshCw,
  FiSearch,
  FiEyeOff,
  FiCheckCircle,
  FiAlertCircle,
  FiMessageSquare,
  FiArrowLeft,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./AdminReviews.scss";

const AdminReviews = () => {
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  // const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  // ==========================================
  // FETCH ALL REVIEWS
  // ==========================================

  const fetchReviews = async () => {
    try {
      setLoading(true);
      // setError("");

      const response = await request.get("/reviews/admin/all");

      setReviews(
        Array.isArray(response.data?.data)
          ? response.data.data
          : []
      );
    } catch (err) {
      console.error("Unable to fetch reviews:", err);

      toast.error(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to load reviews. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  // ==========================================
  // UPDATE REVIEW STATUS
  // ==========================================

  // const updateStatus = async (reviewId, status) => {
  //   const action =
  //     status === "Hidden" ? "hide" : "activate";

  //   const confirmed = window.confirm(
  //     `Are you sure you want to ${action} this review?`
  //   );

  //   if (!confirmed) return;

  //   try {
  //     setUpdatingId(reviewId);

  //     const response = await request.patch(
  //       `/reviews/admin/${reviewId}/status`,
  //       { status }
  //     );

  //     const updatedReview = response.data?.data;

  //     if (updatedReview) {
  //       setReviews((previousReviews) =>
  //         previousReviews.map((review) =>
  //           review._id === reviewId
  //             ? updatedReview
  //             : review
  //         )
  //       );
  //     } else {
  //       await fetchReviews();
  //     }
  //   } catch (err) {
  //     console.error("Unable to update review:", err);

  //     toast.error(
  //       err.response?.data?.message ||
  //       err.response?.data?.error ||
  //       "Unable to update review status."
  //     );
  //   } finally {
  //     setUpdatingId(null);
  //   }
  // };

  const updateStatus = (reviewId, status) => {
    const action = status === "Hidden" ? "hide" : "activate";

    toast(
      `${status === "Hidden" ? "Hide" : "Activate"} this review?`,
      {
        description:
          status === "Hidden"
            ? "Are you sure you want to hide this review? It will no longer be visible to users."
            : "Are you sure you want to make this review active? It will become visible to users again.",

        duration: Infinity,

        style: {
          background: status === "Hidden" ? "#FEF2F2" : "#F0FDF4",
          border: status === "Hidden"
            ? "1px solid #FCA5A5"
            : "1px solid #86EFAC",
          color: status === "Hidden" ? "#991B1B" : "#166534",
          borderRadius: "12px",
          padding: "16px",
        },

        action: {
          label: "Confirm",
          onClick: async () => {
            try {
              setUpdatingId(reviewId);

              const response = await request.patch(
                `/reviews/admin/${reviewId}/status`,
                { status }
              );

              const updatedReview = response.data?.data;

              if (updatedReview) {
                setReviews((previousReviews) =>
                  previousReviews.map((review) =>
                    review._id === reviewId
                      ? updatedReview
                      : review
                  )
                );
              } else {
                await fetchReviews();
              }

              toast.success(
                status === "Hidden"
                  ? "Review hidden successfully."
                  : "Review activated successfully.",
                {
                  style: {
                    background: "#DCFCE7",
                    border: "1px solid #86EFAC",
                    color: "#166534",
                  },
                }
              );
            } catch (err) {
              console.error("Unable to update review:", err);

              toast.error(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to update review status."
              );
            } finally {
              setUpdatingId(null);
            }
          },
        },

        cancel: {
          label: "Cancel",
          onClick: () => { },
        },
      }
    );
  };
  // ==========================================
  // REVIEW STATISTICS
  // ==========================================

  const totalReviews = reviews.length;

  const activeReviews = reviews.filter(
    (review) => review.status === "Active"
  ).length;

  const hiddenReviews = reviews.filter(
    (review) => review.status === "Hidden"
  ).length;

  const reportedReviews = reviews.filter(
    (review) => review.status === "Reported"
  ).length;

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredReviews = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return reviews.filter((review) => {
      const clientName =
        review.clientId?.name || "";

      const freelancerName =
        review.freelancerId?.name || "";

      const comment = review.comment || "";

      const matchesSearch =
        clientName.toLowerCase().includes(searchText) ||
        freelancerName.toLowerCase().includes(searchText) ||
        comment.toLowerCase().includes(searchText);

      const matchesStatus =
        filterStatus === "All" ||
        review.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [reviews, search, filterStatus]);

  // ==========================================
  // HELPER FUNCTIONS
  // ==========================================

  const getImageUrl = (image) => {
    if (!image) return "";

    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    return `http://localhost:5000/${image.replace(/^\/+/, "")}`;
  };

  const getInitial = (name) => {
    return name?.charAt(0)?.toUpperCase() || "?";
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <FiStar
        key={index}
        className={
          index < Number(rating)
            ? "filled"
            : ""
        }
      />
    ));
  };

  return (
    <div className="admin-reviews-page">

      {/* PAGE HEADER */}
      <header className="admin-reviews-header">
        <div className="admin-reviews-header-content">
          <button
            type="button"
            className="reviews-back-button"
            onClick={() => navigate("/admin-dashboard")}
          >
            <FiArrowLeft />
            Back to Dashboard
          </button>

          <h1>Manage Reviews</h1>

          <p>
            View client feedback, monitor ratings and
            moderate inappropriate reviews across Skillora.
          </p>
        </div>

        <button
          type="button"
          className="reviews-refresh-button"
          onClick={fetchReviews}
          disabled={loading}
        >
          <FiRefreshCw
            className={loading ? "reviews-refresh-spinning" : ""}
          />
          Refresh
        </button>
      </header>

      {/* STATISTICS */}

      <section className="reviews-overview">

        <div className="reviews-section-heading">
          <div>
            <h2>Review Overview</h2>
            <p>Summary of all submitted client reviews.</p>
          </div>
        </div>

        <div className="reviews-stats-grid">

          <div className="reviews-stat-card">
            <div className="reviews-stat-icon">
              <FiMessageSquare />
            </div>
            <div>
              <p>Total Reviews</p>
              <h3>{loading ? "—" : totalReviews}</h3>
            </div>
          </div>

          <div className="reviews-stat-card">
            <div className="reviews-stat-icon active-icon">
              <FiCheckCircle />
            </div>
            <div>
              <p>Active Reviews</p>
              <h3>{loading ? "—" : activeReviews}</h3>
            </div>
          </div>

          <div className="reviews-stat-card">
            <div className="reviews-stat-icon hidden-icon">
              <FiEyeOff />
            </div>
            <div>
              <p>Hidden Reviews</p>
              <h3>{loading ? "—" : hiddenReviews}</h3>
            </div>
          </div>

          <div className="reviews-stat-card">
            <div className="reviews-stat-icon reported-icon">
              <FiAlertCircle />
            </div>
            <div>
              <p>Reported Reviews</p>
              <h3>{loading ? "—" : reportedReviews}</h3>
            </div>
          </div>

        </div>
      </section>

      {/* REVIEWS LIST */}

      <section className="reviews-content">

        <div className="reviews-section-heading">
          <div>
            <h2>All Client Reviews</h2>
            <p>
              Review feedback and manage its visibility.
            </p>
          </div>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="reviews-toolbar">

          <div className="reviews-search">
            <FiSearch />
            <input
              type="text"
              placeholder="Search client, freelancer or comment..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="reviews-filter"
          >
            <option value="All">All Reviews</option>
            <option value="Active">Active</option>
            <option value="Hidden">Hidden</option>
            <option value="Reported">Reported</option>
          </select>

        </div>

        {/* LOADING */}

        {loading ? (
          <div className="reviews-message">
            <FiRefreshCw className="spinning" />
            <p>Loading reviews...</p>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="reviews-message">
            <FiMessageSquare />
            <h3>No reviews found</h3>
            <p>
              {search || filterStatus !== "All"
                ? "Try changing your search or filter."
                : "There are no reviews submitted yet."}
            </p>
          </div>
        ) : (

          <div className="admin-review-list">

            {filteredReviews.map((review) => {

              const clientName =
                review.clientId?.name || "Unknown Client";

              const freelancerName =
                review.freelancerId?.name || "Unknown Freelancer";

              const clientImage = getImageUrl(
                review.clientId?.profileImage
              );

              const freelancerImage = getImageUrl(
                review.freelancerId?.profileImage
              );

              return (
                <article
                  className="admin-review-card"
                  key={review._id}
                >

                  {/* REVIEW TOP */}

                  <div className="admin-review-top">

                    <div className="admin-review-people">

                      <div className="review-person">

                        {clientImage ? (
                          <img
                            src={clientImage}
                            alt={clientName}
                          />
                        ) : (
                          <div className="review-avatar">
                            {getInitial(clientName)}
                          </div>
                        )}

                        <div>
                          <span>Client</span>
                          <h4>{clientName}</h4>
                        </div>

                      </div>

                      <span className="review-arrow">→</span>

                      <div className="review-person">

                        {freelancerImage ? (
                          <img
                            src={freelancerImage}
                            alt={freelancerName}
                          />
                        ) : (
                          <div className="review-avatar freelancer-avatar">
                            {getInitial(freelancerName)}
                          </div>
                        )}

                        <div>
                          <span>Freelancer</span>
                          <h4>{freelancerName}</h4>
                        </div>

                      </div>

                    </div>

                    <span
                      className={`review-status ${(
                        review.status || "Active"
                      ).toLowerCase()}`}
                    >
                      {review.status || "Active"}
                    </span>

                  </div>

                  {/* REVIEW DETAILS */}

                  <div className="admin-review-details">

                    <div className="admin-review-rating">
                      <div className="review-stars">
                        {renderStars(review.rating)}
                      </div>

                      <strong>
                        {review.rating}/5
                      </strong>
                    </div>

                    <span className="admin-review-date">
                      {formatDate(review.createdAt)}
                    </span>

                  </div>

                  <p className="admin-review-comment">
                    {review.comment}
                  </p>

                  {/* REVIEW ACTIONS */}

                  <div className="admin-review-actions">

                    {review.status === "Active" ? (
                      <button
                        type="button"
                        className="hide-review-btn"
                        disabled={updatingId === review._id}
                        onClick={() =>
                          updateStatus(review._id, "Hidden")
                        }
                      >
                        <FiEyeOff />
                        {updatingId === review._id
                          ? "Updating..."
                          : "Hide Review"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="activate-review-btn"
                        disabled={updatingId === review._id}
                        onClick={() =>
                          updateStatus(review._id, "Active")
                        }
                      >
                        <FiCheckCircle />
                        {updatingId === review._id
                          ? "Updating..."
                          : "Make Active"}
                      </button>
                    )}

                  </div>

                </article>
              );
            })}

          </div>
        )}

      </section>
    </div>
  );
};

export default AdminReviews;
