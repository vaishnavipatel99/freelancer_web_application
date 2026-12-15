import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
// import { request } from "../../utils/request.utils";
import request from "../../utils/request.utils";

import "./ServiceDetails.scss";

const API_SERVER = "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_SERVER}${image.startsWith("/") ? "" : "/"}${image}`;
};

const ServiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedImage, setSelectedImage] = useState("");

  useEffect(() => {
    const fetchService = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await request.get(`/services/${id}`);

        const serviceData = response.data?.data;

        if (!serviceData) {
          setError("Service details could not be found.");
          return;
        }

        setService(serviceData);
        setSelectedImage(serviceData.images?.[0] || "");
      } catch (err) {
        console.error("Error fetching service details:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load service details. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchService();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="service-details-page">
        <div className="service-details-status">
          <div className="service-details-spinner"></div>
          <p>Loading service details...</p>
        </div>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="service-details-page">
        <div className="service-details-status service-details-error">
          <h2>Service unavailable</h2>
          <p>{error || "This service could not be found."}</p>

          <button
            type="button"
            className="sd-primary-btn"
            onClick={() => navigate("/marketplace")}
          >
            Back to Marketplace
          </button>
        </div>
      </div>
    );
  }

  const freelancer = service.freelancerId || {};
  const category = service.categoryId || {};

  const images = Array.isArray(service.images)
    ? service.images.filter(Boolean)
    : [];

  const mainImage = selectedImage || images[0];

  const skills = Array.isArray(freelancer.skills)
    ? freelancer.skills
    : typeof freelancer.skills === "string"
      ? freelancer.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
      : [];

  const requirements = Array.isArray(service.requirements)
    ? service.requirements
    : typeof service.requirements === "string"
      ? service.requirements.split("\n").filter(Boolean)
      : [];

  return (
    <div className="service-details-page">
      <div className="sd-container">
        <button
          type="button"
          className="sd-back-btn"
          onClick={() => navigate("/marketplace")}
        >
          <span aria-hidden="true">←</span> Back to Marketplace
        </button>

<div className="sd-heading">
              <div className="sd-breadcrumb">
                Marketplace
                <span>/</span>
                {category.categoryName || "Service"}
              </div>

              <h1>{service.title}</h1>

              <div className="sd-seller-summary">
                {freelancer.profileImage ? (
                  <img
                    src={getImageUrl(freelancer.profileImage)}
                    alt={freelancer.name || "Freelancer"}
                    className="sd-avatar"
                  />
                ) : (
                  <div className="sd-avatar sd-avatar-placeholder">
                    {(freelancer.name || "F").charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="sd-seller-name">
                  <strong>{freelancer.name || "Freelancer"}</strong>
                  <span>
                    {freelancer.location || "Location not specified"}
                  </span>
                </div>

                {freelancer._id && (
                  <button
                    type="button"
                    className="sd-text-btn"
                    onClick={() =>
                      navigate(`/freelancer/${freelancer._id}`)
                    }
                  >
                    View Profile
                  </button>
                )}
              </div>
            </div>
        <div className="sd-layout">
          {/* Main service information */}
          <main className="sd-main">
            

            {/* Service images */}
            <section className="sd-gallery">
              {mainImage ? (
                <img
                  src={getImageUrl(mainImage)}
                  alt={service.title}
                  className="sd-main-image"
                />
              ) : (
                <div className="sd-image-placeholder">
                  <span>✦</span>
                  <p>Service Preview</p>
                </div>
              )}

              {images.length > 1 && (
                <div className="sd-thumbnails">
                  {images.map((image, index) => (
                    <button
                      type="button"
                      key={`${image}-${index}`}
                      className={`sd-thumbnail ${
                        selectedImage === image ? "active" : ""
                      }`}
                      onClick={() => setSelectedImage(image)}
                      aria-label={`View service image ${index + 1}`}
                    >
                      <img
                        src={getImageUrl(image)}
                        alt={`${service.title} preview ${index + 1}`}
                      />
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Full description */}
            <section className="sd-section">
              <h2>About This Service</h2>
              <p className="sd-description">
                {service.description || "No description provided."}
              </p>
            </section>

            {/* Delivery information */}
            <section className="sd-section">
              <h2>Service Information</h2>

              <div className="sd-info-grid">
                <div className="sd-info-item">
                  <span className="sd-info-icon">◷</span>
                  <div>
                    <span className="sd-info-label">Delivery Time</span>
                    <strong>
                      {service.deliveryTime}{" "}
                      {Number(service.deliveryTime) === 1 ? "day" : "days"}
                    </strong>
                  </div>
                </div>

                <div className="sd-info-item">
                  <span className="sd-info-icon">↻</span>
                  <div>
                    <span className="sd-info-label">Revisions</span>
                    <strong>
                      {service.revisions ?? 0} revisions
                    </strong>
                  </div>
                </div>

                <div className="sd-info-item">
                  <span className="sd-info-icon">▤</span>
                  <div>
                    <span className="sd-info-label">Category</span>
                    <strong>
                      {category.categoryName || "Uncategorized"}
                    </strong>
                  </div>
                </div>
              </div>
            </section>

            {/* Client requirements */}
            <section className="sd-section">
              <h2>Requirements from You</h2>

              {requirements.length > 0 ? (
                <ul className="sd-requirements">
                  {requirements.map((requirement, index) => (
                    <li key={index}>
                      <span className="sd-check">✓</span>
                      {requirement}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="sd-muted">
                  No specific requirements have been provided by the
                  freelancer.
                </p>
              )}
            </section>

            {/* Freelancer details */}
            <section className="sd-section sd-freelancer-section">
              <h2>About the Freelancer</h2>

              <div className="sd-freelancer-profile">
                {freelancer.profileImage ? (
                  <img
                    src={getImageUrl(freelancer.profileImage)}
                    alt={freelancer.name || "Freelancer"}
                    className="sd-profile-image"
                  />
                ) : (
                  <div className="sd-profile-image sd-avatar-placeholder">
                    {(freelancer.name || "F").charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="sd-profile-content">
                  <h3>{freelancer.name || "Freelancer"}</h3>
                  <p className="sd-muted">
                    {freelancer.location || "Location not specified"}
                  </p>

                  {freelancer.bio && <p>{freelancer.bio}</p>}

                  {freelancer.experience && (
                    <p>
                      <strong>Experience: </strong>
                      {freelancer.experience}
                    </p>
                  )}

                  {skills.length > 0 && (
                    <div className="sd-skills">
                      {skills.map((skill, index) => (
                        <span key={`${skill}-${index}`}>{skill}</span>
                      ))}
                    </div>
                  )}

                  {freelancer._id && (
                    <button
                      type="button"
                      className="sd-outline-btn"
                      onClick={() =>
                        navigate(`/freelancer/${freelancer._id}`)
                      }
                    >
                      View Full Profile
                    </button>
                  )}
                </div>
              </div>
            </section>
          </main>

          {/* Price and order summary */}
          <aside className="sd-sidebar">
            <div className="sd-price-card">
              <div className="sd-price-header">
                <span>Service Package</span>
                <span className="sd-package-label">Standard</span>
              </div>

              <div className="sd-price">
                <span className="sd-currency">₹</span>
                {Number(service.price || 0).toLocaleString("en-IN")}
              </div>

              <p className="sd-price-description">
                A service package offered by {freelancer.name || "the freelancer"}.
              </p>

              <div className="sd-price-divider"></div>

              <div className="sd-summary-row">
                <span>Delivery</span>
                <strong>
                  {service.deliveryTime}{" "}
                  {Number(service.deliveryTime) === 1 ? "day" : "days"}
                </strong>
              </div>

              <div className="sd-summary-row">
                <span>Revisions</span>
                <strong>{service.revisions ?? 0}</strong>
              </div>

              <div className="sd-summary-row">
                <span>Category</span>
                <strong>{category.categoryName || "General"}</strong>
              </div>

              <button
                type="button"
                className="sd-primary-btn sd-order-btn"
                onClick={() => navigate(`/place-order/${service._id}`)}
              >
                Continue to Order <span aria-hidden="true">→</span>
              </button>

              <p className="sd-order-note">
                You can review the service requirements before placing an order.
              </p>

              {freelancer._id && (
                <button
                  type="button"
                  className="sd-contact-btn"
                  onClick={() =>
                    navigate(`/freelancer/${freelancer._id}`)
                  }
                >
                  View Freelancer Profile
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetails;