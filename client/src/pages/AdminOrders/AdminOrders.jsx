import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  FiArrowLeft,
  FiPackage,
  FiRefreshCw,
  FiSearch,
} from "react-icons/fi";
import request from "../../utils/request.utils";
import "./AdminOrders.scss";

const AdminOrders = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  // const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      // setError("");

      // Uses the existing GET /api/orders endpoint.
      const response = await request.get("/orders");
      const data = response.data;
      console.log("Admin Orders API Response:", data);

      const allOrders = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.orders)
        ? data.orders
        : [];

      setOrders(allOrders);
    } catch (err) {
      console.error("Error fetching all orders:", err);
      // setError(
      //   err.response?.data?.message ||
      //     "Unable to load orders. Please try again."
      // );
      toast.error(
        err.response?.data?.message ||
          "Unable to load orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getId = (value) => {
    if (!value) return "";
    if (typeof value === "object") {
      return String(value._id || value.id || "");
    }
    return String(value);
  };

  const getPersonName = (person, fallback) => {
    if (person && typeof person === "object") {
      return person.name || person.fullName || fallback;
    }
    return fallback;
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);
    return Number.isNaN(parsedDate.getTime())
      ? "—"
      : parsedDate.toLocaleDateString("en-IN");
  };

  const filteredOrders = orders.filter((order) => {
    const clientName = getPersonName(order.clientId || order.client, "");
    const freelancerName = getPersonName(
      order.freelancerId || order.freelancer,
      ""
    );
    // const service = order.serviceId || order.service || {};
    // const serviceName =
    //   service.title || service.serviceName || service.name || "";
    const service = order.serviceId || order.service || {};
    const project = order.projectId || {};

    const serviceName =
      service.title ||
      service.serviceName ||
      service.name ||
      project.title ||
      "";

    const searchText = [
      getId(order._id || order.id),
      clientName,
      freelancerName,
      serviceName,
      order.status,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchText.includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statuses = [
    "All",
    ...new Set(orders.map((order) => order.status).filter(Boolean)),
  ];

  const totalAmount = orders.reduce(
    (total, order) => total + Number(order.amount || 0),
    0
  );

  return (
    <div className="admin-orders-page">
     <div className="admin-orders-header">
        <div className="admin-orders-header-content">
          <button
            type="button"
            className="orders-back-button"
            onClick={() => navigate("/admin-dashboard")}
          >
            <FiArrowLeft />
            Back to Dashboard
          </button>

          <h1>Manage Orders</h1>
          <p>Monitor all client orders and freelancer work in one place.</p>
        </div>

        <button
          type="button"
          className="orders-refresh-button"
          onClick={fetchOrders}
          disabled={loading}
        >
          <FiRefreshCw className={loading ? "orders-refresh-spinning" : ""} />
          Refresh
        </button>
      </div>

      <div className="admin-orders-stats">
        <div className="admin-orders-stat-card">
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>

        <div className="admin-orders-stat-card">
          <span>Pending Payment</span>
          <strong>
            {orders.filter((order) => order.status === "Pending Payment").length}
          </strong>
        </div>

        <div className="admin-orders-stat-card">
          <span>Completed</span>
          <strong>
            {orders.filter((order) => order.status === "Completed").length}
          </strong>
        </div>

        <div className="admin-orders-stat-card">
          <span>Total Order Value</span>
          <strong>
            {totalAmount.toLocaleString("en-IN", {
              style: "currency",
              currency: "INR",
              maximumFractionDigits: 0,
            })}
          </strong>
        </div>
      </div>

      <div className="admin-orders-list">
        <div className="admin-orders-list-heading">
          <div>
            <h2>All Orders</h2>
            <p>Search and filter orders by their current status.</p>
          </div>
          <span className="admin-orders-count">
            {filteredOrders.length} orders
          </span>
        </div>

        <div className="admin-orders-filters">
          <div className="admin-orders-search">
            <FiSearch />
            <input
              type="text"
              placeholder="Search order, client, freelancer or service..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            aria-label="Filter orders by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status === "All" ? "All Statuses" : status}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="admin-orders-message">Loading all orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-orders-message">
            <FiPackage size={38} />
            <h3>No Orders Found</h3>
            <p>
              {orders.length === 0
                ? "No orders have been placed yet."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <div className="admin-orders-table-wrapper">
            <table className="admin-orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Service</th>
                  <th>Client</th>
                  <th>Freelancer</th>
                  <th>Amount</th>
                  <th>Order Date</th>
                  <th>Delivery Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => {
                  const service = order.serviceId || order.service || {};
                  const project = order.projectId || {};
                  const orderId = getId(order._id || order.id);
                  const status = order.status || "Unknown";

                  return (
                    <tr key={orderId}>
                      <td>
                        <span className="admin-order-id">
                          {orderId ? `#${orderId.slice(-8)}` : "—"}
                        </span>
                      </td>

                      <td>
                        <strong className="admin-order-service">
                          {service.title ||
                            service.serviceName ||
                            service.name ||
                            project.title ||
                            "Service"}
                        </strong>
                      </td>

                      <td>
                        {getPersonName(
                          order.clientId || order.client,
                          "Unknown Client"
                        )}
                      </td>

                      <td>
                        {getPersonName(
                          order.freelancerId || order.freelancer,
                          "Unknown Freelancer"
                        )}
                      </td>

                      <td className="admin-order-amount">
                        {order.amount != null
                          ? `₹${Number(order.amount).toLocaleString("en-IN")}`
                          : "—"}
                      </td>

                      <td>{formatDate(order.orderDate || order.createdAt)}</td>
                      <td>{formatDate(order.deliveryDate)}</td>

                      <td>
                        <span
                          className={`admin-order-status status-${status
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")}`}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
