
const express = require("express");

const {
  createProject,
  getAllProjects,
  getAllAdminProjects,
  getMyProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

const isAuth = require("../middleware/jwt");
const isRole = require("../middleware/middleware-role");

const router = express.Router();


// Admin views all client-posted projects
router.get(
  "/admin/all",
  isAuth,
  isRole("Admin"),
  getAllAdminProjects

);


// Freelancers browse open projects
router.get(
  "/",
  isAuth,
  isRole("Freelancer"),
  getAllProjects
);

// Logged-in client views their own projects
router.get(
  "/my-projects",
  isAuth,
  isRole("Client"),
  getMyProjects
);

// Client creates a project
router.post(
  "/",
  isAuth,
  isRole("Client"),
  createProject
);

// View a single project
router.get(
  "/:id",
  isAuth,
  isRole("Client", "Freelancer", "Admin"),
  getProjectById
);

// Client updates their own project
router.put(
  "/:id",
  isAuth,
  isRole("Client"),
  updateProject
);

// Client deletes their own project
router.delete(
  "/:id",
  isAuth,
  isRole("Client"),
  deleteProject
);

module.exports = router;
