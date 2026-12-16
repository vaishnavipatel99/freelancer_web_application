
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import request from "../../utils/request.utils";
import "./OrderConfirmation.scss";
import { toast } from "sonner";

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
  const [paymentLoading, setPaymentLoading] = useState(false);
const [paymentMessage, setPaymentMessage] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login", { replace: true });
      return;
    }

    if (order?._id === id && order?.deliveryDate) return;

    const fetchOrder = async () => {
      try {
        setLoading(true);
        // setError("");

        const response = await request.get("/orders");
        const orders = response.data?.data || [];
        const foundOrder = orders.find((item) => item._id === id);

        if (!foundOrder) {
          toast.error("We couldn't find this order in your account.");
          return;
        }

        setOrder(foundOrder);
      } catch (err) {
        toast.error(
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


const handlePayment = async () => {
  if (paymentLoading) return;

  setPaymentLoading(true);
  // setError("");
  // setPaymentMessage("");

  try {
    // Load Razorpay Checkout.
    if (!window.Razorpay) {
      const loaded = await new Promise((resolve) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });

      if (!loaded) {
        throw new Error("Unable to load Razorpay. Please try again.");
      }
    }

    // Ask the backend to create a Razorpay order.
    const response = await request.post(
      `/orders/${id}/payment-intent`
    );

    const paymentData = response.data?.data;

    if (!paymentData?.key || !paymentData?.razorpayOrderId) {
      throw new Error("Payment initialization failed.");
    }

    const checkout = new window.Razorpay({
      key: paymentData.key,
      amount: paymentData.amount,
      currency: paymentData.currency,
      name: "Skillora",
      description: service.title || "Freelance service",
      order_id: paymentData.razorpayOrderId,

      theme: {
        color: "#1dbf73",
      },

      handler: async (razorpayResponse) => {
        try {
          // The backend verifies the Razorpay signature.
          await request.post(
            `/orders/${id}/verify-payment`,
            razorpayResponse
          );

          // Reload orders so the UI uses the saved backend status.
          const refreshed = await request.get("/orders");
          const updatedOrder = (refreshed.data?.data || []).find(
            (item) => item._id === id
          );

          if (updatedOrder) {
            setOrder(updatedOrder);
            toast.success("Payment successful! Your order is paid.");
          } else {
            toast.success(
              "Payment submitted. Refresh your order to confirm its status."
            );
          }
        } catch (err) {
          toast.error(
            err.response?.data?.message ||
              err.response?.data?.error ||
              "Payment verification could not be completed. Please check your order status before trying to pay again."
          );
        } finally {
          setPaymentLoading(false);
        }
      },

      modal: {
        ondismiss: () => setPaymentLoading(false),
      },
    });

    checkout.on("payment.failed", (event) => {
      toast.error(
        event.error?.description || "Payment failed. Please try again."
      );
      setPaymentLoading(false);
    });

    checkout.open();
  } catch (err) {
    toast.error(
      err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to start payment."
    );
    setPaymentLoading(false);
  }
};
  if (loading) {
    return (
      <div className="order-confirmation-page">
        <div className="oc-state">Loading your order...</div>
      </div>
    );
  }

if (!order) {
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
          <span className="oc-eyebrow">Skillora ORDERS</span>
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

            {/* <button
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
            </button> */}

{order.status === "Pending Payment" ? (
  <>
    <p className="oc-payment-note">
      Complete your payment securely to begin your order.
    </p>

    <button
      type="button"
      className="oc-primary-btn"
      onClick={handlePayment}
      disabled={paymentLoading}
    >
      {paymentLoading ? "Processing..." : "Pay Now"}
    </button>
  </>
) : (
  <p className="oc-payment-note">
    {order.status === "Paid"
      ? "Payment confirmed. Your order is ready to proceed."
      : `Current order status: ${order.status}`}
  </p>
)}

{/* {paymentMessage && (
  <p className="oc-payment-note" role="status">
    {paymentMessage}
  </p>
)} */}

<button
  type="button"
  className="oc-secondary-btn"
  onClick={() => navigate("/orders")}
>
  View My Orders
</button>

<button
  type="button"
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
