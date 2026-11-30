// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { FiArrowLeft, FiPackage ,FiMessageCircle } from "react-icons/fi";
// import request from "../../utils/request.utils";
// import "./FreelancerOrders.scss";

// const API_SERVER = "http://localhost:5000";

// const getId = (value) => {
//   if (!value) return "";
//   if (typeof value === "object") {
//     return String(value._id || value.id || value.userId || "");
//   }
//   return String(value);
// };

// const getImageUrl = (image) => {
//   if (!image) return "";
//   if (image.startsWith("http")) return image;
//   return `${API_SERVER}/${image.replace(/^\/+/, "")}`;
// };

// const FreelancerOrders = () => {
//   const navigate = useNavigate();


//   // Chat
//   const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

//   // const handleOrderChat = (order) => {
//   //   const freelancerId = currentUser?._id || currentUser?.id;

//   //   const client =
//   //     typeof order.clientId === "object" && order.clientId !== null
//   //       ? order.clientId
//   //       : {};

//   //   const clientId = client._id || client.id || order.clientId;

//   //   if (!clientId || !freelancerId || !order._id) {
//   //     alert("Unable to open chat. Order information is missing.");
//   //     return;
//   //   }

//   //   navigate("/message", {
//   //     state: {
//   //       clientId: String(clientId),
//   //       freelancerId: String(freelancerId),
//   //       orderId: String(order._id),
//   //       contact: {
//   //         name: client.name || "Client",
//   //         profileImage: client.profileImage || "",
//   //       },
//   //       orderTitle: order.serviceId?.title || "Order",
//   //     },
//   //   });
//   // };

//   const handleOrderChat = (order) => {
//     const clientId = getId(order.clientId);

//     const freelancerId = getId(
//       order.freelancerId || order.freelancer || order.sellerId
//     );

//     const orderId = getId(order._id || order.id);

//     const client =
//       typeof order.clientId === "object" && order.clientId !== null
//         ? order.clientId
//         : {};

//     if (!clientId || !freelancerId || !orderId) {
//       console.log("Missing order chat IDs:", {
//         clientId,
//         freelancerId,
//         orderId,
//         order,
//       });

//       alert("Unable to open chat. Order information is missing.");
//       return;
//     }

//     console.log("Freelancer opening order chat:", {
//       clientId,
//       freelancerId,
//       orderId,
//     });

//     navigate("/message", {
//       state: {
//         clientId,
//         freelancerId,
//         orderId,
//         contact: {
//           name: client.name || "Client",
//           profileImage: client.profileImage || "",
//         },
//         orderTitle:
//           order.serviceId?.title ||
//           order.service?.title ||
//           "Order",
//       },
//     });
//   };



//   const [orders, setOrders] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   // Order workflow states
//   const [actionLoading, setActionLoading] = useState("");
//   const [progressValues, setProgressValues] = useState({});
//   const [deliveryMessages, setDeliveryMessages] = useState({});
//   const [deliveryFiles, setDeliveryFiles] = useState({});
//   const [liveProjectUrls, setLiveProjectUrls] = useState({});

//   // Delivery modal state
//   const [selectedDeliveryOrder, setSelectedDeliveryOrder] = useState(null);
//   const [isRevisionDelivery, setIsRevisionDelivery] = useState(false);


//   // Open delivery modal
//   const openDeliveryModal = (order, isRevision = false) => {
//     setSelectedDeliveryOrder(order);
//     setIsRevisionDelivery(isRevision);
//   };

//   // Close delivery modal
//   const closeDeliveryModal = () => {
//     if (actionLoading) return;

//     setSelectedDeliveryOrder(null);
//     setIsRevisionDelivery(false);
//   };

//   useEffect(() => {
//     const fetchOrders = async () => {
//       try {
//         const role = localStorage.getItem("role");
//         const savedUser = localStorage.getItem("currentUser");

//         if (role !== "Freelancer") {
//           setError("Only logged-in freelancers can view this page.");
//           return;
//         }

//         if (!savedUser) {
//           setError("Please log in again to view your orders.");
//           return;
//         }

//         const user = JSON.parse(savedUser);
//         const freelancerId = getId(
//           user._id || user.id || user.userId || user.freelancerId
//         );

//         if (!freelancerId) {
//           setError("Could not identify the logged-in freelancer.");
//           return;
//         }

//         const response = await request.get("/orders");
//         console.log("Orders API response:", response.data);

//         const responseData = response.data;
//         const allOrders = Array.isArray(responseData)
//           ? responseData
//           : Array.isArray(responseData?.data)
//           ? responseData.data
//           : Array.isArray(responseData?.orders)
//           ? responseData.orders
//           : [];

//         // Match orders assigned to this freelancer only.
//         const myOrders = allOrders.filter((order) => {
//           const assignedFreelancer =
//             order.freelancerId || order.freelancer || order.sellerId;

//           return getId(assignedFreelancer) === freelancerId;
//         });

//         setOrders(myOrders);
//       } catch (err) {
//         console.error("Error fetching freelancer orders:", err);
//         setError(
//           err.response?.data?.message ||
//             "Unable to load orders. Please try again."
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchOrders();
//   }, []);

//     // Refresh orders after workflow actions
//   const fetchOrders = async () => {
//     try {
//       const response = await request.get("/orders");

//       const responseData = response.data;

//       const allOrders = Array.isArray(responseData)
//         ? responseData
//         : Array.isArray(responseData?.data)
//         ? responseData.data
//         : Array.isArray(responseData?.orders)
//         ? responseData.orders
//         : [];

//       const user = JSON.parse(
//         localStorage.getItem("currentUser") || "null"
//       );

//       const freelancerId = getId(
//         user?._id || user?.id || user?.userId || user?.freelancerId
//       );

//       const myOrders = allOrders.filter((order) => {
//         const assignedFreelancer =
//           order.freelancerId || order.freelancer || order.sellerId;

//         return getId(assignedFreelancer) === freelancerId;
//       });

//       setOrders(myOrders);
//     } catch (err) {
//       console.error("Error refreshing orders:", err);
//       alert(err.response?.data?.message || "Unable to refresh orders.");
//     }
//   };

//   // Start working on a paid order
//   const handleStartWork = async (orderId) => {
//     try {
//       setActionLoading(orderId);

//       await request.patch(`/orders/${orderId}/start`);

//       alert("Work started successfully!");

//       await fetchOrders();
//     } catch (err) {
//       alert(
//         err.response?.data?.message || "Unable to start work."
//       );
//     } finally {
//       setActionLoading("");
//     }
//   };

//   // Update project progress
//   const handleUpdateProgress = async (orderId) => {
//     const progress = Number(progressValues[orderId]);

//     if (!Number.isInteger(progress) || progress < 10 || progress > 100) {
//       alert("Please select progress between 10% and 100%.");
//       return;
//     }

//     try {
//       setActionLoading(orderId);

//       await request.patch(`/orders/${orderId}/progress`, {
//         progress,
//       });

//       alert("Project progress updated successfully!");

//       await fetchOrders();
//     } catch (err) {
//       alert(
//         err.response?.data?.message ||
//           "Unable to update project progress."
//       );
//     } finally {
//       setActionLoading("");
//     }
//   };

//   // Submit delivery or revised delivery
//   const handleSubmitDelivery = async (orderId, isRevision = false) => {
//     const message = deliveryMessages[orderId]?.trim();
//     const files = deliveryFiles[orderId] || [];
//     const liveProjectUrl = liveProjectUrls[orderId]?.trim() || "";


//     if (!message || message.length < 10) {
//       alert("Delivery message must contain at least 10 characters.");
//       return;
//     }

//     if (files.length === 0) {
//       alert("Please select at least one delivery file.");
//       return;
//     }

//       // Validate optional Live Project URL
//     if (liveProjectUrl) {
//       try {
//         const parsedUrl = new URL(liveProjectUrl);

//         if (!["http:", "https:"].includes(parsedUrl.protocol)) {
//           alert("Only HTTP and HTTPS project URLs are allowed.");
//           return;
//         }
//       } catch {
//         alert("Please enter a valid project URL.");
//         return;
//       }
//     }



//     try {
//       setActionLoading(orderId);

//       const formData = new FormData();
//       formData.append("message", message);

//        // Add Live Project URL
//       formData.append("liveProjectUrl", liveProjectUrl);

//       files.forEach((file) => {
//         formData.append("files", file);
//       });

//       const endpoint = isRevision
//         ? `/orders/${orderId}/resubmit`
//         : `/orders/${orderId}/delivery`;

//       await request.post(endpoint, formData);

//       alert(
//         isRevision
//           ? "Revised delivery submitted successfully!"
//           : "Delivery submitted successfully!"
//       );

//       // Clear delivery form for this order
//       setDeliveryMessages((prev) => ({
//         ...prev,
//         [orderId]: "",
//       }));

//       setDeliveryFiles((prev) => ({
//         ...prev,
//         [orderId]: [],
//       }));

//       setLiveProjectUrls((prev) => ({
//         ...prev,
//         [orderId]: "",
//       }));

//       // Close delivery modal after successful submission
//       setSelectedDeliveryOrder(null);
//       setIsRevisionDelivery(false);

//       await fetchOrders();
//     } catch (err) {
//       alert(
//         err.response?.data?.message ||
//           "Unable to submit delivery. Please try again."
//       );
//     } finally {
//       setActionLoading("");
//     }
//   };

//   return (
//     <div className="freelancer-orders-page">
//       <div className="freelancer-orders-header">
//         <div>
//           <h1>My Orders</h1>
//           <p>View and track orders assigned to you.</p>
//         </div>

//         <button
//           type="button"
//           className="back-dashboard-btn"
//           onClick={() => navigate("/freelancer-dashboard")}
//         >
//           <FiArrowLeft />
//           Back to Dashboard
//         </button>
//       </div>

//       {loading ? (
//         <p className="orders-message">Loading your orders...</p>
//       ) : error ? (
//         <p className="orders-message error-message">{error}</p>
//       ) : orders.length === 0 ? (
//         <div className="no-freelancer-orders">
//           <FiPackage size={42} />
//           <h2>No Orders Yet</h2>
//           <p>
//             Orders assigned to your freelancer account will appear here.
//           </p>
//         </div>
//       ) : (
//         <>
//           <div className="orders-summary">
//             Total Orders: <strong>{orders.length}</strong>
//           </div>

//           <div className="freelancer-orders-grid">
//             {orders.map((order) => {
//               const service =
//                 order.serviceId || order.service || order.gigId || {};
//               const serviceTitle =
//                 service.title ||
//                 service.serviceName ||
//                 service.name ||
//                 "Service";

//               const image =
//                 service.image ||
//                 service.coverImage ||
//                 service.imageUrl ||
//                 order.freelancerId?.profileImage ||
//                 "";

//               const status = order.status || "Pending";
//               const orderId = getId(order._id || order.id);
//               const progress = Math.min(
//                 100,
//                 Math.max(0, Number(order.progress || 0))
//               );
//               console.log("Service data:", service);
//               console.log("Profile image:", service.profileImage);
//               return (
//                 <div className="freelancer-order-card" key={orderId}>
//                   {image ? (
//                     <img
//                       className="freelancer-order-image"
//                       src={getImageUrl(image)}
//                       alt={serviceTitle}
//                     />
//                   ) : (
//                     <div className="freelancer-order-image-placeholder">
//                       <FiPackage size={32} />
//                     </div>
//                   )}

//                   <div className="freelancer-order-details">
//                     <div className="order-title-row">
//                       <h3>{serviceTitle}</h3>
//                       <span
//                         className={`order-status status-${String(status)
//                           .toLowerCase()
//                           .replace(/[^a-z0-9]+/g, "-")}`}
//                       >
//                         {status}
//                       </span>
//                     </div>

//                     <p>
//                       <strong>Order ID:</strong>{" "}
//                       {orderId || "Not available"}
//                     </p>

//                     <p>
//                       <strong>Client:</strong>{" "}
//                       {order.clientId?.name ||
//                         order.client?.name ||
//                         order.clientName ||
//                         "Client"}
//                     </p>

//                     <p>
//                       <strong>Amount:</strong>{" "}
//                       {order.amount != null
//                         ? `₹${order.amount}`
//                         : order.price != null
//                         ? `₹${order.price}`
//                         : "Not available"}
//                     </p>

//                     <p>
//                       <strong>Order Date:</strong>{" "}
//                       {order.createdAt
//                         ? new Date(order.createdAt).toLocaleDateString()
//                         : order.orderDate
//                         ? new Date(order.orderDate).toLocaleDateString()
//                         : "Not available"}
//                     </p>

//                     {/* PROJECT PROGRESS */}
//                   <div className="order-progress-section">
//                     <div className="order-progress-heading">
//                       <strong>Project Progress</strong>
//                       <span>{progress}%</span>
//                     </div>

//                     <div className="order-progress-track">
//                       <div
//                         className="order-progress-fill"
//                         style={{ width: `${progress}%` }}
//                       />
//                     </div>

//                     {status === "In Progress" && (
//                       <div className="progress-update-controls">
//                         <div className="progress-slider-row">
//                           <label>Update Progress</label>

//                           <span>
//                             {progressValues[orderId] ?? progress}%
//                           </span>
//                         </div>

//                         <input
//                           type="range"
//                           min="10"
//                           max="100"
//                           step="10"
//                           value={progressValues[orderId] ?? progress}
//                           onChange={(e) =>
//                             setProgressValues((prev) => ({
//                               ...prev,
//                               [orderId]: Number(e.target.value),
//                             }))
//                           }
//                         />

//                         <button
//                           type="button"
//                           className="workflow-btn progress-update-btn"
//                           disabled={
//                             actionLoading === orderId ||
//                             Number(progressValues[orderId] ?? progress) === progress
//                           }
//                           onClick={() => handleUpdateProgress(orderId)}
//                         >
//                           {actionLoading === orderId
//                             ? "Updating..."
//                             : "Save Progress"}
//                         </button>
//                       </div>
//                     )}
//                   </div>

//                     <button
//                       type="button"
//                       className="view-order-btn"
//                       onClick={() =>
//                         navigate(`/freelancer-order-details/${orderId}`)
//                       }
//                     >
//                       View Order
//                     </button>

//                     {/* PAID: Freelancer can start work */}
//                     {status === "Paid" && (
//                       <button
//                         type="button"
//                         className="workflow-btn start-work-btn"
//                         disabled={actionLoading === orderId}
//                         onClick={() => handleStartWork(orderId)}
//                       >
//                         {actionLoading === orderId ? "Starting..." : "Start Work"}
//                       </button>
//                     )}

//                     {/* IN PROGRESS: Submit first delivery */}
//                     {/* {status === "In Progress" && (
//                       <div className="delivery-form">
//                         <h4>Submit Delivery</h4>

//                         <textarea
//                           placeholder="Describe your completed work (minimum 10 characters)..."
//                           value={deliveryMessages[orderId] || ""}
//                           onChange={(e) =>
//                             setDeliveryMessages((prev) => ({
//                               ...prev,
//                               [orderId]: e.target.value,
//                             }))
//                           }
//                         />

//                         <label className="delivery-file-label">
//                           Upload Delivery Files
//                           <input
//                             type="file"
//                             multiple
//                             accept=".jpg,.jpeg,.png,.webp,.pdf,.zip,.doc,.docx,.txt"
//                             onChange={(e) =>
//                               setDeliveryFiles((prev) => ({
//                                 ...prev,
//                                 [orderId]: Array.from(e.target.files || []),
//                               }))
//                             }
//                           />
//                         </label>

//                         {deliveryFiles[orderId]?.length > 0 && (
//                           <div className="selected-files">
//                             {deliveryFiles[orderId].map((file, index) => (
//                               <p key={`${file.name}-${index}`}>
//                                 📎 {file.name}
//                               </p>
//                             ))}
//                           </div>
//                         )}

//                         <button
//                           type="button"
//                           className="workflow-btn delivery-submit-btn"
//                           disabled={actionLoading === orderId}
//                           onClick={() => handleSubmitDelivery(orderId, false)}
//                         >
//                           {actionLoading === orderId
//                             ? "Submitting..."
//                             : "Submit Delivery"}
//                         </button>
//                       </div>
//                     )} */}

//                     {/* REVISION REQUESTED: Submit revised work */}
//                     {/* {status === "Revision Requested" && (
//                       <div className="delivery-form">
//                         <h4>Submit Revised Delivery</h4>

//                         {order.revisionMessage && (
//                           <div className="revision-feedback">
//                             <strong>Client's Revision Request:</strong>
//                             <p>{order.revisionMessage}</p>
//                           </div>
//                         )}

//                         <textarea
//                           placeholder="Describe the changes you made (minimum 10 characters)..."
//                           value={deliveryMessages[orderId] || ""}
//                           onChange={(e) =>
//                             setDeliveryMessages((prev) => ({
//                               ...prev,
//                               [orderId]: e.target.value,
//                             }))
//                           }
//                         />

//                         <label className="delivery-file-label">
//                           Upload Revised Files
//                           <input
//                             type="file"
//                             multiple
//                             accept=".jpg,.jpeg,.png,.webp,.pdf,.zip,.doc,.docx,.txt"
//                             onChange={(e) =>
//                               setDeliveryFiles((prev) => ({
//                                 ...prev,
//                                 [orderId]: Array.from(e.target.files || []),
//                               }))
//                             }
//                           />
//                         </label>

//                         {deliveryFiles[orderId]?.length > 0 && (
//                           <div className="selected-files">
//                             {deliveryFiles[orderId].map((file, index) => (
//                               <p key={`${file.name}-${index}`}>
//                                 📎 {file.name}
//                               </p>
//                             ))}
//                           </div>
//                         )}

//                         <button
//                           type="button"
//                           className="workflow-btn delivery-submit-btn"
//                           disabled={actionLoading === orderId}
//                           onClick={() => handleSubmitDelivery(orderId, true)}
//                         >
//                           {actionLoading === orderId
//                             ? "Submitting..."
//                             : "Submit Revised Delivery"}
//                         </button>
//                       </div>
//                     )} */}

//                     {/* IN PROGRESS: Open delivery modal */}
//                     {status === "In Progress" &&  progress === 100 &&(
//                       <button
//                         type="button"
//                         className="workflow-btn delivery-open-btn"
//                         onClick={() => openDeliveryModal(order, false)}
//                       >
//                         Submit Delivery
//                       </button>
//                     )}

//                     {/* REVISION REQUESTED: Open revised delivery modal */}
//                     {status === "Revision Requested" && (
//                       <button
//                         type="button"
//                         className="workflow-btn revision-open-btn"
//                         onClick={() => openDeliveryModal(order, true)}
//                       >
//                         Submit Revised Delivery
//                       </button>
//                     )}

//                     <button
//                         className="view-order-btn"
//                         onClick={() => handleOrderChat(order)}
//                       >
//                         <FiMessageCircle />
//                         Chat with Client
//                       </button>
//                   </div>
//                 </div>
//               );
//             })}
//                    </div>
//         </>
//       )}

//       {/* DELIVERY MODAL */}
//       {selectedDeliveryOrder && (
//         <div
//           className="delivery-modal-overlay"
//           onClick={closeDeliveryModal}
//         >
//           <div
//             className="delivery-modal"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="delivery-modal-header">
//               <div>
//                 <h2>
//                   {isRevisionDelivery
//                     ? "Submit Revised Delivery"
//                     : "Submit Delivery"}
//                 </h2>

//                 <p>
//                   {isRevisionDelivery
//                     ? "Upload your updated work for the client."
//                     : "Describe your completed work and upload the final files."}
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 className="delivery-modal-close"
//                 onClick={closeDeliveryModal}
//                 disabled={
//                   actionLoading === getId(selectedDeliveryOrder._id)
//                 }
//               >
//                 &times;
//               </button>
//             </div>

//             <div className="delivery-modal-body">
//               {isRevisionDelivery &&
//                 selectedDeliveryOrder.revisionMessage && (
//                   <div className="revision-feedback">
//                     <strong>Client's Revision Request:</strong>
//                     <p>{selectedDeliveryOrder.revisionMessage}</p>
//                   </div>
//                 )}

//               <label className="modal-field-label">
//                 Delivery Message
//               </label>

//               <textarea
//                 className="delivery-modal-textarea"
//                 placeholder={
//                   isRevisionDelivery
//                     ? "Describe the changes you made (minimum 10 characters)..."
//                     : "Describe your completed work (minimum 10 characters)..."
//                 }
//                 value={
//                   deliveryMessages[
//                     getId(selectedDeliveryOrder._id)
//                   ] || ""
//                 }
//                 onChange={(e) =>
//                   setDeliveryMessages((prev) => ({
//                     ...prev,
//                     [getId(selectedDeliveryOrder._id)]: e.target.value,
//                   }))
//                 }
//               />

//               <label className="modal-field-label">
//                 Live Project URL (Optional)
//               </label>

//               <input
//                 type="url"
//                 className="delivery-modal-url-input"
//                 placeholder="https://your-project.vercel.app"
//                 value={
//                   liveProjectUrls[getId(selectedDeliveryOrder._id)] || ""
//                 }
//                 onChange={(e) =>
//                   setLiveProjectUrls((prev) => ({
//                     ...prev,
//                     [getId(selectedDeliveryOrder._id)]: e.target.value,
//                   }))
//                 }
//               />

//               <p className="live-project-url-hint">
//                 Share your deployed project URL so the client can preview your work.
//               </p>

//               <label className="modal-field-label">
//                 Upload Delivery Files
//               </label>

//               <div className="delivery-modal-upload">
//                 <input
//                   type="file"
//                   multiple
//                   accept=".jpg,.jpeg,.png,.webp,.pdf,.zip,.doc,.docx,.txt"
//                   onChange={(e) =>
//                     setDeliveryFiles((prev) => ({
//                       ...prev,
//                       [getId(selectedDeliveryOrder._id)]: Array.from(
//                         e.target.files || []
//                       ),
//                     }))
//                   }
//                 />

//                 <p>
//                   Accepted: Images, PDF, ZIP, DOC, DOCX and TXT
//                 </p>
//               </div>

//               {deliveryFiles[
//                 getId(selectedDeliveryOrder._id)
//               ]?.length > 0 && (
//                 <div className="selected-files">
//                   {deliveryFiles[
//                     getId(selectedDeliveryOrder._id)
//                   ].map((file, index) => (
//                     <p key={`${file.name}-${index}`}>
//                       {file.name}
//                     </p>
//                   ))}
//                 </div>
//               )}
//             </div>

//             <div className="delivery-modal-footer">
//               <button
//                 type="button"
//                 className="modal-cancel-btn"
//                 onClick={closeDeliveryModal}
//                 disabled={
//                   actionLoading === getId(selectedDeliveryOrder._id)
//                 }
//               >
//                 Cancel
//               </button>

//               <button
//                 type="button"
//                 className="modal-submit-btn"
//                 disabled={
//                   actionLoading === getId(selectedDeliveryOrder._id)
//                 }
//                 onClick={() =>
//                   handleSubmitDelivery(
//                     getId(selectedDeliveryOrder._id),
//                     isRevisionDelivery
//                   )
//                 }
//               >
//                 {actionLoading === getId(selectedDeliveryOrder._id)
//                   ? "Submitting..."
//                   : isRevisionDelivery
//                   ? "Submit Revised Delivery"
//                   : "Submit Delivery"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//     </div>
//   );
// };

// export default FreelancerOrders;
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiPackage, FiMessageCircle } from "react-icons/fi";
import request from "../../utils/request.utils";
import "./FreelancerOrders.scss";

const API_SERVER = "http://localhost:5000";

const getId = (value) => {
  if (!value) return "";
  if (typeof value === "object") {
    return String(value._id || value.id || value.userId || "");
  }
  return String(value);
};

const getImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http")) return image;
  return `${API_SERVER}/${image.replace(/^\/+/, "")}`;
};

const FreelancerOrders = () => {
  const navigate = useNavigate();


  // Chat
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  // const handleOrderChat = (order) => {
  //   const freelancerId = currentUser?._id || currentUser?.id;

  //   const client =
  //     typeof order.clientId === "object" && order.clientId !== null
  //       ? order.clientId
  //       : {};

  //   const clientId = client._id || client.id || order.clientId;

  //   if (!clientId || !freelancerId || !order._id) {
  //     alert("Unable to open chat. Order information is missing.");
  //     return;
  //   }

  //   navigate("/message", {
  //     state: {
  //       clientId: String(clientId),
  //       freelancerId: String(freelancerId),
  //       orderId: String(order._id),
  //       contact: {
  //         name: client.name || "Client",
  //         profileImage: client.profileImage || "",
  //       },
  //       orderTitle: order.serviceId?.title || "Order",
  //     },
  //   });
  // };

  const handleOrderChat = (order) => {
    const clientId = getId(order.clientId);

    const freelancerId = getId(
      order.freelancerId || order.freelancer || order.sellerId
    );

    const orderId = getId(order._id || order.id);

    const client =
      typeof order.clientId === "object" && order.clientId !== null
        ? order.clientId
        : {};

    if (!clientId || !freelancerId || !orderId) {
      console.log("Missing order chat IDs:", {
        clientId,
        freelancerId,
        orderId,
        order,
      });

      alert("Unable to open chat. Order information is missing.");
      return;
    }

    console.log("Freelancer opening order chat:", {
      clientId,
      freelancerId,
      orderId,
    });

    navigate("/message", {
      state: {
        clientId,
        freelancerId,
        orderId,
        contact: {
          name: client.name || "Client",
          profileImage: client.profileImage || "",
        },
        orderTitle:
          order.serviceId?.title ||
          order.service?.title ||
          "Order",
      },
    });
  };



  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Order workflow states
  const [actionLoading, setActionLoading] = useState("");
  const [progressValues, setProgressValues] = useState({});
  const [deliveryMessages, setDeliveryMessages] = useState({});
  const [deliveryFiles, setDeliveryFiles] = useState({});
  const [liveProjectUrls, setLiveProjectUrls] = useState({});

  // Delivery modal state
  const [selectedDeliveryOrder, setSelectedDeliveryOrder] = useState(null);
  const [isRevisionDelivery, setIsRevisionDelivery] = useState(false);


  // Open delivery modal
  const openDeliveryModal = (order, isRevision = false) => {
    setSelectedDeliveryOrder(order);
    setIsRevisionDelivery(isRevision);
  };

  // Close delivery modal
  const closeDeliveryModal = () => {
    if (actionLoading) return;

    setSelectedDeliveryOrder(null);
    setIsRevisionDelivery(false);
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const role = localStorage.getItem("role");
        const savedUser = localStorage.getItem("currentUser");

        if (role !== "Freelancer") {
          setError("Only logged-in freelancers can view this page.");
          return;
        }

        if (!savedUser) {
          setError("Please log in again to view your orders.");
          return;
        }

        const user = JSON.parse(savedUser);
        const freelancerId = getId(
          user._id || user.id || user.userId || user.freelancerId
        );

        if (!freelancerId) {
          setError("Could not identify the logged-in freelancer.");
          return;
        }

        const response = await request.get("/orders");
        console.log("Orders API response:", response.data);

        const responseData = response.data;
        const allOrders = Array.isArray(responseData)
          ? responseData
          : Array.isArray(responseData?.data)
            ? responseData.data
            : Array.isArray(responseData?.orders)
              ? responseData.orders
              : [];

        // Match orders assigned to this freelancer only.
        const myOrders = allOrders.filter((order) => {
          const assignedFreelancer =
            order.freelancerId || order.freelancer || order.sellerId;

          return getId(assignedFreelancer) === freelancerId;
        });

        setOrders(myOrders);
      } catch (err) {
        console.error("Error fetching freelancer orders:", err);
        setError(
          err.response?.data?.message ||
          "Unable to load orders. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Refresh orders after workflow actions
  const fetchOrders = async () => {
    try {
      const response = await request.get("/orders");

      const responseData = response.data;

      const allOrders = Array.isArray(responseData)
        ? responseData
        : Array.isArray(responseData?.data)
          ? responseData.data
          : Array.isArray(responseData?.orders)
            ? responseData.orders
            : [];

      const user = JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );

      const freelancerId = getId(
        user?._id || user?.id || user?.userId || user?.freelancerId
      );

      const myOrders = allOrders.filter((order) => {
        const assignedFreelancer =
          order.freelancerId || order.freelancer || order.sellerId;

        return getId(assignedFreelancer) === freelancerId;
      });

      setOrders(myOrders);
    } catch (err) {
      console.error("Error refreshing orders:", err);
      alert(err.response?.data?.message || "Unable to refresh orders.");
    }
  };

  // Start working on a paid order
  const handleStartWork = async (orderId) => {
    try {
      setActionLoading(orderId);

      await request.patch(`/orders/${orderId}/start`);

      alert("Work started successfully!");

      await fetchOrders();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to start work."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Update project progress
  const handleUpdateProgress = async (orderId) => {
    const progress = Number(progressValues[orderId]);

    if (!Number.isInteger(progress) || progress < 10 || progress > 100) {
      alert("Please select progress between 10% and 100%.");
      return;
    }

    try {
      setActionLoading(orderId);

      await request.patch(`/orders/${orderId}/progress`, {
        progress,
      });

      alert("Project progress updated successfully!");

      await fetchOrders();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update project progress."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Submit delivery or revised delivery
  const handleSubmitDelivery = async (orderId, isRevision = false) => {
    const message = deliveryMessages[orderId]?.trim();
    const files = deliveryFiles[orderId] || [];
    const liveProjectUrl = liveProjectUrls[orderId]?.trim() || "";


    if (!message || message.length < 10) {
      alert("Delivery message must contain at least 10 characters.");
      return;
    }

    if (files.length === 0) {
      alert("Please select at least one delivery file.");
      return;
    }

    // Validate optional Live Project URL
    if (liveProjectUrl) {
      try {
        const parsedUrl = new URL(liveProjectUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          alert("Only HTTP and HTTPS project URLs are allowed.");
          return;
        }
      } catch {
        alert("Please enter a valid project URL.");
        return;
      }
    }



    try {
      setActionLoading(orderId);

      const formData = new FormData();
      formData.append("message", message);

      // Add Live Project URL
      formData.append("liveProjectUrl", liveProjectUrl);

      files.forEach((file) => {
        formData.append("files", file);
      });

      const endpoint = isRevision
        ? `/orders/${orderId}/resubmit`
        : `/orders/${orderId}/delivery`;

      await request.post(endpoint, formData);

      alert(
        isRevision
          ? "Revised delivery submitted successfully!"
          : "Delivery submitted successfully!"
      );

      // Clear delivery form for this order
      setDeliveryMessages((prev) => ({
        ...prev,
        [orderId]: "",
      }));

      setDeliveryFiles((prev) => ({
        ...prev,
        [orderId]: [],
      }));

      setLiveProjectUrls((prev) => ({
        ...prev,
        [orderId]: "",
      }));

      // Close delivery modal after successful submission
      setSelectedDeliveryOrder(null);
      setIsRevisionDelivery(false);

      await fetchOrders();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to submit delivery. Please try again."
      );
    } finally {
      setActionLoading("");
    }
  };

  return (
    <div className="freelancer-orders-page">
      <div className="orders-topbar">
        <button
          type="button"
          className="back-dashboard-btn"
          onClick={() => navigate("/freelancer-dashboard")}
        >
          <FiArrowLeft />
          Back to Dashboard
        </button>
        <span className="orders-breadcrumb">Freelancer Workspace <span>/</span> My Orders</span>
      </div>

      <header className="freelancer-orders-header">
        <div className="orders-heading-copy">
          <span className="orders-eyebrow">ORDER MANAGEMENT</span>
          <h1>My Orders</h1>
          <p>Manage your active projects, track progress, and deliver great work to your clients.</p>
        </div>
      </header>

      {loading ? (
        <div className="orders-message">
          <span className="orders-loading-mark"><FiPackage /></span>
          <p>Loading your orders...</p>
        </div>
      ) : error ? (
        <div className="orders-message error-message">
          <strong>We couldn't load your orders</strong>
          <p>{error}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="no-freelancer-orders">
          <FiPackage size={42} />
          <h2>No Orders Yet</h2>
          <p>
            Once a client places an order for your service, you’ll find its details and project updates here.
          </p>
        </div>
      ) : (
        <>
          <div className="orders-list-heading">
            <div>
              <h2>Your projects</h2>
              <p>Keep track of every order assigned to you.</p>
            </div>
            <span className="orders-summary"><strong>{orders.length}</strong> {orders.length === 1 ? "order" : "orders"}</span>
          </div>

          <div className="freelancer-orders-grid">
            {orders.map((order) => {
              const service =
                order.serviceId || order.service || order.gigId || {};
              const serviceTitle =
                service.title ||
                service.serviceName ||
                service.name ||
                "Service";

              const image =
                service.image ||
                service.coverImage ||
                service.imageUrl ||
                order.freelancerId?.profileImage ||
                "";

              const status = order.status || "Pending";
              const orderId = getId(order._id || order.id);
              const progress = Math.min(
                100,
                Math.max(0, Number(order.progress || 0))
              );
              console.log("Service data:", service);
              console.log("Profile image:", service.profileImage);
              return (
                <div className="freelancer-order-card" key={orderId}>
                  {image ? (
                    <img
                      className="freelancer-order-image"
                      src={getImageUrl(image)}
                      alt={serviceTitle}
                    />
                  ) : (
                    <div className="freelancer-order-image-placeholder">
                      <FiPackage size={32} />
                    </div>
                  )}

                  <div className="freelancer-order-content">
                    <div className="freelancer-order-details">
                      <div className="order-title-row">
                        <h3>{serviceTitle}</h3>
                        <span
                          className={`order-status status-${String(status)
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")}`}
                        >
                          {status}
                        </span>
                      </div>

                      <div className="order-meta-grid">
                        <p>
                          <span>Order ID</span>
                          <strong>{orderId || "Not available"}</strong>
                        </p>

                        <p>
                          <span>Client</span>
                          <strong>
                            {order.clientId?.name ||
                              order.client?.name ||
                              order.clientName ||
                              "Client"}
                          </strong>
                        </p>

                        <p>
                          <span>Order amount</span>
                          <strong className="order-amount">
                            {order.amount != null
                              ? `₹${order.amount}`
                              : order.price != null
                                ? `₹${order.price}`
                                : "Not available"}
                          </strong>
                        </p>

                        <p>
                          <span>Order date</span>
                          <strong>
                            {order.createdAt
                              ? new Date(order.createdAt).toLocaleDateString()
                              : order.orderDate
                                ? new Date(order.orderDate).toLocaleDateString()
                                : "Not available"}
                          </strong>
                        </p>
                      </div>

                      {/* PROJECT PROGRESS */}
                      <div className="order-progress-section">
                        <div className="order-progress-heading">
                          <strong>Project Progress</strong>
                          <span>{progress}%</span>
                        </div>

                        <div className="order-progress-track">
                          <div
                            className="order-progress-fill"
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        {status === "In Progress" && (
                          <div className="progress-update-controls">
                            <div className="progress-slider-row">
                              <label>Update Progress</label>

                              <span>
                                {progressValues[orderId] ?? progress}%
                              </span>
                            </div>

                            <input
                              type="range"
                              min="10"
                              max="100"
                              step="10"
                              value={progressValues[orderId] ?? progress}
                              onChange={(e) =>
                                setProgressValues((prev) => ({
                                  ...prev,
                                  [orderId]: Number(e.target.value),
                                }))
                              }
                            />

                            <button
                              type="button"
                              className="workflow-btn progress-update-btn"
                              disabled={
                                actionLoading === orderId ||
                                Number(progressValues[orderId] ?? progress) === progress
                              }
                              onClick={() => handleUpdateProgress(orderId)}
                            >
                              {actionLoading === orderId
                                ? "Updating..."
                                : "Save Progress"}
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="order-actions">
                        <button
                          type="button"
                          className="view-order-btn"
                          onClick={() =>
                            navigate(`/freelancer-order-details/${orderId}`)
                          }
                        >
                          View Order
                        </button>

                        {/* PAID: Freelancer can start work */}
                        {/* {status === "Paid" && (
                          <button
                            type="button"
                            className="workflow-btn start-work-btn"
                            disabled={actionLoading === orderId}
                            onClick={() => handleStartWork(orderId)}
                          >
                            {actionLoading === orderId ? "Starting..." : "Start Work"}
                          </button>
                        )} */}

                        {/* IN PROGRESS: Submit first delivery */}
                        {/* {status === "In Progress" && (
                      <div className="delivery-form">
                        <h4>Submit Delivery</h4>

                        <textarea
                          placeholder="Describe your completed work (minimum 10 characters)..."
                          value={deliveryMessages[orderId] || ""}
                          onChange={(e) =>
                            setDeliveryMessages((prev) => ({
                              ...prev,
                              [orderId]: e.target.value,
                            }))
                          }
                        />

                        <label className="delivery-file-label">
                          Upload Delivery Files
                          <input
                            type="file"
                            multiple
                            accept=".jpg,.jpeg,.png,.webp,.pdf,.zip,.doc,.docx,.txt"
                            onChange={(e) =>
                              setDeliveryFiles((prev) => ({
                                ...prev,
                                [orderId]: Array.from(e.target.files || []),
                              }))
                            }
                          />
                        </label>

                        {deliveryFiles[orderId]?.length > 0 && (
                          <div className="selected-files">
                            {deliveryFiles[orderId].map((file, index) => (
                              <p key={`${file.name}-${index}`}>
                                📎 {file.name}
                              </p>
                            ))}
                          </div>
                        )}

                        <button
                          type="button"
                          className="workflow-btn delivery-submit-btn"
                          disabled={actionLoading === orderId}
                          onClick={() => handleSubmitDelivery(orderId, false)}
                        >
                          {actionLoading === orderId
                            ? "Submitting..."
                            : "Submit Delivery"}
                        </button>
                      </div>
                    )} */}

                        {/* REVISION REQUESTED: Submit revised work */}
                        {/* {status === "Revision Requested" && (
                      <div className="delivery-form">
                        <h4>Submit Revised Delivery</h4>

                        {order.revisionMessage && (
                          <div className="revision-feedback">
                            <strong>Client's Revision Request:</strong>
                            <p>{order.revisionMessage}</p>
                          </div>
                        )}

                        <textarea
                          placeholder="Describe the changes you made (minimum 10 characters)..."
                          value={deliveryMessages[orderId] || ""}
                          onChange={(e) =>
                            setDeliveryMessages((prev) => ({
                              ...prev,
                              [orderId]: e.target.value,
                            }))
                          }
                        />

                        <label className="delivery-file-label">
                          Upload Revised Files
                          <input
                            type="file"
                            multiple
                            accept=".jpg,.jpeg,.png,.webp,.pdf,.zip,.doc,.docx,.txt"
                            onChange={(e) =>
                              setDeliveryFiles((prev) => ({
                                ...prev,
                                [orderId]: Array.from(e.target.files || []),
                              }))
                            }
                          />
                        </label>

                        {deliveryFiles[orderId]?.length > 0 && (
                          <div className="selected-files">
                            {deliveryFiles[orderId].map((file, index) => (
                              <p key={`${file.name}-${index}`}>
                                📎 {file.name}
                              </p>
                            ))}
                          </div>
                        )}

                        <button
                          type="button"
                          className="workflow-btn delivery-submit-btn"
                          disabled={actionLoading === orderId}
                          onClick={() => handleSubmitDelivery(orderId, true)}
                        >
                          {actionLoading === orderId
                            ? "Submitting..."
                            : "Submit Revised Delivery"}
                        </button>
                      </div>
                    )} */}

                        {/* IN PROGRESS: Open delivery modal */}
                        {status === "In Progress" && progress === 100 && (
                          <button
                            type="button"
                            className="workflow-btn delivery-open-btn"
                            onClick={() => openDeliveryModal(order, false)}
                          >
                            Submit Delivery
                          </button>
                        )}

                        {/* REVISION REQUESTED: Open revised delivery modal */}
                        {status === "Revision Requested" && (
                          <button
                            type="button"
                            className="workflow-btn revision-open-btn"
                            onClick={() => openDeliveryModal(order, true)}
                          >
                            Submit Revised Delivery
                          </button>
                        )}

                        <button
                          className="view-order-btn"
                          onClick={() => handleOrderChat(order)}
                        >
                          <FiMessageCircle />
                          Chat with Client
                        </button>
                      </div>
                    </div>
                  </div>
                  </div>
                  );
            })}
                </div>
        </>
      )}

          {/* DELIVERY MODAL */}
          {selectedDeliveryOrder && (
            <div
              className="delivery-modal-overlay"
              onClick={closeDeliveryModal}
            >
              <div
                className="delivery-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="delivery-modal-header">
                  <div>
                    <h2>
                      {isRevisionDelivery
                        ? "Submit Revised Delivery"
                        : "Submit Delivery"}
                    </h2>

                    <p>
                      {isRevisionDelivery
                        ? "Upload your updated work for the client."
                        : "Describe your completed work and upload the final files."}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="delivery-modal-close"
                    onClick={closeDeliveryModal}
                    disabled={
                      actionLoading === getId(selectedDeliveryOrder._id)
                    }
                  >
                    &times;
                  </button>
                </div>

                <div className="delivery-modal-body">
                  {isRevisionDelivery &&
                    selectedDeliveryOrder.revisionMessage && (
                      <div className="revision-feedback">
                        <strong>Client's Revision Request:</strong>
                        <p>{selectedDeliveryOrder.revisionMessage}</p>
                      </div>
                    )}

                  <label className="modal-field-label">
                    Delivery Message
                  </label>

                  <textarea
                    className="delivery-modal-textarea"
                    placeholder={
                      isRevisionDelivery
                        ? "Describe the changes you made (minimum 10 characters)..."
                        : "Describe your completed work (minimum 10 characters)..."
                    }
                    value={
                      deliveryMessages[
                      getId(selectedDeliveryOrder._id)
                      ] || ""
                    }
                    onChange={(e) =>
                      setDeliveryMessages((prev) => ({
                        ...prev,
                        [getId(selectedDeliveryOrder._id)]: e.target.value,
                      }))
                    }
                  />

                  <label className="modal-field-label">
                    Live Project URL (Optional)
                  </label>

                  <input
                    type="url"
                    className="delivery-modal-url-input"
                    placeholder="https://your-project.vercel.app"
                    value={
                      liveProjectUrls[getId(selectedDeliveryOrder._id)] || ""
                    }
                    onChange={(e) =>
                      setLiveProjectUrls((prev) => ({
                        ...prev,
                        [getId(selectedDeliveryOrder._id)]: e.target.value,
                      }))
                    }
                  />

                  <p className="live-project-url-hint">
                    Share your deployed project URL so the client can preview your work.
                  </p>

                  <label className="modal-field-label">
                    Upload Delivery Files
                  </label>

                  <div className="delivery-modal-upload">
                    <input
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.webp,.pdf,.zip,.doc,.docx,.txt"
                      onChange={(e) =>
                        setDeliveryFiles((prev) => ({
                          ...prev,
                          [getId(selectedDeliveryOrder._id)]: Array.from(
                            e.target.files || []
                          ),
                        }))
                      }
                    />

                    <p>
                      Accepted: Images, PDF, ZIP, DOC, DOCX and TXT
                    </p>
                  </div>

                  {deliveryFiles[
                    getId(selectedDeliveryOrder._id)
                  ]?.length > 0 && (
                      <div className="selected-files">
                        {deliveryFiles[
                          getId(selectedDeliveryOrder._id)
                        ].map((file, index) => (
                          <p key={`${file.name}-${index}`}>
                            {file.name}
                          </p>
                        ))}
                      </div>
                    )}
                </div>

                <div className="delivery-modal-footer">
                  <button
                    type="button"
                    className="modal-cancel-btn"
                    onClick={closeDeliveryModal}
                    disabled={
                      actionLoading === getId(selectedDeliveryOrder._id)
                    }
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="modal-submit-btn"
                    disabled={
                      actionLoading === getId(selectedDeliveryOrder._id)
                    }
                    onClick={() =>
                      handleSubmitDelivery(
                        getId(selectedDeliveryOrder._id),
                        isRevisionDelivery
                      )
                    }
                  >
                    {actionLoading === getId(selectedDeliveryOrder._id)
                      ? "Submitting..."
                      : isRevisionDelivery
                        ? "Submit Revised Delivery"
                        : "Submit Delivery"}
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      );
};

      export default FreelancerOrders;