import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiPackage ,FiMessageCircle } from "react-icons/fi";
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


  // Chat
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  // const handleOrderChat = (order) => {
  //   const freelancerId = currentUser?._id || currentUser?.id;

  //   const client =
  //     typeof order.clientId === "object" && order.clientId !== null
  //       ? order.clientId
  //       : {};

  //   const clientId = client._id || client.id || order.clientId;

  //   if (!clientId || !freelancerId || !order._id) {
  //     alert("Unable to open chat. Order information is missing.");
  //     return;
  //   }

  //   navigate("/message", {
  //     state: {
  //       clientId: String(clientId),
  //       freelancerId: String(freelancerId),
  //       orderId: String(order._id),
  //       contact: {
  //         name: client.name || "Client",
  //         profileImage: client.profileImage || "",
  //       },
  //       orderTitle: order.serviceId?.title || "Order",
  //     },
  //   });
  // };

  const handleOrderChat = (order) => {
    const clientId = getId(order.clientId);

    const freelancerId = getId(
      order.freelancerId || order.freelancer || order.sellerId
    );

    const orderId = getId(order._id || order.id);

    const client =
      typeof order.clientId === "object" && order.clientId !== null
        ? order.clientId
        : {};

    if (!clientId || !freelancerId || !orderId) {
      console.log("Missing order chat IDs:", {
        clientId,
        freelancerId,
        orderId,
        order,
      });

      alert("Unable to open chat. Order information is missing.");
      return;
    }

    console.log("Freelancer opening order chat:", {
      clientId,
      freelancerId,
      orderId,
    });

    navigate("/message", {
      state: {
        clientId,
        freelancerId,
        orderId,
        contact: {
          name: client.name || "Client",
          profileImage: client.profileImage || "",
        },
        orderTitle:
          order.serviceId?.title ||
          order.service?.title ||
          "Order",
      },
    });
  };



  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Order workflow states
  const [actionLoading, setActionLoading] = useState("");
  const [deliveryMessages, setDeliveryMessages] = useState({});
  const [deliveryFiles, setDeliveryFiles] = useState({});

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

    // Refresh orders after workflow actions
  const fetchOrders = async () => {
    try {
      const response = await request.get("/orders");

      const responseData = response.data;

      const allOrders = Array.isArray(responseData)
        ? responseData
        : Array.isArray(responseData?.data)
        ? responseData.data
        : Array.isArray(responseData?.orders)
        ? responseData.orders
        : [];

      const user = JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );

      const freelancerId = getId(
        user?._id || user?.id || user?.userId || user?.freelancerId
      );

      const myOrders = allOrders.filter((order) => {
        const assignedFreelancer =
          order.freelancerId || order.freelancer || order.sellerId;

        return getId(assignedFreelancer) === freelancerId;
      });

      setOrders(myOrders);
    } catch (err) {
      console.error("Error refreshing orders:", err);
      alert(err.response?.data?.message || "Unable to refresh orders.");
    }
  };

  // Start working on a paid order
  const handleStartWork = async (orderId) => {
    try {
      setActionLoading(orderId);

      await request.patch(`/orders/${orderId}/start`);

      alert("Work started successfully!");

      await fetchOrders();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to start work."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Submit delivery or revised delivery
  const handleSubmitDelivery = async (orderId, isRevision = false) => {
    const message = deliveryMessages[orderId]?.trim();
    const files = deliveryFiles[orderId] || [];

    if (!message || message.length < 10) {
      alert("Delivery message must contain at least 10 characters.");
      return;
    }

    if (files.length === 0) {
      alert("Please select at least one delivery file.");
      return;
    }

    try {
      setActionLoading(orderId);

      const formData = new FormData();
      formData.append("message", message);

      files.forEach((file) => {
        formData.append("files", file);
      });

      const endpoint = isRevision
        ? `/orders/${orderId}/resubmit`
        : `/orders/${orderId}/delivery`;

      await request.post(endpoint, formData);

      alert(
        isRevision
          ? "Revised delivery submitted successfully!"
          : "Delivery submitted successfully!"
      );

      // Clear delivery form for this order
      setDeliveryMessages((prev) => ({
        ...prev,
        [orderId]: "",
      }));

      setDeliveryFiles((prev) => ({
        ...prev,
        [orderId]: [],
      }));

      await fetchOrders();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to submit delivery. Please try again."
      );
    } finally {
      setActionLoading("");
    }
  };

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

                    {/* PAID: Freelancer can start work */}
                    {status === "Paid" && (
                      <button
                        type="button"
                        className="workflow-btn start-work-btn"
                        disabled={actionLoading === orderId}
                        onClick={() => handleStartWork(orderId)}
                      >
                        {actionLoading === orderId ? "Starting..." : "Start Work"}
                      </button>
                    )}

                    {/* IN PROGRESS: Submit first delivery */}
                    {status === "In Progress" && (
                      <div className="delivery-form">
                        <h4>Submit Delivery</h4>

                        <textarea
                          placeholder="Describe your completed work (minimum 10 characters)..."
                          value={deliveryMessages[orderId] || ""}
                          onChange={(e) =>
                            setDeliveryMessages((prev) => ({
                              ...prev,
                              [orderId]: e.target.value,
                            }))
                          }
                        />

                        <label className="delivery-file-label">
                          Upload Delivery Files
                          <input
                            type="file"
                            multiple
                            accept=".jpg,.jpeg,.png,.webp,.pdf,.zip,.doc,.docx,.txt"
                            onChange={(e) =>
                              setDeliveryFiles((prev) => ({
                                ...prev,
                                [orderId]: Array.from(e.target.files || []),
                              }))
                            }
                          />
                        </label>

                        {deliveryFiles[orderId]?.length > 0 && (
                          <div className="selected-files">
                            {deliveryFiles[orderId].map((file, index) => (
                              <p key={`${file.name}-${index}`}>
                                📎 {file.name}
                              </p>
                            ))}
                          </div>
                        )}

                        <button
                          type="button"
                          className="workflow-btn delivery-submit-btn"
                          disabled={actionLoading === orderId}
                          onClick={() => handleSubmitDelivery(orderId, false)}
                        >
                          {actionLoading === orderId
                            ? "Submitting..."
                            : "Submit Delivery"}
                        </button>
                      </div>
                    )}

                    {/* REVISION REQUESTED: Submit revised work */}
                    {status === "Revision Requested" && (
                      <div className="delivery-form">
                        <h4>Submit Revised Delivery</h4>

                        {order.revisionMessage && (
                          <div className="revision-feedback">
                            <strong>Client's Revision Request:</strong>
                            <p>{order.revisionMessage}</p>
                          </div>
                        )}

                        <textarea
                          placeholder="Describe the changes you made (minimum 10 characters)..."
                          value={deliveryMessages[orderId] || ""}
                          onChange={(e) =>
                            setDeliveryMessages((prev) => ({
                              ...prev,
                              [orderId]: e.target.value,
                            }))
                          }
                        />

                        <label className="delivery-file-label">
                          Upload Revised Files
                          <input
                            type="file"
                            multiple
                            accept=".jpg,.jpeg,.png,.webp,.pdf,.zip,.doc,.docx,.txt"
                            onChange={(e) =>
                              setDeliveryFiles((prev) => ({
                                ...prev,
                                [orderId]: Array.from(e.target.files || []),
                              }))
                            }
                          />
                        </label>

                        {deliveryFiles[orderId]?.length > 0 && (
                          <div className="selected-files">
                            {deliveryFiles[orderId].map((file, index) => (
                              <p key={`${file.name}-${index}`}>
                                📎 {file.name}
                              </p>
                            ))}
                          </div>
                        )}

                        <button
                          type="button"
                          className="workflow-btn delivery-submit-btn"
                          disabled={actionLoading === orderId}
                          onClick={() => handleSubmitDelivery(orderId, true)}
                        >
                          {actionLoading === orderId
                            ? "Submitting..."
                            : "Submit Revised Delivery"}
                        </button>
                      </div>
                    )}

                    <button
                        className="view-order-btn"
                        onClick={() => handleOrderChat(order)}
                      >
                        <FiMessageCircle />
                        Chat with Client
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

