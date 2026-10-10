// const Service = require("../models/Service");
// const createError = require("../utils/createError");

// exports.addService = async (req, res, next) => {
//   try {
//     if (req.user.role !== "Freelancer") {
//       return next(
//         createError(403, "Only freelancers can create services")
//       );
//     }

//     const service = await Service.create({
//       ...req.body,
//       freelancerId: req.user.id,
//     });

//     return res.status(201).json({
//       success: true,
//       data: service,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// exports.getAllServices = async (req, res, next) => {
//   try {
//     const filters = {};

//     if (req.query.search) {
//       filters.title = {
//         $regex: req.query.search,
//         $options: "i",
//       };
//     }

//     if (req.query.min || req.query.max) {
//       filters.price = {};

//       if (req.query.min) {
//         filters.price.$gte = Number(req.query.min);
//       }

//       if (req.query.max) {
//         filters.price.$lte = Number(req.query.max);
//       }
//     }

//     if (req.query.categoryId) {
//       filters.categoryId = req.query.categoryId;
//     }

//     if (req.query.freelancerId) {
//       filters.freelancerId = req.query.freelancerId;
//     }

//     filters.status = "Active";

//     const services = await Service.find(filters)
//       .populate(
//         "freelancerId",
//         "name email profileImage bio skills location"
//       )
//       .populate(
//         "categoryId",
//         "categoryName description image"
//       )
//       .sort({ createdAt: -1 });

//     res.status(200).json({
//       success: true,
//       data: services,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// exports.getService = async (req, res, next) => {
//   try {
//     const service = await Service.findById(req.params.id)
//       .populate(
//         "freelancerId",
//         "name email profileImage bio skills experience education languages location"
//       )
//       .populate(
//         "categoryId",
//         "categoryName description image"
//       );

//     if (!service) {
//       return next(createError(404, "Service not found"));
//     }

//     res.status(200).json({
//       success: true,
//       data: service,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// exports.updateService = async (req, res, next) => {
//   try {
//     const service = await Service.findById(req.params.id);

//     if (!service) {
//       return next(createError(404, "Service not found"));
//     }

//     if (
//       service.freelancerId.toString() !==
//       req.user.id.toString()
//     ) {
//       return next(
//         createError(
//           403,
//           "You are not authorized to update this service"
//         )
//       );
//     }

//     const updatedService = await Service.findByIdAndUpdate(
//       req.params.id,
//       req.body,
//       {
//         new: true,
//         runValidators: true,
//       }
//     );

//     res.status(200).json({
//       success: true,
//       data: updatedService,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// exports.deleteService = async (req, res, next) => {
//   try {
//     const service = await Service.findById(req.params.id);

//     if (!service) {
//       return next(createError(404, "Service not found"));
//     }

//     if (
//       service.freelancerId.toString() !==
//       req.user.id.toString()
//     ) {
//       return next(
//         createError(
//           403,
//           "You are not authorized to delete this service"
//         )
//       );
//     }

//     service.status = "Deleted";
//     await service.save();

//     res.status(200).json({
//       success: true,
//       data: service,
//     });
//   } catch (err) {
//     next(err);
//   }
// };


const Service = require("../models/Service");
const Category = require("../models/Category");
const createError = require("../utils/createError");

// Fields freelancers are allowed to set or update
const allowedFields = [
  "categoryId",
  "title",
  "description",
  "images",
  "price",
  "deliveryTime",
  "revisions",
  "requirements",
  "status",
];

// CREATE SERVICE
exports.addService = async (req, res, next) => {
  try {
    if (req.user.role !== "Freelancer") {
      return next(createError(403, "Only freelancers can create services"));
    }

    const {
      categoryId,
      title,
      description,
      images,
      price,
      deliveryTime,
      revisions,
      requirements,
    } = req.body;

    if (
      !categoryId ||
      !title?.trim() ||
      !description?.trim() ||
      price === undefined ||
      deliveryTime === undefined
    ) {
      return next(
        createError(
          400,
          "Category, title, description, price, and delivery time are required"
        )
      );
    }

    // Verify that the category exists
    const category = await Category.findById(categoryId);

    if (!category) {
      return next(createError(404, "Category not found"));
    }

    const service = await Service.create({
      freelancerId: req.user.id,
      categoryId,
      title: title.trim(),
      description: description.trim(),
      images: images ?? [],
      price,
      deliveryTime,
      revisions: revisions ?? 0,
      requirements: requirements ?? [],
    });

    return res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: service,
    });
  } catch (err) {
    next(err);
  }
};

// GET ALL ACTIVE SERVICES + SEARCH + FILTER
exports.getAllServices = async (req, res, next) => {
  try {
    const filters = {
      status: "Active",
    };

    if (req.query.search) {
      filters.title = {
        $regex: req.query.search,
        $options: "i",
      };
    }

    if (req.query.min !== undefined || req.query.max !== undefined) {
      filters.price = {};

      if (req.query.min !== undefined) {
        filters.price.$gte = Number(req.query.min);
      }

      if (req.query.max !== undefined) {
        filters.price.$lte = Number(req.query.max);
      }

      if (
        Object.values(filters.price).some(
          (value) => !Number.isFinite(value) || value < 0
        )
      ) {
        return next(createError(400, "Invalid price filter"));
      }
    }

    if (req.query.categoryId) {
      filters.categoryId = req.query.categoryId;
    }

    if (req.query.freelancerId) {
      filters.freelancerId = req.query.freelancerId;
    }

    const services = await Service.find(filters)
      .populate(
        "freelancerId",
        "name email profileImage bio skills location"
      )
      .populate(
        "categoryId",
        "categoryName description image"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (err) {
    next(err);
  }
};

// GET SINGLE ACTIVE SERVICE
exports.getService = async (req, res, next) => {
  try {
    const service = await Service.findOne({
      _id: req.params.id,
      status: "Active",
    })
      .populate(
        "freelancerId",
        "name email profileImage bio skills experience education languages location"
      )
      .populate(
        "categoryId",
        "categoryName description image"
      );

    if (!service) {
      return next(createError(404, "Service not found"));
    }

    return res.status(200).json({
      success: true,
      data: service,
    });
  } catch (err) {
    next(err);
  }
};

// UPDATE SERVICE
exports.updateService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service || service.status === "Deleted") {
      return next(createError(404, "Service not found"));
    }

    // Only the service owner can update it
    if (service.freelancerId.toString() !== req.user.id.toString()) {
      return next(
        createError(403, "You are not authorized to update this service")
      );
    }

    // Never accept freelancerId or other protected fields from the client
    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return next(createError(400, "No valid fields provided for update"));
    }

    if (
      updates.title !== undefined &&
      (typeof updates.title !== "string" || !updates.title.trim())
    ) {
      return next(createError(400, "Title cannot be empty"));
    }

    if (
      updates.description !== undefined &&
      (typeof updates.description !== "string" ||
        !updates.description.trim())
    ) {
      return next(createError(400, "Description cannot be empty"));
    }

    if (updates.title !== undefined) {
      updates.title = updates.title.trim();
    }

    if (updates.description !== undefined) {
      updates.description = updates.description.trim();
    }

    // Verify a new category if the category is being changed
    if (updates.categoryId !== undefined) {
      const category = await Category.findById(updates.categoryId);

      if (!category) {
        return next(createError(404, "Category not found"));
      }
    }

    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("categoryId", "categoryName description image")
      .populate("freelancerId", "name email profileImage");

    return res.status(200).json({
      success: true,
      message: "Service updated successfully",
      data: updatedService,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE SERVICE (SOFT DELETE)
exports.deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service || service.status === "Deleted") {
      return next(createError(404, "Service not found"));
    }

    if (service.freelancerId.toString() !== req.user.id.toString()) {
      return next(
        createError(403, "You are not authorized to delete this service")
      );
    }

    service.status = "Deleted";
    await service.save();

    return res.status(200).json({
      success: true,
      message: "Service deleted successfully",
      data: service,
    });
  } catch (err) {
    next(err);
  }
};
