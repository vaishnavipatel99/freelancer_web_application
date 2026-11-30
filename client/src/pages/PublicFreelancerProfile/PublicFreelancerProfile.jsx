
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import request from "../../utils/request.utils";
import "./PublicFreelancerProfile.scss";

const API_SERVER = "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_SERVER}${image.startsWith("/") ? "" : "/"}${image}`;
};

const getInitials = (name = "Freelancer") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

const PublicFreelancerProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const currentUser = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const handleStartChat = () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    if (currentUser.role !== "Client") {
      alert("Only Clients can start a conversation with a Freelancer.");
      return;
    }

    navigate("/message", {
      state: {
        clientId: currentUser._id,
        freelancerId: freelancer._id,
        orderId: null,
      },
    });
  };

  const [freelancer, setFreelancer] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchProfile = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await request.get(`/freelancers/${id}`);

        // Supports common API response shapes.
        const data = response.data?.data ?? response.data?.freelancer ?? response.data;

        if (!data || !data._id) {
          throw new Error("Freelancer profile could not be found.");
        }

        if (!cancelled) {
          setFreelancer(data);
        }
      } catch (err) {
        console.error("Error fetching freelancer profile:", err);

        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load this freelancer's profile."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (id) fetchProfile();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    const fetchServices = async () => {
      setServicesLoading(true);

      try {
        const response = await request.get("/services", {
          params: { freelancerId: id },
        });

        const data = response.data?.data ?? response.data?.services ?? [];

        if (!cancelled) {
          // Only display active services.
          setServices(
            (Array.isArray(data) ? data : []).filter(
              (service) => service.status === "Active"
            )
          );
        }
      } catch (err) {
        console.error("Error fetching freelancer services:", err);

        if (!cancelled) setServices([]);
      } finally {
        if (!cancelled) setServicesLoading(false);
      }
    };

    if (id) fetchServices();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="public-profile-page">
        <div className="pp-state">
          <div className="pp-spinner" />
          <p>Loading freelancer profile...</p>
        </div>
      </div>
    );
  }

  if (error || !freelancer) {
    return (
      <div className="public-profile-page">
        <div className="pp-state">
          <div className="pp-error-icon">!</div>
          <h2>Profile unavailable</h2>
          <p>{error || "This freelancer profile could not be found."}</p>
          <button
            type="button"
            className="pp-primary-btn"
            onClick={() => navigate("/marketplace")}
          >
            Back to Marketplace
          </button>
        </div>
      </div>
    );
  }

  const skills = Array.isArray(freelancer.skills)
    ? freelancer.skills
    : typeof freelancer.skills === "string"
      ? freelancer.skills.split(",").map((item) => item.trim()).filter(Boolean)
      : [];

  const languages = Array.isArray(freelancer.languages)
    ? freelancer.languages
    : typeof freelancer.languages === "string"
      ? freelancer.languages.split(",").map((item) => item.trim()).filter(Boolean)
      : [];

  const education = Array.isArray(freelancer.education)
    ? freelancer.education
    : freelancer.education
      ? [freelancer.education]
      : [];

  const experience = Array.isArray(freelancer.experience)
    ? freelancer.experience
    : freelancer.experience
      ? [freelancer.experience]
      : [];

  return (
    <div className="public-profile-page">
      <div className="pp-container">
        <button
          type="button"
          className="pp-back-btn"
          onClick={() => navigate("/marketplace")}
        >
          <span aria-hidden="true">←</span> Back to Marketplace
        </button>

        {/* Profile header */}
        {/* <section className="pp-hero">
          <div className="pp-hero-main">
            {freelancer.profileImage ? (
              <img
                className="pp-avatar"
                src={getImageUrl(freelancer.profileImage)}
                alt={freelancer.name || "Freelancer"}
              />
            ) : (
              <div className="pp-avatar pp-avatar-placeholder">
                {getInitials(freelancer.name)}
              </div>
            )}

            <div className="pp-hero-info">
              <span className="pp-eyebrow">SKILLBRIDGE FREELANCER</span>
              <h1>{freelancer.name || "Freelancer"}</h1>

              <div className="pp-meta">
                {freelancer.location && (
                  <span>
                    <span aria-hidden="true">⌖</span> {freelancer.location}
                  </span>
                )}

                {freelancer.experience && !Array.isArray(freelancer.experience) && (
                  <span>
                    <span aria-hidden="true">◷</span>{" "}
                    {freelancer.experience} experience
                  </span>
                )}
              </div>

              <p className="pp-hero-bio">
                {freelancer.bio ||
                  "This freelancer has not added a professional introduction yet."}
              </p>
            </div>
          </div>


          <div className="pp-hero-actions">
            <button
              type="button"
              className="pp-primary-btn"
              onClick={handleStartChat}
            >
              Message Freelancer
            </button>

            <button
              type="button"
              className="pp-outline-btn"
              onClick={() =>
                document
                  .getElementById("pp-services")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              View Services
            </button>

            <button
              type="button"
              className="pp-outline-btn"
              onClick={() => navigate("/marketplace")}
            >
              Explore Marketplace
            </button>
          </div>

        </section> */}

        {/* Profile Header */}
        <section className="pp-hero">
          <div className="pp-hero-main">
            {freelancer.profileImage ? (
              <img
                className="pp-avatar"
                src={getImageUrl(freelancer.profileImage)}
                alt={freelancer.name || "Freelancer"}
              />
            ) : (
              <div className="pp-avatar pp-avatar-placeholder">
                {getInitials(freelancer.name)}
              </div>
            )}

            <div className="pp-hero-info">
              <span className="pp-eyebrow">SKILLBRIDGE FREELANCER</span>

              <h1>{freelancer.name || "Freelancer"}</h1>

              <div className="pp-meta">
                {freelancer.location && (
                  <span>⌖ {freelancer.location}</span>
                )}

                {freelancer.experience &&
                  !Array.isArray(freelancer.experience) && (
                    <span>◷ {freelancer.experience} experience</span>
                  )}
              </div>

              <p className="pp-hero-bio">
                {freelancer.bio ||
                  "This freelancer has not added a professional introduction yet."}
              </p>
            </div>
          </div>
        </section>

        {/* Separate Profile Action Bar - Outside Profile Card */}
        <div className="pp-action-bar">
          <div className="pp-action-info">
            <h3>Interested in working together?</h3>
            <p>Connect with this freelancer or explore their services.</p>
          </div>

          <div className="pp-hero-actions">
            <button
              type="button"
              className="pp-primary-btn"
              onClick={handleStartChat}
            >
              Message Freelancer
            </button>

            <button
              type="button"
              className="pp-outline-btn"
              onClick={() =>
                document
                  .getElementById("pp-services")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              View Services
            </button>

            <button
              type="button"
              className="pp-outline-btn"
              onClick={() => navigate("/marketplace")}
            >
              Explore Marketplace
            </button>
          </div>
        </div>


        {/* Profile overview */}
        <div className="pp-content-grid">
          <main className="pp-main">
            <section className="pp-card">
              <div className="pp-section-heading">
                <span className="pp-section-icon">✦</span>
                <div>
                  <h2>About Me</h2>
                  <p>Professional introduction</p>
                </div>
              </div>

              <p className="pp-about-text">
                {freelancer.bio ||
                  "This freelancer has not added an introduction yet."}
              </p>
            </section>

            <section className="pp-card">
              <div className="pp-section-heading">
                <span className="pp-section-icon">⌘</span>
                <div>
                  <h2>Skills & Expertise</h2>
                  <p>Technologies and areas of expertise</p>
                </div>
              </div>

              {skills.length > 0 ? (
                <div className="pp-tags">
                  {skills.map((skill, index) => (
                    <span key={`${skill}-${index}`} className="pp-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="pp-muted">No skills have been added yet.</p>
              )}
            </section>

            <section className="pp-card">
              <div className="pp-section-heading">
                <span className="pp-section-icon">▤</span>
                <div>
                  <h2>Education</h2>
                  <p>Educational background</p>
                </div>
              </div>

              {education.length > 0 ? (
                <div className="pp-timeline">
                  {education.map((item, index) => (
                    <div className="pp-timeline-item" key={index}>
                      <span className="pp-timeline-dot" />
                      <p>{typeof item === "string" ? item : JSON.stringify(item)}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="pp-muted">
                  Education details have not been provided.
                </p>
              )}
            </section>

            <section className="pp-card">
              <div className="pp-section-heading">
                <span className="pp-section-icon">◷</span>
                <div>
                  <h2>Experience</h2>
                  <p>Professional background</p>
                </div>
              </div>

              {experience.length > 0 ? (
                <div className="pp-timeline">
                  {experience.map((item, index) => (
                    <div className="pp-timeline-item" key={index}>
                      <span className="pp-timeline-dot" />
                      <p>{typeof item === "string" ? item : JSON.stringify(item)}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="pp-muted">
                  Experience details have not been provided.
                </p>
              )}
            </section>
          </main>

          {/* Sidebar */}
          <aside className="pp-sidebar">
            <section className="pp-card pp-overview-card">
              <h2>Profile Overview</h2>

              <div className="pp-overview-row">
                <span>Freelancer</span>
                <strong>{freelancer.name || "—"}</strong>
              </div>

              <div className="pp-overview-row">
                <span>Location</span>
                <strong>{freelancer.location || "Not specified"}</strong>
              </div>

              <div className="pp-overview-row">
                <span>Skills listed</span>
                <strong>{skills.length}</strong>
              </div>

              <div className="pp-overview-row">
                <span>Active services</span>
                <strong>
                  {servicesLoading ? "…" : services.length}
                </strong>
              </div>
            </section>

            <section className="pp-card">
              <div className="pp-section-heading">
                <span className="pp-section-icon">◎</span>
                <div>
                  <h2>Languages</h2>
                  <p>Communication</p>
                </div>
              </div>

              {languages.length > 0 ? (
                <div className="pp-tags">
                  {languages.map((language, index) => (
                    <span key={`${language}-${index}`} className="pp-tag">
                      {language}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="pp-muted">No languages listed.</p>
              )}
            </section>
          </aside>
        </div>

        {/* Freelancer services */}
        <section className="pp-services-section" id="pp-services">
          <div className="pp-services-heading">
            <div>
              <span className="pp-eyebrow">WHAT I OFFER</span>
              <h2>Services by {freelancer.name || "this Freelancer"}</h2>
              <p>Explore services offered by this freelancer.</p>
            </div>

            <span className="pp-service-count">
              {servicesLoading ? "Loading..." : `${services.length} services`}
            </span>
          </div>

          {servicesLoading ? (
            <div className="pp-services-message">
              <div className="pp-spinner" />
              <p>Loading services...</p>
            </div>
          ) : services.length === 0 ? (
            <div className="pp-empty-services">
              <div className="pp-empty-icon">▤</div>
              <h3>No active services yet</h3>
              <p>This freelancer has not published any active services.</p>
              <button
                type="button"
                className="pp-outline-btn"
                onClick={() => navigate("/marketplace")}
              >
                Browse Other Services
              </button>
            </div>
          ) : (
            <div className="pp-services-grid">
              {services.map((service) => {
                const image = service.images?.[0];

                return (
                  <article className="pp-service-card" key={service._id}>
                    {image ? (
                      <img
                        className="pp-service-image"
                        src={getImageUrl(image)}
                        alt={service.title}
                      />
                    ) : (
                      <div className="pp-service-image pp-service-placeholder">
                        <span>✦</span>
                      </div>
                    )}

                    <div className="pp-service-body">
                      <span className="pp-service-category">
                        {service.categoryId?.categoryName || "Service"}
                      </span>

                      <h3>{service.title}</h3>

                      <p>
                        {service.description
                          ? `${service.description.slice(0, 105)}${
                              service.description.length > 105 ? "..." : ""
                            }`
                          : "No description provided."}
                      </p>

                      <div className="pp-service-meta">
                        <span>
                          ◷ {service.deliveryTime}{" "}
                          {Number(service.deliveryTime) === 1 ? "day" : "days"}
                        </span>
                        <strong>
                          ₹{Number(service.price || 0).toLocaleString("en-IN")}
                        </strong>
                      </div>

                      <button
                        type="button"
                        className="pp-primary-btn pp-service-btn"
                        onClick={() => navigate(`/service/${service._id}`)}
                      >
                        View Details <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default PublicFreelancerProfile;
