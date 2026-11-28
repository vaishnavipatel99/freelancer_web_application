import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiFileText,
  FiRefreshCw,
  FiSearch,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./AdminProjects.scss";

const AdminProjects = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await request.get("/projects/admin/all");
      const data = response.data;

      const projectList = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.projects)
        ? data.projects
        : [];

      setProjects(projectList);
    } catch (err) {
      console.error("Error fetching client projects:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load client projects. Check the backend API."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const getClientName = (project) => {
    const client = project.clientId || project.client;

    if (client && typeof client === "object") {
      return client.name || client.fullName || "Unknown Client";
    }

    return project.clientName || "Unknown Client";
  };

  const getDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "—"
      : date.toLocaleDateString("en-IN");
  };

  const filteredProjects = projects.filter((project) => {
    const searchableText = [
      project.title,
      project.projectTitle,
      project.description,
      project.category,
      project.categoryId?.categoryName,
      getClientName(project),
      project.status,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(search.toLowerCase());
  });

  return (
    <div className="admin-projects-page">
      {/* <header className="admin-projects-header">
        <div>
          <span className="admin-projects-eyebrow">CLIENT PROJECTS</span>
          <h1>Manage Client Projects</h1>
          <p>
            Review projects posted by clients and monitor their requirements.
          </p>
        </div>

        <div className="admin-projects-actions">
          <button
            type="button"
            onClick={fetchProjects}
            disabled={loading}
            className="admin-projects-refresh"
          >
            <FiRefreshCw />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin-dashboard")}
            className="admin-projects-back"
          >
            <FiArrowLeft />
            Dashboard
          </button>
        </div>
      </header> */}

      
      <header className="admin-projects-header">
        <div className="admin-projects-header-content">
          <button
            type="button"
            className="projects-back-button"
            onClick={() => navigate("/admin-dashboard")}
          >
            <FiArrowLeft />
            Back to Dashboard
          </button>

          <h1>Manage Client Projects</h1>
          <p>
            Review projects posted by clients and monitor their requirements.
          </p>
        </div>

        <button
          type="button"
          className="projects-refresh-button"
          onClick={fetchProjects}
          disabled={loading}
        >
          <FiRefreshCw />
          Refresh
        </button>
      </header>


      <section className="admin-projects-summary">
        <div className="admin-projects-summary-icon">
          <FiFileText />
        </div>
        <div>
          <p>Total Client Projects</p>
          <h2>{loading ? "—" : projects.length}</h2>
        </div>
      </section>

      <section className="admin-projects-list">
        <div className="admin-projects-list-heading">
          <div>
            <h2>Projects Posted by Clients</h2>
            <p>Search project titles, categories, descriptions or clients.</p>
          </div>
          <span>{filteredProjects.length} projects</span>
        </div>

        <div className="admin-projects-search">
          <FiSearch />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects..."
          />
        </div>

        {loading ? (
          <div className="admin-projects-message">Loading projects...</div>
        ) : error ? (
          <div className="admin-projects-message admin-projects-error">
            <p>{error}</p>
            <button type="button" onClick={fetchProjects}>
              Try Again
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="admin-projects-message">
            <FiFileText size={38} />
            <h3>No Projects Found</h3>
            <p>
              {projects.length === 0
                ? "No client projects have been posted yet."
                : "No projects match your search."}
            </p>
          </div>
        ) : (
          <div className="admin-projects-grid">
            {filteredProjects.map((project) => {
              const id = project._id || project.id;
              const title =
                project.title ||
                project.projectTitle ||
                "Untitled Project";

              const category =
                project.categoryId?.categoryName ||
                project.category?.categoryName ||
                project.category ||
                "Uncategorized";

              const status = project.status || "Pending";

              return (
                <article className="admin-project-card" key={id}>
                  <div className="admin-project-card-top">
                    <div className="admin-project-icon">
                      <FiFileText />
                    </div>
                    <span
                      className={`admin-project-status status-${String(status)
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")}`}
                    >
                      {status}
                    </span>
                  </div>

                  <h3>{title}</h3>

                  <p className="admin-project-description">
                    {project.description || "No description provided."}
                  </p>

                  <div className="admin-project-meta">
                    <p>
                      <strong>Client:</strong> {getClientName(project)}
                    </p>
                    <p>
                      <strong>Category:</strong> {category}
                    </p>
                    <p>
                      <strong>Budget:</strong>{" "}
                      {project.budget != null
                        ? `₹${Number(project.budget).toLocaleString("en-IN")}`
                        : project.minBudget != null
                        ? `₹${Number(project.minBudget).toLocaleString("en-IN")} - ₹${Number(
                            project.maxBudget || project.minBudget
                          ).toLocaleString("en-IN")}`
                        : "Not specified"}
                    </p>
                    <p>
                      <strong>Posted:</strong>{" "}
                      {getDate(project.createdAt || project.postedAt)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminProjects;