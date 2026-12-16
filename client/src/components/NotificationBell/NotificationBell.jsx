
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FiBell, FiCheck, FiCheckCircle } from "react-icons/fi";

import "./NotificationBell.scss";

const API_URL = "http://localhost:5000/api/notifications";

const NotificationBell = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch logged-in user's notifications
  const fetchNotifications = async (showLoader = true) => {
    try {
      // setLoading(true);
      if (showLoader) {
        setLoading(true);
      }

      setError("");

      const response = await axios.get(API_URL, {
        withCredentials: true,
      });

      // setNotifications(response.data.data || []);
      // setUnreadCount(response.data.unreadCount || 0);
      const allNotifications = response.data.data || [];

      // Show only unread notifications in the dropdown
      setNotifications(
        allNotifications.filter((notification) => !notification.isRead)
      );

      // setUnreadCount(response.data.unreadCount);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (err) {
      console.error("Notification Error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load notifications."
      );
    } finally {
      // setLoading(false);
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Automatically check for new notifications every 5 seconds
    const interval = setInterval(() => {
      fetchNotifications(false);
    }, 5000);

    // Clear interval when component unmounts
    return () => clearInterval(interval);
  }, []);

  // Mark one notification as read
  // const markAsRead = async (notificationId) => {
  //   try {
  //     await axios.put(
  //       `${API_URL}/${notificationId}/read`,
  //       {},
  //       { withCredentials: true }
  //     );

  //     setNotifications((previous) =>
  //       previous.map((notification) =>
  //         notification._id === notificationId
  //           ? { ...notification, isRead: true }
  //           : notification
  //       )
  //     );

  //     setUnreadCount((previous) => Math.max(0, previous - 1));
  //   } catch (err) {
  //     console.error("Mark Notification Read Error:", err);
  //   }
  // };
  const markAsRead = async (notificationId) => {
    try {
      await axios.put(
        `${API_URL}/${notificationId}/read`,
        {},
        { withCredentials: true }
      );

      // Remove notification from the dropdown
      setNotifications((previous) =>
        previous.filter(
          (notification) => notification._id !== notificationId
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));

    } catch (err) {
      console.error("Mark Notification Read Error:", err);
    }
  };

  // Mark all notifications as read
  // const markAllAsRead = async () => {
  //   try {
  //     await axios.put(
  //       `${API_URL}/read-all`,
  //       {},
  //       { withCredentials: true }
  //     );

  //     setNotifications((previous) =>
  //       previous.map((notification) => ({
  //         ...notification,
  //         isRead: true,
  //       }))
  //     );

  //     setUnreadCount(0);
  //   } catch (err) {
  //     console.error("Mark All Notifications Read Error:", err);
  //   }
  // };
  const markAllAsRead = async () => {
    try {
      await axios.put(
        `${API_URL}/read-all`,
        {},
        { withCredentials: true }
      );

      // Remove all notifications from dropdown
      setNotifications([]);

      setUnreadCount(0);

    } catch (err) {
      console.error("Mark All Notifications Read Error:", err);
    }
  };

  const formatTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // const handleNotificationClick = (notification) => {
  //   if (!notification.isRead) {
  //     markAsRead(notification._id);
  //   }
  // };

  const handleNotificationClick = async (notification) => {
    // Mark notification as read
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    // Close notification dropdown
    setIsOpen(false);

    const orderId = notification.relatedId;

    // Get logged-in user's role
    let userRole = "";

    try {
      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );

      userRole = String(currentUser?.role || "").toLowerCase();
    } catch (error) {
      console.error("Unable to get current user:", error);
    }

    switch (notification.type) {
      // Order-related notifications
      case "NEW_ORDER":
      case "PAYMENT_RECEIVED":
      case "PAYMENT_SUCCESS":
      case "ORDER_STARTED":
      case "ORDER_DELIVERED":
      case "REVISION_REQUESTED":
      case "ORDER_REDELIVERED":
      case "ORDER_COMPLETED":
      case "ORDER_STATUS_UPDATED":

        if (!orderId) return;

        if (userRole === "freelancer") {
          navigate(`/freelancer-order-details/${orderId}`);
        } else if (userRole === "client") {
          // navigate("/my-orders");
          navigate(`/client-order-details/${orderId}`);
        } else if (userRole === "admin") {
          navigate("/admin/orders");
        }

        break;

      // Chat notification
      // case "NEW_MESSAGE":
      //   navigate("/message");
      //   break;
      case "NEW_MESSAGE":
        try {
          if (!orderId) return;

          const response = await axios.get(
            `http://localhost:5000/api/messages/notification-conversation/${orderId}`,
            { withCredentials: true }
          );

          const conversation = response.data.data;

          navigate("/message", {
            state: {
              clientId: conversation.clientId,
              freelancerId: conversation.freelancerId,
              orderId: conversation.orderId,
            },
          });
        } catch (error) {
          console.error(
            "Unable to open notification conversation:",
            error
          );

          navigate("/messages");
        }
        break;

      // New user registration notifications
      case "NEW_CLIENT_REGISTERED":
        navigate("/admin/clients");
        break;

      case "NEW_FREELANCER_REGISTERED":
        // navigate("/admin/freelancers");
        if (notification.relatedId) {
          navigate(`/admin/freelancer-verification/${notification.relatedId}`);
        } else {
          navigate("/admin/freelancer-verification");
        }
        break;

      // New review notification
      case "NEW_REVIEW":
        if (userRole === "freelancer") {
          navigate("/freelancer-reviews");
        }
        break;

      // New proposal received by client
      case "NEW_PROPOSAL_RECEIVED":
        if (userRole === "client" && orderId) {
          navigate(`/client/project/${orderId}/proposals`);
        }
        break;

      // Proposal notifications
      case "PROPOSAL_ACCEPTED":
        if (userRole === "freelancer" && orderId) {
          navigate(`/freelancer-order-details/${orderId}`);
        }
        break;

      case "PROPOSAL_REJECTED":
        if (userRole === "freelancer") {
          navigate("/available-projects");
        }
        break;

      default:
        console.log("No navigation configured for:", notification.type);
        break;
    }
  };
  return (
    <div className="notification-wrapper">
      <button
        type="button"
        className="notification-bell-btn"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="Notifications"
      >
        <FiBell />

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <div>
              <h3>Notifications</h3>
              <p>
                {unreadCount} unread notification
                {unreadCount !== 1 ? "s" : ""}
              </p>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                className="mark-all-btn"
                onClick={markAllAsRead}
              >
                <FiCheckCircle />
                Mark all read
              </button>
            )}
          </div>

          <div className="notification-list">
            {loading ? (
              <div className="notification-message">
                Loading notifications...
              </div>
            ) : error ? (
              <div className="notification-error">
                {error}
                <button type="button" onClick={fetchNotifications}>
                  Retry
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="notification-message">
                <FiBell />
                <p>No notifications yet.</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`notification-item ${notification.isRead ? "read" : "unread"
                    }`}
                  onClick={() =>
                    handleNotificationClick(notification)
                  }
                >
                  <div className="notification-item-content">
                    <h4>{notification.title}</h4>
                    <p>{notification.message}</p>
                    <span>
                      {formatTime(notification.createdAt)}
                    </span>
                  </div>

                  {!notification.isRead && (
                    <button
                      type="button"
                      className="mark-read-btn"
                      title="Mark as read"
                      onClick={(event) => {
                        event.stopPropagation();
                        markAsRead(notification._id);
                      }}
                    >
                      <FiCheck />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="notification-footer">
            <button
              type="button"
              onClick={fetchNotifications}
              disabled={loading}
            >
              Refresh notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
