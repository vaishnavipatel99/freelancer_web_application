
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiFileText,
  FiUploadCloud,
  FiX,
  FiCheckCircle,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import upload from "../../utils/upload.utils";
import "./PostProject.scss";

const initialForm = {
  title: "",
  description: "",
  categoryId: "",
  skillsRequired: "",
  budget: "",
  deadline: "",
};

const PostProject = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("token");

  const currentUser = React.useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );
    } catch {
      return null;
    }
  }, []);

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

  // Load categories and verify the logged-in client
  const fetchCategories = useCallback(async () => {
    if (!token || !currentUser) {
      navigate("/login");
      return;
    }

    if (role !== "Client") {
      setError("Only clients can post projects.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await request.get("/categories");

      setCategories(response.data.data || []);
    } catch (err) {
      console.error("Load categories error:", err);
      setError(
        getErrorMessage(err, "Unable to load project categories.")
      );
    } finally {
      setLoading(false);
    }
  }, [navigate, token, currentUser, role]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // Validate and select optional project attachments
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (selectedFiles.length + files.length > 5) {
      setError("You can upload a maximum of 5 attachments.");
      e.target.value = "";
      return;
    }

    const invalidFile = files.find(
      (file) =>
        !allowedTypes.includes(file.type) ||
        file.size > 5 * 1024 * 1024
    );

    if (invalidFile) {
      setError(
        "Use JPG, PNG, WEBP, or PDF files. Each file must be 5 MB or less."
      );
      e.target.value = "";
      return;
    }

    setSelectedFiles((prev) => [...prev, ...files]);
    setError("");
    e.target.value = "";
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  const resetForm = () => {
    setForm(initialForm);
    setSelectedFiles([]);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token || !currentUser) {
      navigate("/login");
      return;
    }

    if (role !== "Client") {
      setError("Only clients can post projects.");
      return;
    }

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
      setError("Please complete all required fields.");
      return;
    }

    if (
      !Number.isFinite(Number(form.budget)) ||
      Number(form.budget) <= 0
    ) {
      setError("Please enter a budget greater than zero.");
      return;
    }

    const deadlineDate = new Date(`${form.deadline}T23:59:59`);

    if (
      Number.isNaN(deadlineDate.getTime()) ||
      deadlineDate <= new Date()
    ) {
      setError("Please select a future deadline.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      let attachmentUrls = [];

      if (selectedFiles.length > 0) {
        setUploading(true);

        try {
          attachmentUrls = await Promise.all(
            selectedFiles.map((file) => upload(file))
          );
        } finally {
          setUploading(false);
        }
      }

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        categoryId: form.categoryId,
        skillsRequired: skills,
        budget: Number(form.budget),
        deadline: deadlineDate.toISOString(),
        attachments: attachmentUrls,
      };

      const response = await request.post(
        "/projects",
        payload,
        authConfig
      );

      setSuccess(
        response.data.message || "Project posted successfully!"
      );

      setForm(initialForm);
      setSelectedFiles([]);

      // Allow the client to see the success message before navigating.
      // The button below can also be used to return to the dashboard.
    } catch (err) {
      console.error(
        "Post project error:",
        err.response?.data || err
      );

      setError(
        getErrorMessage(err, "Unable to post your project.")
      );
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="post-project-page">
        <div className="project-loading">
          Loading project form...
        </div>
      </div>
    );
  }

  return (
    <div className="post-project-page">
      <div className="project-topbar">
        <button
          type="button"
          className="project-back-btn"
          onClick={() => navigate("/client-dashboard")}
        >
          <FiArrowLeft />
          Back to Dashboard
        </button>
      </div>

      <div className="project-heading">
        <span className="project-eyebrow">
          CLIENT WORKSPACE
        </span>

        <h1>Post a Project</h1>

        <p>
          Describe what you need, set your budget, and find
          the right freelancer for your project.
        </p>
      </div>

      {error && (
        <div className="project-alert project-error">
          {error}
        </div>
      )}

      {success && (
        <div className="project-alert project-success">
          <FiCheckCircle />
          <span>{success}</span>
          <button
            type="button"
            onClick={() => navigate("/client-dashboard")}
          >
            Go to Dashboard
          </button>
        </div>
      )}

      <form
        className="project-form"
        onSubmit={handleSubmit}
      >
        <section className="project-section">
          <div className="project-section-heading">
            <div className="project-heading-icon">
              <FiFileText />
            </div>

            <div>
              <h2>Project Details</h2>
              <p>
                Provide clear information about your requirements.
              </p>
            </div>
          </div>

          <div className="project-grid">
            <div className="project-field full-width">
              <label htmlFor="title">Project Title *</label>

              <input
                id="title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Develop an e-commerce website"
                maxLength={150}
                required
              />
            </div>

            <div className="project-field">
              <label htmlFor="categoryId">Category *</label>

              <select
                id="categoryId"
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                required
              >
                <option value="">Select a category</option>

                {categories.map((category) => (
                  <option
                    key={category._id}
                    value={category._id}
                  >
                    {category.categoryName}
                  </option>
                ))}
              </select>

              {categories.length === 0 && (
                <small>
                  No categories found. Ask the admin to add
                  project categories.
                </small>
              )}
            </div>

            <div className="project-field">
              <label htmlFor="budget">Budget (₹) *</label>

              <input
                id="budget"
                name="budget"
                type="number"
                min="1"
                step="0.01"
                value={form.budget}
                onChange={handleChange}
                placeholder="e.g. 15000"
                required
              />
            </div>

            <div className="project-field full-width">
              <label htmlFor="description">
                Project Description *
              </label>

              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Explain your project, expected features, deliverables, and other requirements..."
                rows={6}
                maxLength={5000}
                required
              />

              <small>
                Be specific so freelancers understand what you need.
              </small>
            </div>

            <div className="project-field full-width">
              <label htmlFor="skillsRequired">
                Required Skills *
              </label>

              <input
                id="skillsRequired"
                name="skillsRequired"
                value={form.skillsRequired}
                onChange={handleChange}
                placeholder="e.g. React, Node.js, MongoDB"
                required
              />

              <small>
                Separate each skill with a comma.
              </small>
            </div>

            <div className="project-field">
              <label htmlFor="deadline">Project Deadline *</label>

              <input
                id="deadline"
                name="deadline"
                type="date"
                min={new Date().toLocaleDateString("en-CA")}
                value={form.deadline}
                onChange={handleChange}
                required
              />
            </div>

            <div className="project-field">
              <label htmlFor="attachments">
                Project Attachments
              </label>

              <label
                htmlFor="attachments"
                className="project-upload-box"
              >
                <FiUploadCloud />
                <span>Choose files</span>
                <small>JPG, PNG, WEBP, or PDF · Max 5 MB each</small>
              </label>

              <input
                id="attachments"
                className="project-file-input"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                multiple
                onChange={handleFileChange}
              />

              {selectedFiles.length > 0 && (
                <div className="project-file-list">
                  {selectedFiles.map((file, index) => (
                    <div
                      className="project-file-item"
                      key={`${file.name}-${index}`}
                    >
                      <span>
                        {file.name}
                        <small>
                          {" "}
                          ({(file.size / 1024 / 1024).toFixed(2)} MB)
                        </small>
                      </span>

                      <button
                        type="button"
                        aria-label={`Remove ${file.name}`}
                        onClick={() => removeFile(index)}
                      >
                        <FiX />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="project-form-actions">
          <button
            type="button"
            className="project-cancel-btn"
            onClick={resetForm}
            disabled={saving}
          >
            Clear Form
          </button>

          <button
            type="submit"
            className="project-submit-btn"
            disabled={saving || uploading || categories.length === 0}
          >
            {uploading
              ? "Uploading Files..."
              : saving
                ? "Posting Project..."
                : "Post Project"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostProject;
