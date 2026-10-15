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
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./AdminDashboard.scss";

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

  // const loadStats = async () => {
  //   setLoading(true);

  //   try {
  //     // Change endpoint paths here if your backend uses different routes.
  //     const results = await Promise.allSettled([
  //       request.get("/clients"),
  //       request.get("/freelancers"),
  //       request.get("/services"),
  //       request.get("/projects"),
  //       request.get("/orders"),
  //     ]);

  //     const getResult = (index) =>
  //       results[index].status === "fulfilled"
  //         ? getArray(results[index].value)
  //         : [];

  //     const clients = getResult(0);
  //     const freelancers = getResult(1);
  //     const services = getResult(2);
  //     const projects = getResult(3);
  //     const orders = getResult(4);

  //     setStats({
  //       clients: clients.length,
  //       freelancers: freelancers.length,
  //       services: services.length,
  //       projects: projects.length,
  //       orders: orders.length,
  //       completed: orders.filter(
  //         (order) => order.status === "Completed"
  //       ).length,
  //       orderValue: orders.reduce(
  //         (sum, order) => sum + Number(order.amount || 0),
  //         0
  //       ),
  //     });
  //   } catch (error) {
  //     console.error("Unable to load admin dashboard statistics:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };


  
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
      title: "Manage Clients",
      description: "View and manage registered clients.",
      icon: <FiUsers />,
      path: "/admin/clients",
    },
    {
      title: "Manage Freelancers",
      description: "View and manage registered freelancers.",
      icon: <FiBriefcase />,
      path: "/admin/freelancers",
    },
    {
      title: "Manage Categories",
      description: "Add, update and remove categories.",
      icon: <FiFolder />,
      path: "/admin/categories",
    },
    {
      title: "Manage Services",
      description: "Review freelancer services and listings.",
      icon: <FiTool />,
      path: "/admin/services",
    },
    {
      title: "Manage Orders",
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
      title: "Manage Payments",
      description: "Monitor transactions, payments and refunds.",
      icon: <FiCreditCard />,
      path: "/admin/payments",
    },
    {
      title: "Manage Reviews",
      description: "Review ratings and moderate inappropriate content.",
      icon: <FiStar />,
      path: "/admin/reviews",
    },
    {
      title: "Reports & Analytics",
      description: "View marketplace activity and performance.",
      icon: <FiBarChart2 />,
      path: "/admin/reports",
    },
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
      <div className="admin-header">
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

        <div className="admin-revenue-card">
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
        </div>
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