
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import request from "../../utils/request.utils";
import "./PlaceOrder.scss";
import { toast } from "sonner";

const API_SERVER = "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_SERVER}${image.startsWith("/") ? "" : "/"}${image}`;
};

const PlaceOrder = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [requirements, setRequirements] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const role = localStorage.getItem("role");

    if (!localStorage.getItem("token")) {
      navigate("/login", { replace: true });
      return;
    }

    if (role !== "Client") {
      toast.error("Only clients can place orders.");
      navigate("/marketplace", { replace: true });
      return;
    }

    const fetchService = async () => {
      try {
        setLoading(true);
        // setError("");

        const response = await request.get(`/services/${id}`);
        const data = response.data?.data;

        if (!data) {
          toast.error("The selected service could not be found.");
          return;
        }

        setService(data);
      } catch (err) {
        toast.error(
          err.response?.data?.error ||
          err.response?.data?.message ||
          "Unable to load this service."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchService();
  }, [id, navigate]);

  
const handleSubmit = async (event) => {
  event.preventDefault();
  // setError("");

  const requirementList = requirements
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  if (requirementList.length === 0) {
    toast.warning("Please describe your project requirements before continuing.");
    return;
  }

  if (requirementList.some((item) => item.length < 3)) {
    toast.warning("Each requirement must contain at least 3 characters.");
    return;
  }

  if (requirementList.length > 20) {
    toast.warning("Please enter no more than 20 requirements.");
    return;
  }

  if (requirementList.some((item) => item.length > 500)) {
    toast.warning("Each requirement must be 500 characters or fewer.");
    return;
  }

  try {
    setSubmitting(true);

    const response = await request.post("/orders", {
      serviceId: id,
      requirements: requirementList,
    });

    const order = response.data?.data;

    if (!order?._id) {
      throw new Error("The server did not return the created order.");
    }

    toast.success("Your order has been created successfully!");
    navigate(`/order-confirmation/${order._id}`, {
      replace: true,
      state: { order },
    });
  } catch (err) {
    toast.error(
      err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Unable to place the order. Please try again."
    );
  } finally {
    setSubmitting(false);
  }
};


  if (loading) {
    return (
      <div className="place-order-page">
        <div className="po-state">Loading service details...</div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="place-order-page">
        <div className="po-state">
          <h2>Service unavailable</h2>
          {/* <p>{error || "This service could not be found."}</p> */}
          <p>This service could not be found or loaded. Please try again.</p>
          <button
            type="button"
            className="po-primary-btn"
            onClick={() => navigate("/marketplace")}
          >
            Back to Marketplace
          </button>
        </div>
      </div>
    );
  }

  const freelancer = service.freelancerId || {};
  const image = service.images?.[0];

  return (
    <div className="place-order-page">
      <div className="po-container">
        <button
          type="button"
          className="po-back-btn"
          onClick={() => navigate(`/service/${id}`)}
        >
          ← Back to Service
        </button>

        <div className="po-heading">
          <span className="po-eyebrow">Skillora CHECKOUT</span>
          <h1>Place Your Order</h1>
          <p>Review your selected service and share your project requirements.</p>
        </div>

        <div className="po-layout">
          <main className="po-form-card">
            <h2>Project Requirements</h2>
            <p className="po-muted">
              Tell the freelancer what you need. Add each requirement on a
              separate line.
            </p>

            <form onSubmit={handleSubmit}>
              <label htmlFor="requirements">
                Describe your requirements
              </label>

              <textarea
                id="requirements"
                value={requirements}
                onChange={(event) => setRequirements(event.target.value)}
                placeholder={
                  "Example:\n1. Share your project details\n2. Mention preferred colors\n3. Provide any required content"
                }
                rows={7}
                maxLength={5000}
              />

              <div className="po-field-note">
                {requirements.length}/5000 characters
              </div>

              {/* {error && (
                <div className="po-error" role="alert">
                  {error}
                </div>
              )} */}

              <div className="po-notice">
                Your order will be created with the status
                <strong> Pending Payment</strong>. Payment is a separate step.
              </div>

              <button
                type="submit"
                className="po-primary-btn po-submit-btn"
                disabled={submitting}
              >
                {submitting ? "Creating Order..." : "Confirm Order"}
                {!submitting && <span>→</span>}
              </button>
            </form>
          </main>

          <aside className="po-summary-card">
            <h2>Order Summary</h2>

            {image ? (
              <img
                className="po-service-image"
                src={getImageUrl(image)}
                alt={service.title}
              />
            ) : (
              <div className="po-image-placeholder">Service Preview</div>
            )}

            <span className="po-category">
              {service.categoryId?.categoryName || "General"}
            </span>

            <h3>{service.title}</h3>

            <div className="po-freelancer">
              {freelancer.profileImage ? (
                <img
                  src={getImageUrl(freelancer.profileImage)}
                  alt={freelancer.name || "Freelancer"}
                />
              ) : (
                <div className="po-avatar-placeholder">
                  {(freelancer.name || "F").charAt(0).toUpperCase()}
                </div>
              )}

              <div>
                <span>Provided by</span>
                <strong>{freelancer.name || "Freelancer"}</strong>
              </div>
            </div>

            <div className="po-divider" />

            <div className="po-summary-row">
              <span>Service price</span>
              <strong>
                ₹{Number(service.price || 0).toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="po-summary-row">
              <span>Delivery time</span>
              <strong>
                {service.deliveryTime}{" "}
                {Number(service.deliveryTime) === 1 ? "day" : "days"}
              </strong>
            </div>

            <div className="po-summary-row">
              <span>Revisions</span>
              <strong>{service.revisions ?? 0}</strong>
            </div>

            <div className="po-divider" />

            <div className="po-total-row">
              <span>Total</span>
              <strong>
                ₹{Number(service.price || 0).toLocaleString("en-IN")}
              </strong>
            </div>

            <p className="po-summary-note">
              The total shown is the service price. Any additional fees must be
              explicitly implemented before being charged.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default PlaceOrder;
