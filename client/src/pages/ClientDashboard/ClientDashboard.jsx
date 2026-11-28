
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  FiUser,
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
  FiClock,
} from "react-icons/fi";

import "./ClientDashboard.scss";
import NotificationBell from "../../components/NotificationBell/NotificationBell";

const ClientDashboard = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalProjects: 0,
    openProjects: 0,
    totalOrders: 0,
    completedOrders: 0,
    totalSpending: 0,
    reviewsSubmitted: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Client Dashboard Data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          "http://localhost:5000/api/clients/dashboard",
          {
            withCredentials: true,
          }
        );

        const dashboardData = response.data.data;

        setStats(dashboardData.stats);
        setRecentOrders(dashboardData.recentOrders || []);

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

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const dashboardCards = [
    {
      title: "Total Projects",
      value: stats.totalProjects,
      icon: <FiFolder />,
      color: "blue",
    },
    {
      title: "Open Projects",
      value: stats.openProjects,
      icon: <FiFileText />,
      color: "purple",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: <FiShoppingBag />,
      color: "orange",
    },
    {
      title: "Completed Orders",
      value: stats.completedOrders,
      icon: <FiCheckCircle />,
      color: "green",
    },
    {
      title: "Total Spending",
      value: formatCurrency(stats.totalSpending),
      icon: <FiDollarSign />,
      color: "red",
    },
    {
      title: "Reviews Submitted",
      value: stats.reviewsSubmitted,
      icon: <FiStar />,
      color: "yellow",
    },
  ];

  return (
    <div className="client-dashboard">

      {/* Header */}
      <div className="client-header">
        <div className="client-header-info">
          <h1>Client Dashboard</h1>
          <p>
            Welcome Client! Manage your projects, freelancers and orders
            from here.
          </p>
        </div>

        <div className="client-header-actions">
          {/* <NotificationBell /> */}
          <button
            type="button"
            className="my-profile-btn"
            onClick={() => navigate("/client-profile")}
          >
            <FiUser />
            My Profile
          </button>

          <button
            type="button"
            className="post-project-btn"
            onClick={() => navigate("/post-project")}
          >
            <FiPlus />
            Post a Project
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="dashboard-message">
          Loading dashboard...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Dashboard Statistics */}
          <div className="client-stats-section">
            <h2>Dashboard Overview</h2>

            <div className="client-stats-grid">
              {dashboardCards.map((card, index) => (
                <div className="client-stat-card" key={index}>
                  <div className={`stat-icon ${card.color}`}>
                    {card.icon}
                  </div>

                  <div className="stat-info">
                    <p>{card.title}</p>
                    <h3>{card.value}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="client-recent-orders">
            <div className="section-heading">
              <h2>Recent Orders</h2>

              <button
                type="button"
                onClick={() => navigate("/orders")}
              >
                View All
              </button>
            </div>

            {recentOrders.length === 0 ? (
              <div className="empty-orders">
                <FiPackage />
                <p>You haven't placed any orders yet.</p>
              </div>
            ) : (
              <div className="recent-orders-table">
                <table>
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Freelancer</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Order Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order._id}>
                        <td>
                          {order.serviceId?.title || "Service unavailable"}
                        </td>

                        <td>
                          {order.freelancerId?.name || "Freelancer unavailable"}
                        </td>

                        <td>
                          {formatCurrency(order.amount)}
                        </td>

                        <td>
                          <span
                            className={`order-status ${order.status
                              ?.toLowerCase()
                              .replace(/\s+/g, "-")}`}
                          >
                            {order.status}
                          </span>
                        </td>

                        <td>
                          {formatDate(order.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Quick Actions */}
      <div className="client-content">
        <h2>Quick Actions</h2>

        <div className="client-cards">

          <div className="client-card">
            <div className="card-icon">
              <FiFileText />
            </div>

            <div className="card-content">
              <h3>Post Projects</h3>
              <p>
                Create and publish new projects to find suitable freelancers.
              </p>

              <button onClick={() => navigate("/post-project")}>
                Post Project
              </button>
            </div>
          </div>

          <div className="client-card">
            <div className="card-icon">
              <FiFolder />
            </div>

            <div className="card-content">
              <h3>My Projects</h3>
              <p>
                View all your posted projects, update project details,
                and delete projects when needed.
              </p>

              <button onClick={() => navigate("/my-projects")}>
                Manage Projects
              </button>
            </div>
          </div>

          <div className="client-card">
            <div className="card-icon">
              <FiUsers />
            </div>

            <div className="card-content">
              <h3>Find Freelancers</h3>
              <p>
                Browse freelancers and find the right person for your project.
              </p>

              <button onClick={() => navigate("/marketplace")}>
                Find Freelancers
              </button>
            </div>
          </div>

          <div className="client-card">
            <div className="card-icon">
              <FiPackage />
            </div>

            <div className="card-content">
              <h3>Manage Orders</h3>
              <p>
                Track your active and completed orders in one place.
              </p>

              <button onClick={() => navigate("/orders")}>
                View Orders
              </button>
            </div>
          </div>

          <div className="client-card">
            <div className="card-icon">
              <FiMessageCircle />
            </div>

            <div className="card-content">
              <h3>Messages</h3>
              <p>
                Communicate with freelancers about your projects and orders.
              </p>

              <button onClick={() => navigate("/messages")}>
                View Messages
              </button>
            </div>
          </div>

          <div className="client-card">
            <div className="card-icon">
              <FiStar />
            </div>

            <div className="card-content">
              <h3>Reviews</h3>
              <p>
                Review completed orders and share your experience.
              </p>

              <button onClick={() => navigate("/orders")}>
                View Orders
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;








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
