
const Freelancer = require("../models/Freelancer");
const createError = require("../utils/createError");

// Fields a freelancer is allowed to edit
const editableFields = [
  "name",
  "profileImage",
  "phone",
  "bio",
  "skills",
  "experience",
  "education",
  "languages",
  "location",
  "portfolio",
];

// Get freelancer profile
exports.getFreelancer = async (req, res, next) => {
  try {
    const freelancer = await Freelancer.findById(
      req.params.id
    )
      .select("-password")
      .populate("groupId", "groupName");

    if (!freelancer) {
      return next(createError(404, "Freelancer not found"));
    }

    res.status(200).json({
      success: true,
      data: freelancer,
    });
  } catch (err) {
    next(err);
  }
};

// Update freelancer profile
exports.updateFreelancer = async (req, res, next) => {
  try {
    if (req.user.id.toString() !== req.params.id.toString()) {
      return next(createError(403, "Access denied"));
    }

    const freelancer = await Freelancer.findById(req.params.id);

    if (!freelancer) {
      return next(createError(404, "Freelancer not found"));
    }

    // Update only explicitly permitted fields
    for (const field of editableFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        freelancer[field] = req.body[field];
      }
    }

    // Save applies Mongoose schema validation
    await freelancer.save();

    // Never return the password
    const result = freelancer.toObject();
    delete result.password;

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};