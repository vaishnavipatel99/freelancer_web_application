
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  FiArrowLeft,
  FiFolder,
  FiEdit2,
  FiTrash2,
  FiX,
  FiRefreshCw,
  FiCalendar,
  FiDollarSign,
  FiTag,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./MyProjects.scss";

const emptyForm = {
  title: "",
  description: "",
  categoryId: "",
  skillsRequired: "",
  budget: "",
  deadline: "",
};

const MyProjects = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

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

  const loadProjects = useCallback(async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    if (role !== "Client") {
      toast.error("Only clients can access My Projects.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // setError("");

      const [projectResponse, categoryResponse] = await Promise.all([
        request.get("/projects/my-projects", authConfig),
        request.get("/categories", authConfig),
      ]);

      setProjects(projectResponse.data.data || []);
      setCategories(categoryResponse.data.data || []);
    } catch (err) {
      console.error("Load projects error:", err.response?.data || err);
      toast.error(
        getErrorMessage(err, "Unable to load your projects.")
      );
    } finally {
      setLoading(false);
    }
  }, [navigate, token, role]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const startEditing = (project) => {
    const categoryId =
      typeof project.categoryId === "object"
        ? project.categoryId?._id
        : project.categoryId;

    const deadline = project.deadline
      ? new Date(project.deadline)
      : null;

    setEditingProject(project);
    setForm({
      title: project.title || "",
      description: project.description || "",
      categoryId: categoryId || "",
      skillsRequired: Array.isArray(project.skillsRequired)
        ? project.skillsRequired.join(", ")
        : "",
      budget: String(project.budget ?? ""),
      deadline:
        deadline && !Number.isNaN(deadline.getTime())
          ? `${deadline.getFullYear()}-${String(
            deadline.getMonth() + 1
          ).padStart(2, "0")}-${String(
            deadline.getDate()
          ).padStart(2, "0")}`
          : "",
    });

    // setError("");
    // setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const cancelEditing = () => {
    setEditingProject(null);
    setForm(emptyForm);
    // setError("");
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!editingProject) return;

    const skills = form.skillsRequired
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.categoryId ||
      skills.length === 0 ||
      form.budget === "" ||
      !form.deadline
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (!Number.isFinite(Number(form.budget)) || Number(form.budget) <= 0) {
      toast.warning("Budget must be greater than zero.");
      return;
    }

    // Match the deadline handling used by the Post Project form.
    const deadlineDate = new Date(`${form.deadline}T23:59:59`);

    if (
      Number.isNaN(deadlineDate.getTime()) ||
      deadlineDate <= new Date()
    ) {
      toast.warning("Please select a future deadline.");
      return;
    }

    try {
      setSaving(true);
      // setError("");
      // setNotice("");

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        categoryId: form.categoryId,
        skillsRequired: skills,
        budget: Number(form.budget),
        deadline: deadlineDate.toISOString(),
        // Preserve existing attachments while editing other fields.
        attachments: editingProject.attachments || [],
      };

      const response = await request.put(
        `/projects/${editingProject._id}`,
        payload,
        authConfig
      );

      toast.success(response.data.message || "Project updated successfully.");
      setEditingProject(null);
      setForm(emptyForm);
      await loadProjects();
    } catch (err) {
      console.error("Update project error:", err.response?.data || err);
      toast.error(getErrorMessage(err, "Unable to update the project."));
    } finally {
      setSaving(false);
    }
  };

  // const handleDelete = async (project) => {
  //   const confirmed = window.confirm(
  //     `Are you sure you want to delete "${project.title}"?`
  //   );

  //   if (!confirmed) return;

  //   try {
  //     setDeletingId(project._id);
  //     // setError("");
  //     // setNotice("");

  //     const response = await request.delete(
  //       `/projects/${project._id}`,
  //       authConfig
  //     );

  //     setProjects((previous) =>
  //       previous.filter((item) => item._id !== project._id)
  //     );

  //     if (editingProject?._id === project._id) {
  //       cancelEditing();
  //     }

  //     toast.success(response.data.message || "Project deleted successfully.");
  //   } catch (err) {
  //     console.error("Delete project error:", err.response?.data || err);
  //     toast.error(getErrorMessage(err, "Unable to delete the project."));
  //   } finally {
  //     setDeletingId("");
  //   }
  // };

  const handleDelete = (project) => {
    toast(`Delete "${project.title}"?`, {
      description:
        "Are you sure you want to delete this project? This action cannot be undone.",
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
            setDeletingId(project._id);

            const response = await request.delete(
              `/projects/${project._id}`,
              authConfig
            );

            setProjects((previous) =>
              previous.filter((item) => item._id !== project._id)
            );

            if (editingProject?._id === project._id) {
              cancelEditing();
            }

            toast.success(
              response.data.message || "Project deleted successfully.",
              {
                style: {
                  background: "#DCFCE7",
                  border: "1px solid #86EFAC",
                  color: "#166534",
                },
              }
            );
          } catch (err) {
            console.error("Delete project error:", err.response?.data || err);

            toast.error(
              getErrorMessage(err, "Unable to delete the project.")
            );
          } finally {
            setDeletingId("");
          }
        },
      },
      cancel: {
        label: "Cancel",
        onClick: () => { },
      },
    });
  };
  const formatDate = (value) => {
    if (!value) return "Not set";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "Not set"
      : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
  };

  const getStatusClass = (status) =>
    String(status || "Open").toLowerCase().replace(/\s+/g, "-");

  if (loading) {
    return (
      <div className="my-projects-page">
        <div className="my-projects-loading">
          <FiRefreshCw className="loading-icon" />
          Loading your projects...
        </div>
      </div>
    );
  }

  return (
    <div className="my-projects-page">
      <div className="my-projects-topbar">
        <button
          type="button"
          className="my-projects-back"
          onClick={() => navigate("/client-dashboard")}
        >
          <FiArrowLeft />
          Back to Dashboard
        </button>

        <button
          type="button"
          className="my-projects-post-btn"
          onClick={() => navigate("/post-project")}
        >
          + Post a Project
        </button>
      </div>

      <header className="my-projects-heading">
        <span className="my-projects-eyebrow">CLIENT WORKSPACE</span>
        <h1>My Projects</h1>
        <p>
          View, manage, edit, and delete the projects you have posted.
        </p>

        <div className="my-projects-count">
          <FiFolder />
          <span>
            {projects.length}{" "}
            {projects.length === 1 ? "Project" : "Projects"}
          </span>
        </div>
      </header>

      {/* {error && (
        <div className="my-projects-alert my-projects-error">
          {error}
        </div>
      )}

      {notice && (
        <div className="my-projects-alert my-projects-success">
          {notice}
        </div>
      )} */}

      {editingProject && (
        <section className="my-projects-edit-panel">
          <div className="my-projects-edit-heading">
            <div>
              <h2>Edit Project</h2>
              <p>Update the details of your project.</p>
            </div>

            <button
              type="button"
              className="my-projects-close"
              onClick={cancelEditing}
              aria-label="Close edit form"
            >
              <FiX />
            </button>
          </div>

          <form onSubmit={handleUpdate}>
            <div className="my-projects-form-grid">
              <div className="my-projects-field full-width">
                <label htmlFor="edit-title">Project Title *</label>
                <input
                  id="edit-title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  maxLength={150}
                  required
                />
              </div>

              <div className="my-projects-field">
                <label htmlFor="edit-category">Category *</label>
                <select
                  id="edit-category"
                  name="categoryId"
                  value={form.categoryId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.categoryName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="my-projects-field">
                <label htmlFor="edit-budget">Budget (₹) *</label>
                <input
                  id="edit-budget"
                  name="budget"
                  type="number"
                  min="1"
                  step="0.01"
                  value={form.budget}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="my-projects-field full-width">
                <label htmlFor="edit-description">
                  Description *
                </label>
                <textarea
                  id="edit-description"
                  name="description"
                  rows={5}
                  maxLength={5000}
                  value={form.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="my-projects-field full-width">
                <label htmlFor="edit-skills">
                  Required Skills *
                </label>
                <input
                  id="edit-skills"
                  name="skillsRequired"
                  value={form.skillsRequired}
                  onChange={handleChange}
                  placeholder="React, Node.js, MongoDB"
                  required
                />
                <small>Separate skills with commas.</small>
              </div>

              <div className="my-projects-field">
                <label htmlFor="edit-deadline">Deadline *</label>
                <input
                  id="edit-deadline"
                  name="deadline"
                  type="date"
                  min={new Date().toLocaleDateString("en-CA")}
                  value={form.deadline}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="my-projects-form-actions">
              <button
                type="button"
                className="my-projects-cancel-btn"
                onClick={cancelEditing}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="my-projects-save-btn"
                disabled={saving}
              >
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      )}

      {projects.length === 0 ? (
        <div className="my-projects-empty">
          <div className="my-projects-empty-icon">
            <FiFolder />
          </div>
          <h2>No projects yet</h2>
          <p>
            You haven't posted any projects. Create your first project
            to start finding freelancers.
          </p>
          <button
            type="button"
            className="my-projects-post-btn"
            onClick={() => navigate("/post-project")}
          >
            + Post Your First Project
          </button>
        </div>
      ) : (
        <div className="my-projects-list">
          {projects.map((project) => {
            const categoryName =
              typeof project.categoryId === "object"
                ? project.categoryId?.categoryName
                : "";

            return (
              <article className="my-project-card" key={project._id}>
                <div className="my-project-card-top">
                  <div className="my-project-title-group">
                    <div className="my-project-icon">
                      <FiFolder />
                    </div>
                    <div>
                      <h2>{project.title}</h2>
                      <span className="my-project-posted-date">
                        Posted {formatDate(project.createdAt)}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`my-project-status ${getStatusClass(
                      project.status
                    )}`}
                  >
                    {project.status || "Open"}
                  </span>
                </div>

                <p className="my-project-description">
                  {project.description}
                </p>

                <div className="my-project-meta">
                  <span>
                    <FiTag />
                    {categoryName || "Category not available"}
                  </span>
                  <span>
                    <FiDollarSign />
                    ₹{Number(project.budget || 0).toLocaleString("en-IN")}
                  </span>
                  <span>
                    <FiCalendar />
                    Due {formatDate(project.deadline)}
                  </span>
                </div>

                {Array.isArray(project.skillsRequired) &&
                  project.skillsRequired.length > 0 && (
                    <div className="my-project-skills">
                      {project.skillsRequired.map((skill, index) => (
                        <span key={`${skill}-${index}`}>{skill}</span>
                      ))}
                    </div>
                  )}

                {Array.isArray(project.attachments) &&
                  project.attachments.length > 0 && (
                    <div className="my-project-attachments">
                      <strong>Attachments:</strong>
                      {project.attachments.map((attachment, index) => (
                        <a
                          key={`${attachment}-${index}`}
                          href={attachment}
                          target="_blank"
                          rel="noreferrer"
                        >
                          File {index + 1}
                        </a>
                      ))}
                    </div>
                  )}

                <div className="my-project-actions">
                  <button
                    type="button"
                    className="my-project-proposals-btn"
                    onClick={() =>
                      navigate(`/client/project/${project._id}/proposals`)
                    }
                  >
                    <FiFolder />
                    View Proposals
                  </button>

                  <button
                    type="button"
                    className="my-project-edit-btn"
                    onClick={() => startEditing(project)}
                  >
                    <FiEdit2 />
                    Edit
                  </button>

                  <button
                    type="button"
                    className="my-project-delete-btn"
                    onClick={() => handleDelete(project)}
                    disabled={deletingId === project._id}
                  >
                    <FiTrash2 />
                    {deletingId === project._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>

                {project.status === "In Progress" && (
                  <p className="my-project-note">
                    In-progress projects cannot be deleted.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyProjects;
