import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiPackage, FiEye, FiRefreshCw ,FiMessageCircle, } from "react-icons/fi";
import request from "../../utils/request.utils";
import "./MyOrders.scss";

const API_SERVER = "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  return `${API_SERVER}${image.startsWith("/") ? "" : "/"}${image}`;
};

const formatDate = (date) => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime())
    ? "N/A"
    : parsed.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

const MyOrders = () => {
  const navigate = useNavigate();

  // Chat
  const currentUser = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const handleOrderChat = (order) => {
    const clientId =
      currentUser?._id || currentUser?.id;

    const freelancer =
      order.freelancerId && typeof order.freelancerId === "object"
        ? order.freelancerId
        : {};

    const freelancerId =
      freelancer._id ||
      freelancer.id ||
      order.freelancerId;

    if (!clientId || !freelancerId || !order._id) {
      alert("Unable to open this order's chat. Order information is missing.");
      return;
    }

    console.log("Client opening order chat:", {
      clientId,
      freelancerId,
      orderId: String(order._id),
    });

    navigate("/message", {
      state: {
        clientId: String(clientId),
        freelancerId: String(freelancerId),
        orderId: String(order._id),
        contact: {
          name: freelancer.name || "Freelancer",
          profileImage: freelancer.profileImage || "",
        },
        orderTitle: order.serviceId?.title || "Order",
      },
    });
  };

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await request.get("/orders");
      const data = response.data?.data;

      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Unable to load your orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login", { replace: true });
      return;
    }

    if (localStorage.getItem("role") !== "Client") {
      navigate("/marketplace", { replace: true });
      return;
    }

    fetchOrders();
  }, [navigate]);

  const getStatusClass = (status) =>
    (status || "Pending Payment")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  if (loading) {
    return (
      <div className="my-orders-page">
        <div className="my-orders-state">Loading your orders...</div>
      </div>
    );
  }

  return (
    <div className="my-orders-page">
      <div className="my-orders-container">
        <div className="my-orders-header">
          <div>
            <span className="my-orders-eyebrow">SKILLBRIDGE</span>
            <h1>My Orders</h1>
            <p>Track your service orders and their current progress.</p>
          </div>

          <button
            type="button"
            className="my-orders-refresh"
            onClick={fetchOrders}
          >
            <FiRefreshCw /> Refresh
          </button>
        </div>

        {error && (
          <div className="my-orders-error" role="alert">
            {error}
            <button type="button" onClick={fetchOrders}>
              Try again
            </button>
          </div>
        )}

        {!error && orders.length === 0 && (
          <div className="my-orders-empty">
            <FiPackage size={42} />
            <h2>No orders yet</h2>
            <p>
              Orders you place with freelancers will appear here.
            </p>
            <button
              type="button"
              onClick={() => navigate("/marketplace")}
            >
              Explore Services
            </button>
          </div>
        )}

        {orders.length > 0 && (
          <>
            <div className="my-orders-count">
              Total orders: <strong>{orders.length}</strong>
            </div>

            <div className="my-orders-list">
              {orders.map((order) => {
                const service =
                  order.serviceId &&
                  typeof order.serviceId === "object"
                    ? order.serviceId
                    : {};

                const freelancer =
                  order.freelancerId &&
                  typeof order.freelancerId === "object"
                    ? order.freelancerId
                    : {};

                const status = order.status || "Pending Payment";

                return (
                  <article
                    className="my-order-card"
                    key={order._id}
                  >
                    <div className="my-order-main">
                      {service.images?.[0] ? (
                        <img
                          className="my-order-image"
                          src={getImageUrl(service.images[0])}
                          alt={service.title || "Ordered service"}
                        />
                      ) : (
                        <div className="my-order-image my-order-placeholder">
                          <FiPackage size={28} />
                        </div>
                      )}

                      <div className="my-order-info">
                        <span className="my-order-reference">
                          Order ID: {order._id}
                        </span>

                        <h2>
                          {service.title || "Service order"}
                        </h2>

                        <p>
                          Freelancer: {freelancer.name || "Not available"}
                        </p>

                        <p>
                          Ordered on:{" "}
                          {formatDate(order.orderDate || order.createdAt)}
                        </p>

                        <p>
                          Expected delivery:{" "}
                          {formatDate(order.deliveryDate)}
                        </p>
                      </div>
                    </div>

                    <div className="my-order-footer">
                      <div className="my-order-price">
                        <span>Order amount</span>
                        <strong>
                          ₹{Number(order.amount || 0).toLocaleString("en-IN")}
                        </strong>
                      </div>

                      <span
                        className={`my-order-status status-${getStatusClass(status)}`}
                      >
                        {status}
                      </span>

                      <button
                        type="button"
                        className="my-order-details-btn"
                        onClick={() =>
                          navigate(`/order-confirmation/${order._id}`)
                        }
                      >
                        <FiEye /> View Details
                      </button>
                      <button
                        type="button"
                        className="my-order-details-btn"
                        onClick={() => handleOrderChat(order)}
                      >
                        <FiMessageCircle /> Chat with Freelancer
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        <button
          type="button"
          className="my-orders-back"
          onClick={() => navigate("/client-dashboard")}
        >
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default MyOrders;