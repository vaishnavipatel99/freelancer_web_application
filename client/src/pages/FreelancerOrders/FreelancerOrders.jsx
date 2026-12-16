import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import {
  FiArrowLeft,
  FiPackage,
  FiMessageCircle,
  FiSearch,
  FiClock,
  FiCheckCircle,
  FiBriefcase,
  FiCalendar,
  FiDollarSign,
  FiEye,
  FiUploadCloud,
  FiX,
  FiRefreshCw,
  FiUser
} from "react-icons/fi";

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

  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const [actionLoading, setActionLoading] = useState("");
  const [progressValues, setProgressValues] = useState({});
  const [deliveryMessages, setDeliveryMessages] = useState({});
  const [deliveryFiles, setDeliveryFiles] = useState({});
  const [liveProjectUrls, setLiveProjectUrls] = useState({});

  const [selectedDeliveryOrder, setSelectedDeliveryOrder] = useState(null);
  const [isRevisionDelivery, setIsRevisionDelivery] = useState(false);

  // Get logged-in freelancer ID
  const getFreelancerId = () => {
    const user = JSON.parse(
      localStorage.getItem("currentUser") || "null"
    );

    return getId(
      user?._id || user?.id || user?.userId || user?.freelancerId
    );
  };

  // Fetch freelancer orders
  const fetchOrders = async (showLoader = false) => {
    try {
      if (showLoader) setLoading(true);

      const role = localStorage.getItem("role");

      if (role !== "Freelancer") {
        toast.error("Only logged-in freelancers can view this page.");
        return;
      }

      const freelancerId = getFreelancerId();

      if (!freelancerId) {
        toast.error("Please log in again to view your orders.");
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

      const myOrders = allOrders.filter((order) => {
        const assignedFreelancer =
          order.freelancerId ||
          order.freelancer ||
          order.sellerId;

        return getId(assignedFreelancer) === freelancerId;
      });

      setOrders(myOrders);
      setError("");
    } catch (err) {
      console.error("Error fetching orders:", err);

      toast.error(
        err.response?.data?.message ||
        "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(true);
  }, []);

  // Statistics
  const statistics = useMemo(() => {
    return {
      total: orders.length,
      progress: orders.filter(
        (o) => o.status === "In Progress"
      ).length,
      pending: orders.filter(
        (o) =>
          o.status === "Pending" ||
          o.status === "Pending Payment"
      ).length,
      completed: orders.filter(
        (o) => o.status === "Completed"
      ).length
    };
  }, [orders]);

  // Search and status filters
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const service =
        order.serviceId || order.service || order.gigId || {};

      const title =
        service.title ||
        service.serviceName ||
        service.name ||
        // "Service";
        order.projectId?.title ||
        "Untitled Order";

      const client =
        typeof order.clientId === "object"
          ? order.clientId?.name
          : order.client?.name || order.clientName;

      const searchText =
        `${title} ${client || ""} ${getId(order._id)}`.toLowerCase();

      const matchesSearch = searchText.includes(
        searchTerm.toLowerCase()
      );

      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Pending" &&
          ["Pending", "Pending Payment"].includes(order.status)) ||
        (activeFilter === "In Progress" &&
          order.status === "In Progress") ||
        (activeFilter === "Revision Requested" &&
          order.status === "Revision Requested") ||
        (activeFilter === "Completed" &&
          order.status === "Completed");

      return matchesSearch && matchesFilter;
    });
  }, [orders, searchTerm, activeFilter]);

  // Chat with client
  const handleOrderChat = (order) => {
    const clientId = getId(order.clientId);

    const freelancerId = getId(
      order.freelancerId || order.freelancer || order.sellerId
    );

    const orderId = getId(order._id || order.id);

    const client =
      typeof order.clientId === "object" && order.clientId
        ? order.clientId
        : order.client || {};

    if (!clientId || !freelancerId || !orderId) {
      toast.error("Unable to open chat. Order information is missing.");
      return;
    }

    navigate("/message", {
      state: {
        clientId,
        freelancerId,
        orderId,
        contact: {
          name: client.name || "Client",
          profileImage: client.profileImage || ""
        },
        orderTitle:
          order.serviceId?.title ||
          order.service?.title ||
          order.projectId?.title ||
          "Order"
      }
    });
  };

  // Start work
  const handleStartWork = async (orderId) => {
    try {
      setActionLoading(orderId);

      await request.patch(`/orders/${orderId}/start`);

      toast.success("Work started successfully!");

      await fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to start work.");
    } finally {
      setActionLoading("");
    }
  };

  // Update progress
  const handleUpdateProgress = async (orderId) => {
    const progress = Number(progressValues[orderId]);

    if (!Number.isInteger(progress) || progress < 10 || progress > 100) {
      toast.warning("Please select progress between 10% and 100%.");
      return;
    }

    try {
      setActionLoading(orderId);

      await request.patch(`/orders/${orderId}/progress`, {
        progress
      });

      toast.success("Project progress updated successfully!");

      await fetchOrders();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Unable to update project progress."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Delivery modal
  const openDeliveryModal = (order, isRevision = false) => {
    setSelectedDeliveryOrder(order);
    setIsRevisionDelivery(isRevision);
  };

  const closeDeliveryModal = () => {
    if (actionLoading) return;

    setSelectedDeliveryOrder(null);
    setIsRevisionDelivery(false);
  };

  // Submit delivery
  const handleSubmitDelivery = async (orderId, isRevision = false) => {
    const message = deliveryMessages[orderId]?.trim();
    const files = deliveryFiles[orderId] || [];
    const liveProjectUrl = liveProjectUrls[orderId]?.trim() || "";

    if (!message || message.length < 10) {
      toast.warning("Delivery message must contain at least 10 characters.");
      return;
    }

    if (files.length === 0) {
      toast.warning("Please select at least one delivery file.");
      return;
    }

    if (liveProjectUrl) {
      try {
        const parsedUrl = new URL(liveProjectUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          toast.warning("Only HTTP and HTTPS project URLs are allowed.");
          return;
        }
      } catch {
        toast.warning("Please enter a valid project URL.");
        return;
      }
    }

    try {
      setActionLoading(orderId);

      const formData = new FormData();

      formData.append("message", message);
      formData.append("liveProjectUrl", liveProjectUrl);

      files.forEach((file) => {
        formData.append("files", file);
      });

      const endpoint = isRevision
        ? `/orders/${orderId}/resubmit`
        : `/orders/${orderId}/delivery`;

      await request.post(endpoint, formData);

      toast.success(
        isRevision
          ? "Revised delivery submitted successfully!"
          : "Delivery submitted successfully!"
      );

      setDeliveryMessages((prev) => ({
        ...prev,
        [orderId]: ""
      }));

      setDeliveryFiles((prev) => ({
        ...prev,
        [orderId]: []
      }));

      setLiveProjectUrls((prev) => ({
        ...prev,
        [orderId]: ""
      }));

      setSelectedDeliveryOrder(null);
      setIsRevisionDelivery(false);

      await fetchOrders();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Unable to submit delivery. Please try again."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Helper: Order information
  const getOrderDetails = (order) => {
    const service =
      order.serviceId || order.service || order.gigId || {};

    console.log("Order ID:", order._id);
    console.log("Service data:", service);

    const project = order.projectId || {};

    const client =
      typeof order.clientId === "object" && order.clientId
        ? order.clientId
        : order.client || {};

    const serviceTitle =
      service.title ||
      service.serviceName ||
      service.name;

    const projectTitle = project.title;
    return {
      // title:
      //   service.title ||
      //   service.serviceName ||
      //   service.name ||
      //   "Service",
      title: serviceTitle || projectTitle || "Untitled Order",

      label: serviceTitle
        ? "ORDERED SERVICE"
        : projectTitle
          ? "ORDERED PROJECT"
          : "ORDER DETAILS",

      image:
        service.image ||
        service.coverImage ||
        service.imageUrl ||
        "",

      clientName:
        client.name || order.clientName || "Client",

      clientImage: client.profileImage || "",

      amount:
        order.amount != null
          ? order.amount
          : order.price != null
            ? order.price
            : null
    };
  };

  const getStatusClass = (status) => {
    return String(status || "Pending")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
  };

  return (
    <div className="freelancer-orders-page">

      {/* TOP NAVIGATION */}
      <div className="orders-topbar">
        <button
          className="back-dashboard-btn"
          onClick={() => navigate("/freelancer-dashboard")}
        >
          <FiArrowLeft />
          Dashboard
        </button>

        <div className="orders-breadcrumb">
          Workspace <span>/</span> My Orders
        </div>

        <button
          className="refresh-orders-btn"
          onClick={() => fetchOrders(true)}
          disabled={loading}
        >
          <FiRefreshCw />
          Refresh
        </button>
      </div>

      {/* PAGE HEADER */}
      <header className="freelancer-orders-header">
        <div>
          <span className="orders-eyebrow">
            FREELANCER WORKSPACE
          </span>

          <h1>My Orders</h1>

          <p>
            Manage your projects, communicate with clients
            and deliver exceptional work.
          </p>
        </div>
      </header>

      {loading ? (
        <div className="orders-message">
          <FiPackage size={32} />
          <p>Loading your orders...</p>
        </div>
      ) : (
        <>
          {/* STATISTICS */}
          <section className="orders-statistics">

            <div className="order-stat-card">
              <div className="stat-icon total-icon">
                <FiBriefcase />
              </div>
              <div>
                <span>Total Orders</span>
                <h3>{statistics.total}</h3>
              </div>
            </div>

            <div className="order-stat-card">
              <div className="stat-icon progress-icon">
                <FiClock />
              </div>
              <div>
                <span>In Progress</span>
                <h3>{statistics.progress}</h3>
              </div>
            </div>

            <div className="order-stat-card">
              <div className="stat-icon pending-icon">
                <FiPackage />
              </div>
              <div>
                <span>Pending</span>
                <h3>{statistics.pending}</h3>
              </div>
            </div>

            <div className="order-stat-card">
              <div className="stat-icon completed-icon">
                <FiCheckCircle />
              </div>
              <div>
                <span>Completed</span>
                <h3>{statistics.completed}</h3>
              </div>
            </div>

          </section>

          {/* ORDER SECTION */}
          <section className="orders-main-section">

            <div className="orders-section-heading">
              <div>
                <h2>Your Projects</h2>
                <p>View and manage all your assigned orders.</p>
              </div>

              <span className="orders-count">
                {filteredOrders.length} Orders
              </span>
            </div>

            {/* SEARCH AND FILTER */}
            <div className="orders-toolbar">

              <div className="orders-search">
                <FiSearch />
                <input
                  type="text"
                  placeholder="Search by service, client or order ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                {searchTerm && (
                  <button onClick={() => setSearchTerm("")}>
                    <FiX />
                  </button>
                )}
              </div>

              <div className="orders-filter-tabs">
                {[
                  "All",
                  "Pending",
                  "In Progress",
                  "Revision Requested",
                  "Completed"
                ].map((filter) => (
                  <button
                    key={filter}
                    className={
                      activeFilter === filter ? "active" : ""
                    }
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}
                  </button>
                ))}
              </div>

            </div>

            {/* ORDERS LIST */}
            {filteredOrders.length === 0 ? (
              <div className="no-freelancer-orders">
                <div className="empty-order-icon">
                  <FiPackage />
                </div>

                <h2>
                  {orders.length === 0
                    ? "No Orders Yet"
                    : "No Matching Orders"}
                </h2>

                <p>
                  {orders.length === 0
                    ? "When a client places an order for your service, it will appear here."
                    : "Try changing your search or selecting another order status."}
                </p>

                {orders.length > 0 && (
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setActiveFilter("All");
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="freelancer-orders-grid">

                {filteredOrders.map((order) => {
                  const details = getOrderDetails(order);

                  const status = order.status || "Pending";
                  const orderId = getId(order._id || order.id);

                  const progress = Math.min(
                    100,
                    Math.max(0, Number(order.progress || 0))
                  );

                  const selectedProgress =
                    progressValues[orderId] ?? progress;

                  const orderDate =
                    order.createdAt || order.orderDate;

                  return (
                    <article
                      className="freelancer-order-card"
                      key={orderId}
                    >

                      {/* CARD HEADER */}
                      <div className="order-card-header">
                        <div className="order-id-info">
                          <span>ORDER ID</span>
                          <strong>#{orderId.slice(-10)}</strong>
                        </div>

                        <span
                          className={`order-status status-${getStatusClass(status)}`}
                        >
                          <span className="status-dot"></span>
                          {status}
                        </span>
                      </div>

                      {/* SERVICE DETAILS */}
                      <div className="order-service-section">

                        <div className="order-service-image">
                          {details.image ? (
                            <img
                              src={getImageUrl(details.image)}
                              alt={details.title}
                            />
                          ) : (
                            <FiPackage />
                          )}
                        </div>

                        <div className="order-service-info">
                          <span className="service-label">
                            {/* ORDERED SERVICE */}
                            {details.label}
                          </span>

                          <h3>{details.title}</h3>

                          <div className="order-client-info">
                            {details.clientImage ? (
                              <img
                                src={getImageUrl(details.clientImage)}
                                alt={details.clientName}
                              />
                            ) : (
                              <span className="client-avatar">
                                <FiUser />
                              </span>
                            )}

                            <span>
                              Client: <strong>{details.clientName}</strong>
                            </span>
                          </div>
                        </div>

                        <div className="order-price">
                          <span>ORDER VALUE</span>
                          <strong>
                            {details.amount != null
                              ? `₹${details.amount}`
                              : "N/A"}
                          </strong>
                        </div>

                      </div>

                      {/* ORDER META */}
                      <div className="order-meta-section">

                        <div className="order-meta-item">
                          <FiCalendar />
                          <div>
                            <span>Order Date</span>
                            <strong>
                              {orderDate
                                ? new Date(orderDate).toLocaleDateString()
                                : "Not available"}
                            </strong>
                          </div>
                        </div>

                        <div className="order-meta-item">
                          <FiBriefcase />
                          <div>
                            <span>Project Status</span>
                            <strong>{status}</strong>
                          </div>
                        </div>

                        <div className="order-meta-item">
                          <FiDollarSign />
                          <div>
                            <span>Payment</span>
                            <strong>
                              {order.status === "Pending Payment"
                                ? "Awaiting Payment"
                                : "Order Active"}
                            </strong>
                          </div>
                        </div>

                      </div>

                      {/* PROJECT PROGRESS */}
                      {/* <div className="order-progress-section">

                        <div className="order-progress-heading">
                          <div>
                            <strong>Project Progress</strong>
                            <span>Track your work completion</span>
                          </div>

                          <strong className="progress-percentage">
                            {progress}%
                          </strong>
                        </div>

                        <div className="order-progress-track">
                          <div
                            className="order-progress-fill"
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        {status === "In Progress" && (
                          <div className="progress-update-controls">

                            <div className="progress-slider-row">
                              <label>Update project progress</label>
                              <strong>{selectedProgress}%</strong>
                            </div>

                            <input
                              type="range"
                              min="10"
                              max="100"
                              step="10"
                              value={selectedProgress}
                              onChange={(e) =>
                                setProgressValues((prev) => ({
                                  ...prev,
                                  [orderId]: Number(e.target.value)
                                }))
                              }
                            />

                            <button
                              className="save-progress-btn"
                              disabled={
                                actionLoading === orderId ||
                                selectedProgress === progress
                              }
                              onClick={() =>
                                handleUpdateProgress(orderId)
                              }
                            >
                              {actionLoading === orderId
                                ? "Saving..."
                                : "Save Progress"}
                            </button>

                          </div>
                        )}

                      </div> */}

                      {/* ACTION BUTTONS */}
                      <div className="order-card-actions">

                        <button
                          className="view-order-btn"
                          onClick={() =>
                            navigate(
                              `/freelancer-order-details/${orderId}`
                            )
                          }
                        >
                          <FiEye />
                          View Order
                        </button>

                        {status === "Paid" && (
                          <button
                            className="start-work-btn"
                            disabled={actionLoading === orderId}
                            onClick={() => handleStartWork(orderId)}
                          >
                            {actionLoading === orderId
                              ? "Starting..."
                              : "Start Work"}
                          </button>
                        )}

                        {status === "In Progress" && progress === 100 && (
                          <button
                            className="delivery-open-btn"
                            onClick={() => openDeliveryModal(order)}
                          >
                            <FiUploadCloud />
                            Submit Delivery
                          </button>
                        )}

                        {status === "Revision Requested" && (
                          <button
                            className="revision-open-btn"
                            onClick={() => openDeliveryModal(order, true)}
                          >
                            <FiRefreshCw />
                            Submit Revision
                          </button>
                        )}

                        <button
                          className="chat-client-btn"
                          onClick={() => handleOrderChat(order)}
                        >
                          <FiMessageCircle />
                          Chat with Client
                        </button>

                      </div>

                    </article>
                  );
                })}

              </div>
            )}

          </section>
        </>
      )}

      {/* DELIVERY MODAL */}
      {selectedDeliveryOrder && (
        <div
          className="delivery-modal-overlay"
          onClick={closeDeliveryModal}
        >
          <div
            className="delivery-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="delivery-modal-header">
              <div className="delivery-modal-icon">
                <FiUploadCloud />
              </div>

              <div>
                <h2>
                  {isRevisionDelivery
                    ? "Submit Revised Delivery"
                    : "Submit Your Delivery"}
                </h2>

                <p>
                  {isRevisionDelivery
                    ? "Upload your updated work for the client."
                    : "Share your completed work with the client."}
                </p>
              </div>

              <button
                className="delivery-modal-close"
                onClick={closeDeliveryModal}
                disabled={
                  actionLoading === getId(selectedDeliveryOrder._id)
                }
              >
                <FiX />
              </button>
            </div>

            <div className="delivery-modal-body">

              {isRevisionDelivery &&
                selectedDeliveryOrder.revisionMessage && (
                  <div className="revision-feedback">
                    <strong>Client's Revision Request</strong>
                    <p>{selectedDeliveryOrder.revisionMessage}</p>
                  </div>
                )}

              <label>Delivery Message</label>

              <textarea
                placeholder="Describe the work you completed (minimum 10 characters)..."
                value={
                  deliveryMessages[getId(selectedDeliveryOrder._id)] || ""
                }
                onChange={(e) =>
                  setDeliveryMessages((prev) => ({
                    ...prev,
                    [getId(selectedDeliveryOrder._id)]: e.target.value
                  }))
                }
              />

              <label>Live Project URL (Optional)</label>

              <input
                type="url"
                placeholder="https://your-project.vercel.app"
                value={
                  liveProjectUrls[getId(selectedDeliveryOrder._id)] || ""
                }
                onChange={(e) =>
                  setLiveProjectUrls((prev) => ({
                    ...prev,
                    [getId(selectedDeliveryOrder._id)]: e.target.value
                  }))
                }
              />

              <small>
                Share your deployed project URL so the client can preview it.
              </small>

              <label>Upload Delivery Files</label>

              <div className="delivery-modal-upload">
                <FiUploadCloud />

                <input
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.webp,.pdf,.zip,.doc,.docx,.txt"
                  onChange={(e) =>
                    setDeliveryFiles((prev) => ({
                      ...prev,
                      [getId(selectedDeliveryOrder._id)]: Array.from(
                        e.target.files || []
                      )
                    }))
                  }
                />

                <p>Images, PDF, ZIP, DOC, DOCX and TXT</p>
              </div>

              {deliveryFiles[
                getId(selectedDeliveryOrder._id)
              ]?.length > 0 && (
                  <div className="selected-files">
                    {deliveryFiles[
                      getId(selectedDeliveryOrder._id)
                    ].map((file, index) => (
                      <p key={`${file.name}-${index}`}>
                        <FiCheckCircle />
                        {file.name}
                      </p>
                    ))}
                  </div>
                )}

            </div>

            <div className="delivery-modal-footer">

              <button
                className="modal-cancel-btn"
                onClick={closeDeliveryModal}
                disabled={
                  actionLoading === getId(selectedDeliveryOrder._id)
                }
              >
                Cancel
              </button>

              <button
                className="modal-submit-btn"
                disabled={
                  actionLoading === getId(selectedDeliveryOrder._id)
                }
                onClick={() =>
                  handleSubmitDelivery(
                    getId(selectedDeliveryOrder._id),
                    isRevisionDelivery
                  )
                }
              >
                {actionLoading === getId(selectedDeliveryOrder._id)
                  ? "Submitting..."
                  : "Submit Delivery"}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default FreelancerOrders;
