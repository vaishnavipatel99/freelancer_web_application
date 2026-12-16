
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  FiArrowLeft,
  FiUser,
  FiMail,
  FiDollarSign,
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiRefreshCw,
  FiFileText,
  FiBriefcase,
  FiAlertCircle,
   FiEye,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./ProjectProposals.scss";

const API_SERVER = "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "";

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  return `${API_SERVER}${image.startsWith("/") ? "" : "/"}${image}`;
};

const formatDate = (date) => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime())
    ? "N/A"
    : parsed.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

const getStatusClass = (status) =>
  String(status || "Pending").toLowerCase().replace(/\s+/g, "-");

const ProjectProposals = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [proposals, setProposals] = useState([]);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // const [notice, setNotice] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const getErrorMessage = (err, fallback) =>
    err.response?.data?.error ||
    err.response?.data?.message ||
    err.message ||
    fallback;

  const fetchProposals = useCallback(async () => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    if (role !== "Client") {
      navigate("/marketplace", { replace: true });
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await request.get(
        `/proposals/client/project/${projectId}`,
        authConfig
      );

      const responseData = response.data?.data;

      // Supports either an array response or an object containing proposals.
      const fetchedProposals = Array.isArray(responseData)
        ? responseData
        : responseData?.proposals || [];

      setProposals(fetchedProposals);

      // The backend may return project details with the proposals.
      const projectDetails = responseData?.project || null;
      setProject(projectDetails);
    } catch (err) {
      console.error("Fetch project proposals error:", err.response?.data || err);
      setError(getErrorMessage(err, "Unable to load project proposals."));
    } finally {
      setLoading(false);
    }
  }, [navigate, projectId, role, token]);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  // const handleAccept = async (proposal) => {
  //   const confirmed = window.confirm(
  //     "Are you sure you want to accept this freelancer's proposal? An order will be created."
  //   );

  //   if (!confirmed) return;

  //   try {
  //     setActionLoading(proposal._id);
  //     setError("");
  //     setNotice("");

  //     const response = await request.patch(
  //       `/proposals/${proposal._id}/accept`,
  //       {},
  //       authConfig
  //     );

  //     const createdOrder = response.data?.data?.order;

  //     setNotice(
  //       response.data?.message ||
  //         "Proposal accepted and order created successfully."
  //     );

  //     // Update the selected proposal and other pending proposals locally.
  //     setProposals((previous) =>
  //       previous.map((item) => ({
  //         ...item,
  //         status:
  //           item._id === proposal._id
  //             ? "Accepted"
  //             : item.status === "Pending"
  //               ? "Rejected"
  //               : item.status,
  //       }))
  //     );

  //     if (createdOrder?._id) {
  //       const goToOrder = window.confirm(
  //         "Your order has been created. Would you like to view the order now?"
  //       );

  //       if (goToOrder) {
  //         navigate(`/order-confirmation/${createdOrder._id}`);
  //       }
  //     }
  //   } catch (err) {
  //     console.error("Accept proposal error:", err.response?.data || err);
  //     setError(getErrorMessage(err, "Unable to accept this proposal."));
  //   } finally {
  //     setActionLoading("");
  //   }
  // };

  const handleAccept = (proposal) => {
  toast("Accept this freelancer's proposal?", {
    description:
      "An order will be created after you accept this proposal.",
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
          setActionLoading(proposal._id);
          setError("");

          const response = await request.patch(
            `/proposals/${proposal._id}/accept`,
            {},
            authConfig
          );

          const createdOrder = response.data?.data?.order;

          setProposals((previous) =>
            previous.map((item) => ({
              ...item,
              status:
                item._id === proposal._id
                  ? "Accepted"
                  : item.status === "Pending"
                    ? "Rejected"
                    : item.status,
            }))
          );

          toast.success(
            response.data?.message ||
              "Proposal accepted and order created successfully.",
            {
              style: {
                background: "#DCFCE7",
                border: "1px solid #86EFAC",
                color: "#166534",
              },
            }
          );

          if (createdOrder?._id) {
            toast("Your order has been created!", {
              description: "Would you like to view the order now?",
              duration: Infinity,
              style: {
                background: "#F0FDF4",
                border: "1px solid #86EFAC",
                color: "#166534",
                borderRadius: "12px",
                padding: "16px",
              },
              action: {
                label: "View Order",
                onClick: () =>
                  navigate(`/order-confirmation/${createdOrder._id}`),
              },
              cancel: {
                label: "Stay Here",
                onClick: () => {},
              },
            });
          }
        } catch (err) {
          console.error("Accept proposal error:", err.response?.data || err);

          toast.error(
            getErrorMessage(err, "Unable to accept this proposal.")
          );
        } finally {
          setActionLoading("");
        }
      },
    },
    cancel: {
      label: "Cancel",
      onClick: () => {},
    },
  });
};
  // const handleReject = async (proposal) => {
  //   const confirmed = window.confirm(
  //     "Are you sure you want to reject this proposal?"
  //   );

  //   if (!confirmed) return;

  //   try {
  //     setActionLoading(proposal._id);
  //     setError("");
  //     setNotice("");

  //     const response = await request.patch(
  //       `/proposals/${proposal._id}/reject`,
  //       {},
  //       authConfig
  //     );

  //     setProposals((previous) =>
  //       previous.map((item) =>
  //         item._id === proposal._id
  //           ? { ...item, status: "Rejected" }
  //           : item
  //       )
  //     );

  //     setNotice(
  //       response.data?.message || "Proposal rejected successfully."
  //     );
  //   } catch (err) {
  //     console.error("Reject proposal error:", err.response?.data || err);
  //     setError(getErrorMessage(err, "Unable to reject this proposal."));
  //   } finally {
  //     setActionLoading("");
  //   }
  // };

  const handleReject = (proposal) => {
  toast("Reject this proposal?", {
    description:
      "Are you sure you want to reject this freelancer's proposal?",
    duration: Infinity,
    style: {
      background: "#F0FDF4",
      border: "1px solid #86EFAC",
      color: "#166534",
      borderRadius: "12px",
      padding: "16px",
    },
    action: {
      label: "Reject",
      onClick: async () => {
        try {
          setActionLoading(proposal._id);
          setError("");

          const response = await request.patch(
            `/proposals/${proposal._id}/reject`,
            {},
            authConfig
          );

          setProposals((previous) =>
            previous.map((item) =>
              item._id === proposal._id
                ? { ...item, status: "Rejected" }
                : item
            )
          );

          toast.success(
            response.data?.message || "Proposal rejected successfully.",
            {
              style: {
                background: "#DCFCE7",
                border: "1px solid #86EFAC",
                color: "#166534",
              },
            }
          );
        } catch (err) {
          console.error("Reject proposal error:", err.response?.data || err);

          toast.error(
            getErrorMessage(err, "Unable to reject this proposal.")
          );
        } finally {
          setActionLoading("");
        }
      },
    },
    cancel: {
      label: "Cancel",
      onClick: () => {},
    },
  });
};
  const pendingCount = proposals.filter(
    (proposal) => proposal.status === "Pending"
  ).length;

  const acceptedCount = proposals.filter(
    (proposal) => proposal.status === "Accepted"
  ).length;

  const rejectedCount = proposals.filter(
    (proposal) => proposal.status === "Rejected"
  ).length;

  if (loading) {
    return (
      <div className="project-proposals-page">
        <div className="project-proposals-state">
          <FiRefreshCw className="project-proposals-spinner" />
          <p>Loading project proposals...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="project-proposals-page">
      <div className="project-proposals-container">
        <button
          type="button"
          className="project-proposals-back"
          onClick={() => navigate("/my-projects")}
        >
          <FiArrowLeft />
          Back to My Projects
        </button>

        <header className="project-proposals-header">
          <div>
            <span className="project-proposals-eyebrow">
              CLIENT WORKSPACE
            </span>

            <h1>Project Proposals</h1>

            <p>
              Review freelancer applications and choose the right person
              for your project.
            </p>

            {project && (
              <div className="project-proposals-project-title">
                <FiBriefcase />
                {project.title}
              </div>
            )}
          </div>

          <button
            type="button"
            className="project-proposals-refresh"
            onClick={fetchProposals}
            disabled={Boolean(actionLoading)}
          >
            <FiRefreshCw />
            Refresh
          </button>
        </header>

        {error && (
          <div className="project-proposals-alert error">
            <FiAlertCircle />
            <span>{error}</span>
            <button type="button" onClick={fetchProposals}>
              Try again
            </button>
          </div>
        )}

        {/* {notice && (
          <div className="project-proposals-alert success">
            <FiCheckCircle />
            <span>{notice}</span>
          </div>
        )} */}

        <section className="project-proposals-stats">
          <div className="proposal-stat-card">
            <span>Total Proposals</span>
            <strong>{proposals.length}</strong>
          </div>

          <div className="proposal-stat-card pending">
            <span>Pending</span>
            <strong>{pendingCount}</strong>
          </div>

          <div className="proposal-stat-card accepted">
            <span>Accepted</span>
            <strong>{acceptedCount}</strong>
          </div>

          <div className="proposal-stat-card rejected">
            <span>Rejected</span>
            <strong>{rejectedCount}</strong>
          </div>
        </section>

        {proposals.length === 0 ? (
          <div className="project-proposals-empty">
            <div className="project-proposals-empty-icon">
              <FiFileText />
            </div>

            <h2>No proposals received yet</h2>

            <p>
              Freelancers who apply to your project will appear here.
              Check back later for new applications.
            </p>

            <button
              type="button"
              onClick={() => navigate("/my-projects")}
            >
              Back to My Projects
            </button>
          </div>
        ) : (
          <div className="project-proposals-list">
            {proposals.map((proposal) => {
              const freelancer =
                proposal.freelancerId &&
                typeof proposal.freelancerId === "object"
                  ? proposal.freelancerId
                  : {};

              const freelancerName =
                freelancer.name ||
                [freelancer.firstName, freelancer.lastName]
                  .filter(Boolean)
                  .join(" ") ||
                "Freelancer";

              const profileImage =
                freelancer.profileImage ||
                freelancer.profilePicture ||
                freelancer.avatar;

              const isPending = proposal.status === "Pending";
              const isProcessing = actionLoading === proposal._id;

              return (
                <article
                  className="project-proposal-card"
                  key={proposal._id}
                >
                  <div className="proposal-card-header">
                    <div className="proposal-freelancer">
                      <div className="proposal-avatar">
                        {profileImage ? (
                          <img
                            src={getImageUrl(profileImage)}
                            alt={freelancerName}
                          />
                        ) : (
                          <FiUser />
                        )}
                      </div>

                      <div className="proposal-freelancer-info">
                        <h2>{freelancerName}</h2>

                        {freelancer.email && (
                          <p>
                            <FiMail />
                            {freelancer.email}
                          </p>
                        )}

                        {freelancer.professionalTitle && (
                          <span>{freelancer.professionalTitle}</span>
                        )}
                      </div>
                    </div>

                    <span
                      className={`proposal-status status-${getStatusClass(
                        proposal.status
                      )}`}
                    >
                      {proposal.status || "Pending"}
                    </span>
                  </div>

                  {freelancer._id && (
                    <div className="proposal-view-profile">
                      <button
                        type="button"
                        className="proposal-view-profile-btn"
                        onClick={() => navigate(`/freelancer/${freelancer._id}`)}
                      >
                        <FiEye />
                        View Full Profile
                      </button>
                    </div>
                  )}

                  <div className="proposal-details-grid">
                    <div className="proposal-detail">
                      <span>
                        <FiDollarSign />
                        Proposed Budget
                      </span>
                      <strong>
                        ₹
                        {Number(proposal.proposedBudget || 0).toLocaleString(
                          "en-IN"
                        )}
                      </strong>
                    </div>

                    <div className="proposal-detail">
                      <span>
                        <FiClock />
                        Delivery Time
                      </span>
                      <strong>
                        {proposal.deliveryTime}{" "}
                        {Number(proposal.deliveryTime) === 1
                          ? "day"
                          : "days"}
                      </strong>
                    </div>

                    <div className="proposal-detail">
                      <span>
                        <FiCalendar />
                        Submitted On
                      </span>
                      <strong>{formatDate(proposal.createdAt)}</strong>
                    </div>
                  </div>

                  <div className="proposal-cover-letter">
                    <h3>
                      <FiFileText />
                      Cover Letter
                    </h3>
                    <p>{proposal.coverLetter}</p>
                  </div>

                  {proposal.relevantExperience && (
                    <div className="proposal-experience">
                      <h3>
                        <FiBriefcase />
                        Relevant Experience
                      </h3>
                      <p>{proposal.relevantExperience}</p>
                    </div>
                  )}

                  {isPending && (
                    <div className="proposal-actions">
                      <button
                        type="button"
                        className="proposal-reject-btn"
                        onClick={() => handleReject(proposal)}
                        disabled={Boolean(actionLoading)}
                      >
                        <FiXCircle />
                        Reject
                      </button>

                      <button
                        type="button"
                        className="proposal-accept-btn"
                        onClick={() => handleAccept(proposal)}
                        disabled={Boolean(actionLoading)}
                      >
                        {isProcessing ? (
                          <>
                            <FiRefreshCw className="project-proposals-spinner" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <FiCheckCircle />
                            Accept Proposal
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {!isPending && (
                    <div className="proposal-final-status">
                      {proposal.status === "Accepted" ? (
                        <>
                          <FiCheckCircle />
                          You accepted this proposal.
                        </>
                      ) : (
                        <>
                          <FiXCircle />
                          This proposal was rejected.
                        </>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectProposals;
