
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import request from "../../utils/request.utils";
import upload from "../../utils/upload.utils";
import "./ClientProfile.scss";
import { toast } from "sonner";

// The client model only supports these profile fields.
const initialProfile = {
  name: "",
  email: "",
  profileImage: "",
  phone: "",
  location: "",
};

const ClientProfile = () => {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  // const [error, setError] = useState("");
  // const [success, setSuccess] = useState("");

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  // Load the logged-in client's profile.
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

        if (role !== "Client") {
          // setError("Only clients can access this page.");
          // return;
          toast.error("Only clients can access this page.");
  navigate("/marketplace");
  return;
        }

        const userId = currentUser._id || currentUser.id;

        if (!userId) {
          // setError("Client ID was not found. Please log in again.");
          // return;
          toast.error("Client ID was not found. Please log in again.");
  navigate("/login");
  return;
        }

        const res = await request.get(`/clients/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = res.data.data;

        setProfile({
          name: data.name || "",
          email: data.email || "",
          profileImage: data.profileImage || "",
          phone: data.phone || "",
          location: data.location || "",
        });
      } catch (err) {
        console.error("Fetch client profile error:", err);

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

  // Update form values.
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));

    // setError("");
    // setSuccess("");
  };

  // Validate the selected profile picture.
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

  // Upload the image using your existing upload utility.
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
      toast.success(
        "Profile image uploaded. Click Save Changes to save your profile."
      );
    } catch (err) {
      console.error("Client profile image upload error:", err);

      // setError(err.message || "Failed to upload profile image.");
      toast.error(
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "Failed to upload profile image."
    );
    } finally {
      setUploadingImage(false);
    }
  };

  // Save the client's profile.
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

      const payload = {
        name: profile.name.trim(),
        profileImage: profile.profileImage.trim(),
        phone: profile.phone.trim(),
        location: profile.location.trim(),
      };

      // Log the image URL being sent
      console.log("Sending profile image:", payload.profileImage);


      const res = await request.put(
        `/clients/${userId}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      // ADD THIS LOG
    
      // Log the response AFTER the API request
      console.log("Updated client response:", res.data);
      const updated = res.data.data;

      // Keep the stored login information in sync.
      localStorage.setItem(
        "currentUser",
        JSON.stringify({
          ...currentUser,
          name: updated.name,
          profileImage: updated.profileImage || "",
          phone: updated.phone || "",
          location: updated.location || "",
        })
      );

      setProfile((prev) => ({
        ...prev,
        name: updated.name || "",
        email: updated.email || prev.email,
        profileImage: updated.profileImage || "",
        phone: updated.phone || "",
        location: updated.location || "",
      }));

      toast.success("Your profile has been updated successfully.");
    } catch (err) {
      console.error("Update client profile error:", err);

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
      <div className="client-profile">
        <div className="profile-loading">
          Loading your profile...
        </div>
      </div>
    );
  }

  return (
    <div className="client-profile">
      <div className="profile-topbar">
        <button
          type="button"
          className="back-btn"
          onClick={() => navigate("/client-dashboard")}
        >
          ← Back to Dashboard
        </button>
      </div>

      <div className="profile-heading">
        <div>
          <span className="profile-eyebrow">
            CLIENT ACCOUNT
          </span>

          <h1>My Profile</h1>

          <p>
            Manage your personal information and contact details.
          </p>
        </div>

        <div className="profile-avatar">
          {profile.profileImage ? (
            <img
              src={profile.profileImage}
              alt="Client profile"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <span>
              {profile.name?.charAt(0)?.toUpperCase() || "C"}
            </span>
          )}
        </div>
      </div>

      {/* {error && (
        <div className="profile-alert error-alert">
          {error}
        </div>
      )}

      {success && (
        <div className="profile-alert success-alert">
          {success}
        </div>
      )} */}

      <form className="profile-form" onSubmit={handleSubmit}>
        <section className="profile-section">
          <div className="section-heading">
            <h2>Personal Information</h2>
            <p>
              Update your basic account and contact details.
            </p>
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

              <small>
                Email cannot be changed here.
              </small>
            </div>

            <div className="form-field">
              <label htmlFor="phone">Phone Number</label>

              <input
                id="phone"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                maxLength={20}
                placeholder="Enter your phone number"
              />
            </div>

            <div className="form-field">
              <label htmlFor="location">Location</label>

              <input
                id="location"
                name="location"
                value={profile.location}
                onChange={handleChange}
                maxLength={150}
                placeholder="e.g. Surat, Gujarat"
              />
            </div>

            <div className="form-field full-width">
              <label htmlFor="profileImageFile">
                Profile Picture
              </label>

              <div className="profile-image-upload">
                <div className="profile-image-preview">
                  {imagePreview || profile.profileImage ? (
                    <img
                      src={
                        imagePreview || profile.profileImage
                      }
                      alt="Client profile preview"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <span>
                      {profile.name?.charAt(0)?.toUpperCase() ||
                        "C"}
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
                      {uploadingImage
                        ? "Uploading..."
                        : "Upload Image"}
                    </button>
                  )}

                  {profile.profileImage && !selectedImage && (
                    <span className="image-upload-status">
                      <span className="status-dot"></span>
                      Profile image uploaded
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="profile-form-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => navigate("/client-dashboard")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="save-profile-btn"
            disabled={saving || uploadingImage}
          >
            {saving ? "Saving Profile..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ClientProfile;
