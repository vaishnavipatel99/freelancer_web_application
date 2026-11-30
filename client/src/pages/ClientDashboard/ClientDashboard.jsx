
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUser,
  FiUserCheck,
  FiFileText,
  FiUsers,
  FiPackage,
  FiMessageCircle,
  FiStar,
  FiPlus,
  FiFolder,
  FiShoppingBag,
  FiCheckCircle,
  FiDollarSign,
  FiArrowRight,
  FiClock,
  FiTrendingUp,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./ClientDashboard.scss";

const ClientDashboard = () => {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await request.get("/clients/dashboard");

        setDashboardData(response.data?.data || {});
      } catch (err) {
        console.error("Client Dashboard Error:", err);

        setError(
          err.response?.data?.message ||
          "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Logged-in client name
  const savedUser = localStorage.getItem("currentUser");
  let clientName = "Client";

  try {
    if (savedUser) {
      const user = JSON.parse(savedUser);
      clientName = user.name || user.firstName || "Client";
    }
  } catch {
    clientName = "Client";
  }

  const stats = dashboardData?.stats || {};
  const recentOrders = dashboardData?.recentOrders || [];
  

  // Client Profile Completion
  const profileCompletion = Math.min(
    100,
    Math.max(0, Number(dashboardData?.profile?.profileCompletion) || 0)
  );

  const completedFields =
    Number(dashboardData?.profile?.completedFields) || 0;

  const totalFields =
    Number(dashboardData?.profile?.totalFields) || 4;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) =>
    String(status || "Pending")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");

  const dashboardCards = [
    {
      title: "Total Projects",
      value: stats.totalProjects ?? 0,
      description: "Projects created",
      icon: <FiFolder />,
      color: "blue",
    },
    {
      title: "Open Projects",
      value: stats.openProjects ?? 0,
      description: "Looking for freelancers",
      icon: <FiFileText />,
      color: "purple",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders ?? 0,
      description: "Orders placed",
      icon: <FiShoppingBag />,
      color: "orange",
    },
    {
      title: "Completed Orders",
      value: stats.completedOrders ?? 0,
      description: "Successfully completed",
      icon: <FiCheckCircle />,
      color: "green",
    },
  ];

  const quickActions = [
    {
      title: "Post a Project",
      description:
        "Publish a project and find freelancers who match your requirements.",
      icon: <FiFileText />,
      button: "Post Project",
      path: "/post-project",
    },
    {
      title: "My Projects",
      description:
        "Manage your posted projects, update details and track progress.",
      icon: <FiFolder />,
      button: "Manage Projects",
      path: "/my-projects",
    },
    {
      title: "Find Freelancers",
      description:
        "Explore freelancer profiles and find the right talent for your work.",
      icon: <FiUsers />,
      button: "Explore Freelancers",
      path: "/marketplace",
    },
    {
      title: "My Orders",
      description:
        "Track your orders, payments and completed services.",
      icon: <FiPackage />,
      button: "View Orders",
      path: "/my-orders",
    },
    {
      title: "Messages",
      description:
        "Connect with freelancers and discuss project requirements.",
      icon: <FiMessageCircle />,
      button: "Open Messages",
      path: "/messages",
    },
    {
      title: "Reviews",
      description:
        "Review completed work and see your submitted feedback.",
      icon: <FiStar />,
      button: "View Reviews",
      path: "/client-reviews",
    },
  ];

  return (
    <main className="client-dashboard">

      {loading ? (
        <div className="client-dashboard-state">
          <div className="client-dashboard-loader" />
          <p>Loading your dashboard...</p>
        </div>
      ) : error ? (
        <div className="client-dashboard-state client-dashboard-error">
          <FiUser />
          <h3>Unable to open dashboard</h3>
          <p>{error}</p>
        </div>
      ) : (
        <>
          {/* WELCOME HEADER */}
          <section className="client-dashboard-welcome">
            <div className="client-welcome-decoration client-welcome-circle-one" />
            <div className="client-welcome-decoration client-welcome-circle-two" />

            <div className="client-welcome-content">
              <span className="client-welcome-eyebrow">
                CLIENT WORKSPACE
              </span>

              <h1>Welcome back, {clientName}!</h1>

              <p>
                Here's what's happening with your projects.
                Find talent, manage orders and keep your work moving
                forward from one place.
              </p>

              <div className="client-welcome-actions">
                <button
                  type="button"
                  className="client-dashboard-primary-btn"
                  onClick={() => navigate("/post-project")}
                >
                  <FiPlus />
                  Post a Project
                </button>

                <button
                  type="button"
                  className="client-dashboard-outline-btn"
                  onClick={() => navigate("/marketplace")}
                >
                  <FiUsers />
                  Find Freelancers
                </button>
              </div>
            </div>

            <div className="client-welcome-side-note">
              <div className="client-welcome-side-icon">
                <FiTrendingUp />
              </div>

              <div>
                <strong>Let's get things done!</strong>
                <span>
                  Find skilled freelancers and bring your ideas to life.
                </span>
              </div>
            </div>
          </section>

          {/* OVERVIEW STATISTICS */}
          <section className="client-dashboard-section">
            <div className="client-dashboard-section-heading">
              <div>
                <span className="client-dashboard-eyebrow">
                  YOUR ACTIVITY
                </span>
                <h2>Dashboard Overview</h2>
                <p>A quick look at your projects and orders.</p>
              </div>
            </div>

            <div className="client-overview-cards">
              {dashboardCards.map((card) => (
                <article
                  className="client-overview-card"
                  key={card.title}
                >
                  <div className="client-overview-card-top">
                    <div className={`client-overview-icon ${card.color}`}>
                      {card.icon}
                    </div>

                    <span className="client-overview-label">
                      {card.title.toUpperCase()}
                    </span>
                  </div>

                  <h3>{card.value}</h3>
                  <p>{card.description}</p>
                </article>
              ))}
            </div>
          </section>

          {/* PROFILE COMPLETION */}
          <section className="client-dashboard-section client-profile-completion-section">
            <div className="client-profile-completion-card">

              <div className="client-profile-completion-left">
                <div className="client-profile-completion-icon">
                  <FiUserCheck />
                </div>

                <div className="client-profile-completion-info">
                  <span className="client-dashboard-eyebrow">
                    PROFILE STRENGTH
                  </span>

                  <h2>Complete Your Profile</h2>

                  <p>
                    Complete your profile to help freelancers understand
                    your requirements and build trust.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/client-profile")}
                  >
                    Complete Profile <FiArrowRight />
                  </button>
                </div>
              </div>

              <div className="client-profile-completion-right">
                <div className="client-profile-percentage">
                  <strong>{profileCompletion}%</strong>
                  <span>Completed</span>
                </div>

                <div className="client-profile-progress-track">
                  <div
                    className="client-profile-progress-fill"
                    style={{ width: `${profileCompletion}%` }}
                  />
                </div>

                <p>
                  <strong>{completedFields}</strong> of{" "}
                  <strong>{totalFields}</strong> profile sections completed
                </p>
              </div>

            </div>
          </section>

          {/* SPENDING AND ACCOUNT ACTIVITY */}
          <section className="client-dashboard-section client-financial-section">
            <div className="client-dashboard-section-heading">
              <div>
                <span className="client-dashboard-eyebrow">
                  FINANCIAL OVERVIEW
                </span>
                <h2>Spending & Activity</h2>
                <p>Review your spending and overall marketplace activity.</p>
              </div>
            </div>

            <div className="client-financial-cards">

              {/* TOTAL SPENDING */}
              <article className="client-financial-card client-spending-card">
                <div className="client-quick-card-icon client-spending-icon">
                  <FiDollarSign />
                </div>

                <div className="client-quick-card-content">
                  <h3>Total Spending</h3>

                  <h2 className="client-financial-amount">
                    {formatCurrency(stats.totalSpending)}
                  </h2>

                  <p>Total amount spent on your orders.</p>

                  <button
                    type="button"
                    onClick={() => navigate("/my-orders")}
                  >
                    View Orders <FiArrowRight />
                  </button>
                </div>
              </article>

              {/* ORDER ACTIVITY */}
              <article className="client-financial-card">
                <div className="client-quick-card-icon client-orders-icon">
                  <FiPackage />
                </div>

                <div className="client-quick-card-content">
                  <h3>Order Activity</h3>

                  <div className="client-order-activity">
                    <div className="client-activity-row">
                      <span>Total Orders</span>
                      <strong>{stats.totalOrders ?? 0}</strong>
                    </div>

                    <div className="client-activity-row">
                      <span>Completed Orders</span>
                      <strong className="client-activity-completed">
                        {stats.completedOrders ?? 0}
                      </strong>
                    </div>

                    <div className="client-activity-row">
                      <span>Reviews Submitted</span>
                      <strong>{stats.reviewsSubmitted ?? 0}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("/my-orders")}
                  >
                    Manage Orders <FiArrowRight />
                  </button>
                </div>
              </article>

              {/* PROJECT ACTIVITY */}
              <article className="client-financial-card">
                <div className="client-quick-card-icon client-projects-icon">
                  <FiFolder />
                </div>

                <div className="client-quick-card-content">
                  <h3>Project Activity</h3>

                  <div className="client-project-activity">
                    <div className="client-project-activity-count">
                      <strong>{stats.totalProjects ?? 0}</strong>
                      <span>Total Projects</span>
                    </div>

                    <div className="client-project-activity-count">
                      <strong>{stats.openProjects ?? 0}</strong>
                      <span>Open Projects</span>
                    </div>
                  </div>

                  <p>
                    Keep track of your posted projects and find the right
                    freelancer.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/my-projects")}
                  >
                    View Projects <FiArrowRight />
                  </button>
                </div>
              </article>
            </div>
          </section>

          {/* QUICK ACTIONS */}
          <section className="client-dashboard-section client-quick-actions-section">
            <div className="client-dashboard-section-heading">
              <div>
                <span className="client-dashboard-eyebrow">
                  YOUR WORKSPACE
                </span>
                <h2>Quick Actions</h2>
                <p>Everything you need to manage your work.</p>
              </div>
            </div>

            <div className="client-quick-action-cards">
              {quickActions.map((action) => (
                <article
                  className="client-quick-action-card"
                  key={action.title}
                >
                  <div className="client-quick-card-icon">
                    {action.icon}
                  </div>

                  <div className="client-quick-card-content">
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

          {/* RECENT ORDERS */}
          <section className="client-dashboard-panel client-recent-orders">
            <div className="client-panel-heading">
              <div>
                <span className="client-dashboard-eyebrow">
                  ORDER ACTIVITY
                </span>
                <h2>Recent Orders</h2>
                <p>Keep track of your latest purchases.</p>
              </div>

              <button
                type="button"
                className="client-panel-link"
                onClick={() => navigate("/my-orders")}
              >
                View All <FiArrowRight />
              </button>
            </div>

            {recentOrders.length === 0 ? (
              <div className="client-dashboard-empty">
                <div className="client-empty-icon">
                  <FiPackage />
                </div>

                <h3>No Orders Yet</h3>
                <p>
                  Your recent orders will appear here after you purchase
                  a service.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/marketplace")}
                >
                  Explore Freelancers <FiArrowRight />
                </button>
              </div>
            ) : (
              <div className="client-recent-orders-list">
                {recentOrders.map((order) => (
                  <article
                    className="client-recent-order-item"
                    key={order._id}
                  >
                    <div className="client-recent-order-icon">
                      <FiPackage />
                    </div>

                    <div className="client-recent-order-info">
                      <h3>
                        {order.serviceId?.title || "Service Order"}
                      </h3>

                      <p>
                        Freelancer:{" "}
                        {order.freelancerId?.name || "Freelancer"}
                      </p>

                      <span>
                        {formatDate(order.createdAt || order.orderDate)}
                      </span>
                    </div>

                    <div className="client-recent-order-right">
                      <strong>{formatCurrency(order.amount)}</strong>

                      <span
                        className={`client-recent-order-status status-${getStatusClass(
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
          </section>

          {/* COMPLETED ORDERS SUMMARY */}
          <section className="client-completed-orders-summary">
            <div className="client-completed-orders-icon">
              <FiCheckCircle />
            </div>

            <div className="client-completed-orders-text">
              <h3>Project Progress</h3>

              <p>
                You have successfully completed{" "}
                <strong>{stats.completedOrders ?? 0}</strong>{" "}
                order{stats.completedOrders !== 1 ? "s" : ""}.
                Keep your projects moving forward!
              </p>
            </div>

            <div className="client-completed-orders-count">
              <span>Completed</span>
              <strong>{stats.completedOrders ?? 0}</strong>
            </div>
          </section>
        </>
      )}
    </main>
  );
};

export default ClientDashboard;




// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";

// import {
//   FiUser,
//   FiFileText,
//   FiUsers,
//   FiPackage,
//   FiMessageCircle,
//   FiStar,
//   FiPlus,
//   FiFolder,
//   FiShoppingBag,
//   FiCheckCircle,
//   FiDollarSign,
//   FiClock,
// } from "react-icons/fi";

// import "./ClientDashboard.scss";
// import NotificationBell from "../../components/NotificationBell/NotificationBell";

// const ClientDashboard = () => {
//   const navigate = useNavigate();

//   const [stats, setStats] = useState({
//     totalProjects: 0,
//     openProjects: 0,
//     totalOrders: 0,
//     completedOrders: 0,
//     totalSpending: 0,
//     reviewsSubmitted: 0,
//   });

//   const [recentOrders, setRecentOrders] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   // Fetch Client Dashboard Data
//   useEffect(() => {
//     const fetchDashboardData = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await axios.get(
//           "http://localhost:5000/api/clients/dashboard",
//           {
//             withCredentials: true,
//           }
//         );

//         const dashboardData = response.data.data;

//         setStats(dashboardData.stats);
//         setRecentOrders(dashboardData.recentOrders || []);

//       } catch (err) {
//         console.error("Client Dashboard Error:", err);

//         setError(
//           err.response?.data?.message ||
//           "Failed to load dashboard data."
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchDashboardData();
//   }, []);

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0,
//     }).format(amount || 0);
//   };

//   const formatDate = (date) => {
//     if (!date) return "-";

//     return new Date(date).toLocaleDateString("en-IN", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//   };

//   const dashboardCards = [
//     {
//       title: "Total Projects",
//       value: stats.totalProjects,
//       icon: <FiFolder />,
//       color: "blue",
//     },
//     {
//       title: "Open Projects",
//       value: stats.openProjects,
//       icon: <FiFileText />,
//       color: "purple",
//     },
//     {
//       title: "Total Orders",
//       value: stats.totalOrders,
//       icon: <FiShoppingBag />,
//       color: "orange",
//     },
//     {
//       title: "Completed Orders",
//       value: stats.completedOrders,
//       icon: <FiCheckCircle />,
//       color: "green",
//     },
//     {
//       title: "Total Spending",
//       value: formatCurrency(stats.totalSpending),
//       icon: <FiDollarSign />,
//       color: "red",
//     },
//     {
//       title: "Reviews Submitted",
//       value: stats.reviewsSubmitted,
//       icon: <FiStar />,
//       color: "yellow",
//     },
//   ];

//   return (
//     <div className="client-dashboard">

//       {/* Header */}
//       <div className="client-header">
//         <div className="client-header-info">
//           <h1>Client Dashboard</h1>
//           <p>
//             Welcome Client! Manage your projects, freelancers and orders
//             from here.
//           </p>
//         </div>

//         <div className="client-header-actions">
//           {/* <NotificationBell /> */}
//           <button
//             type="button"
//             className="my-profile-btn"
//             onClick={() => navigate("/client-profile")}
//           >
//             <FiUser />
//             My Profile
//           </button>

//           <button
//             type="button"
//             className="post-project-btn"
//             onClick={() => navigate("/post-project")}
//           >
//             <FiPlus />
//             Post a Project
//           </button>
//         </div>
//       </div>

//       {/* Loading */}
//       {loading && (
//         <div className="dashboard-message">
//           Loading dashboard...
//         </div>
//       )}

//       {/* Error */}
//       {!loading && error && (
//         <div className="dashboard-error">
//           {error}
//         </div>
//       )}

//       {!loading && !error && (
//         <>
//           {/* Dashboard Statistics */}
//           <div className="client-stats-section">
//             <h2>Dashboard Overview</h2>

//             <div className="client-stats-grid">
//               {dashboardCards.map((card, index) => (
//                 <div className="client-stat-card" key={index}>
//                   <div className={`stat-icon ${card.color}`}>
//                     {card.icon}
//                   </div>

//                   <div className="stat-info">
//                     <p>{card.title}</p>
//                     <h3>{card.value}</h3>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Recent Orders */}
//           <div className="client-recent-orders">
//             <div className="section-heading">
//               <h2>Recent Orders</h2>

//               <button
//                 type="button"
//                 onClick={() => navigate("/orders")}
//               >
//                 View All
//               </button>
//             </div>

//             {recentOrders.length === 0 ? (
//               <div className="empty-orders">
//                 <FiPackage />
//                 <p>You haven't placed any orders yet.</p>
//               </div>
//             ) : (
//               <div className="recent-orders-table">
//                 <table>
//                   <thead>
//                     <tr>
//                       <th>Service</th>
//                       <th>Freelancer</th>
//                       <th>Amount</th>
//                       <th>Status</th>
//                       <th>Order Date</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {recentOrders.map((order) => (
//                       <tr key={order._id}>
//                         <td>
//                           {order.serviceId?.title || "Service unavailable"}
//                         </td>

//                         <td>
//                           {order.freelancerId?.name || "Freelancer unavailable"}
//                         </td>

//                         <td>
//                           {formatCurrency(order.amount)}
//                         </td>

//                         <td>
//                           <span
//                             className={`order-status ${order.status
//                               ?.toLowerCase()
//                               .replace(/\s+/g, "-")}`}
//                           >
//                             {order.status}
//                           </span>
//                         </td>

//                         <td>
//                           {formatDate(order.createdAt)}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>
//         </>
//       )}

//       {/* Quick Actions */}
//       <div className="client-content">
//         <h2>Quick Actions</h2>

//         <div className="client-cards">

//           <div className="client-card">
//             <div className="card-icon">
//               <FiFileText />
//             </div>

//             <div className="card-content">
//               <h3>Post Projects</h3>
//               <p>
//                 Create and publish new projects to find suitable freelancers.
//               </p>

//               <button onClick={() => navigate("/post-project")}>
//                 Post Project
//               </button>
//             </div>
//           </div>

//           <div className="client-card">
//             <div className="card-icon">
//               <FiFolder />
//             </div>

//             <div className="card-content">
//               <h3>My Projects</h3>
//               <p>
//                 View all your posted projects, update project details,
//                 and delete projects when needed.
//               </p>

//               <button onClick={() => navigate("/my-projects")}>
//                 View Projects
//               </button>
//             </div>
//           </div>

//           <div className="client-card">
//             <div className="card-icon">
//               <FiUsers />
//             </div>

//             <div className="card-content">
//               <h3>Find Freelancers</h3>
//               <p>
//                 Browse freelancers and find the right person for your project.
//               </p>

//               <button onClick={() => navigate("/marketplace")}>
//                 Find Freelancers
//               </button>
//             </div>
//           </div>

//           <div className="client-card">
//             <div className="card-icon">
//               <FiPackage />
//             </div>

//             <div className="card-content">
//               <h3>My Orders</h3>
//               <p>
//                 Track your active and completed orders in one place.
//               </p>

//               <button onClick={() => navigate("/orders")}>
//                 View Orders
//               </button>
//             </div>
//           </div>

//           <div className="client-card">
//             <div className="card-icon">
//               <FiMessageCircle />
//             </div>

//             <div className="card-content">
//               <h3>Messages</h3>
//               <p>
//                 Communicate with freelancers about your projects and orders.
//               </p>

//               <button onClick={() => navigate("/messages")}>
//                 View Messages
//               </button>
//             </div>
//           </div>

//           <div className="client-card">
//             <div className="card-icon">
//               <FiStar />
//             </div>

//             <div className="card-content">
//               <h3>Reviews</h3>
//               <p>
//                 Review completed orders and share your experience.
//               </p>

//               <button onClick={() => navigate("/orders")}>
//                 View Orders
//               </button>
//             </div>
//           </div>

//         </div>
//       </div>
//     </div>
//   );
// };

// export default ClientDashboard;








// import React from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   FiUser,
//   FiFileText,
//   FiUsers,
//   FiPackage,
//   FiMessageCircle,
//   FiStar,
//   FiPlus,
//   FiFolder,
// } from "react-icons/fi";

// import "./ClientDashboard.scss";

// const ClientDashboard = () => {
//   const navigate = useNavigate();

//   return (
//     <div className="client-dashboard">

//       {/* Header */}
//       <div className="client-header">
//         <div className="client-header-info">
//           <h1>Client Dashboard</h1>
//           <p>
//             Welcome Client! Manage your projects, freelancers and orders
//             from here.
//           </p>
//         </div>

//         <div className="client-header-actions">
//           <button
//             type="button"
//             className="my-profile-btn"
//             onClick={() => navigate("/client-profile")}
//           >
//             <FiUser />
//             My Profile
//           </button>
         


//           <button
//             type="button"
//             className="post-project-btn"
//             onClick={() => navigate("/post-project")}
//           >
//             <FiPlus />
//             Post a Project
//           </button>
//         </div>
//       </div>

      


//       {/* Dashboard Content */}
//       <div className="client-content">
//         <h2>Quick Actions</h2>

//         <div className="client-cards">

//           {/* Post Projects */}
//           <div className="client-card">
//             <div className="card-icon">
//               <FiFileText />
//             </div>

//             <div className="card-content">
//               <h3>Post Projects</h3>
//               <p>
//                 Create and publish new projects to find suitable
//                 freelancers.
//               </p>

//               <button
//                 type="button"
//                 onClick={() => navigate("/post-project")}
//               >
//                 Post Project
//               </button>
//             </div>
//           </div>
//           {/* My Projects */}
//           <div className="client-card">
//             <div className="card-icon">
//               <FiFolder />
//             </div>

//             <div className="card-content">
//               <h3>My Projects</h3>
//               <p>
//                 View all your posted projects, update project details,
//                 and delete projects when needed.
//               </p>

//               <button
//                 type="button"
//                 onClick={() => navigate("/my-projects")}
//               >
//                 Manage Projects
//               </button>
//             </div>
//           </div>

//           {/* Find Freelancers */}
//           <div className="client-card">
//             <div className="card-icon">
//               <FiUsers />
//             </div>

//             <div className="card-content">
//               <h3>Find Freelancers</h3>
//               <p>
//                 Browse freelancers and find the right person for
//                 your project.
//               </p>

//               <button
//                 type="button"
//                 onClick={() => navigate("/marketplace")}
//               >
//                 Find Freelancers
//               </button>
//             </div>
//           </div>

//           {/* Manage Orders */}
//           <div className="client-card">
//             <div className="card-icon">
//               <FiPackage />
//             </div>

//             <div className="card-content">
//               <h3>Manage Orders</h3>
//               <p>
//                 Track your active and completed orders in one place.
//               </p>

//               <button
//                 type="button"
//                 onClick={() => navigate("/orders")}
//               >
//                 View Orders
//               </button>
//             </div>
//           </div>

//           {/* Messages */}
//           <div className="client-card">
//             <div className="card-icon">
//               <FiMessageCircle />
//             </div>

//             <div className="card-content">
//               <h3>Messages</h3>
//               <p>
//                 Communicate with freelancers about your projects
//                 and orders.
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
//           <div className="client-card">
//             <div className="card-icon">
//               <FiStar />
//             </div>

//             <div className="card-content">
//               <h3>Reviews</h3>
//               <p>
//                 Review completed orders and share your experience.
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

// export default ClientDashboard;
