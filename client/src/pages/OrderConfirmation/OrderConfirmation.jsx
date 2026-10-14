
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import request from "../../utils/request.utils";
import "./OrderConfirmation.scss";

const API_SERVER = "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  return `${API_SERVER}${image.startsWith("/") ? "" : "/"}${image}`;
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const OrderConfirmation = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login", { replace: true });
      return;
    }

    if (order?._id === id && order?.deliveryDate) return;

    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await request.get("/orders");
        const orders = response.data?.data || [];
        const foundOrder = orders.find((item) => item._id === id);

        if (!foundOrder) {
          setError("We couldn't find this order in your account.");
          return;
        }

        setOrder(foundOrder);
      } catch (err) {
        setError(
          err.response?.data?.error ||
          err.response?.data?.message ||
          "Unable to load your order."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="order-confirmation-page">
        <div className="oc-state">Loading your order...</div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-confirmation-page">
        <div className="oc-state">
          <h2>Order details unavailable</h2>
          <p>{error || "We couldn't load this order."}</p>
          <button
            className="oc-primary-btn"
            onClick={() => navigate("/my-orders")}
          >
            View My Orders
          </button>
        </div>
      </div>
    );
  }

  const service =
    order.serviceId && typeof order.serviceId === "object"
      ? order.serviceId
      : location.state?.order?.serviceId || {};

  const freelancer =
    order.freelancerId && typeof order.freelancerId === "object"
      ? order.freelancerId
      : location.state?.order?.freelancerId || {};

  const requirements = Array.isArray(order.requirements)
    ? order.requirements
    : [];

  return (
    <div className="order-confirmation-page">
      <div className="oc-container">
        <div className="oc-success-icon" aria-hidden="true">✓</div>

        <div className="oc-heading">
          <span className="oc-eyebrow">SKILLBRIDGE ORDERS</span>
          <h1>Your order has been created!</h1>
          <p>
            Your order is saved. Complete payment before work can proceed.
          </p>
        </div>

        <section className="oc-status-card">
          <div>
            <span className="oc-label">Order reference</span>
            <strong className="oc-order-id">{order._id}</strong>
          </div>

          <div className="oc-status">
            <span className="oc-status-dot" />
            {order.status || "Pending Payment"}
          </div>
        </section>

        <div className="oc-layout">
          <main className="oc-card">
            <h2>Order details</h2>

            {service.images?.[0] && (
              <img
                className="oc-service-image"
                src={getImageUrl(service.images[0])}
                alt={service.title || "Ordered service"}
              />
            )}

            <h3>{service.title || "Selected service"}</h3>

            {service.description && (
              <p className="oc-description">{service.description}</p>
            )}

            <div className="oc-divider" />

            <div className="oc-detail-row">
              <span>Order date</span>
              <strong>{formatDate(order.orderDate || order.createdAt)}</strong>
            </div>

            <div className="oc-detail-row">
              <span>Expected delivery</span>
              <strong>{formatDate(order.deliveryDate)}</strong>
            </div>

            <div className="oc-detail-row">
              <span>Freelancer</span>
              <strong>{freelancer.name || "Assigned freelancer"}</strong>
            </div>

            <div className="oc-divider" />

            <h2>Your requirements</h2>

            {requirements.length ? (
              <ul className="oc-requirements">
                {requirements.map((item, index) => (
                  <li key={`${index}-${item}`}>
                    <span>✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="oc-description">
                No requirements were saved for this order.
              </p>
            )}
          </main>

          <aside className="oc-card oc-summary">
            <h2>Payment summary</h2>

            <div className="oc-detail-row">
              <span>Service price</span>
              <strong>
                ₹{Number(order.amount || 0).toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="oc-divider" />

            <div className="oc-total">
              <span>Total</span>
              <strong>
                ₹{Number(order.amount || 0).toLocaleString("en-IN")}
              </strong>
            </div>

            <p className="oc-payment-note">
              Payment is not yet confirmed. Your order remains pending until
              the payment is successfully verified.
            </p>

            <button
              className="oc-primary-btn"
              onClick={() => navigate("/orders")}
            >
              View My Orders
            </button>

            <button
              className="oc-secondary-btn"
              onClick={() => navigate("/marketplace")}
            >
              Continue Browsing
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
