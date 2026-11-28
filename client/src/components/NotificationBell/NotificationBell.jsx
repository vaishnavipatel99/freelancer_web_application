
import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiBell, FiCheck, FiCheckCircle } from "react-icons/fi";

import "./NotificationBell.scss";

const API_URL = "http://localhost:5000/api/notifications";

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch logged-in user's notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, {
        withCredentials: true,
      });

      setNotifications(response.data.data || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (err) {
      console.error("Notification Error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Mark one notification as read
  const markAsRead = async (notificationId) => {
    try {
      await axios.put(
        `${API_URL}/${notificationId}/read`,
        {},
        { withCredentials: true }
      );

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      console.error("Mark Notification Read Error:", err);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await axios.put(
        `${API_URL}/read-all`,
        {},
        { withCredentials: true }
      );

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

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

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      markAsRead(notification._id);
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
                  className={`notification-item ${
                    notification.isRead ? "read" : "unread"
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
