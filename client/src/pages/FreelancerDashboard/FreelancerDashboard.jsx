
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUser,
  FiPlus,
  FiBriefcase,
  FiClipboard,
  FiPackage,
  FiMessageCircle,
  FiStar,
  FiDollarSign,
  FiTrendingUp,
  FiCheckCircle,
  FiClock,
  FiActivity,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./FreelancerDashboard.scss";
import NotificationBell from "../../components/NotificationBell/NotificationBell";


const FreelancerDashboard = () => {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const role = localStorage.getItem("role");

        if (role !== "Freelancer") {
          setError("Only freelancers can access this dashboard.");
          return;
        }

        const response = await request.get(
          "/freelancers/dashboard/stats"
        );

        setDashboardData(response.data.data);
        // Fetch reviews for the logged-in freelancer
        try {
          const savedUser = JSON.parse(
            localStorage.getItem("currentUser") || "null"
          );

          const freelancerId = savedUser?._id || savedUser?.id;

          if (!freelancerId) {
            throw new Error("Freelancer ID not found.");
          }

          const reviewResponse = await request.get(
            `/reviews/${freelancerId}`
          );

          setReviews(reviewResponse.data?.data || []);

        } catch (reviewErr) {
          console.error("Reviews error:", reviewErr);

          setReviewsError(
            reviewErr.response?.data?.message ||
            "Unable to load reviews."
          );
        } finally {
          setReviewsLoading(false);
        }
      } catch (err) {
        console.error("Dashboard error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load dashboard information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const savedUser = localStorage.getItem("currentUser");

  let freelancerName = "Freelancer";

  try {
    if (savedUser) {
      const user = JSON.parse(savedUser);
      freelancerName = user.name || user.firstName || "Freelancer";
    }
  } catch {
    freelancerName = "Freelancer";
  }

  const stats = dashboardData?.stats || {};
  const profile = dashboardData?.profile || {};
  const recentOrders = dashboardData?.recentOrders || [];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const getStatusClass = (status) => {
    return String(status || "Pending")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
  };

  return (
    <div className="freelancer-dashboard">

      {/* Dashboard Header */}
      <div className="freelancer-header">
        <div className="freelancer-welcome">
          <h1>Welcome back, {freelancerName}!</h1>
          <p>
            Here's an overview of your freelance business.
            Manage your services, projects, orders and clients from here.
          </p>
        </div>

        <div className="freelancer-header-actions">
          {/* <NotificationBell /> */}

          <button
            type="button"
            className="my-profile-btn"
            onClick={() => navigate("/freelancer-profile")}
          >
            <FiUser />
            My Profile
          </button>

          <button
            type="button"
            className="create-service-btn"
            onClick={() => navigate("/freelancer-services")}
          >
            <FiPlus />
            Create Service
          </button>
        </div>
      </div>

      {loading ? (
        <div className="dashboard-loading">
          <p>Loading your dashboard...</p>
        </div>
      ) : error ? (
        <div className="dashboard-error">
          <p>{error}</p>
        </div>
      ) : (
        <>
          {/* Overview Statistics */}
          <section className="dashboard-overview">
            <h2>Dashboard Overview</h2>

            <div className="overview-cards">

              {/* Active Services */}
              <div className="overview-card">
                <div className="overview-icon green">
                  <FiBriefcase />
                </div>

                <div className="overview-details">
                  <p>Active Services</p>
                  <h3>{stats.activeServices ?? 0}</h3>
                </div>
              </div>

              {/* Total Orders */}
              <div className="overview-card">
                <div className="overview-icon blue">
                  <FiPackage />
                </div>

                <div className="overview-details">
                  <p>Total Orders</p>
                  <h3>{stats.totalOrders ?? 0}</h3>
                </div>
              </div>

              {/* Earnings */}
              <div className="overview-card">
                <div className="overview-icon orange">
                  <FiDollarSign />
                </div>

                <div className="overview-details">
                  <p>Total Earnings</p>
                  <h3>{formatCurrency(stats.totalEarnings)}</h3>
                </div>
              </div>

              {/* Average Rating */}
              <div className="overview-card">
                <div className="overview-icon yellow">
                  <FiStar />
                </div>

                <div className="overview-details">
                  <p>Average Rating</p>

                  <h3>
                    {stats.totalReviews > 0
                      ? `${stats.averageRating} / 5`
                      : "No ratings"}
                  </h3>

                  {stats.totalReviews > 0 && (
                    <span>
                      {stats.totalReviews} review
                      {stats.totalReviews !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </div>

            </div>
          </section>

          {/* Profile Completion */}
          <section className="profile-completion-card">
            <div className="profile-completion-header">
              <div>
                <h2>Complete Your Profile</h2>
                <p>
                  A complete profile helps clients learn more about you.
                </p>
              </div>

              <div className="profile-completion-percentage">
                {profile.profileCompletion ?? 0}%
              </div>
            </div>

            <div className="profile-progress-track">
              <div
                className="profile-progress-fill"
                style={{
                  width: `${profile.profileCompletion ?? 0}%`,
                }}
              />
            </div>

            <p className="profile-completion-info">
              {profile.completedFields ?? 0} of{" "}
              {profile.totalFields ?? 9} profile sections completed
            </p>

            <button
              type="button"
              className="complete-profile-btn"
              onClick={() => navigate("/freelancer-profile")}
            >
              Complete Profile
            </button>
          </section>

          {/* Quick Actions */}
          <section className="freelancer-content">
            <h2>Quick Actions</h2>

            <div className="freelancer-cards">

              {/* My Services */}
              <div className="freelancer-card">
                <div className="card-icon">
                  <FiBriefcase />
                </div>

                <div className="card-content">
                  <h3>My Services</h3>
                  <p>
                    Create, edit and manage the services you offer
                    to clients.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/freelancer-services")}
                  >
                    Manage Services
                  </button>
                </div>
              </div>

              {/* View Projects */}
              <div className="freelancer-card">
                <div className="card-icon">
                  <FiClipboard />
                </div>

                <div className="card-content">
                  <h3>View Projects</h3>
                  <p>
                    Browse available projects and find opportunities
                    that match your skills.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/available-projects")}
                  >
                    View Projects
                  </button>
                </div>
              </div>

              {/* My Orders */}
              <div className="freelancer-card">
                <div className="card-icon">
                  <FiPackage />
                </div>

                <div className="card-content">
                  <h3>My Orders</h3>
                  <p>
                    View orders assigned to you, check their status,
                    and track completed work.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/freelancer-orders")}
                  >
                    View My Orders
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="freelancer-card">
                <div className="card-icon">
                  <FiMessageCircle />
                </div>

                <div className="card-content">
                  <h3>Messages</h3>
                  <p>
                    Communicate with clients about projects and
                    ongoing orders.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/messages")}
                  >
                    View Messages
                  </button>
                </div>
              </div>

              {/* Reviews */}
              <div className="freelancer-card">
                <div className="card-icon">
                  <FiStar />
                </div>

                <div className="card-content">
                  <h3>Reviews</h3>
                  <p>
                    Check client reviews and monitor your service
                    performance.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/freelancer-reviews")}
                  >
                    View Reviews
                  </button>
                </div>
              </div>

            </div>
          </section>

          {/* Client Reviews */}
          <section className="freelancer-reviews-section">
            <div className="freelancer-reviews-header">
              <div>
                <h2>Client Reviews</h2>
                <p>See what clients say about your work.</p>
              </div>

              <div className="reviews-summary">
                <FiStar />
                <strong>
                  {stats.totalReviews > 0
                    ? `${stats.averageRating} / 5`
                    : "No ratings"}
                </strong>
                <span>
                  ({reviews.length} review{reviews.length !== 1 ? "s" : ""})
                </span>
              </div>
            </div>

            {reviewsLoading ? (
              <div className="reviews-empty">
                <p>Loading reviews...</p>
              </div>
            ) : reviewsError ? (
              <div className="reviews-empty">
                <p>{reviewsError}</p>
              </div>
            ) : reviews.length === 0 ? (
              <div className="reviews-empty">
                <FiStar />
                <h3>No Reviews Yet</h3>
                <p>
                  Reviews submitted by your clients will appear here.
                </p>
              </div>
            ) : (
              <div className="freelancer-reviews-list">
                {reviews.map((review) => (
                  <article
                    className="freelancer-review-card"
                    key={review._id}
                  >
                    <div className="freelancer-review-top">
                      <div className="review-client-info">
                        {review.clientId?.profileImage ? (
                          <img
                            src={
                              review.clientId.profileImage.startsWith("http")
                                ? review.clientId.profileImage
                                : `http://localhost:5000${review.clientId.profileImage}`
                            }
                            alt={review.clientId?.name || "Client"}
                            className="review-client-image"
                          />
                        ) : (
                          <div className="review-client-placeholder">
                            <FiUser />
                          </div>
                        )}

                        <div>
                          <h3>
                            {review.clientId?.name || "Client"}
                          </h3>

                          <span>
                            {review.createdAt
                              ? new Date(review.createdAt).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )
                              : "Date unavailable"}
                          </span>
                        </div>
                      </div>

                      <div className="review-rating-display">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <FiStar
                            key={star}
                            className={
                              star <= review.rating ? "filled" : ""
                            }
                          />
                        ))}

                        <strong>{review.rating}/5</strong>
                      </div>
                    </div>

                    <p className="freelancer-review-comment">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Recent Orders */}
          <section className="recent-orders-section">
            <div className="recent-orders-header">
              <div>
                <h2>Recent Orders</h2>
                <p>Latest orders assigned to you.</p>
              </div>

              <button
                type="button"
                className="view-all-orders-btn"
                onClick={() => navigate("/freelancer-orders")}
              >
                View All Orders
              </button>
            </div>

            {recentOrders.length === 0 ? (
              <div className="recent-orders-empty">
                <FiPackage />
                <h3>No Orders Yet</h3>
                <p>Your recent orders will appear here.</p>
              </div>
            ) : (
              <div className="recent-orders-list">
                {recentOrders.map((order) => (
                  <div
                    className="recent-order-item"
                    key={order._id}
                  >
                    <div className="recent-order-icon">
                      <FiPackage />
                    </div>

                    <div className="recent-order-info">
                      <h3>
                        {order.serviceId?.title || "Service Order"}
                      </h3>

                      <p>
                        Client:{" "}
                        {order.clientId?.name || "Client"}
                      </p>

                      <span>
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString()
                          : order.orderDate
                          ? new Date(order.orderDate).toLocaleDateString()
                          : "Date unavailable"}
                      </span>
                    </div>

                    <div className="recent-order-right">
                      <strong>
                        {formatCurrency(order.amount)}
                      </strong>

                      <span
                        className={`recent-order-status status-${getStatusClass(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Completed Orders Summary */}
          <section className="completed-orders-summary">
            <div className="completed-orders-icon">
              <FiCheckCircle />
            </div>

            <div>
              <h3>Completed Orders</h3>
              <p>
                You have successfully completed{" "}
                <strong>{stats.completedOrders ?? 0}</strong>{" "}
                order{stats.completedOrders !== 1 ? "s" : ""}.
              </p>
            </div>
          </section>

        </>
      )}
    </div>
  );
};

export default FreelancerDashboard;




// import React from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   FiUser,
//   FiPlus,
//   FiBriefcase,
//   FiClipboard,
//   FiPackage,
//   FiMessageCircle,
//   FiStar,
// } from "react-icons/fi";

// import "./FreelancerDashboard.scss";

// const FreelancerDashboard = () => {
//   const navigate = useNavigate();

//   return (
//     <div className="freelancer-dashboard">

//       {/* Header */}
//       <div className="freelancer-header">
//         <div>
//           <h1>Freelancer Dashboard</h1>
//           <p>
//             Welcome Freelancer! Manage your services, projects,
//             orders and clients from here.
//           </p>
//         </div>

//         <div className="freelancer-header-actions">
//           <button
//             type="button"
//             className="my-profile-btn"
//             onClick={() => navigate("/freelancer-profile")}
//           >
//             <FiUser />
//             My Profile
//           </button>

//           <button
//             type="button"
//             className="create-service-btn"
//             onClick={() => navigate("/freelancer-services")}
//           >
//             <FiPlus />
//             Create Service
//           </button>
//         </div>
//       </div>

//       {/* Dashboard Content */}
//       <div className="freelancer-content">
//         <h2>Quick Actions</h2>

//         <div className="freelancer-cards">

//           {/* My Services */}
//           <div className="freelancer-card">
//             <div className="card-icon">
//               <FiBriefcase />
//             </div>

//             <div className="card-content">
//               <h3>My Services</h3>
//               <p>
//                 Create, edit and manage the services you offer
//                 to clients.
//               </p>

//               <button
//                 type="button"
//                 onClick={() => navigate("/freelancer-services")}
//               >
//                 Manage Services
//               </button>
//             </div>
//           </div>

//           {/* View Projects */}
//           <div className="freelancer-card">
//             <div className="card-icon">
//               <FiClipboard />
//             </div>

//             <div className="card-content">
//               <h3>View Projects</h3>
//               <p>
//                 Browse available projects and find opportunities
//                 that match your skills.
//               </p>

//               <button
//                 type="button"
//                 onClick={() => navigate("/available-projects")}
//               >
//                 View Projects
//               </button>
//             </div>
//           </div>

//           {/* My Services
//           <div className="freelancer-card">
//             <div className="card-icon">
//               <FiPackage />
//             </div>

//             <div className="card-content">
//               <h3>Manage Services</h3>
//               <p>
//                 Create, edit and manage the services you offer
//                 to clients.
//               </p>

//               <button
//                 type="button"
//                 onClick={() => navigate("/orders")}
//               >
//                 View Services
//               </button>
//             </div>
//           </div> */}

          
//           {/* My Orders */}
//           <div className="freelancer-card">
//             <div className="card-icon">
//               <FiPackage />
//             </div>

//             <div className="card-content">
//               <h3>My Orders</h3>
//               <p>
//                 View orders assigned to you, check their status,
//                 and track completed work.
//               </p>

//               <button
//                 type="button"
//                 onClick={() => navigate("/freelancer-orders")}
//               >
//                 View My Orders
//               </button>
//             </div>
//           </div>



//           {/* Messages */}
//           <div className="freelancer-card">
//             <div className="card-icon">
//               <FiMessageCircle />
//             </div>

//             <div className="card-content">
//               <h3>Messages</h3>
//               <p>
//                 Communicate with clients about projects and
//                 ongoing orders.
//               </p>

//               <button
//                 type="button"
//                 onClick={() => navigate("/messages")}
//               >
//                 View Messages
//               </button>
//             </div>
//           </div>

//           {/* Reviews */}
//           <div className="freelancer-card">
//             <div className="card-icon">
//               <FiStar />
//             </div>

//             <div className="card-content">
//               <h3>Reviews</h3>
//               <p>
//                 Check client reviews and monitor your service
//                 performance.
//               </p>

//               <button
//                 type="button"
//                 onClick={() => navigate("/orders")}
//               >
//                 View Orders
//               </button>
//             </div>
//           </div>

//         </div>
//       </div>
//     </div>
//   );
// };

// export default FreelancerDashboard;
