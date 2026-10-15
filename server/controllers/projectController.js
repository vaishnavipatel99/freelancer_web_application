
const Project = require("../models/Project");
const createError = require("../utils/createError");

// ---------------------------------
// CREATE PROJECT (Client only)
// ---------------------------------
exports.createProject = async (req, res, next) => {
  try {
    const {
      categoryId,
      title,
      description,
      skillsRequired,
      budget,
      deadline,
      attachments,
    } = req.body;

    if (
      !categoryId ||
      !title?.trim() ||
      !description?.trim() ||
      !skillsRequired?.length ||
      budget == null ||
      !deadline
    ) {
      return next(
        createError(400, "Please provide all required project details")
      );
    }

    if (!Number.isFinite(Number(budget)) || Number(budget) <= 0) {
      return next(createError(400, "Budget must be greater than zero"));
    }

    if (Number.isNaN(Date.parse(deadline))) {
      return next(createError(400, "Please provide a valid deadline"));
    }

    if (new Date(deadline) <= new Date()) {
      return next(createError(400, "Deadline must be in the future"));
    }

    const project = await Project.create({
      clientId: req.user.id,
      categoryId,
      title: title.trim(),
      description: description.trim(),
      skillsRequired,
      budget: Number(budget),
      deadline,
      attachments: attachments || [],
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (err) {
    next(err);
  }
};

// ---------------------------------
// GET ALL OPEN PROJECTS
// (Freelancers browse projects)
// ---------------------------------
exports.getAllProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ status: "Open" })
      .populate("clientId", "name profileImage")
      .populate("categoryId", "categoryName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (err) {
    next(err);
  }
};


// GET ALL PROJECTS (Admin only)

exports.getAllAdminProjects = async (req, res, next) => {
  try {
    const projects = await Project.find()
      .populate("clientId", "name email profileImage")
      .populate("categoryId", "categoryName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (err) {
    next(err);
  }
};




// ---------------------------------
// GET LOGGED-IN CLIENT'S PROJECTS
// ---------------------------------
exports.getMyProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({
      clientId: req.user.id,
    })
      .populate("categoryId", "categoryName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (err) {
    next(err);
  }
};

// ---------------------------------
// GET SINGLE PROJECT
// ---------------------------------
exports.getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("clientId", "name profileImage")
      .populate("categoryId", "categoryName");

    if (!project) {
      return next(createError(404, "Project not found"));
    }

    // Clients can view only their own projects.
    // Freelancers can view open projects.
    const isOwner =
      req.user.role === "Client" &&
      project.clientId._id.toString() === req.user.id;

    if (
      req.user.role !== "Admin" &&
      !isOwner &&
      !(req.user.role === "Freelancer" && project.status === "Open")
    ) {
      return next(
        createError(403, "You are not allowed to view this project")
      );
    }

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return next(createError(400, "Invalid project ID"));
    }
    next(err);
  }
};

// ---------------------------------
// UPDATE PROJECT (Owner only)
// ---------------------------------
exports.updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return next(createError(404, "Project not found"));
    }

    if (project.clientId.toString() !== req.user.id) {
      return next(
        createError(403, "You can update only your own projects")
      );
    }

    // Do not allow changing ownership or status directly here.
    const allowedFields = [
      "categoryId",
      "title",
      "description",
      "skillsRequired",
      "budget",
      "deadline",
      "attachments",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        project.set(field, req.body[field]);
      }
    }

    if (
      !project.title?.trim() ||
      !project.description?.trim() ||
      !project.skillsRequired?.length
    ) {
      return next(
        createError(400, "Title, description and required skills cannot be empty")
      );
    }

    if (!Number.isFinite(project.budget) || project.budget <= 0) {
      return next(createError(400, "Budget must be greater than zero"));
    }

    if (
      !project.deadline ||
      Number.isNaN(new Date(project.deadline).getTime()) ||
      new Date(project.deadline) <= new Date()
    ) {
      return next(createError(400, "Please provide a future deadline"));
    }

    await project.save();

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: project,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return next(createError(400, "Invalid project ID or field value"));
    }
    next(err);
  }
};

// ---------------------------------
// DELETE PROJECT (Owner only)
// ---------------------------------
exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return next(createError(404, "Project not found"));
    }

    if (project.clientId.toString() !== req.user.id) {
      return next(
        createError(403, "You can delete only your own projects")
      );
    }

    if (project.status === "In Progress") {
      return next(
        createError(400, "An in-progress project cannot be deleted")
      );
    }

    await project.deleteOne();

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (err) {
    if (err.name === "CastError") {
      return next(createError(400, "Invalid project ID"));
    }
    next(err);
  }
};
