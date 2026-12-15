import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUsers,
  FiBriefcase,
  FiFolder,
  FiTool,
  FiPackage,
  FiFileText,
  FiCreditCard,
  FiStar,
  FiBarChart2,
  FiRefreshCw,
  FiCheckCircle,
  FiUserCheck,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./AdminDashboard.scss";
import NotificationBell from "../../components/NotificationBell/NotificationBell";


const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    clients: 0,
    freelancers: 0,
    services: 0,
    projects: 0,
    orders: 0,
    completed: 0,
    orderValue: 0,
  });
  const [loading, setLoading] = useState(true);

  const getArray = (response) => {
    const data = response?.data;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.clients)) return data.clients;
    if (Array.isArray(data?.freelancers)) return data.freelancers;
    if (Array.isArray(data?.services)) return data.services;
    if (Array.isArray(data?.projects)) return data.projects;
    if (Array.isArray(data?.orders)) return data.orders;

    return [];
  };
  
  const loadStats = async () => {
    setLoading(true);

    try {
      const response = await request.get("/dashboard/stats");

      const data = response.data?.data;

      if (!data) {
        throw new Error("Dashboard statistics were not returned.");
      }

      setStats({
        clients: data.users?.totalClients ?? 0,
        freelancers: data.users?.totalFreelancers ?? 0,
        services: data.services?.totalServices ?? 0,
        projects: data.projects?.totalProjects ?? 0,
        orders: data.orders?.totalOrders ?? 0,
        completed: data.orders?.completedOrders ?? 0,
        orderValue: data.orders?.totalOrderValue ?? 0,
      });
    } catch (error) {
      console.error(
        "Unable to load admin dashboard statistics:",
        error.response?.data || error.message
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    loadStats();
  }, []);

  const cards = [
    {
      title: "Clients",
      description: "View and manage registered clients.",
      icon: <FiUsers />,
      path: "/admin/clients",
    },
    {
      title: "Freelancers",
      description: "View and manage registered freelancers.",
      icon: <FiBriefcase />,
      path: "/admin/freelancers",
    },
    {
    title: "Freelancer Verification",
    value: "Review Pending Profiles",
    icon: <FiUserCheck />,
    path: "/admin/freelancer-verification",
    color: "purple",
  },
    {
      title: "Categories",
      description: "Add, update and remove categories.",
      icon: <FiFolder />,
      path: "/admin/categories",
    },
    {
      title: "Services",
      description: "Review freelancer services and listings.",
      icon: <FiTool />,
      path: "/admin/services",
    },
    {
      title: "Orders",
      description: "Monitor orders, clients, freelancers and statuses.",
      icon: <FiPackage />,
      path: "/admin/orders",
    },
    {
      title: "Client Projects",
      description: "Review projects posted by clients on Skillora.",
      icon: <FiFileText />,
      path: "/admin/projects",
    },
    {
      title: "Payments",
      description: "Monitor transactions, payments and refunds.",
      icon: <FiCreditCard />,
      path: "/admin/payments",
    },
    {
      title: "Reviews",
      description: "Review ratings and moderate inappropriate content.",
      icon: <FiStar />,
      path: "/admin/reviews",
    },
    // {
    //   title: "Reports & Analytics",
    //   description: "View marketplace activity and performance.",
    //   icon: <FiBarChart2 />,
    //   path: "/admin/reports",
    // },
  ];

  const statCards = [
    { label: "Total Clients", value: stats.clients, icon: <FiUsers /> },
    {
      label: "Freelancers",
      value: stats.freelancers,
      icon: <FiBriefcase />,
    },
    { label: "Services", value: stats.services, icon: <FiTool /> },
    { label: "Client Projects", value: stats.projects, icon: <FiFileText /> },
    { label: "Total Orders", value: stats.orders, icon: <FiPackage /> },
    {
      label: "Completed Orders",
      value: stats.completed,
      icon: <FiCheckCircle />,
    },
  ];

  return (
    <div className="admin-dashboard">
      {/* <div className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>
            Welcome Admin! Monitor projects, users, services and orders
            across Skillora.
          </p>
        </div>

        <button
          type="button"
          className="admin-refresh-btn"
          onClick={loadStats}
          disabled={loading}
        >
          <FiRefreshCw />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div> */}
      <div className="admin-header">
  <div>
    <h1>Admin Dashboard</h1>
    <p>
      Welcome Admin! Monitor projects, users, services and orders
      across Skillora.
    </p>
  </div>

  <div className="admin-header-actions">
    {/* <NotificationBell /> */}

    <button
      type="button"
      className="admin-refresh-btn"
      onClick={loadStats}
      disabled={loading}
    >
      <FiRefreshCw />
      {loading ? "Loading..." : "Refresh"}
    </button>
  </div>
</div>

      <section className="admin-overview">
        <div className="admin-section-heading">
          <div>
            <h2>Platform Overview</h2>
            <p>Summary of current marketplace activity.</p>
          </div>
        </div>

        <div className="admin-stats-grid">
          {statCards.map((stat) => (
            <div className="admin-stat-card" key={stat.label}>
              <div className="admin-stat-icon">{stat.icon}</div>
              <div>
                <p>{stat.label}</p>
                <h3>
                  {loading ? "—" : stat.value.toLocaleString("en-IN")}
                </h3>
              </div>
            </div>
          ))}
        </div>

        {/* <div className="admin-revenue-card">
          <div className="admin-revenue-icon">
            <FiBarChart2 />
          </div>
          <div>
            <p>Total Order Value</p>
            <h3>
              {loading
                ? "—"
                : stats.orderValue.toLocaleString("en-IN", {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 0,
                  })}
            </h3>
            <span>Calculated from orders currently returned by the API.</span>
          </div>
        </div> */}
      </section>

      <section className="admin-content">
        <div className="admin-section-heading">
          <div>
            <h2>Admin Features</h2>
            <p>Choose a section to manage your platform.</p>
          </div>
        </div>

        <div className="admin-cards">
          {cards.map((card) => (
            <button
              type="button"
              className="admin-card"
              key={card.title}
              onClick={() => navigate(card.path)}
            >
              <div className="card-icon">{card.icon}</div>
              <div className="admin-card-text">
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;