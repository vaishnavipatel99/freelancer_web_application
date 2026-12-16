
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import request from "../../utils/request.utils";
import upload from "../../utils/upload.utils";
import "./FreelancerProfile.scss";
import { toast } from "sonner";


const initialProfile = {
  name: "",
  email: "",
  profileImage: "",
  phone: "",
  bio: "",
  skills: "",
  experience: "",
  education: "",
  languages: "",
  location: "",
  portfolioTitle: "",
  portfolioDescription: "",
  projectUrl: "",
  imageUrl: "",
};

const FreelancerProfile = () => {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const currentUser = JSON.parse(
          localStorage.getItem("currentUser") || "null"
        );
        const role = localStorage.getItem("role");

        if (!token || !currentUser) {
          navigate("/login");
          return;
        }

        if (role !== "Freelancer") {
          toast.error("Only freelancers can access this page.");
          navigate("/freelancer-dashboard");
          return;
        }

        const userId = currentUser._id || currentUser.id;

        if (!userId) {
          toast.error("Freelancer ID was not found. Please log in again.");
          navigate("/login");
          return;
        }

        const res = await request.get(`/freelancers/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = res.data.data;
        const portfolio = data.portfolio?.[0] || {};

        setProfile({
          name: data.name || "",
          email: data.email || "",
          profileImage: data.profileImage || "",
          phone: data.phone || "",
          bio: data.bio || "",
          skills: (data.skills || []).join(", "),
          experience: data.experience || "",
          education: data.education || "",
          languages: (data.languages || []).join(", "),
          location: data.location || "",
          portfolioTitle: portfolio.title || "",
          portfolioDescription: portfolio.description || "",
          projectUrl: portfolio.projectUrl || "",
          imageUrl: portfolio.imageUrl || "",
        });
      } catch (err) {
        console.error("Fetch freelancer profile error:", err);
        toast.error(
          err.response?.data?.error ||
          err.response?.data?.message ||
          "Unable to load your profile. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));

    // setError("");
    // setSuccess("");
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.warning("Please select a JPG, PNG, or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.warning("Image size must be 5 MB or less.");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    // setError("");
    // setSuccess("");
  };

  const handleImageUpload = async () => {
    if (!selectedImage) {
      toast.warning("Please select an image first.");
      return;
    }

    setUploadingImage(true);
    // setError("");
    // setSuccess("");

    try {
      const imageUrl = await upload(selectedImage);

      setProfile((prev) => ({
        ...prev,
        profileImage: imageUrl,
      }));

      setSelectedImage(null);
      setImagePreview("");
      toast.success("Profile image uploaded successfully.");
    } catch (err) {
      toast.error(err.message || "Failed to upload profile image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    // setError("");
    // setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );

      const userId = currentUser?._id || currentUser?.id;

      if (!token || !userId) {
        toast.error("Please log in again.");
        navigate("/login");
        return;
      }

      const portfolioHasData = [
        profile.portfolioTitle,
        profile.portfolioDescription,
        profile.projectUrl,
        profile.imageUrl,
      ].some((value) => value.trim() !== "");

      const payload = {
        name: profile.name.trim(),
        profileImage: profile.profileImage.trim(),
        phone: profile.phone.trim(),
        bio: profile.bio.trim(),
        skills: profile.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        experience: profile.experience.trim(),
        education: profile.education.trim(),
        languages: profile.languages
          .split(",")
          .map((language) => language.trim())
          .filter(Boolean),
        location: profile.location.trim(),
        portfolio: portfolioHasData
          ? [
            {
              title: profile.portfolioTitle.trim(),
              description: profile.portfolioDescription.trim(),
              projectUrl: profile.projectUrl.trim(),
              imageUrl: profile.imageUrl.trim(),
            },
          ]
          : [],
      };

      const res = await request.put(
        `/freelancers/${userId}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updated = res.data.data;

      // Keep the local login information in sync.
      localStorage.setItem(
        "currentUser",
        JSON.stringify({
          ...currentUser,
          name: updated.name,
          profileImage: updated.profileImage,
          phone: updated.phone,
          bio: updated.bio,
          skills: updated.skills,
          experience: updated.experience,
          education: updated.education,
          languages: updated.languages,
          location: updated.location,
        })
      );

      toast.success("Your profile has been updated successfully.");
    } catch (err) {
      console.error("Update freelancer profile error:", err);
      toast.error(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Unable to update your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="freelancer-profile">
        <div className="profile-loading">Loading your profile...</div>
      </div>
    );
  }

  return (
    <div className="freelancer-profile">
      <div className="profile-topbar">
        <button
          type="button"
          className="back-btn"
          onClick={() => navigate("/freelancer-dashboard")}
        >
          ← Back to Dashboard
        </button>
      </div>

      <div className="profile-heading">
        <div>
          <span className="profile-eyebrow">FREELANCER ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your professional information and portfolio.</p>
        </div>

        <div className="profile-avatar">
          {profile.profileImage ? (
            <img
              src={profile.profileImage}
              alt="Freelancer profile"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <span>
              {profile.name?.charAt(0)?.toUpperCase() || "F"}
            </span>
          )}
        </div>
      </div>

      {/* {error && <div className="profile-alert error-alert">{error}</div>}
      {success && (
        <div className="profile-alert success-alert">{success}</div>
      )} */}

      <form className="profile-form" onSubmit={handleSubmit}>
        <section className="profile-section">
          <div className="section-heading">
            <h2>Personal Information</h2>
            <p>Your basic account and contact details.</p>
          </div>

          <div className="profile-grid">
            <div className="form-field">
              <label htmlFor="name">Full Name *</label>
              <input
                id="name"
                name="name"
                value={profile.name}
                onChange={handleChange}
                required
                maxLength={100}
              />
            </div>

            <div className="form-field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={profile.email}
                readOnly
              />
              <small>Email cannot be changed here.</small>
            </div>

            <div className="form-field">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                maxLength={20}
              />
            </div>

            <div className="form-field">
              <label htmlFor="location">Location</label>
              <input
                id="location"
                name="location"
                value={profile.location}
                onChange={handleChange}
                placeholder="e.g. Surat, Gujarat"
              />
            </div>

            <div className="form-field full-width">
              <label htmlFor="profileImageFile">Profile Picture</label>

              <div className="profile-image-upload">
                <div className="profile-image-preview">
                  {(imagePreview || profile.profileImage) ? (
                    <img
                      src={imagePreview || profile.profileImage}
                      alt="Profile preview"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <span>
                      {profile.name?.charAt(0)?.toUpperCase() || "F"}
                    </span>
                  )}
                </div>

                <div className="profile-image-controls">
                  <input
                    id="profileImageFile"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                  />

                  <small>
                    JPG, PNG or WEBP. Maximum file size: 5 MB.
                  </small>

                  {selectedImage && (
                    <button
                      type="button"
                      className="upload-image-btn"
                      onClick={handleImageUpload}
                      disabled={uploadingImage}
                    >
                      {uploadingImage ? "Uploading..." : "Upload Image"}
                    </button>
                  )}

                  {profile.profileImage && !selectedImage && (
                    <span className="image-upload-status">
                      <span className="status-dot"></span>
                      Current profile image saved
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="form-field full-width">
              <label htmlFor="bio">Professional Bio</label>
              <textarea
                id="bio"
                name="bio"
                value={profile.bio}
                onChange={handleChange}
                rows={4}
                maxLength={1000}
                placeholder="Describe your professional experience and services..."
              />
            </div>
          </div>
        </section>

        <section className="profile-section">
          <div className="section-heading">
            <h2>Skills & Experience</h2>
            <p>Help clients understand your expertise.</p>
          </div>

          <div className="profile-grid">
            <div className="form-field full-width">
              <label htmlFor="skills">Skills</label>
              <input
                id="skills"
                name="skills"
                value={profile.skills}
                onChange={handleChange}
                placeholder="React, Node.js, MongoDB"
              />
              <small>Separate each skill with a comma.</small>
            </div>

            <div className="form-field">
              <label htmlFor="experience">Experience</label>
              <input
                id="experience"
                name="experience"
                value={profile.experience}
                onChange={handleChange}
                placeholder="e.g. 2 Years"
              />
            </div>

            <div className="form-field">
              <label htmlFor="education">Education</label>
              <input
                id="education"
                name="education"
                value={profile.education}
                onChange={handleChange}
                placeholder="e.g. MSc ICT"
              />
            </div>

            <div className="form-field">
              <label htmlFor="languages">Languages</label>
              <input
                id="languages"
                name="languages"
                value={profile.languages}
                onChange={handleChange}
                placeholder="English, Hindi, Gujarati"
              />
              <small>Separate each language with a comma.</small>
            </div>
          </div>
        </section>

        <section className="profile-section">
          <div className="section-heading">
            <h2>Portfolio Project</h2>
            <p>Show clients an example of your work.</p>
          </div>

          <div className="profile-grid">
            <div className="form-field">
              <label htmlFor="portfolioTitle">Project Title</label>
              <input
                id="portfolioTitle"
                name="portfolioTitle"
                value={profile.portfolioTitle}
                onChange={handleChange}
                placeholder="e.g. Freelancing Marketplace"
              />
            </div>

            <div className="form-field">
              <label htmlFor="projectUrl">Project URL</label>
              <input
                id="projectUrl"
                name="projectUrl"
                type="url"
                value={profile.projectUrl}
                onChange={handleChange}
                placeholder="https://example.com"
              />
            </div>

            <div className="form-field full-width">
              <label htmlFor="portfolioDescription">
                Project Description
              </label>
              <textarea
                id="portfolioDescription"
                name="portfolioDescription"
                value={profile.portfolioDescription}
                onChange={handleChange}
                rows={3}
                placeholder="Describe this project and your contribution..."
              />
            </div>

            <div className="form-field full-width">
              <label htmlFor="imageUrl">Project Image URL</label>
              <input
                id="imageUrl"
                name="imageUrl"
                type="url"
                value={profile.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/project.jpg"
              />
            </div>
          </div>
        </section>

        <div className="profile-form-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => navigate("/freelancer-dashboard")}
          >
            Cancel
          </button>

          <button type="submit" className="save-profile-btn" disabled={saving}>
            {saving ? "Saving Profile..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FreelancerProfile;