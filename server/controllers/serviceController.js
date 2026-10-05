const Service = require("../models/service.model");
const createError = require("../utils/createError");

exports.addService = async (req, res, next) => {
  try {
    if (req.user.role !== "Freelancer") {
      return next(
        createError(403, "Only freelancers can create services")
      );
    }

    const service = await Service.create({
      ...req.body,
      freelancerId: req.user.id,
    });

    return res.status(201).json({
      success: true,
      data: service,
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllServices = async (req, res, next) => {
  try {
    const filters = {};

    if (req.query.search) {
      filters.title = {
        $regex: req.query.search,
        $options: "i",
      };
    }

    if (req.query.min || req.query.max) {
      filters.price = {};

      if (req.query.min) {
        filters.price.$gte = Number(req.query.min);
      }

      if (req.query.max) {
        filters.price.$lte = Number(req.query.max);
      }
    }

    if (req.query.categoryId) {
      filters.categoryId = req.query.categoryId;
    }

    if (req.query.freelancerId) {
      filters.freelancerId = req.query.freelancerId;
    }

    filters.status = "Active";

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

    res.status(200).json({
      success: true,
      data: services,
    });
  } catch (err) {
    next(err);
  }
};

exports.getService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id)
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

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return next(createError(404, "Service not found"));
    }

    if (
      service.freelancerId.toString() !==
      req.user.id.toString()
    ) {
      return next(
        createError(
          403,
          "You are not authorized to update this service"
        )
      );
    }

    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      data: updatedService,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return next(createError(404, "Service not found"));
    }

    if (
      service.freelancerId.toString() !==
      req.user.id.toString()
    ) {
      return next(
        createError(
          403,
          "You are not authorized to delete this service"
        )
      );
    }

    service.status = "Deleted";
    await service.save();

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (err) {
    next(err);
  }
};