
// import React, { useCallback, useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import request from "../../utils/request.utils";
// import upload from "../../utils/upload.utils";
// import "./Services.scss";

// const initialForm = {
//     title: "",
//     description: "",
//     categoryId: "",
//     price: "",
//     deliveryTime: "3",
//     revisions: "0",
//     requirements: "",
//     images: [],
// };

// const Services = () => {
//     const navigate = useNavigate();

//     const [services, setServices] = useState([]);
//     const [categories, setCategories] = useState([]);
//     const [form, setForm] = useState(initialForm);

//     const [editingId, setEditingId] = useState(null);
//     const [loading, setLoading] = useState(true);
//     const [saving, setSaving] = useState(false);
//     const [uploading, setUploading] = useState(false);
//     const [error, setError] = useState("");
//     const [success, setSuccess] = useState("");

//     const [selectedFiles, setSelectedFiles] = useState([]);
//     const [previews, setPreviews] = useState([]);

//     //   const token = localStorage.getItem("token");
//     //   const currentUser = JSON.parse(
//     //     localStorage.getItem("currentUser") || "null"
//     //   );
//     //   const role = localStorage.getItem("role");

//     //   const authConfig = {
//     //     headers: {
//     //       Authorization: `Bearer ${token}`,
//     //     },
//     //   };
//     const token = localStorage.getItem("token");

//     const currentUser = React.useMemo(() => {
//         try {
//             return JSON.parse(localStorage.getItem("currentUser") || "null");
//         } catch (error) {
//             console.error("Invalid currentUser in localStorage:", error);
//             return null;
//         }
//     }, []);

//     const role = localStorage.getItem("role");
//     const userId = currentUser?._id || currentUser?.id;

//     const authConfig = {
//         headers: {
//             Authorization: `Bearer ${token}`,
//         },
//     };

//     const getErrorMessage = (err, fallback) =>
//         err.response?.data?.error ||
//         err.response?.data?.message ||
//         err.message ||
//         fallback;

//     //   const fetchData = useCallback(async () => {
//     //     if (!token || !currentUser) {
//     //       navigate("/login");
//     //       return;
//     //     }

//     //     if (role !== "Freelancer") {
//     //       setError("Only freelancers can manage services.");
//     //       setLoading(false);
//     //       return;
//     //     }

//     //     try {
//     //       setLoading(true);
//     //       setError("");

//     //       const userId = currentUser._id || currentUser.id;

//     //       if (!userId) {
//     //         setError("Freelancer ID not found. Please log in again.");
//     //         return;
//     //       }

//     //       const [serviceRes, categoryRes] = await Promise.all([
//     //         request.get("/services", {
//     //           ...authConfig,
//     //           params: { freelancerId: userId },
//     //         }),
//     //         request.get("/categories"),
//     //       ]);

//     //       setServices(serviceRes.data.data || []);
//     //       setCategories(categoryRes.data.data || []);
//     //     } catch (err) {
//     //       console.error("Fetch services error:", err);
//     //       setError(getErrorMessage(err, "Unable to load services."));
//     //     } finally {
//     //       setLoading(false);
//     //     }
//     //   }, [navigate, token, currentUser, role]);

//     //   useEffect(() => {
//     //     fetchData();
//     //   }, [fetchData]);


//     const fetchData = useCallback(async () => {
//         if (!token || !currentUser) {
//             navigate("/login");
//             return;
//         }

//         if (role !== "Freelancer") {
//             setError("Only freelancers can manage services.");
//             setLoading(false);
//             return;
//         }

//         if (!userId) {
//             setError("Freelancer ID not found. Please log in again.");
//             setLoading(false);
//             return;
//         }

//         try {
//             setLoading(true);
//             setError("");

//             const [serviceRes, categoryRes] = await Promise.all([
//                 request.get("/services", {
//                     ...authConfig,
//                     params: { freelancerId: userId },
//                 }),
//                 request.get("/categories"),
//             ]);

//             setServices(serviceRes.data.data || []);
//             setCategories(categoryRes.data.data || []);
//         } catch (err) {
//             console.error("Fetch services error:", err.response?.data || err);

//             setError(
//                 err.response?.data?.error ||
//                 err.response?.data?.message ||
//                 err.message ||
//                 "Unable to load services."
//             );
//         } finally {
//             setLoading(false);
//         }
//     }, [navigate, token, currentUser, role, userId]);

//     useEffect(() => {
//         fetchData();
//     }, [fetchData]);


//     // Form fields
//     const handleChange = (e) => {
//         const { name, value } = e.target;

//         setForm((prev) => ({
//             ...prev,
//             [name]: value,
//         }));

//         setError("");
//         setSuccess("");
//     };

//     // Select multiple service images
//     const handleImageChange = (e) => {
//         const files = Array.from(e.target.files || []);
//         const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

//         if (files.length + form.images.length > 5) {
//             setError("You can add a maximum of 5 service images.");
//             e.target.value = "";
//             return;
//         }

//         const invalidFile = files.find(
//             (file) =>
//                 !allowedTypes.includes(file.type) ||
//                 file.size > 5 * 1024 * 1024
//         );

//         if (invalidFile) {
//             setError(
//                 "Use JPG, PNG, or WEBP images. Each image must be 5 MB or less."
//             );
//             e.target.value = "";
//             return;
//         }

//         setSelectedFiles((prev) => [...prev, ...files]);
//         setPreviews((prev) => [
//             ...prev,
//             ...files.map((file) => URL.createObjectURL(file)),
//         ]);

//         setError("");
//         e.target.value = "";
//     };

//     const removeExistingImage = (index) => {
//         setForm((prev) => ({
//             ...prev,
//             images: prev.images.filter((_, i) => i !== index),
//         }));
//     };

//     const removeSelectedImage = (index) => {
//         URL.revokeObjectURL(previews[index]);

//         setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
//         setPreviews((prev) => prev.filter((_, i) => i !== index));
//     };

//     // Upload selected images and return their URLs
//     const uploadImages = async () => {
//         if (selectedFiles.length === 0) {
//             return form.images;
//         }

//         setUploading(true);

//         try {
//             const uploadedUrls = await Promise.all(
//                 selectedFiles.map((file) => upload(file))
//             );

//             return [...form.images, ...uploadedUrls];
//         } finally {
//             setUploading(false);
//         }
//     };

//     const resetForm = () => {
//         previews.forEach((url) => URL.revokeObjectURL(url));

//         setForm(initialForm);
//         setEditingId(null);
//         setSelectedFiles([]);
//         setPreviews([]);
//         setError("");
//         setSuccess("");
//     };

//     // Create or update service
//     const handleSubmit = async (e) => {
//         e.preventDefault();

//         if (!token || !currentUser) {
//             navigate("/login");
//             return;
//         }

//         if (
//             !form.title.trim() ||
//             !form.description.trim() ||
//             !form.categoryId ||
//             form.price === "" ||
//             form.deliveryTime === ""
//         ) {
//             setError("Please complete all required fields.");
//             return;
//         }

//         if (
//             !Number.isFinite(Number(form.price)) ||
//             Number(form.price) < 0 ||
//             !Number.isInteger(Number(form.deliveryTime)) ||
//             Number(form.deliveryTime) < 1 ||
//             !Number.isInteger(Number(form.revisions)) ||
//             Number(form.revisions) < 0
//         ) {
//             setError("Please enter valid price, delivery time, and revisions.");
//             return;
//         }

//         try {
//             setSaving(true);
//             setError("");
//             setSuccess("");

//             const imageUrls = await uploadImages();

//             const payload = {
//                 title: form.title.trim(),
//                 description: form.description.trim(),
//                 categoryId: form.categoryId,
//                 price: Number(form.price),
//                 deliveryTime: Number(form.deliveryTime),
//                 revisions: Number(form.revisions),
//                 requirements: form.requirements
//                     .split("\n")
//                     .map((item) => item.trim())
//                     .filter(Boolean),
//                 images: imageUrls,
//             };

//             if (editingId) {
//                 await request.put(
//                     `/services/${editingId}`,
//                     payload,
//                     authConfig
//                 );
//                 setSuccess("Service updated successfully.");
//             } else {
//                 await request.post("/services", payload, authConfig);
//                 setSuccess("Service created successfully.");
//             }

//             previews.forEach((url) => URL.revokeObjectURL(url));
//             setForm(initialForm);
//             setEditingId(null);
//             setSelectedFiles([]);
//             setPreviews([]);

//             await fetchData();
//         } catch (err) {
//             console.error("Save service error:", err);
//             setError(getErrorMessage(err, "Unable to save service."));
//         } finally {
//             setSaving(false);
//         }
//     };

//     // Load a service into the form for editing
//     const handleEdit = (service) => {
//         setEditingId(service._id);

//         setForm({
//             title: service.title || "",
//             description: service.description || "",
//             categoryId: service.categoryId?._id || service.categoryId || "",
//             price: String(service.price ?? ""),
//             deliveryTime: String(service.deliveryTime ?? 3),
//             revisions: String(service.revisions ?? 0),
//             requirements: (service.requirements || []).join("\n"),
//             images: service.images || [],
//         });

//         previews.forEach((url) => URL.revokeObjectURL(url));
//         setSelectedFiles([]);
//         setPreviews([]);
//         setError("");
//         setSuccess("");

//         window.scrollTo({ top: 0, behavior: "smooth" });
//     };

//     // Soft-delete a service
//     const handleDelete = async (service) => {
//         const confirmed = window.confirm(
//             `Are you sure you want to delete "${service.title}"?`
//         );

//         if (!confirmed) return;

//         try {
//             setError("");
//             setSuccess("");

//             await request.delete(`/services/${service._id}`, authConfig);

//             setServices((prev) =>
//                 prev.filter((item) => item._id !== service._id)
//             );

//             if (editingId === service._id) {
//                 resetForm();
//             }

//             setSuccess("Service deleted successfully.");
//         } catch (err) {
//             console.error("Delete service error:", err);
//             setError(getErrorMessage(err, "Unable to delete service."));
//         }
//     };

//     useEffect(() => {
//         return () => {
//             previews.forEach((url) => URL.revokeObjectURL(url));
//         };
//     }, [previews]);

//     if (loading) {
//         return (
//             <div className="my-services">
//                 <div className="services-loading">Loading your services...</div>
//             </div>
//         );
//     }

//     return (
//         <div className="my-services">
//             <div className="services-topbar">
//                 <button
//                     type="button"
//                     className="services-back-btn"
//                     onClick={() => navigate("/freelancer-dashboard")}
//                 >
//                     ← Back to Dashboard
//                 </button>
//             </div>

//             <div className="services-heading">
//                 <div>
//                     <span className="services-eyebrow">FREELANCER WORKSPACE</span>
//                     <h1>My Services</h1>
//                     <p>Create and manage the services you offer to clients.</p>
//                 </div>

//                 <button
//                     type="button"
//                     className="new-service-btn"
//                     onClick={() => {
//                         resetForm();
//                         window.scrollTo({ top: 0, behavior: "smooth" });
//                     }}
//                 >
//                     + Create Service
//                 </button>
//             </div>

//             {error && (
//                 <div className="services-alert error-alert">{error}</div>
//             )}

//             {success && (
//                 <div className="services-alert success-alert">{success}</div>
//             )}

//             <form className="service-form" onSubmit={handleSubmit}>
//                 <section className="service-section">
//                     <div className="service-section-heading">
//                         <h2>{editingId ? "Edit Service" : "Create a New Service"}</h2>
//                         <p>
//                             {editingId
//                                 ? "Update your service information below."
//                                 : "Describe your offering so clients know what to expect."}
//                         </p>
//                     </div>

//                     <div className="service-grid">
//                         <div className="service-field full-width">
//                             <label htmlFor="title">Service Title *</label>
//                             <input
//                                 id="title"
//                                 name="title"
//                                 value={form.title}
//                                 onChange={handleChange}
//                                 placeholder="e.g. I will develop a responsive React website"
//                                 maxLength={150}
//                                 required
//                             />
//                         </div>

//                         <div className="service-field full-width">
//                             <label htmlFor="description">Description *</label>
//                             <textarea
//                                 id="description"
//                                 name="description"
//                                 value={form.description}
//                                 onChange={handleChange}
//                                 placeholder="Describe your service, expertise, and deliverables..."
//                                 rows={5}
//                                 maxLength={5000}
//                                 required
//                             />
//                         </div>

//                         <div className="service-field">
//                             <label htmlFor="categoryId">Category *</label>
//                             <select
//                                 id="categoryId"
//                                 name="categoryId"
//                                 value={form.categoryId}
//                                 onChange={handleChange}
//                                 required
//                             >
//                                 <option value="">Select a category</option>
//                                 {categories.map((category) => (
//                                     <option key={category._id} value={category._id}>
//                                         {category.categoryName}
//                                     </option>
//                                 ))}
//                             </select>

//                             {categories.length === 0 && (
//                                 <small>
//                                     No categories found. Add a category through the admin
//                                     category management page first.
//                                 </small>
//                             )}
//                         </div>

//                         <div className="service-field">
//                             <label htmlFor="price">Price (₹) *</label>
//                             <input
//                                 id="price"
//                                 name="price"
//                                 type="number"
//                                 min="0"
//                                 step="0.01"
//                                 value={form.price}
//                                 onChange={handleChange}
//                                 placeholder="e.g. 5000"
//                                 required
//                             />
//                         </div>

//                         <div className="service-field">
//                             <label htmlFor="deliveryTime">Delivery Time (days) *</label>
//                             <input
//                                 id="deliveryTime"
//                                 name="deliveryTime"
//                                 type="number"
//                                 min="1"
//                                 step="1"
//                                 value={form.deliveryTime}
//                                 onChange={handleChange}
//                                 required
//                             />
//                         </div>

//                         <div className="service-field">
//                             <label htmlFor="revisions">Included Revisions</label>
//                             <input
//                                 id="revisions"
//                                 name="revisions"
//                                 type="number"
//                                 min="0"
//                                 step="1"
//                                 value={form.revisions}
//                                 onChange={handleChange}
//                             />
//                         </div>

//                         <div className="service-field full-width">
//                             <label htmlFor="requirements">
//                                 Requirements from Client
//                             </label>
//                             <textarea
//                                 id="requirements"
//                                 name="requirements"
//                                 value={form.requirements}
//                                 onChange={handleChange}
//                                 rows={3}
//                                 placeholder={"Website content\nBrand guidelines\nDesign reference"}
//                             />
//                             <small>Enter one requirement per line.</small>
//                         </div>

//                         <div className="service-field full-width">
//                             <label htmlFor="serviceImages">Service Images</label>

//                             <div className="service-image-upload">
//                                 <input
//                                     id="serviceImages"
//                                     type="file"
//                                     accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
//                                     multiple
//                                     onChange={handleImageChange}
//                                 />

//                                 <small>
//                                     JPG, PNG, or WEBP. Up to 5 images total, maximum 5 MB
//                                     each.
//                                 </small>

//                                 {(form.images.length > 0 || previews.length > 0) && (
//                                     <div className="service-image-grid">
//                                         {form.images.map((url, index) => (
//                                             <div className="service-image-item" key={url + index}>
//                                                 <img src={url} alt={`Service ${index + 1}`} />
//                                                 <button
//                                                     type="button"
//                                                     aria-label="Remove existing image"
//                                                     onClick={() => removeExistingImage(index)}
//                                                 >
//                                                     ×
//                                                 </button>
//                                             </div>
//                                         ))}

//                                         {previews.map((url, index) => (
//                                             <div className="service-image-item" key={url}>
//                                                 <img src={url} alt={`New image ${index + 1}`} />
//                                                 <button
//                                                     type="button"
//                                                     aria-label="Remove selected image"
//                                                     onClick={() => removeSelectedImage(index)}
//                                                 >
//                                                     ×
//                                                 </button>
//                                             </div>
//                                         ))}
//                                     </div>
//                                 )}
//                             </div>
//                         </div>
//                     </div>
//                 </section>

//                 <div className="service-form-actions">
//                     {editingId && (
//                         <button
//                             type="button"
//                             className="service-cancel-btn"
//                             onClick={resetForm}
//                         >
//                             Cancel Edit
//                         </button>
//                     )}

//                     <button
//                         type="submit"
//                         className="service-save-btn"
//                         disabled={saving || uploading}
//                     >
//                         {uploading
//                             ? "Uploading Images..."
//                             : saving
//                                 ? "Saving..."
//                                 : editingId
//                                     ? "Update Service"
//                                     : "Create Service"}
//                     </button>
//                 </div>
//             </form>

//             <section className="my-services-list">
//                 <div className="service-section-heading list-heading">
//                     <div>
//                         <h2>Your Published Services</h2>
//                         <p>Manage your currently active services.</p>
//                     </div>
//                     <span className="service-count">{services.length} services</span>
//                 </div>

//                 {services.length === 0 ? (
//                     <div className="services-empty">
//                         <div className="empty-service-icon">✦</div>
//                         <h3>No services yet</h3>
//                         <p>
//                             Create your first service to show clients what you offer.
//                         </p>
//                     </div>
//                 ) : (
//                     <div className="service-cards">
//                         {services.map((service) => (
//                             <article className="service-card" key={service._id}>
//                                 <div className="service-card-image">
//                                     {service.images?.[0] ? (
//                                         <img
//                                             src={service.images[0]}
//                                             alt={service.title}
//                                             onError={(e) => {
//                                                 e.currentTarget.style.display = "none";
//                                             }}
//                                         />
//                                     ) : (
//                                         <div className="service-image-placeholder">✦</div>
//                                     )}
//                                     <span className="service-status">Active</span>
//                                 </div>

//                                 <div className="service-card-body">
//                                     <span className="service-category">
//                                         {service.categoryId?.categoryName || "Uncategorized"}
//                                     </span>

//                                     <h3>{service.title}</h3>

//                                     <p className="service-card-description">
//                                         {service.description}
//                                     </p>

//                                     <div className="service-card-meta">
//                                         <span>
//                                             <strong>₹{Number(service.price).toLocaleString("en-IN")}</strong>
//                                         </span>
//                                         <span>{service.deliveryTime} days delivery</span>
//                                     </div>

//                                     <div className="service-card-actions">
//                                         <button
//                                             type="button"
//                                             className="service-edit-btn"
//                                             onClick={() => handleEdit(service)}
//                                         >
//                                             Edit
//                                         </button>

//                                         <button
//                                             type="button"
//                                             className="service-delete-btn"
//                                             onClick={() => handleDelete(service)}
//                                         >
//                                             Delete
//                                         </button>
//                                     </div>
//                                 </div>
//                             </article>
//                         ))}
//                     </div>
//                 )}
//             </section>
//         </div>
//     );
// };

// export default Services;



import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import request from "../../utils/request.utils";
import upload from "../../utils/upload.utils";
import "./Services.scss";

const initialForm = {
    title: "",
    description: "",
    categoryId: "",
    price: "",
    deliveryTime: "3",
    revisions: "0",
    requirements: "",
    images: [],
};

const Services = () => {
    const navigate = useNavigate();

    const [services, setServices] = useState([]);
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previews, setPreviews] = useState([]);

    //   const token = localStorage.getItem("token");
    //   const currentUser = JSON.parse(
    //     localStorage.getItem("currentUser") || "null"
    //   );
    //   const role = localStorage.getItem("role");

    //   const authConfig = {
    //     headers: {
    //       Authorization: `Bearer ${token}`,
    //     },
    //   };
    const token = localStorage.getItem("token");

    const currentUser = React.useMemo(() => {
        try {
            return JSON.parse(localStorage.getItem("currentUser") || "null");
        } catch (error) {
            console.error("Invalid currentUser in localStorage:", error);
            return null;
        }
    }, []);

    const role = localStorage.getItem("role");
    const userId = currentUser?._id || currentUser?.id;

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

    //   const fetchData = useCallback(async () => {
    //     if (!token || !currentUser) {
    //       navigate("/login");
    //       return;
    //     }

    //     if (role !== "Freelancer") {
    //       setError("Only freelancers can manage services.");
    //       setLoading(false);
    //       return;
    //     }

    //     try {
    //       setLoading(true);
    //       setError("");

    //       const userId = currentUser._id || currentUser.id;

    //       if (!userId) {
    //         setError("Freelancer ID not found. Please log in again.");
    //         return;
    //       }

    //       const [serviceRes, categoryRes] = await Promise.all([
    //         request.get("/services", {
    //           ...authConfig,
    //           params: { freelancerId: userId },
    //         }),
    //         request.get("/categories"),
    //       ]);

    //       setServices(serviceRes.data.data || []);
    //       setCategories(categoryRes.data.data || []);
    //     } catch (err) {
    //       console.error("Fetch services error:", err);
    //       setError(getErrorMessage(err, "Unable to load services."));
    //     } finally {
    //       setLoading(false);
    //     }
    //   }, [navigate, token, currentUser, role]);

    //   useEffect(() => {
    //     fetchData();
    //   }, [fetchData]);


    const fetchData = useCallback(async () => {
        if (!token || !currentUser) {
            navigate("/login");
            return;
        }

        if (role !== "Freelancer") {
            setError("Only freelancers can manage services.");
            setLoading(false);
            return;
        }

        if (!userId) {
            setError("Freelancer ID not found. Please log in again.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const [serviceRes, categoryRes] = await Promise.all([
                request.get("/services", {
                    ...authConfig,
                    params: { freelancerId: userId },
                }),
                request.get("/categories"),
            ]);

            setServices(serviceRes.data.data || []);
            setCategories(categoryRes.data.data || []);
        } catch (err) {
            console.error("Fetch services error:", err.response?.data || err);

            setError(
                err.response?.data?.error ||
                err.response?.data?.message ||
                err.message ||
                "Unable to load services."
            );
        } finally {
            setLoading(false);
        }
    }, [navigate, token, currentUser, role, userId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);


    // Form fields
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    };

    // Select multiple service images
    const handleImageChange = (e) => {
        const files = Array.from(e.target.files || []);
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (files.length + form.images.length > 5) {
            setError("You can add a maximum of 5 service images.");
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
                "Use JPG, PNG, or WEBP images. Each image must be 5 MB or less."
            );
            e.target.value = "";
            return;
        }

        setSelectedFiles((prev) => [...prev, ...files]);
        setPreviews((prev) => [
            ...prev,
            ...files.map((file) => URL.createObjectURL(file)),
        ]);

        setError("");
        e.target.value = "";
    };

    const removeExistingImage = (index) => {
        setForm((prev) => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index),
        }));
    };

    const removeSelectedImage = (index) => {
        URL.revokeObjectURL(previews[index]);

        setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
        setPreviews((prev) => prev.filter((_, i) => i !== index));
    };

    // Upload selected images and return their URLs
    const uploadImages = async () => {
        if (selectedFiles.length === 0) {
            return form.images;
        }

        setUploading(true);

        try {
            const uploadedUrls = await Promise.all(
                selectedFiles.map((file) => upload(file))
            );

            return [...form.images, ...uploadedUrls];
        } finally {
            setUploading(false);
        }
    };

    const resetForm = () => {
        previews.forEach((url) => URL.revokeObjectURL(url));

        setForm(initialForm);
        setEditingId(null);
        setSelectedFiles([]);
        setPreviews([]);
        setError("");
        setSuccess("");
    };

    // Create or update service
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!token || !currentUser) {
            navigate("/login");
            return;
        }

        if (
            !form.title.trim() ||
            !form.description.trim() ||
            !form.categoryId ||
            form.price === "" ||
            form.deliveryTime === ""
        ) {
            setError("Please complete all required fields.");
            return;
        }

        if (
            !Number.isFinite(Number(form.price)) ||
            Number(form.price) < 0 ||
            !Number.isInteger(Number(form.deliveryTime)) ||
            Number(form.deliveryTime) < 1 ||
            !Number.isInteger(Number(form.revisions)) ||
            Number(form.revisions) < 0
        ) {
            setError("Please enter valid price, delivery time, and revisions.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const imageUrls = await uploadImages();

            const payload = {
                title: form.title.trim(),
                description: form.description.trim(),
                categoryId: form.categoryId,
                price: Number(form.price),
                deliveryTime: Number(form.deliveryTime),
                revisions: Number(form.revisions),
                requirements: form.requirements
                    .split("\n")
                    .map((item) => item.trim())
                    .filter(Boolean),
                images: imageUrls,
            };

            if (editingId) {
                await request.put(
                    `/services/${editingId}`,
                    payload,
                    authConfig
                );
                setSuccess("Service updated successfully.");
            } else {
                await request.post("/services", payload, authConfig);
                setSuccess("Service created successfully.");
            }

            previews.forEach((url) => URL.revokeObjectURL(url));
            setForm(initialForm);
            setEditingId(null);
            setSelectedFiles([]);
            setPreviews([]);

            await fetchData();
        } catch (err) {
            console.error("Save service error:", err);
            setError(getErrorMessage(err, "Unable to save service."));
        } finally {
            setSaving(false);
        }
    };

    // Load a service into the form for editing
    const handleEdit = (service) => {
        setEditingId(service._id);

        setForm({
            title: service.title || "",
            description: service.description || "",
            categoryId: service.categoryId?._id || service.categoryId || "",
            price: String(service.price ?? ""),
            deliveryTime: String(service.deliveryTime ?? 3),
            revisions: String(service.revisions ?? 0),
            requirements: (service.requirements || []).join("\n"),
            images: service.images || [],
        });

        previews.forEach((url) => URL.revokeObjectURL(url));
        setSelectedFiles([]);
        setPreviews([]);
        setError("");
        setSuccess("");

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Soft-delete a service
    const handleDelete = async (service) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${service.title}"?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await request.delete(`/services/${service._id}`, authConfig);

            setServices((prev) =>
                prev.filter((item) => item._id !== service._id)
            );

            if (editingId === service._id) {
                resetForm();
            }

            setSuccess("Service deleted successfully.");
        } catch (err) {
            console.error("Delete service error:", err);
            setError(getErrorMessage(err, "Unable to delete service."));
        }
    };

    useEffect(() => {
        return () => {
            previews.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [previews]);

    if (loading) {
        return (
            <div className="my-services">
                <div className="services-loading">Loading your services...</div>
            </div>
        );
    }

    return (
        <div className="my-services">
            <div className="services-topbar">
                <button
                    type="button"
                    className="services-back-btn"
                    onClick={() => navigate("/freelancer-dashboard")}
                >
                    <span className="back-arrow">←</span> Back to Dashboard
                </button>
                <span className="services-breadcrumb">Freelancer Workspace <span>/</span> My Services</span>
            </div>

            <header className="services-heading">
                <div className="services-heading-copy">
                    <span className="services-eyebrow">SERVICE MANAGEMENT</span>
                    <h1>My Services</h1>
                    <p>Showcase your skills, manage your offerings, and keep your services up to date.</p>
                </div>
                <button
                    type="button"
                    className="new-service-btn"
                    onClick={() => {
                        resetForm();
                        window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                >
                    <span>+</span> Create New Service
                </button>
            </header>

            {error && <div className="services-alert error-alert">{error}</div>}
            {success && <div className="services-alert success-alert">{success}</div>}

            <form className="service-form" onSubmit={handleSubmit}>
                <section className="service-section">
                    <div className="service-section-heading">
                        <div className="section-heading-copy">
                            <span className="section-kicker">{editingId ? "EDIT LISTING" : "NEW LISTING"}</span>
                            <h2>{editingId ? "Update your service" : "Create a service"}</h2>
                            <p>{editingId
                                ? "Make changes to your service details and keep your listing accurate."
                                : "Add the details clients need to understand and order your service."}</p>
                        </div>
                        {editingId && <span className="editing-badge">Editing service</span>}
                    </div>

                    <div className="form-content">
                        <div className="form-subsection">
                            <div className="form-subsection-heading">
                                <span className="form-step-number">01</span>
                                <div>
                                    <h3>Basic information</h3>
                                    <p>Give your service a clear title and category.</p>
                                </div>
                            </div>
                            <div className="service-grid">
                                <div className="service-field full-width">
                                    <label htmlFor="title">Service Title <span>*</span></label>
                                    <input
                                        id="title"
                                        name="title"
                                        value={form.title}
                                        onChange={handleChange}
                                        placeholder="e.g. I will develop a responsive React website"
                                        maxLength={150}
                                        required
                                    />
                                </div>
                                <div className="service-field">
                                    <label htmlFor="categoryId">Category <span>*</span></label>
                                    <select id="categoryId" name="categoryId" value={form.categoryId} onChange={handleChange} required>
                                        <option value="">Select a category</option>
                                        {categories.map((category) => (
                                            <option key={category._id} value={category._id}>{category.categoryName}</option>
                                        ))}
                                    </select>
                                    {categories.length === 0 && (
                                        <small>No categories found. Ask an admin to add a category first.</small>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="form-subsection">
                            <div className="form-subsection-heading">
                                <span className="form-step-number">02</span>
                                <div>
                                    <h3>Service description</h3>
                                    <p>Explain what you offer and what the client will receive.</p>
                                </div>
                            </div>
                            <div className="service-grid">
                                <div className="service-field full-width">
                                    <label htmlFor="description">Description <span>*</span></label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        placeholder="Describe your service, expertise, process, and deliverables..."
                                        rows={5}
                                        maxLength={5000}
                                        required
                                    />
                                    <small>Be clear about the work included in your service.</small>
                                </div>
                            </div>
                        </div>

                        <div className="form-subsection">
                            <div className="form-subsection-heading">
                                <span className="form-step-number">03</span>
                                <div>
                                    <h3>Pricing and delivery</h3>
                                    <p>Set your starting price, turnaround time, and revisions.</p>
                                </div>
                            </div>
                            <div className="service-grid service-pricing-grid">
                                <div className="service-field">
                                    <label htmlFor="price">Price (₹) <span>*</span></label>
                                    <div className="input-with-prefix">
                                        <span>₹</span>
                                        <input id="price" name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} placeholder="5000" required />
                                    </div>
                                </div>
                                <div className="service-field">
                                    <label htmlFor="deliveryTime">Delivery Time <span>*</span></label>
                                    <div className="input-with-suffix">
                                        <input id="deliveryTime" name="deliveryTime" type="number" min="1" step="1" value={form.deliveryTime} onChange={handleChange} required />
                                        <span>Days</span>
                                    </div>
                                </div>
                                <div className="service-field">
                                    <label htmlFor="revisions">Included Revisions</label>
                                    <div className="input-with-suffix">
                                        <input id="revisions" name="revisions" type="number" min="0" step="1" value={form.revisions} onChange={handleChange} />
                                        <span>Revisions</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="form-subsection">
                            <div className="form-subsection-heading">
                                <span className="form-step-number">04</span>
                                <div>
                                    <h3>Client requirements</h3>
                                    <p>List anything you need from clients before starting.</p>
                                </div>
                            </div>
                            <div className="service-grid">
                                <div className="service-field full-width">
                                    <label htmlFor="requirements">Requirements from Client</label>
                                    <textarea
                                        id="requirements"
                                        name="requirements"
                                        value={form.requirements}
                                        onChange={handleChange}
                                        rows={3}
                                        placeholder={"Website content\nBrand guidelines\nDesign reference"}
                                    />
                                    <small>Enter one requirement per line.</small>
                                </div>
                            </div>
                        </div>

                        <div className="form-subsection last-subsection">
                            <div className="form-subsection-heading">
                                <span className="form-step-number">05</span>
                                <div>
                                    <h3>Service gallery</h3>
                                    <p>Add images that help clients understand the quality of your work.</p>
                                </div>
                            </div>
                            <div className="service-field full-width">
                                <label htmlFor="serviceImages">Service Images</label>
                                <div className="service-image-upload">
                                    <div className="upload-intro">
                                        <span className="upload-icon">↑</span>
                                        <div>
                                            <strong>Upload service images</strong>
                                            <small>Choose JPG, PNG, or WEBP files. Up to 5 images, maximum 5 MB each.</small>
                                        </div>
                                    </div>
                                    <input
                                        id="serviceImages"
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                        multiple
                                        onChange={handleImageChange}
                                    />
                                    {(form.images.length > 0 || previews.length > 0) && (
                                        <div className="service-image-grid">
                                            {form.images.map((url, index) => (
                                                <div className="service-image-item" key={url + index}>
                                                    <img src={url} alt={`Service ${index + 1}`} />
                                                    <button type="button" aria-label="Remove existing image" onClick={() => removeExistingImage(index)}>×</button>
                                                </div>
                                            ))}
                                            {previews.map((url, index) => (
                                                <div className="service-image-item" key={url}>
                                                    <img src={url} alt={`New image ${index + 1}`} />
                                                    <button type="button" aria-label="Remove selected image" onClick={() => removeSelectedImage(index)}>×</button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="service-form-actions">
                    {editingId && (
                        <button type="button" className="service-cancel-btn" onClick={resetForm}>Cancel</button>
                    )}
                    <button type="submit" className="service-save-btn" disabled={saving || uploading}>
                        {uploading ? "Uploading Images..." : saving ? "Saving..." : editingId ? "Save Changes" : "Publish Service"}
                    </button>
                </div>
            </form>

            <section className="my-services-list">
                <div className="service-section-heading list-heading">
                    <div className="section-heading-copy">
                        <span className="section-kicker">YOUR LISTINGS</span>
                        <h2>Published Services</h2>
                        <p>Review and manage the services visible to your clients.</p>
                    </div>
                    <span className="service-count">{services.length} {services.length === 1 ? "service" : "services"}</span>
                </div>

                {services.length === 0 ? (
                    <div className="services-empty">
                        <div className="empty-service-icon">✦</div>
                        <h3>Your service list is empty</h3>
                        <p>Create your first service using the form above to start showcasing your work.</p>
                        <button type="button" className="empty-create-btn" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Create your first service</button>
                    </div>
                ) : (
                    <div className="service-cards">
                        {services.map((service) => (
                            <article className="service-card" key={service._id}>
                                <div className="service-card-image">
                                    {service.images?.[0] ? (
                                        <img
                                            src={service.images[0]}
                                            alt={service.title}
                                            onError={(e) => { e.currentTarget.style.display = "none"; }}
                                        />
                                    ) : (
                                        <div className="service-image-placeholder">✦</div>
                                    )}
                                    <span className="service-status">Active</span>
                                </div>
                                <div className="service-card-body">
                                    <div className="service-card-title-row">
                                        <span className="service-category">{service.categoryId?.categoryName || "Uncategorized"}</span>
                                    </div>
                                    <h3>{service.title}</h3>
                                    <p className="service-card-description">{service.description}</p>
                                    <div className="service-card-meta">
                                        <div className="service-price-block">
                                            <small>Starting at</small>
                                            <strong>₹{Number(service.price).toLocaleString("en-IN")}</strong>
                                        </div>
                                        <div className="service-delivery-block">
                                            <small>Delivery</small>
                                            <strong>{service.deliveryTime} days</strong>
                                        </div>
                                    </div>
                                    <div className="service-card-actions">
                                        <button type="button" className="service-edit-btn" onClick={() => handleEdit(service)}>Edit Service</button>
                                        <button type="button" className="service-delete-btn" onClick={() => handleDelete(service)} aria-label={`Delete ${service.title}`}>Delete</button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Services;
