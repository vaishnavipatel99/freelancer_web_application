
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import {
  FiArrowLeft,
  FiPackage,
  FiUser,
  FiCalendar,
  FiDollarSign,
  FiClock,
  FiCheckCircle,
  FiMessageCircle,
  FiPlayCircle,
  FiUpload,
  FiStar,
  FiFileText,
  FiDownload,
  FiBriefcase,
  FiClipboard
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./FreelancerOrderDetails.scss";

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

  if (/^https?:\/\//i.test(image)) return image;

  return `${API_SERVER}/${image.replace(/^\/+/, "")}`;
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

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

const getStatusClass = (status) => {
  return String(status || "Pending Payment")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
};

const FreelancerOrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] = useState(false);

  // Progress
  const [progress, setProgress] = useState(0);

  // Delivery modal
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const [deliveryFiles, setDeliveryFiles] = useState([]);

  const fetchOrder = async (showLoader = true) => {
    try {
      // setLoading(true);
      if (showLoader) {
        setLoading(true);
        setError("");
      }
      setError("");

      const role = localStorage.getItem("role");

      if (role !== "Freelancer") {
        toast.error("Only freelancers can access this order.");
        return;
      }

      const savedUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );

      const freelancerId = getId(
        savedUser?._id ||
        savedUser?.id ||
        savedUser?.userId ||
        savedUser?.freelancerId
      );

      if (!freelancerId) {
        toast.error("Please log in again to view this order.");
        return;
      }

      const response = await request.get("/orders");

      const responseData = response.data;

      const allOrders = Array.isArray(responseData)
        ? responseData
        : Array.isArray(responseData?.data)
          ? responseData.data
          : Array.isArray(responseData?.orders)
            ? responseData.orders
            : [];

      const foundOrder = allOrders.find(
        (item) => getId(item._id || item.id) === id
      );

      if (!foundOrder) {
        toast.error("Order not found.");
        return;
      }

      const assignedFreelancer =
        foundOrder.freelancerId ||
        foundOrder.freelancer ||
        foundOrder.sellerId;

      if (getId(assignedFreelancer) !== freelancerId) {
        toast.error("You are not authorized to view this order.");
        return;
      }

      setOrder(foundOrder);
      setProgress(Number(foundOrder.progress || 0));
    } catch (err) {
      console.error("Error fetching order:", err);

      // setError(
      //   err.response?.data?.message ||
      //   "Unable to load order details."
      // );
      if (showLoader) {
        toast.error(
          err.response?.data?.message ||
          "Unable to load order details."
        );
      }
    } finally {
      // setLoading(false);
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    // fetchOrder();
    // Fetch order when the page opens
    fetchOrder(true);

    // Automatically check for order updates every 3 seconds
    const intervalId = setInterval(() => {
      fetchOrder(false);
    }, 3000);

    // Stop checking when the component is removed
    return () => {
      clearInterval(intervalId);
    };
  }, [id]);

  // Start working on a paid order
  const handleStartWork = async () => {
    if (!order || actionLoading) return;

    try {
      setActionLoading(true);

      await request.patch(`/orders/${id}/start`);

      toast.success("Work started successfully!");

      // await fetchOrder();
      await fetchOrder(false);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Unable to start work."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Update project progress
  const handleUpdateProgress = async () => {
    if (!Number.isInteger(Number(progress)) || progress < 10 || progress > 100) {
      toast.error("Please select progress between 10% and 100%.");
      return;
    }

    try {
      setActionLoading(true);

      await request.patch(`/orders/${id}/progress`, {
        progress: Number(progress),
      });

      toast.success("Project progress updated successfully!");

      // await fetchOrder();
      await fetchOrder(false);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Unable to update project progress."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Open delivery modal
  const openDeliveryModal = () => {
    setDeliveryMessage("");
    setDeliveryFiles([]);
    setShowDeliveryModal(true);
  };

  const closeDeliveryModal = () => {
    if (actionLoading) return;

    setShowDeliveryModal(false);
    setDeliveryMessage("");
    setDeliveryFiles([]);
  };

  // Submit delivery or revised delivery
  const handleSubmitDelivery = async () => {
    if (deliveryMessage.trim().length < 10) {
      toast.error("Delivery message must contain at least 10 characters.");
      return;
    }

    if (deliveryFiles.length === 0) {
      toast.error("Please select at least one delivery file.");
      return;
    }

    try {
      setActionLoading(true);

      const formData = new FormData();

      formData.append("message", deliveryMessage.trim());

      deliveryFiles.forEach((file) => {
        formData.append("files", file);
      });

      const isRevision = order.status === "Revision Requested";

      const endpoint = isRevision
        ? `/orders/${id}/resubmit`
        : `/orders/${id}/delivery`;

      await request.post(endpoint, formData);

      toast.success(
        isRevision
          ? "Revised delivery submitted successfully!"
          : "Delivery submitted successfully!"
      );

      setShowDeliveryModal(false);
      setDeliveryMessage("");
      setDeliveryFiles([]);

      // await fetchOrder();
      await fetchOrder(false);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Unable to submit delivery. Please try again."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Chat with client
  const handleChatWithClient = () => {
    const savedUser = JSON.parse(
      localStorage.getItem("currentUser") || "null"
    );

    const freelancerId = getId(
      savedUser?._id ||
      savedUser?.id ||
      savedUser?.userId
    );

    const clientId = getId(order?.clientId || order?.client);

    const client =
      typeof order?.clientId === "object" && order.clientId !== null
        ? order.clientId
        : typeof order?.client === "object" && order.client !== null
          ? order.client
          : {};

    if (!clientId || !freelancerId || !id) {
      toast.error("Unable to open chat. Order information is missing.");
      return;
    }

    navigate("/message", {
      state: {
        clientId,
        freelancerId,
        orderId: id,
        contact: {
          name: client.name || "Client",
          profileImage: client.profileImage || "",
        },
        // orderTitle: service.title || "Order",
        orderTitle:
            order?.projectId?.title ||
            order?.project?.title ||
            order?.serviceId?.title ||
            order?.service?.title ||
            "Order",
      },
    });
  };

  if (loading) {
    return (
      <div className="freelancer-order-details-page">
        <div className="fod-state">
          <p>Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="freelancer-order-details-page">
        <div className="fod-state">
          <FiPackage size={42} />
          <h2>Order Details Unavailable</h2>
          <p>{error || "Unable to find this order."}</p>

          <button
            type="button"
            className="fod-primary-btn"
            onClick={() => navigate("/freelancer-orders")}
          >
            <FiArrowLeft />
            Back to My Orders
          </button>
        </div>
      </div>
    );
  }

  const service =
    order.serviceId && typeof order.serviceId === "object"
      ? order.serviceId
      : order.service && typeof order.service === "object"
        ? order.service
        : order.gigId && typeof order.gigId === "object"
          ? order.gigId
          : {};


  const project =
      order.projectId && typeof order.projectId === "object"
        ? order.projectId
        : order.project && typeof order.project === "object"
          ? order.project
          : {};

    const orderTitle =
      project.title ||
      project.projectTitle ||
      service.title ||
      service.serviceName ||
      service.name ||
      "Order";

  const client =
    typeof order.clientId === "object" && order.clientId !== null
      ? order.clientId
      : typeof order.client === "object" && order.client !== null
        ? order.client
        : {};

  const freelancer =
    typeof order.freelancerId === "object" && order.freelancerId !== null
      ? order.freelancerId
      : {};

  const status = order.status || "Pending Payment";

  const requirements = Array.isArray(order.requirements)
    ? order.requirements
    : [];

  const serviceImage =
    service.images?.[0] ||
    service.image ||
    service.coverImage ||
    service.imageUrl ||
    "";

  const clientName =
    client.name || order.clientName || "Client";

  const isWorking = status === "In Progress";
  const isPaid = status === "Paid";
  const isRevision = status === "Revision Requested";
  const isDelivered = status === "Delivered";
  const isCompleted = status === "Completed";
  const isPendingPayment = status === "Pending Payment";

  return (
    <div className="freelancer-order-details-page">

      {/* Header */}
      <div className="fod-header">
        <div>
          <button
            type="button"
            className="fod-back-btn"
            onClick={() => navigate("/freelancer-orders")}
          >
            <FiArrowLeft />
            Back to My Orders
          </button>

          <h1>Order Details</h1>
          <p>Manage your project and communicate with your client.</p>
        </div>

        <span className={`fod-status status-${getStatusClass(status)}`}>
          {status}
        </span>
      </div>

      {/* Order Reference */}
      <section className="fod-reference-card">
        <div className="fod-reference-icon">
          <FiPackage />
        </div>

        <div className="fod-reference-info">
          <span>Order Reference</span>
          <h3>{getId(order._id || order.id)}</h3>
        </div>

        <div className="fod-reference-amount">
          <span>Order Amount</span>
          <strong>{formatCurrency(order.amount ?? order.price)}</strong>
        </div>
      </section>

      <div className="fod-layout">

        {/* Main Content */}
        <main className="fod-main">

          {/* Service Information */}
          <section className="fod-card">
            <div className="fod-section-heading">
              <FiBriefcase />
              <h2>Service Information</h2>
            </div>

            {serviceImage && (
              <img
                src={getImageUrl(serviceImage)}
                alt={service.title || "Service"}
                className="fod-service-image"
              />
            )}

            {/* <h3 className="fod-service-title">
              {service.title ||
                service.serviceName ||
                service.name ||
                "Service Order"}
            </h3> */}
            <h3 className="fod-service-title">
                {orderTitle}
              </h3>
            {service.description ? (
              <p className="fod-description">
                {service.description}
              </p>
            ) : (
              <p className="fod-muted">
                No service description available.
              </p>
            )}
          </section>

          {/* Client Information */}
          <section className="fod-card">
            <div className="fod-section-heading">
              <FiUser />
              <h2>Client Information</h2>
            </div>

            <div className="fod-client-info">
              {client.profileImage ? (
                <img
                  src={getImageUrl(client.profileImage)}
                  alt={clientName}
                  className="fod-client-image"
                />
              ) : (
                <div className="fod-client-placeholder">
                  <FiUser />
                </div>
              )}

              <div className="fod-client-details">
                <h3>{clientName}</h3>
                {client.email && <p>{client.email}</p>}
                <span>Client</span>
              </div>

              <button
                type="button"
                className="fod-chat-btn"
                onClick={handleChatWithClient}
              >
                <FiMessageCircle />
                Chat
              </button>
            </div>
          </section>

          {/* Order Information */}
          <section className="fod-card">
            <div className="fod-section-heading">
              <FiFileText />
              <h2>Order Information</h2>
            </div>

            <div className="fod-information-grid">
              <div className="fod-information-item">
                <FiCalendar />
                <div>
                  <span>Order Date</span>
                  <strong>
                    {formatDate(order.orderDate || order.createdAt)}
                  </strong>
                </div>
              </div>

              <div className="fod-information-item">
                <FiClock />
                <div>
                  <span>Expected Delivery</span>
                  <strong>{formatDate(order.deliveryDate)}</strong>
                </div>
              </div>

              <div className="fod-information-item">
                <FiDollarSign />
                <div>
                  <span>Order Amount</span>
                  <strong>
                    {formatCurrency(order.amount ?? order.price)}
                  </strong>
                </div>
              </div>

              <div className="fod-information-item">
                <FiCheckCircle />
                <div>
                  <span>Payment Status</span>
                  <strong>
                    {isPendingPayment
                      ? "Awaiting Payment"
                      : "Paid / Confirmed"}
                  </strong>
                </div>
              </div>
            </div>
          </section>

          {/* Client Requirements */}
          <section className="fod-card">
            <div className="fod-section-heading">
              <FiClipboard />
              <h2>Client Requirements</h2>
            </div>

            {requirements.length > 0 ? (
              <ul className="fod-requirements-list">
                {requirements.map((item, index) => (
                  <li key={`${index}-${item}`}>
                    <FiCheckCircle />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="fod-muted">
                No specific requirements were provided for this order.
              </p>
            )}
          </section>

          {/* Revision Information */}
          {isRevision && order.revisionMessage && (
            <section className="fod-card fod-revision-card">
              <div className="fod-section-heading">
                <FiStar />
                <h2>Client's Revision Request</h2>
              </div>

              <p>{order.revisionMessage}</p>
            </section>
          )}

          {/* Project Progress */}
          {(isWorking || isDelivered || isCompleted || isRevision) && (
            <section className="fod-card">
              <div className="fod-section-heading">
                <FiCheckCircle />
                <h2>Project Progress</h2>
              </div>

              <div className="fod-progress-heading">
                <span>Current Progress</span>
                <strong>{Number(order.progress || 0)}%</strong>
              </div>

              <div className="fod-progress-track">
                <div
                  className="fod-progress-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, Number(order.progress || 0))
                    )}%`,
                  }}
                />
              </div>

              {isWorking && (
                <div className="fod-progress-controls">
                  <label htmlFor="fod-progress">
                    Update Project Progress
                  </label>

                  <div className="fod-slider-row">
                    <input
                      id="fod-progress"
                      type="range"
                      min="10"
                      max="100"
                      step="10"
                      value={progress}
                      onChange={(e) =>
                        setProgress(Number(e.target.value))
                      }
                    />

                    <strong>{progress}%</strong>
                  </div>

                  <button
                    type="button"
                    className="fod-primary-btn"
                    disabled={
                      actionLoading ||
                      Number(progress) === Number(order.progress || 0)
                    }
                    onClick={handleUpdateProgress}
                  >
                    {actionLoading ? "Updating..." : "Save Progress"}
                  </button>
                </div>
              )}
            </section>
          )}

          {/* Delivery Information */}
          {(isDelivered || isCompleted) && (
            <section className="fod-card">
              <div className="fod-section-heading">
                <FiUpload />
                <h2>Delivery Information</h2>
              </div>

              <p className="fod-muted">
                Your delivery has been submitted. The client can review
                the submitted work from their order details.
              </p>
            </section>
          )}

        </main>

        {/* Sidebar */}
        <aside className="fod-sidebar">

          {/* Workflow */}
          <section className="fod-card fod-action-card">
            <h2>Order Actions</h2>

            {isPendingPayment && (
              <div className="fod-waiting-message">
                <FiClock />
                <h3>Waiting for Payment</h3>
                <p>
                  The client needs to complete payment before you can
                  start working on this order.
                </p>
              </div>
            )}

            {isPaid && (
              <>
                <p className="fod-action-description">
                  Payment has been confirmed. You can now start working
                  on this project.
                </p>

                <button
                  type="button"
                  className="fod-primary-btn"
                  disabled={actionLoading}
                  onClick={handleStartWork}
                >
                  <FiPlayCircle />
                  {actionLoading ? "Starting..." : "Start Work"}
                </button>
              </>
            )}

            {isWorking && (
              <>
                <p className="fod-action-description">
                  Your project is in progress. Update your progress
                  and submit the final delivery when it reaches 100%.
                </p>

                {Number(order.progress || 0) >= 100 && (
                  <button
                    type="button"
                    className="fod-primary-btn"
                    onClick={openDeliveryModal}
                  >
                    <FiUpload />
                    Submit Delivery
                  </button>
                )}
              </>
            )}

            {isRevision && (
              <>
                <p className="fod-action-description">
                  The client has requested revisions. Make the
                  necessary changes and submit your updated work.
                </p>

                <button
                  type="button"
                  className="fod-primary-btn"
                  onClick={openDeliveryModal}
                >
                  <FiUpload />
                  Submit Revised Delivery
                </button>
              </>
            )}

            {isDelivered && (
              <div className="fod-waiting-message">
                <FiClock />
                <h3>Delivery Submitted</h3>
                <p>
                  Your delivery has been submitted. Wait for the
                  client to review and approve your work.
                </p>
              </div>
            )}

            {isCompleted && (
              <div className="fod-completed-message">
                <FiCheckCircle />
                <h3>Order Completed!</h3>
                <p>
                  Congratulations! You have successfully completed
                  this order.
                </p>
              </div>
            )}

            <button
              type="button"
              className="fod-secondary-btn"
              onClick={handleChatWithClient}
            >
              <FiMessageCircle />
              Chat with Client
            </button>
          </section>

          {/* Freelancer Information */}
          <section className="fod-card fod-assigned-card">
            <h2>Assigned Freelancer</h2>

            <div className="fod-assigned-info">
              {freelancer.profileImage ? (
                <img
                  src={getImageUrl(freelancer.profileImage)}
                  alt={freelancer.name || "Freelancer"}
                />
              ) : (
                <div className="fod-assigned-placeholder">
                  <FiUser />
                </div>
              )}

              <div>
                <strong>
                  {freelancer.name || "You"}
                </strong>
                <span>Freelancer</span>
              </div>
            </div>
          </section>

          {/* Back Button */}
          <button
            type="button"
            className="fod-secondary-btn fod-back-bottom"
            onClick={() => navigate("/freelancer-orders")}
          >
            <FiArrowLeft />
            Back to My Orders
          </button>

        </aside>
      </div>

      {/* Delivery Modal */}
      {showDeliveryModal && (
        <div
          className="fod-modal-overlay"
          onClick={closeDeliveryModal}
        >
          <div
            className="fod-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="fod-modal-header">
              <div>
                <h2>
                  {isRevision
                    ? "Submit Revised Delivery"
                    : "Submit Delivery"}
                </h2>

                <p>
                  {isRevision
                    ? "Upload your updated project files."
                    : "Describe your completed work and upload the final files."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeDeliveryModal}
                disabled={actionLoading}
              >
                &times;
              </button>
            </div>

            <div className="fod-modal-body">
              <label htmlFor="fod-delivery-message">
                Delivery Message
              </label>

              <textarea
                id="fod-delivery-message"
                rows="5"
                placeholder="Describe the work you have completed (minimum 10 characters)..."
                value={deliveryMessage}
                onChange={(e) => setDeliveryMessage(e.target.value)}
              />

              <label htmlFor="fod-delivery-files">
                Upload Delivery Files
              </label>

              <input
                id="fod-delivery-files"
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.pdf,.zip,.doc,.docx,.txt"
                onChange={(e) =>
                  setDeliveryFiles(Array.from(e.target.files || []))
                }
              />

              <p className="fod-file-hint">
                Accepted: Images, PDF, ZIP, DOC, DOCX and TXT.
              </p>

              {deliveryFiles.length > 0 && (
                <div className="fod-selected-files">
                  {deliveryFiles.map((file, index) => (
                    <div key={`${file.name}-${index}`}>
                      <FiFileText />
                      <span>{file.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="fod-modal-footer">
              <button
                type="button"
                className="fod-secondary-btn"
                onClick={closeDeliveryModal}
                disabled={actionLoading}
              >
                Cancel
              </button>

              <button
                type="button"
                className="fod-primary-btn"
                onClick={handleSubmitDelivery}
                disabled={actionLoading}
              >
                {actionLoading
                  ? "Submitting..."
                  : isRevision
                    ? "Submit Revised Delivery"
                    : "Submit Delivery"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default FreelancerOrderDetails;
