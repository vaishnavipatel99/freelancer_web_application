const express = require("express");

const {
  getAdminProfile,
  updateAdminProfile,
  getPendingFreelancers,
  verifyFreelancer,
  getAllClients,
  getClientById,
  updateClientStatus,
  deleteClient,

  getAllFreelancers,
  getFreelancerById,
  updateFreelancerStatus,
  deleteFreelancer,

  getAllServices,
  getServiceById,
  updateServiceStatus,
  deleteService,

  getAllOrders,
  getOrderById,
  updateOrderStatus,

  getDashboard,
} = require("../controllers/adminController");

const isAuth = require("../middleware/jwt");
const isRole = require("../middleware/middleware-role");

const router = express.Router();

// ======================================================
// ADMIN PROFILE
// ======================================================

// Get logged-in admin profile
router.get(
  "/profile",
  isAuth,
  isRole("Admin"),
  getAdminProfile
);

// Update logged-in admin profile
router.put(
  "/profile",
  isAuth,
  isRole("Admin"),
  updateAdminProfile
);


// ======================================================
// CLIENT MANAGEMENT
// ======================================================

// Get all clients
router.get(
  "/clients",
  isAuth,
  isRole("Admin"),
  getAllClients
);

// Get single client
router.get(
  "/clients/:id",
  isAuth,
  isRole("Admin"),
  getClientById
);

// Update client status
router.put(
  "/clients/:id/status",
  isAuth,
  isRole("Admin"),
  updateClientStatus
);

// Delete client
router.delete(
  "/clients/:id",
  isAuth,
  isRole("Admin"),
  deleteClient
);


// ======================================================
// FREELANCER MANAGEMENT
// ======================================================

// Get all freelancers
router.get(
  "/freelancers",
  isAuth,
  isRole("Admin"),
  getAllFreelancers
);



// Get all pending freelancers
router.get(
  "/freelancers/pending",
  isAuth,
  isRole("Admin"),
  getPendingFreelancers
);

// Approve or reject freelancer profile
router.put(
  "/freelancers/:id/verification",
  isAuth,
  isRole("Admin"),
  verifyFreelancer
);




// Get single freelancer
router.get(
  "/freelancers/:id",
  isAuth,
  isRole("Admin"),
  getFreelancerById
);

// Update freelancer status
router.put(
  "/freelancers/:id/status",
  isAuth,
  isRole("Admin"),
  updateFreelancerStatus
);

// Delete freelancer
router.delete(
  "/freelancers/:id",
  isAuth,
  isRole("Admin"),
  deleteFreelancer
);


// ======================================================
// SERVICE MANAGEMENT
// ======================================================

// Get all services
router.get(
  "/services",
  isAuth,
  isRole("Admin"),
  getAllServices
);

// Get single service
router.get(
  "/services/:id",
  isAuth,
  isRole("Admin"),
  getServiceById
);

// Update service status
router.put(
  "/services/:id/status",
  isAuth,
  isRole("Admin"),
  updateServiceStatus
);

// Delete service
router.delete(
  "/services/:id",
  isAuth,
  isRole("Admin"),
  deleteService
);


// ======================================================
// ORDER MANAGEMENT
// ======================================================

// Get all orders
router.get(
  "/orders",
  isAuth,
  isRole("Admin"),
  getAllOrders
);

// Get single order
router.get(
  "/orders/:id",
  isAuth,
  isRole("Admin"),
  getOrderById
);

// Update order status
router.put(
  "/orders/:id/status",
  isAuth,
  isRole("Admin"),
  updateOrderStatus
);


// ======================================================
// ADMIN DASHBOARD
// ======================================================

// Get dashboard statistics
router.get(
  "/dashboard",
  isAuth,
  isRole("Admin"),
  getDashboard
);


module.exports = router;