const Freelancer = require("../models/freelancer.model");
const createError = require("../utils/createError");

exports.getFreelancer = async (req, res, next) => {
  try {
    const freelancer = await Freelancer.findById(req.params.id)
      .populate("groupId", "groupName");

    if (!freelancer) {
      return next(
        createError(404, "Freelancer not found")
      );
    }

    freelancer.password = undefined;

    res.status(200).json({
      success: true,
      data: freelancer,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateFreelancer = async (req, res, next) => {
  try {
    if (
      req.user.id.toString() !==
      req.params.id.toString()
    ) {
      return next(createError(403, "Access denied"));
    }

    delete req.body.password;
    delete req.body.email;

    const freelancer =
      await Freelancer.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      );

    if (!freelancer) {
      return next(
        createError(404, "Freelancer not found")
      );
    }

    freelancer.password = undefined;

    res.status(200).json({
      success: true,
      data: freelancer,
    });
  } catch (err) {
    next(err);
  }
};