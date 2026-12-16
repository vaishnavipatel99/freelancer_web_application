import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  FiArrowLeft,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiX,
  FiImage,
  FiRefreshCw,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import upload from "../../utils/upload.utils";
import "./AdminCategories.scss";

const emptyForm = {
  categoryName: "",
  description: "",
  image: "",
  status: "Active",
};

const AdminCategories = () => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  // const [error, setError] = useState("");
  // const [message, setMessage] = useState("");

  const getErrorMessage = (err) =>
    err.response?.data?.error ||
    err.response?.data?.message ||
    err.message ||
    "Something went wrong.";

  const fetchCategories = async () => {
    setLoading(true);
    // setError("");

    try {
      const res = await request.get("/categories");
      setCategories(res.data.data || []);
    } catch (err) {
      // setError(getErrorMessage(err));
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (file) {
      setImageFile(file);
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setImageFile(null);
    // setError("");
    // setMessage("");

    const fileInput = document.getElementById("category-image");
    if (fileInput) fileInput.value = "";
  };

  const handleEdit = (category) => {
    setEditingId(category._id);
    setForm({
      categoryName: category.categoryName || "",
      description: category.description || "",
      image: category.image || "",
      status: category.status || "Active",
    });
    setImageFile(null);
    // setError("");
    // setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.categoryName.trim()) {
      // setError("Please enter a category name.");
      toast.warning("Please enter a category name.");
      return;
    }

    setSaving(true);
    // setError("");
    // setMessage("");

    try {
      let imageUrl = form.image;

      if (imageFile) {
        imageUrl = await upload(imageFile);
      }

      const payload = {
        categoryName: form.categoryName.trim(),
        description: form.description.trim(),
        image: imageUrl,
        status: form.status,
      };

      if (editingId) {
        await request.put(`/categories/${editingId}`, payload);
        // setMessage("Category updated successfully.");
        toast.success("Category updated successfully.");
      } else {
        await request.post("/categories", payload);
        // setMessage("Category created successfully.");
        toast.success("Category created successfully.");
      }

      resetForm();
      await fetchCategories();
    } catch (err) {
      // setError(getErrorMessage(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // const handleDelete = async (category) => {
  //   const confirmed = window.confirm(
  //     `Are you sure you want to deactivate "${category.categoryName}"?`
  //   );

  //   if (!confirmed) return;

  //   // setError("");
  //   // setMessage("");

  //   try {
  //     await request.delete(`/categories/${category._id}`);

  //     // setMessage("Category deactivated successfully.");
  //     toast.success("Category deactivated successfully.");

  //     if (editingId === category._id) {
  //       resetForm();
  //     }

  //     await fetchCategories();
  //   } catch (err) {
  //     // setError(getErrorMessage(err));
  //     toast.error(getErrorMessage(err));
  //   }
  // };

  const handleDelete = (category) => {
  toast(`Deactivate "${category.categoryName}"?`, {
    description:
      "Are you sure you want to deactivate this category? It may no longer be available to users.",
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
          setSaving(true);

          await request.delete(`/categories/${category._id}`);

          toast.success("Category deactivated successfully.", {
            style: {
              background: "#DCFCE7",
              border: "1px solid #86EFAC",
              color: "#166534",
            },
          });

          if (editingId === category._id) {
            resetForm();
          }

          await fetchCategories();
        } catch (err) {
          toast.error(getErrorMessage(err));
        } finally {
          setSaving(false);
        }
      },
    },

    cancel: {
      label: "Cancel",
      onClick: () => {},
    },
  });
};
  return (
    <div className="admin-categories">
      <div className="categories-header">
        <div className="categories-heading">
          <button
            type="button"
            className="back-button"
            onClick={() => navigate("/admin-dashboard")}
          >
            <FiArrowLeft />
            Back to Dashboard
          </button>

          <h1>Manage Categories</h1>
          <p>
            Create and manage the categories available on your freelancing
            platform.
          </p>
        </div>

        <button
          type="button"
          className="refresh-button"
          onClick={fetchCategories}
          disabled={loading}
        >
          <FiRefreshCw />
          Refresh
        </button>
      </div>

      {/* {error && (
        <div className="category-alert category-alert-error" role="alert">
          {error}
          <button type="button" onClick={() => setError("")} aria-label="Close error">
            <FiX />
          </button>
        </div>
      )}

      {message && (
        <div className="category-alert category-alert-success" role="status">
          {message}
          <button type="button" onClick={() => setMessage("")} aria-label="Close message">
            <FiX />
          </button>
        </div>
      )} */}

      <div className="categories-layout">
        <section className="category-form-card">
          <div className="section-heading">
            <span className="section-icon">
              {editingId ? <FiEdit2 /> : <FiPlus />}
            </span>

            <div>
              <h2>{editingId ? "Edit Category" : "Add Category"}</h2>
              <p>
                {editingId
                  ? "Update the selected category."
                  : "Enter the details for a new category."}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="categoryName">Category Name *</label>
              <input
                id="categoryName"
                type="text"
                name="categoryName"
                value={form.categoryName}
                onChange={handleChange}
                placeholder="e.g. Web Development"
                maxLength={100}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe this category..."
                rows={4}
              />
            </div>

            <div className="form-group">
              <label htmlFor="category-image">Category Image</label>
              <label className="image-upload" htmlFor="category-image">
                <FiImage />
                <span>
                  {imageFile ? imageFile.name : "Choose an image"}
                </span>
                <input
                  id="category-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </label>

              {form.image && !imageFile && (
                <div className="current-image">
                  <img src={form.image} alt="Current category" />
                  <span>Current image</span>
                </div>
              )}

              {imageFile && (
                <div className="current-image">
                  <span>New image selected: {imageFile.name}</span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving ? "Saving..." : editingId ? "Update Category" : "Add Category"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="category-list-card">
          <div className="section-heading list-heading">
            <div>
              <h2>Existing Categories</h2>
              <p>{categories.length} active categor{categories.length === 1 ? "y" : "ies"}</p>
            </div>
          </div>

          {loading ? (
            <div className="category-state">Loading categories...</div>
          ) : categories.length === 0 ? (
            <div className="category-state">
              <FiImage />
              <h3>No categories found</h3>
              <p>Add your first category using the form.</p>
            </div>
          ) : (
            <div className="category-table-wrapper">
              <table className="category-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {categories.map((category) => (
                    <tr key={category._id}>
                      <td>
                        <div className="category-info">
                          {category.image ? (
                            <img
                              className="category-thumbnail"
                              src={category.image}
                              alt={category.categoryName}
                            />
                          ) : (
                            <div className="category-placeholder">
                              <FiImage />
                            </div>
                          )}

                          <div className="category-details">
                            <strong>{category.categoryName}</strong>
                            <span>
                              {category.description || "No description"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`status-badge ${category.status === "Active"
                              ? "status-active"
                              : "status-inactive"
                            }`}
                        >
                          {category.status}
                        </span>
                      </td>

                      <td>
                        <div className="category-actions">
                          <button
                            type="button"
                            className="edit-button"
                            title="Edit category"
                            aria-label={`Edit ${category.categoryName}`}
                            onClick={() => handleEdit(category)}
                          >
                            <FiEdit2 />
                          </button>

                          <button
                            type="button"
                            className="delete-button"
                            title="Deactivate category"
                            aria-label={`Deactivate ${category.categoryName}`}
                            onClick={() => handleDelete(category)}
                          >
                            <FiTrash2 />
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
      </div>
    </div>
  );
};

export default AdminCategories;