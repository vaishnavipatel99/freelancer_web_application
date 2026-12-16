import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  FiArrowLeft,
  FiRefreshCw,
  FiTrash2,
  FiUsers,
  FiBriefcase,
  FiMail,
  FiPhone,
  FiMapPin,
  FiSearch,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./AdminUsers.scss";

const AdminUsers = ({ type }) => {
  const navigate = useNavigate();

  const isClient = type === "clients";
  const title = isClient ? "Manage Clients" : "Manage Freelancers";
 const endpoint = isClient
  ? "/admins/clients"
  : "/admins/freelancers";

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);
  // const [error, setError] = useState("");
  // const [message, setMessage] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    // setError("");

    try {
      const response = await request.get(endpoint);
      const records = response.data?.data;

      if (!Array.isArray(records)) {
        throw new Error("Invalid response received from the server.");
      }

      setUsers(records);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to load records."
      );
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${user.name || title}?`
    );

    if (!confirmed) return;

    setDeletingId(user._id);
    // setError("");
    // setMessage("");

    try {
      await request.delete(`${endpoint}/${user._id}`);

      setUsers((previous) =>
        previous.filter((item) => item._id !== user._id)
      );

      toast.success(`${title.replace("Manage ", "")} record deleted successfully.`);
    } catch (err) {
      toast.message(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to delete this record."
      );
    } finally {
      setDeletingId(null);
    }
  };


  // const handleStatusChange = async (user) => {
  //     const newStatus = user.status === "Blocked" ? "Active" : "Blocked";

  //     const confirmed = window.confirm(
  //       `Are you sure you want to ${
  //         newStatus === "Blocked" ? "block" : "unblock"
  //       } ${user.name}?`
  //     );

  //     if (!confirmed) return;

  //     setUpdatingStatusId(user._id);

  //     try {
  //       const response = await request.put(
  //         `${endpoint}/${user._id}/status`,
  //         { status: newStatus }
  //       );

  //       setUsers((previous) =>
  //         previous.map((item) =>
  //           item._id === user._id
  //             ? { ...item, status: response.data.data.status }
  //             : item
  //         )
  //       );

  //       toast.success(
  //         `Freelancer ${
  //           newStatus === "Blocked" ? "blocked" : "unblocked"
  //         } successfully.`
  //       );
  //     } catch (err) {
  //       toast.error(
  //         err.response?.data?.message ||
  //         err.response?.data?.error ||
  //         "Unable to update freelancer status."
  //       );
  //     } finally {
  //       setUpdatingStatusId(null);
  //     }
  //   };

const handleStatusChange = (user) => {
  const newStatus = user.status === "Blocked" ? "Active" : "Blocked";

  toast(
    `Are you sure you want to ${
      newStatus === "Blocked" ? "block" : "unblock"
    } ${user.name}?`,
    {
      description:
        newStatus === "Blocked"
          ? "This freelancer will no longer be visible in the marketplace."
          : "This freelancer's active services will become visible again.",

      duration: 10000,

      style: {
        background: "#f0fdf4",
        border: "1px solid #86efac",
        color: "#166534",
        borderRadius: "12px",
        padding: "16px",
      },

      actionButtonStyle: {
        background: "#16a34a",
        color: "#ffffff",
        borderRadius: "7px",
        padding: "7px 16px",
        fontWeight: "600",
      },

      cancelButtonStyle: {
        background: "#ffffff",
        color: "#475569",
        border: "1px solid #d1d5db",
        borderRadius: "7px",
        padding: "7px 14px",
      },

      action: {
        label: newStatus === "Blocked" ? "Block" : "Unblock",
        onClick: async () => {
          setUpdatingStatusId(user._id);

          try {
            const response = await request.put(
              `${endpoint}/${user._id}/status`,
              { status: newStatus }
            );

            setUsers((previous) =>
              previous.map((item) =>
                item._id === user._id
                  ? { ...item, status: response.data.data.status }
                  : item
              )
            );

            toast.success(
              `Freelancer ${
                newStatus === "Blocked" ? "blocked" : "unblocked"
              } successfully.`
            );
          } catch (err) {
            toast.error(
              err.response?.data?.message ||
              err.response?.data?.error ||
              "Unable to update freelancer status."
            );
          } finally {
            setUpdatingStatusId(null);
          }
        },
      },

      cancel: {
        label: "Cancel",
        onClick: () => {},
      },
    }
  );
};


  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase().trim();

    if (!query) return true;

    const fields = [
      user.name,
      user.email,
      user.phone,
      user.location,
      user.status,
      ...(isClient
        ? []
        : [
            user.bio,
            user.experience,
            user.education,
            ...(Array.isArray(user.skills) ? user.skills : []),
            ...(Array.isArray(user.languages) ? user.languages : []),
          ]),
    ];

    return fields.some((field) =>
      String(field || "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="admin-users">
      <div className="admin-users-header">
        <div>
          <button
            className="users-back-button"
            onClick={() => navigate("/admin-dashboard")}
            type="button"
          >
            <FiArrowLeft /> Back to Dashboard
          </button>

          <h1>{title}</h1>

          <p>
            {isClient
              ? "View and manage all registered clients."
              : "View and manage freelancers, skills, and experience."}
          </p>
        </div>

        <button
          className="users-refresh-button"
          onClick={fetchUsers}
          disabled={loading}
          type="button"
        >
          <FiRefreshCw /> Refresh
        </button>
      </div>

      {/* {error && <div className="users-error">{error}</div>}
      {message && <div className="users-success">{message}</div>} */}

      <section className="users-card">
        <div className="users-card-heading">
          <div className="users-heading-icon">
            {isClient ? <FiUsers /> : <FiBriefcase />}
          </div>

          <div>
            <h2>All {isClient ? "Clients" : "Freelancers"}</h2>
            <p>
              {loading
                ? "Loading records..."
                : `${filteredUsers.length} records found`}
            </p>
          </div>
        </div>

        <div className="users-search">
          <FiSearch />
          <input
            type="search"
            placeholder={`Search ${isClient ? "clients" : "freelancers"}...`}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <div className="users-empty">Loading records...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="users-empty">
            No {isClient ? "clients" : "freelancers"} found.
          </div>
        ) : (
          <div className="users-table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>{isClient ? "Client" : "Freelancer"}</th>
                  <th>Contact</th>
                  {isClient ? (
                    <th>Location</th>
                  ) : (
                    <>
                      <th>Skills</th>
                      <th>Experience</th>
                    </>
                  )}
                  <th>Status</th>
                  <th>Joined</th>
                  {!isClient && <th>Action</th>}
                  {/* <th>Action</th> */}
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="users-person">
                        {user.profileImage ? (
                          <img
                            src={user.profileImage}
                            alt={user.name || "Profile"}
                            className="users-avatar"
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="users-avatar-placeholder">
                            {(user.name || "?").charAt(0).toUpperCase()}
                          </div>
                        )}

                        <div>
                          <strong>{user.name || "Unnamed"}</strong>
                          <small>ID: {(user._id || "").slice(-8)}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="users-contact">
                        <span><FiMail /> {user.email || "—"}</span>
                        <span><FiPhone /> {user.phone || "—"}</span>
                      </div>
                    </td>

                    {isClient ? (
                      <td>
                        <span className="users-location">
                          <FiMapPin /> {user.location || "Not specified"}
                        </span>
                      </td>
                    ) : (
                      <>
                        <td>
                          <div className="users-skills">
                            {Array.isArray(user.skills) && user.skills.length
                              ? user.skills.slice(0, 3).map((skill, index) => (
                                  <span key={`${skill}-${index}`}>{skill}</span>
                                ))
                              : "No skills"}
                            {Array.isArray(user.skills) &&
                              user.skills.length > 3 && (
                                <small>+{user.skills.length - 3} more</small>
                              )}
                          </div>
                        </td>
                        <td>{user.experience || "Not specified"}</td>
                      </>
                    )}

                    <td>
                      <span
                        className={`users-status users-status-${(
                          user.status || "Active"
                        ).toLowerCase()}`}
                      >
                        {user.status || "Active"}
                      </span>
                    </td>

                    <td>
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    {!isClient && (
                      <td>
                        <button
                          type="button"
                          className={
                            user.status === "Blocked"
                              ? "users-unblock-button"
                              : "users-block-button"
                          }
                          disabled={updatingStatusId === user._id}
                          onClick={() => handleStatusChange(user)}
                        >
                          {updatingStatusId === user._id
                            ? "Updating..."
                            : user.status === "Blocked"
                            ? "Unblock"
                            : "Block"}
                        </button>
                      </td>
                    )}

                    {/* <td>
                      <button
                        type="button"
                        className="users-delete-button"
                        disabled={deletingId === user._id}
                        onClick={() => handleDelete(user)}
                      >
                        <FiTrash2 />
                        {deletingId === user._id ? "Deleting..." : "Delete"}
                      </button>
                    </td> */}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminUsers;