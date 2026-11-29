
// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   FiUser,
//   FiPlus,
//   FiBriefcase,
//   FiClipboard,
//   FiPackage,
//   FiMessageCircle,
//   FiStar,
//   FiDollarSign,
//   FiTrendingUp,
//   FiCheckCircle,
//   FiClock,
//   FiActivity,
// } from "react-icons/fi";

// import request from "../../utils/request.utils";
// import "./FreelancerDashboard.scss";
// import NotificationBell from "../../components/NotificationBell/NotificationBell";


// const FreelancerDashboard = () => {
//   const navigate = useNavigate();

//   const [dashboardData, setDashboardData] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [reviews, setReviews] = useState([]);
//   const [reviewsLoading, setReviewsLoading] = useState(true);
//   const [reviewsError, setReviewsError] = useState("");

//   useEffect(() => {
//     const fetchDashboardData = async () => {
//       try {
//         const role = localStorage.getItem("role");

//         if (role !== "Freelancer") {
//           setError("Only freelancers can access this dashboard.");
//           return;
//         }

//         const response = await request.get(
//           "/freelancers/dashboard/stats"
//         );

//         setDashboardData(response.data.data);
//         // Fetch reviews for the logged-in freelancer
//         try {
//           const savedUser = JSON.parse(
//             localStorage.getItem("currentUser") || "null"
//           );

//           const freelancerId = savedUser?._id || savedUser?.id;

//           if (!freelancerId) {
//             throw new Error("Freelancer ID not found.");
//           }

//           const reviewResponse = await request.get(
//             `/reviews/${freelancerId}`
//           );

//           setReviews(reviewResponse.data?.data || []);

//         } catch (reviewErr) {
//           console.error("Reviews error:", reviewErr);

//           setReviewsError(
//             reviewErr.response?.data?.message ||
//             "Unable to load reviews."
//           );
//         } finally {
//           setReviewsLoading(false);
//         }
//       } catch (err) {
//         console.error("Dashboard error:", err);

//         setError(
//           err.response?.data?.message ||
//             "Unable to load dashboard information."
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchDashboardData();
//   }, []);

//   const savedUser = localStorage.getItem("currentUser");

//   let freelancerName = "Freelancer";

//   try {
//     if (savedUser) {
//       const user = JSON.parse(savedUser);
//       freelancerName = user.name || user.firstName || "Freelancer";
//     }
//   } catch {
//     freelancerName = "Freelancer";
//   }

//   const stats = dashboardData?.stats || {};
//   const profile = dashboardData?.profile || {};
//   const recentOrders = dashboardData?.recentOrders || [];

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0,
//     }).format(amount || 0);
//   };

//   const getStatusClass = (status) => {
//     return String(status || "Pending")
//       .toLowerCase()
//       .replace(/[^a-z0-9]+/g, "-");
//   };

//   return (
//     <div className="freelancer-dashboard">

//       {/* Dashboard Header */}
//       <div className="freelancer-header">
//         <div className="freelancer-welcome">
//           <h1>Welcome back, {freelancerName}!</h1>
//           <p>
//             Here's an overview of your freelance business.
//             Manage your services, projects, orders and clients from here.
//           </p>
//         </div>

//         <div className="freelancer-header-actions">
//           {/* <NotificationBell /> */}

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

//       {loading ? (
//         <div className="dashboard-loading">
//           <p>Loading your dashboard...</p>
//         </div>
//       ) : error ? (
//         <div className="dashboard-error">
//           <p>{error}</p>
//         </div>
//       ) : (
//         <>
//           {/* Overview Statistics */}
//           <section className="dashboard-overview">
//             <h2>Dashboard Overview</h2>

//             <div className="overview-cards">

//               {/* Active Services */}
//               <div className="overview-card">
//                 <div className="overview-icon green">
//                   <FiBriefcase />
//                 </div>

//                 <div className="overview-details">
//                   <p>Active Services</p>
//                   <h3>{stats.activeServices ?? 0}</h3>
//                 </div>
//               </div>

//               {/* Total Orders */}
//               <div className="overview-card">
//                 <div className="overview-icon blue">
//                   <FiPackage />
//                 </div>

//                 <div className="overview-details">
//                   <p>Total Orders</p>
//                   <h3>{stats.totalOrders ?? 0}</h3>
//                 </div>
//               </div>

//               {/* Earnings */}
//               <div className="overview-card">
//                 <div className="overview-icon orange">
//                   <FiDollarSign />
//                 </div>

//                 <div className="overview-details">
//                   <p>Total Earnings</p>
//                   <h3>{formatCurrency(stats.totalEarnings)}</h3>
//                 </div>
//               </div>

//               {/* Average Rating */}
//               <div className="overview-card">
//                 <div className="overview-icon yellow">
//                   <FiStar />
//                 </div>

//                 <div className="overview-details">
//                   <p>Average Rating</p>

//                   <h3>
//                     {stats.totalReviews > 0
//                       ? `${stats.averageRating} / 5`
//                       : "No ratings"}
//                   </h3>

//                   {stats.totalReviews > 0 && (
//                     <span>
//                       {stats.totalReviews} review
//                       {stats.totalReviews !== 1 ? "s" : ""}
//                     </span>
//                   )}
//                 </div>
//               </div>

//             </div>
//           </section>

//           {/* Profile Completion */}
//           <section className="profile-completion-card">
//             <div className="profile-completion-header">
//               <div>
//                 <h2>Complete Your Profile</h2>
//                 <p>
//                   A complete profile helps clients learn more about you.
//                 </p>
//               </div>

//               <div className="profile-completion-percentage">
//                 {profile.profileCompletion ?? 0}%
//               </div>
//             </div>

//             <div className="profile-progress-track">
//               <div
//                 className="profile-progress-fill"
//                 style={{
//                   width: `${profile.profileCompletion ?? 0}%`,
//                 }}
//               />
//             </div>

//             <p className="profile-completion-info">
//               {profile.completedFields ?? 0} of{" "}
//               {profile.totalFields ?? 9} profile sections completed
//             </p>

//             <button
//               type="button"
//               className="complete-profile-btn"
//               onClick={() => navigate("/freelancer-profile")}
//             >
//               Complete Profile
//             </button>
//           </section>

//           {/* Quick Actions */}
//           <section className="freelancer-content">
//             <h2>Quick Actions</h2>

//             <div className="freelancer-cards">

//               {/* My Services */}
//               <div className="freelancer-card">
//                 <div className="card-icon">
//                   <FiBriefcase />
//                 </div>

//                 <div className="card-content">
//                   <h3>My Services</h3>
//                   <p>
//                     Create, edit and manage the services you offer
//                     to clients.
//                   </p>

//                   <button
//                     type="button"
//                     onClick={() => navigate("/freelancer-services")}
//                   >
//                     Manage Services
//                   </button>
//                 </div>
//               </div>

//               {/* View Projects */}
//               <div className="freelancer-card">
//                 <div className="card-icon">
//                   <FiClipboard />
//                 </div>

//                 <div className="card-content">
//                   <h3>View Projects</h3>
//                   <p>
//                     Browse available projects and find opportunities
//                     that match your skills.
//                   </p>

//                   <button
//                     type="button"
//                     onClick={() => navigate("/available-projects")}
//                   >
//                     View Projects
//                   </button>
//                 </div>
//               </div>

//               {/* My Orders */}
//               <div className="freelancer-card">
//                 <div className="card-icon">
//                   <FiPackage />
//                 </div>

//                 <div className="card-content">
//                   <h3>My Orders</h3>
//                   <p>
//                     View orders assigned to you, check their status,
//                     and track completed work.
//                   </p>

//                   <button
//                     type="button"
//                     onClick={() => navigate("/freelancer-orders")}
//                   >
//                     View My Orders
//                   </button>
//                 </div>
//               </div>

//               {/* Messages */}
//               <div className="freelancer-card">
//                 <div className="card-icon">
//                   <FiMessageCircle />
//                 </div>

//                 <div className="card-content">
//                   <h3>Messages</h3>
//                   <p>
//                     Communicate with clients about projects and
//                     ongoing orders.
//                   </p>

//                   <button
//                     type="button"
//                     onClick={() => navigate("/messages")}
//                   >
//                     View Messages
//                   </button>
//                 </div>
//               </div>

//               {/* Reviews */}
//               <div className="freelancer-card">
//                 <div className="card-icon">
//                   <FiStar />
//                 </div>

//                 <div className="card-content">
//                   <h3>Reviews</h3>
//                   <p>
//                     Check client reviews and monitor your service
//                     performance.
//                   </p>

//                   <button
//                     type="button"
//                     onClick={() => navigate("/freelancer-reviews")}
//                   >
//                     View Reviews
//                   </button>
//                 </div>
//               </div>

//             </div>
//           </section>

//           {/* Client Reviews */}
//           <section className="freelancer-reviews-section">
//             <div className="freelancer-reviews-header">
//               <div>
//                 <h2>Client Reviews</h2>
//                 <p>See what clients say about your work.</p>
//               </div>

//               <div className="reviews-summary">
//                 <FiStar />
//                 <strong>
//                   {stats.totalReviews > 0
//                     ? `${stats.averageRating} / 5`
//                     : "No ratings"}
//                 </strong>
//                 <span>
//                   ({reviews.length} review{reviews.length !== 1 ? "s" : ""})
//                 </span>
//               </div>
//             </div>

//             {reviewsLoading ? (
//               <div className="reviews-empty">
//                 <p>Loading reviews...</p>
//               </div>
//             ) : reviewsError ? (
//               <div className="reviews-empty">
//                 <p>{reviewsError}</p>
//               </div>
//             ) : reviews.length === 0 ? (
//               <div className="reviews-empty">
//                 <FiStar />
//                 <h3>No Reviews Yet</h3>
//                 <p>
//                   Reviews submitted by your clients will appear here.
//                 </p>
//               </div>
//             ) : (
//               <div className="freelancer-reviews-list">
//                 {reviews.map((review) => (
//                   <article
//                     className="freelancer-review-card"
//                     key={review._id}
//                   >
//                     <div className="freelancer-review-top">
//                       <div className="review-client-info">
//                         {review.clientId?.profileImage ? (
//                           <img
//                             src={
//                               review.clientId.profileImage.startsWith("http")
//                                 ? review.clientId.profileImage
//                                 : `http://localhost:5000${review.clientId.profileImage}`
//                             }
//                             alt={review.clientId?.name || "Client"}
//                             className="review-client-image"
//                           />
//                         ) : (
//                           <div className="review-client-placeholder">
//                             <FiUser />
//                           </div>
//                         )}

//                         <div>
//                           <h3>
//                             {review.clientId?.name || "Client"}
//                           </h3>

//                           <span>
//                             {review.createdAt
//                               ? new Date(review.createdAt).toLocaleDateString(
//                                   "en-IN",
//                                   {
//                                     day: "numeric",
//                                     month: "short",
//                                     year: "numeric",
//                                   }
//                                 )
//                               : "Date unavailable"}
//                           </span>
//                         </div>
//                       </div>

//                       <div className="review-rating-display">
//                         {[1, 2, 3, 4, 5].map((star) => (
//                           <FiStar
//                             key={star}
//                             className={
//                               star <= review.rating ? "filled" : ""
//                             }
//                           />
//                         ))}

//                         <strong>{review.rating}/5</strong>
//                       </div>
//                     </div>

//                     <p className="freelancer-review-comment">
//                       {review.comment}
//                     </p>
//                   </article>
//                 ))}
//               </div>
//             )}
//           </section>

//           {/* Recent Orders */}
//           <section className="recent-orders-section">
//             <div className="recent-orders-header">
//               <div>
//                 <h2>Recent Orders</h2>
//                 <p>Latest orders assigned to you.</p>
//               </div>

//               <button
//                 type="button"
//                 className="view-all-orders-btn"
//                 onClick={() => navigate("/freelancer-orders")}
//               >
//                 View All Orders
//               </button>
//             </div>

//             {recentOrders.length === 0 ? (
//               <div className="recent-orders-empty">
//                 <FiPackage />
//                 <h3>No Orders Yet</h3>
//                 <p>Your recent orders will appear here.</p>
//               </div>
//             ) : (
//               <div className="recent-orders-list">
//                 {recentOrders.map((order) => (
//                   <div
//                     className="recent-order-item"
//                     key={order._id}
//                   >
//                     <div className="recent-order-icon">
//                       <FiPackage />
//                     </div>

//                     <div className="recent-order-info">
//                       <h3>
//                         {order.serviceId?.title || "Service Order"}
//                       </h3>

//                       <p>
//                         Client:{" "}
//                         {order.clientId?.name || "Client"}
//                       </p>

//                       <span>
//                         {order.createdAt
//                           ? new Date(order.createdAt).toLocaleDateString()
//                           : order.orderDate
//                           ? new Date(order.orderDate).toLocaleDateString()
//                           : "Date unavailable"}
//                       </span>
//                     </div>

//                     <div className="recent-order-right">
//                       <strong>
//                         {formatCurrency(order.amount)}
//                       </strong>

//                       <span
//                         className={`recent-order-status status-${getStatusClass(
//                           order.status
//                         )}`}
//                       >
//                         {order.status}
//                       </span>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </section>

//           {/* Completed Orders Summary */}
//           <section className="completed-orders-summary">
//             <div className="completed-orders-icon">
//               <FiCheckCircle />
//             </div>

//             <div>
//               <h3>Completed Orders</h3>
//               <p>
//                 You have successfully completed{" "}
//                 <strong>{stats.completedOrders ?? 0}</strong>{" "}
//                 order{stats.completedOrders !== 1 ? "s" : ""}.
//               </p>
//             </div>
//           </section>

//         </>
//       )}
//     </div>
//   );
// };

// export default FreelancerDashboard;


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
  FiCheckCircle,
  FiArrowRight,
  FiClock,
  FiTrendingUp,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./FreelancerDashboard.scss";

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

        const response = await request.get("/freelancers/dashboard/stats");
        setDashboardData(response.data.data);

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
            reviewErr.response?.data?.message || "Unable to load reviews."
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

  // const stats = dashboardData?.stats || {};
  // const profile = dashboardData?.profile || {};
  // const recentOrders = dashboardData?.recentOrders || [];
  const stats = dashboardData?.stats || {};
  const profile = dashboardData?.profile || {};
  const recentOrders = dashboardData?.recentOrders || [];

  const monthlyEarnings = dashboardData?.monthlyEarnings || [];
  const bestPerformingServices =
    dashboardData?.bestPerformingServices || [];

  // Current month's earnings
  const currentDate = new Date();
  const currentMonthEarnings =
    monthlyEarnings.find(
      (item) =>
        item.month === currentDate.getMonth() + 1 &&
        item.year === currentDate.getFullYear()
    )?.earnings || 0;

  // Last 6 months for the mini chart
  const recentMonthlyEarnings = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - (5 - index),
      1
    );

    const monthData = monthlyEarnings.find(
      (item) =>
        item.month === date.getMonth() + 1 &&
        item.year === date.getFullYear()
    );

    return {
      label: date.toLocaleDateString("en-IN", { month: "short" }),
      earnings: monthData?.earnings || 0,
    };
  });

  const maxMonthlyEarnings = Math.max(
    ...recentMonthlyEarnings.map((item) => item.earnings),
    1
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const getStatusClass = (status) =>
    String(status || "Pending")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");

  const getImageUrl = (image) => {
    if (!image) return "";
    if (image.startsWith("http://") || image.startsWith("https://")) {
      return image;
    }
    return `http://localhost:5000${image.startsWith("/") ? "" : "/"}${image}`;
  };

  const quickActions = [
    {
      title: "My Services",
      description: "Create, edit and manage the services you offer.",
      icon: <FiBriefcase />,
      button: "Manage Services",
      path: "/freelancer-services",
    },
    {
      title: "Available Projects",
      description: "Explore projects that match your skills and interests.",
      icon: <FiClipboard />,
      button: "View Projects",
      path: "/available-projects",
    },
    {
      title: "My Orders",
      description: "Track assigned orders and manage your deliveries.",
      icon: <FiPackage />,
      button: "View Orders",
      path: "/freelancer-orders",
    },
    {
      title: "Messages",
      description: "Stay connected with clients and discuss requirements.",
      icon: <FiMessageCircle />,
      button: "Open Messages",
      path: "/messages",
    },
    {
      title: "Reviews",
      description: "Read client feedback and monitor your reputation.",
      icon: <FiStar />,
      button: "View Reviews",
      path: "/freelancer-reviews",
    },
  ];

  return (
    <main className="freelancer-dashboard">

      {loading ? (
        <div className="dashboard-state">
          <div className="dashboard-loader" />
          <p>Loading your dashboard...</p>
        </div>
      ) : error ? (
        <div className="dashboard-state dashboard-error">
          <FiUser />
          <h3>Unable to open dashboard</h3>
          <p>{error}</p>
        </div>
      ) : (
        <>
          {/* WELCOME HEADER */}
          <section className="dashboard-welcome">
            <div className="welcome-decoration welcome-circle-one" />
            <div className="welcome-decoration welcome-circle-two" />

            <div className="welcome-content">
              <span className="welcome-eyebrow">
                FREELANCER WORKSPACE
              </span>

              <h1>Welcome back, {freelancerName}!</h1>

              <p>
                Here's what's happening with your freelance business.
                Manage your services, orders and client relationships
                from one place.
              </p>

              <div className="welcome-actions">
                <button
                  type="button"
                  className="dashboard-primary-btn"
                  onClick={() => navigate("/freelancer-services")}
                >
                  <FiPlus />
                  Create Service
                </button>

                <button
                  type="button"
                  className="dashboard-outline-btn"
                  onClick={() => navigate("/freelancer-profile")}
                >
                  <FiUser />
                  My Profile
                </button>
              </div>
            </div>

            <div className="welcome-side-note">
              <div className="welcome-side-icon">
                <FiTrendingUp />
              </div>
              <div>
                <strong>Keep growing!</strong>
                <span>Build your profile and showcase your skills.</span>
              </div>
            </div>
          </section>

          {/* OVERVIEW STATISTICS */}
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <span className="dashboard-eyebrow">YOUR PERFORMANCE</span>
                <h2>Dashboard Overview</h2>
                <p>A quick look at your freelance activity.</p>
              </div>
            </div>

            <div className="overview-cards">
              <div className="overview-card">
                <div className="overview-card-top">
                  <div className="overview-icon green">
                    <FiBriefcase />
                  </div>
                  <span className="overview-label">SERVICES</span>
                </div>
                <h3>{stats.activeServices ?? 0}</h3>
                <p>Active Services</p>
              </div>

              <div className="overview-card">
                <div className="overview-card-top">
                  <div className="overview-icon blue">
                    <FiPackage />
                  </div>
                  <span className="overview-label">ORDERS</span>
                </div>
                <h3>{stats.totalOrders ?? 0}</h3>
                <p>Total Orders</p>
              </div>

              <div className="overview-card">
                <div className="overview-card-top">
                  <div className="overview-icon orange">
                    <FiDollarSign />
                  </div>
                  <span className="overview-label">EARNINGS</span>
                </div>
                <h3>{formatCurrency(stats.totalEarnings)}</h3>
                <p>Total Earnings</p>
              </div>

              <div className="overview-card">
                <div className="overview-card-top">
                  <div className="overview-icon yellow">
                    <FiStar />
                  </div>
                  <span className="overview-label">RATING</span>
                </div>
                <h3>
                  {stats.totalReviews > 0
                    ? `${stats.averageRating} / 5`
                    : "—"}
                </h3>
                <p>
                  {stats.totalReviews > 0
                    ? `${stats.totalReviews} client reviews`
                    : "No ratings yet"}
                </p>
              </div>
            </div>
          </section>

          {/* PROFILE COMPLETION */}
          <section className="profile-completion-card">
            <div className="profile-completion-main">
              <div className="profile-completion-icon">
                <FiUser />
              </div>

              <div className="profile-completion-text">
                <span className="dashboard-eyebrow">PROFILE STRENGTH</span>
                <h2>Complete Your Profile</h2>
                <p>
                  A detailed profile helps clients understand your
                  experience, skills and services.
                </p>
              </div>
            </div>

            <div className="profile-completion-progress">
              <div className="profile-progress-heading">
                <span>Profile completion</span>
                <strong>{profile.profileCompletion ?? 0}%</strong>
              </div>

              <div className="profile-progress-track">
                <div
                  className="profile-progress-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, Number(profile.profileCompletion) || 0)
                    )}%`,
                  }}
                />
              </div>

              <p>
                {profile.completedFields ?? 0} of{" "}
                {profile.totalFields ?? 9} profile sections completed
              </p>

              <button
                type="button"
                className="profile-complete-link"
                onClick={() => navigate("/freelancer-profile")}
              >
                Complete profile <FiArrowRight />
              </button>
            </div>
          </section>

          {/* EARNINGS AND PERFORMANCE */}
          <section className="dashboard-section earnings-section">
            <div className="dashboard-section-heading">
              <div>
                <span className="dashboard-eyebrow">FINANCIAL OVERVIEW</span>
                <h2>Earnings & Performance</h2>
                <p>Track your payments, monthly income and top services.</p>
              </div>
            </div>

            <div className="freelancer-cards earnings-cards">

              {/* PENDING PAYMENTS CARD */}
              <article className="freelancer-card earnings-card">
                <div className="quick-card-icon earnings-pending-icon">
                  <FiClock />
                </div>

                <div className="quick-card-content">
                  <h3>Pending Payments</h3>
                  <h2 className="earnings-card-amount">
                    {formatCurrency(stats.pendingPayments)}
                  </h2>
                  <p>
                    Payments currently awaiting confirmation.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/freelancer-orders")}
                  >
                    View Orders <FiArrowRight />
                  </button>
                </div>
              </article>

              {/* MONTHLY EARNINGS CARD */}
              <article className="freelancer-card earnings-card monthly-earnings-card">
                <div className="quick-card-icon earnings-monthly-icon">
                  <FiTrendingUp />
                </div>

                <div className="quick-card-content">
                  <h3>Monthly Earnings</h3>

                  <h2 className="earnings-card-amount">
                    {formatCurrency(currentMonthEarnings)}
                  </h2>

                  <p>
                    Earnings for{" "}
                    {currentDate.toLocaleDateString("en-IN", {
                      month: "long",
                      year: "numeric",
                    })}
                  </p>

                  <div className="mini-earnings-chart">
                    {recentMonthlyEarnings.map((item, index) => (
                      <div className="mini-chart-column" key={index}>
                        <div className="mini-chart-bar-wrapper">
                          <div
                            className="mini-chart-bar"
                            style={{
                              height: `${item.earnings > 0
                                  ? Math.max(
                                    (item.earnings / maxMonthlyEarnings) * 100,
                                    5
                                  )
                                  : 0
                                }%`,
                            }}
                            title={formatCurrency(item.earnings)}
                          />
                        </div>

                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>

                  <small className="earnings-chart-caption">
                    Last 6 months
                  </small>
                </div>
              </article>

              {/* BEST PERFORMING SERVICES CARD */}
              <article className="freelancer-card earnings-card best-services-card">
                <div className="quick-card-icon earnings-services-icon">
                  <FiBriefcase />
                </div>

                <div className="quick-card-content">
                  <h3>Best Performing Services</h3>

                  {bestPerformingServices.length === 0 ? (
                    <p>
                      Your top-performing services will appear here after completing
                      orders.
                    </p>
                  ) : (
                    <div className="best-services-list">
                      {bestPerformingServices.slice(0, 3).map((service) => (
                        <div
                          className="best-service-item"
                          key={service.serviceId}
                        >
                          <div className="best-service-info">
                            <strong>{service.serviceTitle}</strong>
                            <span>
                              {service.completedOrders} completed order
                              {service.completedOrders !== 1 ? "s" : ""}
                            </span>
                          </div>

                          <strong className="best-service-amount">
                            {formatCurrency(service.completedOrderValue)}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => navigate("/freelancer-services")}
                  >
                    View Services <FiArrowRight />
                  </button>
                </div>
              </article>

            </div>
          </section>

          {/* QUICK ACTIONS */}
          <section className="dashboard-section quick-actions-section">
            <div className="dashboard-section-heading">
              <div>
                <span className="dashboard-eyebrow">WORKSPACE</span>
                <h2>Quick Actions</h2>
                <p>Everything you need to manage your freelance work.</p>
              </div>
            </div>

            <div className="freelancer-cards">
              {quickActions.map((action) => (
                <article className="freelancer-card" key={action.title}>
                  <div className="quick-card-icon">
                    {action.icon}
                  </div>

                  <div className="quick-card-content">
                    <h3>{action.title}</h3>
                    <p>{action.description}</p>

                    <button
                      type="button"
                      onClick={() => navigate(action.path)}
                    >
                      {action.button}
                      <FiArrowRight />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* ORDERS AND REVIEWS */}
          <section className="dashboard-bottom-grid">

            {/* RECENT ORDERS */}
            <div className="dashboard-panel recent-orders-section">
              <div className="panel-heading">
                <div>
                  <span className="dashboard-eyebrow">ORDER ACTIVITY</span>
                  <h2>Recent Orders</h2>
                  <p>Keep track of your latest work.</p>
                </div>

                <button
                  type="button"
                  className="panel-link"
                  onClick={() => navigate("/freelancer-orders")}
                >
                  View All <FiArrowRight />
                </button>
              </div>

              {recentOrders.length === 0 ? (
                <div className="dashboard-empty">
                  <div className="empty-icon">
                    <FiPackage />
                  </div>
                  <h3>No Orders Yet</h3>
                  <p>Your recent orders will appear here.</p>
                </div>
              ) : (
                <div className="recent-orders-list">
                  {recentOrders.map((order) => (
                    <article className="recent-order-item" key={order._id}>
                      <div className="recent-order-icon">
                        <FiPackage />
                      </div>

                      <div className="recent-order-info">
                        <h3>{order.serviceId?.title || "Service Order"}</h3>
                        <p>
                          Client: {order.clientId?.name || "Client"}
                        </p>
                        <span>
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )
                            : order.orderDate
                              ? new Date(order.orderDate).toLocaleDateString(
                                "en-IN"
                              )
                              : "Date unavailable"}
                        </span>
                      </div>

                      <div className="recent-order-right">
                        <strong>{formatCurrency(order.amount)}</strong>
                        <span
                          className={`recent-order-status status-${getStatusClass(
                            order.status
                          )}`}
                        >
                          {order.status || "Pending"}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* CLIENT REVIEWS */}
            <div className="dashboard-panel freelancer-reviews-section">
              <div className="panel-heading">
                <div>
                  <span className="dashboard-eyebrow">CLIENT FEEDBACK</span>
                  <h2>Client Reviews</h2>
                  <p>What clients say about your work.</p>
                </div>

                <button
                  type="button"
                  className="panel-link"
                  onClick={() => navigate("/freelancer-reviews")}
                >
                  View All <FiArrowRight />
                </button>
              </div>

              <div className="review-overall-rating">
                <div className="rating-big-icon">
                  <FiStar />
                </div>
                <div>
                  <strong>
                    {stats.totalReviews > 0
                      ? `${stats.averageRating} / 5`
                      : "No ratings"}
                  </strong>
                  <span>
                    {stats.totalReviews || 0} total reviews
                  </span>
                </div>
              </div>

              {reviewsLoading ? (
                <div className="dashboard-empty">
                  <p>Loading reviews...</p>
                </div>
              ) : reviewsError ? (
                <div className="dashboard-empty">
                  <p>{reviewsError}</p>
                </div>
              ) : reviews.length === 0 ? (
                <div className="dashboard-empty">
                  <div className="empty-icon">
                    <FiStar />
                  </div>
                  <h3>No Reviews Yet</h3>
                  <p>Client feedback will appear here after a review is submitted.</p>
                </div>
              ) : (
                <div className="freelancer-reviews-list">
                  {reviews.slice(0, 3).map((review) => (
                    <article
                      className="freelancer-review-card"
                      key={review._id}
                    >
                      <div className="freelancer-review-top">
                        <div className="review-client-info">
                          {review.clientId?.profileImage ? (
                            <img
                              src={getImageUrl(review.clientId.profileImage)}
                              alt={review.clientId?.name || "Client"}
                              className="review-client-image"
                            />
                          ) : (
                            <div className="review-client-placeholder">
                              <FiUser />
                            </div>
                          )}

                          <div>
                            <h3>{review.clientId?.name || "Client"}</h3>
                            <span>
                              {review.createdAt
                                ? new Date(
                                  review.createdAt
                                ).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })
                                : "Date unavailable"}
                            </span>
                          </div>
                        </div>

                        <div className="review-rating-display">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <FiStar
                              key={star}
                              className={
                                star <= Number(review.rating) ? "filled" : ""
                              }
                            />
                          ))}
                        </div>
                      </div>

                      <p className="freelancer-review-comment">
                        {review.comment}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* COMPLETED ORDERS SUMMARY */}
          <section className="completed-orders-summary">
            <div className="completed-orders-icon">
              <FiCheckCircle />
            </div>

            <div className="completed-orders-text">
              <h3>Keep up the great work!</h3>
              <p>
                You have successfully completed{" "}
                <strong>{stats.completedOrders ?? 0}</strong>{" "}
                order{stats.completedOrders !== 1 ? "s" : ""}.
              </p>
            </div>

            <div className="completed-orders-count">
              <span>Completed</span>
              <strong>{stats.completedOrders ?? 0}</strong>
            </div>
          </section>
        </>
      )}
    </main>
  );
};

export default FreelancerDashboard;
