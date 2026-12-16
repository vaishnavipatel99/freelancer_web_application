
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  FiArrowLeft,
  FiRefreshCw,
  FiCheckCircle,
  FiXCircle,
  FiEye,
  FiMail,
  FiPhone,
  FiMapPin,
  FiBriefcase,
  FiUser,
  FiX,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./AdminFreelancerVerification.scss";

const AdminFreelancerVerification = () => {
  const navigate = useNavigate();

  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  // const [error, setError] = useState("");
  // const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const [selectedFreelancer, setSelectedFreelancer] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectingFreelancer, setRejectingFreelancer] = useState(null);

  // Fetch pending freelancers
  const fetchPendingFreelancers = useCallback(async () => {
    setLoading(true);
    // setError("");

    try {
      const response = await request.get(
        "/admins/freelancers/pending"
      );

      const records = response.data?.data;

      if (!Array.isArray(records)) {
        throw new Error("Invalid response received from the server.");
      }

      setFreelancers(records);
    } catch (err) {
      // setError(
      //   err.response?.data?.message ||
      //   err.response?.data?.error ||
      //   err.message ||
      //   "Unable to load pending freelancers."
      // );
      toast.error(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to load pending freelancers."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingFreelancers();
  }, [fetchPendingFreelancers]);

  // Approve freelancer
  // const handleApprove = async (freelancer) => {
  //   const confirmed = window.confirm(
  //     `Are you sure you want to approve ${freelancer.name}?`
  //   );

  //   if (!confirmed) return;

  //   setProcessingId(freelancer._id);
  //   // setError("");
  //   // setMessage("");

  //   try {
  //     await request.put(
  //       `/admins/freelancers/${freelancer._id}/verification`,
  //       {
  //         verificationStatus: "Approved",
  //       }
  //     );

  //     setFreelancers((previous) =>
  //       previous.filter((item) => item._id !== freelancer._id)
  //     );

  //     setSelectedFreelancer(null);
  //     // setMessage(
  //     //   `${freelancer.name} has been approved successfully.`
  //     // );
  //     toast.success(
  //     `${freelancer.name} has been approved successfully.`
  //   );
  //   } catch (err) {
  //     // setError(
  //     //   err.response?.data?.message ||
  //     //   err.response?.data?.error ||
  //     //   "Unable to approve this freelancer."
  //     // );
  //     toast.error(
  //     err.response?.data?.message ||
  //     err.response?.data?.error ||
  //     "Unable to approve this freelancer."
  //   );
  //   } finally {
  //     setProcessingId(null);
  //   }
  // };

  const handleApprove = (freelancer) => {
    toast(`Approve ${freelancer.name}?`, {
      description:
        "Are you sure you want to approve this freelancer? They will be able to access freelancer features on the platform.",
      duration: Infinity,

      style: {
        background: "#F0FDF4",
        border: "1px solid #86EFAC",
        color: "#166534",
        borderRadius: "12px",
        padding: "16px",
      },

      action: {
        label: "Confirm",
        onClick: async () => {
          try {
            setProcessingId(freelancer._id);

            await request.put(
              `/admins/freelancers/${freelancer._id}/verification`,
              {
                verificationStatus: "Approved",
              }
            );

            setFreelancers((previous) =>
              previous.filter((item) => item._id !== freelancer._id)
            );

            setSelectedFreelancer(null);

            toast.success(
              `${freelancer.name} has been approved successfully.`,
              {
                style: {
                  background: "#DCFCE7",
                  border: "1px solid #86EFAC",
                  color: "#166534",
                },
              }
            );
          } catch (err) {
            toast.error(
              err.response?.data?.message ||
              err.response?.data?.error ||
              "Unable to approve this freelancer."
            );
          } finally {
            setProcessingId(null);
          }
        },
      },

      cancel: {
        label: "Cancel",
        onClick: () => { },
      },
    });
  };
  // Open rejection modal
  const openRejectModal = (freelancer) => {
    setRejectingFreelancer(freelancer);
    setRejectionReason("");
    setShowRejectModal(true);
  };

  // Reject freelancer
  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      // setError("Please enter a rejection reason.");
      toast.warning("Please enter a rejection reason.");
      return;
    }

    if (!rejectingFreelancer) return;

    const freelancer = rejectingFreelancer;

    setProcessingId(freelancer._id);
    // setError("");
    // setMessage("");

    try {
      await request.put(
        `/admins/freelancers/${freelancer._id}/verification`,
        {
          verificationStatus: "Rejected",
          rejectionReason: rejectionReason.trim(),
        }
      );

      setFreelancers((previous) =>
        previous.filter((item) => item._id !== freelancer._id)
      );

      setSelectedFreelancer(null);
      setShowRejectModal(false);
      setRejectingFreelancer(null);
      setRejectionReason("");
      toast.success(`${freelancer.name} has been rejected.`);

      // setMessage(
      //   `${freelancer.name} has been rejected.`
      // );
    } catch (err) {
      // setError(
      //   err.response?.data?.message ||
      //   err.response?.data?.error ||
      //   "Unable to reject this freelancer."
      // );
      toast.error(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to reject this freelancer."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Display array or text values safely
  const displayValue = (value) => {
    if (Array.isArray(value)) {
      return value.length ? value.join(", ") : "Not specified";
    }

    if (value && typeof value === "object") {
      return (
        value.degree ||
        value.title ||
        value.name ||
        JSON.stringify(value)
      );
    }

    return value || "Not specified";
  };

  return (
    <div className="admin-verification">
      {/* Header */}
      <div className="verification-header">
        <div>
          <button
            className="verification-back-button"
            type="button"
            onClick={() => navigate("/admin-dashboard")}
          >
            <FiArrowLeft /> Back to Dashboard
          </button>

          <h1>Freelancer Verification</h1>

          <p>
            Review freelancer profiles and approve or reject their
            registration requests.
          </p>
        </div>

        <button
          className="verification-refresh-button"
          type="button"
          onClick={fetchPendingFreelancers}
          disabled={loading}
        >
          <FiRefreshCw /> Refresh
        </button>
      </div>

      {/* Messages */}
      {/* {error && (
        <div className="verification-error">{error}</div>
      )}

      {message && (
        <div className="verification-success">{message}</div>
      )} */}

      {/* Pending count */}
      <section className="verification-card">
        <div className="verification-card-heading">
          <div className="verification-heading-icon">
            <FiBriefcase />
          </div>

          <div>
            <h2>Pending Requests</h2>
            <p>
              {loading
                ? "Loading requests..."
                : `${freelancers.length} freelancer requests awaiting review`}
            </p>
          </div>

          <div className="verification-count">
            {freelancers.length}
          </div>
        </div>

        {/* Freelancer list */}
        {loading ? (
          <div className="verification-empty">
            Loading pending freelancers...
          </div>
        ) : freelancers.length === 0 ? (
          <div className="verification-empty">
            Unable to load requests. Please refresh.
          </div>
        ) : freelancers.length === 0 ? (
          <div className="verification-empty">
            <FiCheckCircle className="verification-empty-icon" />
            <h3>No Pending Requests</h3>
            <p>
              All freelancer verification requests have been reviewed.
            </p>
          </div>
        ) : (
          <div className="verification-table-container">
            <table className="verification-table">
              <thead>
                <tr>
                  <th>Freelancer</th>
                  <th>Contact</th>
                  <th>Skills</th>
                  <th>Experience</th>
                  <th>Verification</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {freelancers.map((freelancer) => (
                  <tr key={freelancer._id}>
                    <td>
                      <div className="verification-person">
                        {freelancer.profileImage ? (
                          <img
                            src={freelancer.profileImage}
                            alt={freelancer.name || "Profile"}
                            className="verification-avatar"
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="verification-avatar-placeholder">
                            {(freelancer.name || "?")
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                        )}

                        <div>
                          <strong>
                            {freelancer.name || "Unnamed"}
                          </strong>
                          <small>
                            ID: {(freelancer._id || "").slice(-8)}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="verification-contact">
                        <span>
                          <FiMail />
                          {freelancer.email || "—"}
                        </span>
                        <span>
                          <FiPhone />
                          {freelancer.phone || "—"}
                        </span>
                      </div>
                    </td>

                    <td>
                      <div className="verification-skills">
                        {Array.isArray(freelancer.skills) &&
                          freelancer.skills.length ? (
                          <>
                            {freelancer.skills
                              .slice(0, 3)
                              .map((skill, index) => (
                                <span key={`${skill}-${index}`}>
                                  {skill}
                                </span>
                              ))}
                            {freelancer.skills.length > 3 && (
                              <small>
                                +{freelancer.skills.length - 3} more
                              </small>
                            )}
                          </>
                        ) : (
                          "No skills"
                        )}
                      </div>
                    </td>

                    <td>{displayValue(freelancer.experience)}</td>

                    <td>
                      <span className="verification-pending-badge">
                        Pending
                      </span>
                    </td>

                    <td>
                      <div className="verification-actions">
                        <button
                          type="button"
                          className="verification-view-button"
                          onClick={() =>
                            setSelectedFreelancer(freelancer)
                          }
                          title="View profile"
                        >
                          <FiEye />
                        </button>

                        <button
                          type="button"
                          className="verification-approve-button"
                          disabled={processingId === freelancer._id}
                          onClick={() => handleApprove(freelancer)}
                        >
                          <FiCheckCircle />
                          Approve
                        </button>

                        <button
                          type="button"
                          className="verification-reject-button"
                          disabled={processingId === freelancer._id}
                          onClick={() => openRejectModal(freelancer)}
                        >
                          <FiXCircle />
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Freelancer profile modal */}
      {selectedFreelancer && (
        <div
          className="verification-modal-overlay"
          onClick={() => setSelectedFreelancer(null)}
        >
          <div
            className="verification-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="verification-modal-header">
              <div>
                <h2>Freelancer Profile</h2>
                <p>Review the submitted profile details.</p>
              </div>

              <button
                type="button"
                className="verification-close-button"
                onClick={() => setSelectedFreelancer(null)}
              >
                <FiX />
              </button>
            </div>

            <div className="verification-profile">
              {selectedFreelancer.profileImage ? (
                <img
                  src={selectedFreelancer.profileImage}
                  alt={selectedFreelancer.name || "Profile"}
                  className="verification-profile-image"
                />
              ) : (
                <div className="verification-profile-placeholder">
                  {(selectedFreelancer.name || "?")
                    .charAt(0)
                    .toUpperCase()}
                </div>
              )}

              <h3>{selectedFreelancer.name || "Unnamed"}</h3>
              <span className="verification-pending-badge">
                Pending Verification
              </span>
            </div>

            <div className="verification-details-grid">
              <div className="verification-detail">
                <FiMail />
                <div>
                  <small>Email</small>
                  <strong>{displayValue(selectedFreelancer.email)}</strong>
                </div>
              </div>

              <div className="verification-detail">
                <FiPhone />
                <div>
                  <small>Phone</small>
                  <strong>{displayValue(selectedFreelancer.phone)}</strong>
                </div>
              </div>

              <div className="verification-detail">
                <FiMapPin />
                <div>
                  <small>Location</small>
                  <strong>{displayValue(selectedFreelancer.location)}</strong>
                </div>
              </div>

              <div className="verification-detail">
                <FiBriefcase />
                <div>
                  <small>Experience</small>
                  <strong>{displayValue(selectedFreelancer.experience)}</strong>
                </div>
              </div>

              <div className="verification-detail verification-detail-full">
                <FiUser />
                <div>
                  <small>Bio</small>
                  <strong>{displayValue(selectedFreelancer.bio)}</strong>
                </div>
              </div>

              <div className="verification-detail verification-detail-full">
                <FiBriefcase />
                <div>
                  <small>Skills</small>
                  <strong>{displayValue(selectedFreelancer.skills)}</strong>
                </div>
              </div>

              <div className="verification-detail verification-detail-full">
                <FiBriefcase />
                <div>
                  <small>Education</small>
                  <strong>{displayValue(selectedFreelancer.education)}</strong>
                </div>
              </div>

              <div className="verification-detail verification-detail-full">
                <FiUser />
                <div>
                  <small>Languages</small>
                  <strong>{displayValue(selectedFreelancer.languages)}</strong>
                </div>
              </div>

              <div className="verification-detail verification-detail-full">
                <FiBriefcase />
                <div>
                  <small>Portfolio</small>
                  {selectedFreelancer.portfolio ? (
                    <a
                      href={selectedFreelancer.portfolio}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Portfolio
                    </a>
                  ) : (
                    <strong>Not specified</strong>
                  )}
                </div>
              </div>
            </div>

            <div className="verification-modal-actions">
              <button
                type="button"
                className="verification-approve-button"
                disabled={processingId === selectedFreelancer._id}
                onClick={() => handleApprove(selectedFreelancer)}
              >
                <FiCheckCircle /> Approve
              </button>

              <button
                type="button"
                className="verification-reject-button"
                disabled={processingId === selectedFreelancer._id}
                onClick={() => openRejectModal(selectedFreelancer)}
              >
                <FiXCircle /> Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection reason modal */}
      {showRejectModal && (
        <div
          className="verification-modal-overlay"
          onClick={() => {
            if (processingId === null) {
              setShowRejectModal(false);
            }
          }}
        >
          <div
            className="verification-reject-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="verification-modal-header">
              <div>
                <h2>Reject Freelancer</h2>
                <p>
                  Enter the reason for rejecting this application.
                </p>
              </div>

              <button
                type="button"
                className="verification-close-button"
                onClick={() => setShowRejectModal(false)}
                disabled={processingId !== null}
              >
                <FiX />
              </button>
            </div>

            <label htmlFor="rejectionReason">
              Rejection Reason
            </label>

            <textarea
              id="rejectionReason"
              rows="5"
              placeholder="Explain why this freelancer application is rejected..."
              value={rejectionReason}
              onChange={(event) =>
                setRejectionReason(event.target.value)
              }
            />

            <div className="verification-modal-actions">
              <button
                type="button"
                className="verification-cancel-button"
                disabled={processingId !== null}
                onClick={() => setShowRejectModal(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="verification-reject-button"
                disabled={
                  processingId !== null || !rejectionReason.trim()
                }
                onClick={handleReject}
              >
                <FiXCircle />
                {processingId !== null ? "Rejecting..." : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFreelancerVerification;
