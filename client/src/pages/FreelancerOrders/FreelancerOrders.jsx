import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiPackage } from "react-icons/fi";
import request from "../../utils/request.utils";
import "./FreelancerOrders.scss";

const API_SERVER = "http://localhost:5000";

const getId = (value) => {
  if (!value) return "";
  if (typeof value === "object") {
    return String(value._id || value.id || value.userId || "");
  }
  return String(value);
};

const getImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http")) return image;
  return `${API_SERVER}/${image.replace(/^\/+/, "")}`;
};

const FreelancerOrders = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const role = localStorage.getItem("role");
        const savedUser = localStorage.getItem("currentUser");

        if (role !== "Freelancer") {
          setError("Only logged-in freelancers can view this page.");
          return;
        }

        if (!savedUser) {
          setError("Please log in again to view your orders.");
          return;
        }

        const user = JSON.parse(savedUser);
        const freelancerId = getId(
          user._id || user.id || user.userId || user.freelancerId
        );

        if (!freelancerId) {
          setError("Could not identify the logged-in freelancer.");
          return;
        }

        const response = await request.get("/orders");
        console.log("Orders API response:", response.data);

        const responseData = response.data;
        const allOrders = Array.isArray(responseData)
          ? responseData
          : Array.isArray(responseData?.data)
          ? responseData.data
          : Array.isArray(responseData?.orders)
          ? responseData.orders
          : [];

        // Match orders assigned to this freelancer only.
        const myOrders = allOrders.filter((order) => {
          const assignedFreelancer =
            order.freelancerId || order.freelancer || order.sellerId;

          return getId(assignedFreelancer) === freelancerId;
        });

        setOrders(myOrders);
      } catch (err) {
        console.error("Error fetching freelancer orders:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load orders. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  return (
    <div className="freelancer-orders-page">
      <div className="freelancer-orders-header">
        <div>
          <h1>My Orders</h1>
          <p>View and track orders assigned to you.</p>
        </div>

        <button
          type="button"
          className="back-dashboard-btn"
          onClick={() => navigate("/freelancer-dashboard")}
        >
          <FiArrowLeft />
          Back to Dashboard
        </button>
      </div>

      {loading ? (
        <p className="orders-message">Loading your orders...</p>
      ) : error ? (
        <p className="orders-message error-message">{error}</p>
      ) : orders.length === 0 ? (
        <div className="no-freelancer-orders">
          <FiPackage size={42} />
          <h2>No Orders Yet</h2>
          <p>
            Orders assigned to your freelancer account will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="orders-summary">
            Total Orders: <strong>{orders.length}</strong>
          </div>

          <div className="freelancer-orders-grid">
            {orders.map((order) => {
              const service =
                order.serviceId || order.service || order.gigId || {};
              const serviceTitle =
                service.title ||
                service.serviceName ||
                service.name ||
                "Service";

              const image =
                service.image ||
                service.coverImage ||
                service.imageUrl ||
                order.freelancerId?.profileImage ||
                "";

              const status = order.status || "Pending";
              const orderId = getId(order._id || order.id);
              console.log("Service data:", service);
              console.log("Profile image:", service.profileImage);
              return (
                <div className="freelancer-order-card" key={orderId}>
                  {image ? (
                    <img
                      className="freelancer-order-image"
                      src={getImageUrl(image)}
                      alt={serviceTitle}
                    />
                  ) : (
                    <div className="freelancer-order-image-placeholder">
                      <FiPackage size={32} />
                    </div>
                  )}

                  <div className="freelancer-order-details">
                    <div className="order-title-row">
                      <h3>{serviceTitle}</h3>
                      <span
                        className={`order-status status-${String(status)
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")}`}
                      >
                        {status}
                      </span>
                    </div>

                    <p>
                      <strong>Order ID:</strong>{" "}
                      {orderId || "Not available"}
                    </p>

                    <p>
                      <strong>Client:</strong>{" "}
                      {order.clientId?.name ||
                        order.client?.name ||
                        order.clientName ||
                        "Client"}
                    </p>

                    <p>
                      <strong>Amount:</strong>{" "}
                      {order.amount != null
                        ? `₹${order.amount}`
                        : order.price != null
                        ? `₹${order.price}`
                        : "Not available"}
                    </p>

                    <p>
                      <strong>Order Date:</strong>{" "}
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : order.orderDate
                        ? new Date(order.orderDate).toLocaleDateString()
                        : "Not available"}
                    </p>

                    <button
                      type="button"
                      className="view-order-btn"
                      onClick={() =>
                        navigate(`/order-confirmation/${orderId}`)
                      }
                    >
                      View Order
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default FreelancerOrders;

