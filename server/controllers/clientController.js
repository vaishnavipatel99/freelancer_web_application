const Client = require("../models/Client");
const createError = require("../utils/createError");

exports.getClient = async (req, res, next) => {
  try {
    const client = await Client.findById(req.params.id)
      .populate("groupId", "groupName");

    if (!client) {
      return next(createError(404, "Client not found"));
    }

    client.password = undefined;

    res.status(200).json({
      success: true,
      data: client,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateClient = async (req, res, next) => {
  try {
    if (
      req.user.id.toString() !==
      req.params.id.toString()
    ) {
      return next(createError(403, "Access denied"));
    }

    delete req.body.password;
    delete req.body.email;

    const client = await Client.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!client) {
      return next(createError(404, "Client not found"));
    }

    client.password = undefined;

    res.status(200).json({
      success: true,
      data: client,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteClient = async (req, res, next) => {
  try {
    if (
      req.user.id.toString() !==
      req.params.id.toString()
    ) {
      return next(createError(403, "Access denied"));
    }

    await Client.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Client deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};