import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import {
  FiArrowLeft,
  FiRefreshCw,
  FiTrash2,
  FiSearch,
  FiBriefcase,
  FiUser,
  FiTag,
  FiDollarSign,
  FiClock,
  FiEye,
  FiX,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./AdminServices.scss";

const AdminServices = () => {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  // const [error, setError] = useState("");
  // const [message, setMessage] = useState("");
  const [selectedService, setSelectedService] = useState(null);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    // setError("");

    try {
      // Admin endpoint: returns services with freelancer and category populated.
      const response = await request.get("/admins/services");
      const records = response.data?.data;

      if (!Array.isArray(records)) {
        throw new Error("Invalid response received from the server.");
      }

      setServices(records);
    } catch (err) {
      console.error("Fetch admin services error:", err.response?.data || err);

      toast.error(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to load services."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const getFreelancer = (service) => {
    const freelancer = service.freelancerId;

    if (freelancer && typeof freelancer === "object") {
      return {
        name: freelancer.name || "Unknown Freelancer",
        email: freelancer.email || "",
      };
    }

    return {
      name: "Freelancer",
      email: "",
    };
  };

  const getCategory = (service) => {
    const category = service.categoryId;

    if (category && typeof category === "object") {
      return category.categoryName || category.name || "Uncategorized";
    }

    return "Uncategorized";
  };

  const categories = [
    ...new Set(services.map(getCategory).filter(Boolean)),
  ];

  const filteredServices = services.filter((service) => {
    const query = search.trim().toLowerCase();
    const freelancer = getFreelancer(service);
    const category = getCategory(service);

    const matchesSearch =
      !query ||
      [
        service.title,
        service.description,
        freelancer.name,
        freelancer.email,
        category,
        service.status,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

    const matchesCategory =
      categoryFilter === "all" || category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  // const handleDelete = async (service) => {
  //   const confirmed = window.confirm(
  //     `Are you sure you want to remove "${service.title}" from the platform?`
  //   );

  //   if (!confirmed) return;

  //   setDeletingId(service._id);
  //   // setError("");
  //   // setMessage("");

  //   try {
  //     // This must be an admin-only endpoint.
  //     await request.delete(`/admins/services/${service._id}`);

  //     setServices((previous) =>
  //       previous.filter((item) => item._id !== service._id)
  //     );

  //     if (selectedService?._id === service._id) {
  //       setSelectedService(null);
  //     }

  //     toast.success("Service removed successfully.");
  //   } catch (err) {
  //     console.error("Delete admin service error:", err.response?.data || err);

  //     toast.error(
  //       err.response?.data?.message ||
  //         err.response?.data?.error ||
  //         "Unable to remove this service."
  //     );
  //   } finally {
  //     setDeletingId(null);
  //   }
  // };

  const handleDelete = (service) => {
    toast(`Remove "${service.title}"?`, {
      description:
        "Are you sure you want to remove this service from the platform? This action cannot be undone.",

      duration: Infinity,

      style: {
        background: "#FEF2F2",
        border: "1px solid #FCA5A5",
        color: "#991B1B",
        borderRadius: "12px",
        padding: "16px",
      },

      action: {
        label: "Confirm",
        onClick: async () => {
          try {
            setDeletingId(service._id);

            await request.delete(`/admins/services/${service._id}`);

            setServices((previous) =>
              previous.filter((item) => item._id !== service._id)
            );

            if (selectedService?._id === service._id) {
              setSelectedService(null);
            }

            toast.success("Service removed successfully.", {
              style: {
                background: "#DCFCE7",
                border: "1px solid #86EFAC",
                color: "#166534",
              },
            });
          } catch (err) {
            console.error(
              "Delete admin service error:",
              err.response?.data || err
            );

            toast.error(
              err.response?.data?.message ||
              err.response?.data?.error ||
              "Unable to remove this service."
            );
          } finally {
            setDeletingId(null);
          }
        },
      },

      cancel: {
        label: "Cancel",
        onClick: () => { },
      },
    });
  };
  return (
    <div className="admin-services">
      <div className="admin-services-header">
        <div>
          <button
            type="button"
            className="services-back-button"
            onClick={() => navigate("/admin-dashboard")}
          >
            <FiArrowLeft /> Back to Dashboard
          </button>

          <h1>Manage Services</h1>
          <p>Review and manage services published by freelancers.</p>
        </div>

        <button
          type="button"
          className="services-refresh-button"
          onClick={fetchServices}
          disabled={loading}
        >
          <FiRefreshCw className={loading ? "refresh-spinning" : ""} />
          Refresh
        </button>
      </div>

      {/* {error && <div className="admin-services-alert error">{error}</div>}
      {message && (
        <div className="admin-services-alert success">{message}</div>
      )} */}

      <section className="admin-services-card">
        <div className="admin-services-card-heading">
          <div className="services-heading-icon">
            <FiBriefcase />
          </div>

          <div>
            <h2>All Services</h2>
            <p>
              {loading
                ? "Loading services..."
                : `${filteredServices.length} of ${services.length} services`}
            </p>
          </div>
        </div>

        <div className="admin-services-filters">
          <div className="admin-services-search">
            <FiSearch />
            <input
              type="search"
              placeholder="Search title, freelancer, or category..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="services-category-filter"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter services by category"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="admin-services-empty">Loading services...</div>
        ) : filteredServices.length === 0 ? (
          <div className="admin-services-empty">
            <FiBriefcase />
            <h3>No services found</h3>
            <p>Try another search or category filter.</p>
          </div>
        ) : (
          <div className="admin-services-table-container">
            <table className="admin-services-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Freelancer</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Delivery</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredServices.map((service) => {
                  const freelancer = getFreelancer(service);
                  const category = getCategory(service);

                  return (
                    <tr key={service._id}>
                      <td>
                        <div className="admin-service-person">
                          {service.images?.[0] ? (
                            <img
                              src={service.images[0]}
                              alt={service.title || "Service"}
                              className="admin-service-thumbnail"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="admin-service-thumbnail-placeholder">
                              <FiBriefcase />
                            </div>
                          )}

                          <div className="admin-service-title">
                            <strong>{service.title || "Untitled Service"}</strong>
                            <small>
                              ID: {(service._id || "").slice(-8)}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="admin-service-freelancer">
                          <strong>{freelancer.name}</strong>
                          <small>{freelancer.email || "No email available"}</small>
                        </div>
                      </td>

                      <td>
                        <span className="admin-service-category">
                          <FiTag /> {category}
                        </span>
                      </td>

                      <td className="admin-service-price">
                        ₹{Number(service.price || 0).toLocaleString("en-IN")}
                      </td>

                      <td>
                        <span className="admin-service-delivery">
                          <FiClock /> {service.deliveryTime ?? "—"} days
                        </span>
                      </td>

                      <td>
                        <span
                          className={`admin-service-status admin-service-status-${String(
                            service.status || "Active"
                          ).toLowerCase()}`}
                        >
                          {service.status || "Active"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-service-actions">
                          <button
                            type="button"
                            className="service-view-button"
                            title="View service details"
                            aria-label={`View ${service.title}`}
                            onClick={() => setSelectedService(service)}
                          >
                            <FiEye />
                          </button>

                          {/* <button
                            type="button"
                            className="service-remove-button"
                            title="Remove service"
                            disabled={deletingId === service._id}
                            onClick={() => handleDelete(service)}
                          >
                            <FiTrash2 />
                            {deletingId === service._id ? "Removing..." : "Remove"}
                          </button> */}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedService && (
        <div
          className="admin-service-modal-overlay"
          onClick={() => setSelectedService(null)}
        >
          <section
            className="admin-service-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-service-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-service-modal-header">
              <div>
                <span>Service details</span>
                <h2 id="admin-service-modal-title">
                  {selectedService.title}
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close service details"
                onClick={() => setSelectedService(null)}
              >
                <FiX />
              </button>
            </div>

            {selectedService.images?.length > 0 && (
              <div className="admin-service-modal-images">
                {selectedService.images.map((url, index) => (
                  <img
                    src={url}
                    alt={`${selectedService.title} ${index + 1}`}
                    key={`${url}-${index}`}
                  />
                ))}
              </div>
            )}

            <div className="admin-service-modal-content">
              <p className="admin-service-full-description">
                {selectedService.description || "No description provided."}
              </p>

              <div className="admin-service-detail-grid">
                <div>
                  <span><FiUser /> Freelancer</span>
                  <strong>{getFreelancer(selectedService).name}</strong>
                </div>

                <div>
                  <span><FiTag /> Category</span>
                  <strong>{getCategory(selectedService)}</strong>
                </div>

                <div>
                  <span><FiDollarSign /> Price</span>
                  <strong>
                    ₹{Number(selectedService.price || 0).toLocaleString("en-IN")}
                  </strong>
                </div>

                <div>
                  <span><FiClock /> Delivery</span>
                  <strong>{selectedService.deliveryTime ?? "—"} days</strong>
                </div>
              </div>

              <div className="admin-service-requirements">
                <h3>Client requirements</h3>
                {selectedService.requirements?.length > 0 ? (
                  <ul>
                    {selectedService.requirements.map((item, index) => (
                      <li key={`${item}-${index}`}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No special requirements listed.</p>
                )}
              </div>
            </div>

            <div className="admin-service-modal-footer">
              <button
                type="button"
                className="services-modal-close"
                onClick={() => setSelectedService(null)}
              >
                Close
              </button>

              {/* <button
                type="button"
                className="service-remove-button"
                disabled={deletingId === selectedService._id}
                onClick={() => handleDelete(selectedService)}
              >
                <FiTrash2 /> Remove Service
              </button> */}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default AdminServices;
