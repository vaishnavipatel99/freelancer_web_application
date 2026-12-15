const Admin = require("../models/Admin");
const Client = require("../models/Client");
const Freelancer = require("../models/Freelancer");
const Service = require("../models/Service");
const Order = require("../models/Order");

const createError = require("../utils/createError");

// ======================================================
// ADMIN PROFILE
// ======================================================

// Get logged-in admin profile
exports.getAdminProfile = async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.user.id)
      .populate("groupId", "groupName");

    if (!admin) {
      return next(createError(404, "Admin not found"));
    }

    admin.password = undefined;

    res.status(200).json({
      success: true,
      data: admin,
    });
  } catch (err) {
    next(err);
  }
};


// Update logged-in admin profile
exports.updateAdminProfile = async (req, res, next) => {
  try {
    delete req.body.password;
    delete req.body.email;
    delete req.body.groupId;

    const admin = await Admin.findByIdAndUpdate(
      req.user.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!admin) {
      return next(createError(404, "Admin not found"));
    }

    admin.password = undefined;

    res.status(200).json({
      success: true,
      data: admin,
    });
  } catch (err) {
    next(err);
  }
};


// ======================================================
// CLIENT MANAGEMENT
// ======================================================

// Get all clients
exports.getAllClients = async (req, res, next) => {
  try {
    const clients = await Client.find()
      .select("-password")
      .populate("groupId", "groupName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: clients.length,
      data: clients,
    });
  } catch (err) {
    next(err);
  }
};


// Get single client
exports.getClientById = async (req, res, next) => {
  try {
    const client = await Client.findById(req.params.id)
      .select("-password")
      .populate("groupId", "groupName");

    if (!client) {
      return next(createError(404, "Client not found"));
    }

    res.status(200).json({
      success: true,
      data: client,
    });
  } catch (err) {
    next(err);
  }
};


// Update client status
exports.updateClientStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Active",
      "Inactive",
      "Blocked",
    ];

    if (!allowedStatuses.includes(status)) {
      return next(createError(400, "Invalid client status"));
    }

    const client = await Client.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!client) {
      return next(createError(404, "Client not found"));
    }

    res.status(200).json({
      success: true,
      message: "Client status updated successfully",
      data: client,
    });
  } catch (err) {
    next(err);
  }
};


// Delete client
exports.deleteClient = async (req, res, next) => {
  try {
    const client = await Client.findByIdAndDelete(
      req.params.id
    );

    if (!client) {
      return next(createError(404, "Client not found"));
    }

    res.status(200).json({
      success: true,
      message: "Client deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};



// Get all pending freelancers
exports.getPendingFreelancers = async (req, res, next) => {
  try {
    const freelancers = await Freelancer.find({
      verificationStatus: "Pending",
    })
      .select("-password")
      .populate("groupId", "groupName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: freelancers.length,
      data: freelancers,
    });
  } catch (err) {
    next(err);
  }
};


// Approve or Reject freelancer profile
exports.verifyFreelancer = async (req, res, next) => {
  try {
    const { verificationStatus, rejectionReason } = req.body;

    // Validate verification status
    if (!["Approved", "Rejected"].includes(verificationStatus)) {
      return next(
        createError(
          400,
          "Verification status must be Approved or Rejected"
        )
      );
    }

    // Rejection reason is required
    if (
      verificationStatus === "Rejected" &&
      (!rejectionReason || !rejectionReason.trim())
    ) {
      return next(
        createError(400, "Rejection reason is required")
      );
    }

    const freelancer = await Freelancer.findById(req.params.id);

    if (!freelancer) {
      return next(
        createError(404, "Freelancer not found")
      );
    }

    // Only pending profiles can be reviewed
    if (freelancer.verificationStatus !== "Pending") {
      return next(
        createError(
          400,
          "This freelancer profile has already been reviewed"
        )
      );
    }

    freelancer.verificationStatus = verificationStatus;

    // Save admin who reviewed the profile
    freelancer.verifiedBy = req.user.id;

    if (verificationStatus === "Approved") {
      freelancer.verifiedAt = new Date();
      freelancer.rejectionReason = "";
    } else {
      freelancer.verifiedAt = null;
      freelancer.rejectionReason = rejectionReason.trim();
    }

    await freelancer.save();

    const result = freelancer.toObject();
    delete result.password;

    res.status(200).json({
      success: true,
      message:
        verificationStatus === "Approved"
          ? "Freelancer profile approved successfully"
          : "Freelancer profile rejected successfully",
      data: result,
    });

  } catch (err) {
    next(err);
  }
};






// ======================================================
// FREELANCER MANAGEMENT
// ======================================================

// Get all freelancers
exports.getAllFreelancers = async (req, res, next) => {
  try {
    const freelancers = await Freelancer.find()
      .select("-password")
      .populate("groupId", "groupName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: freelancers.length,
      data: freelancers,
    });
  } catch (err) {
    next(err);
  }
};


// Get single freelancer
exports.getFreelancerById = async (req, res, next) => {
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


// Update freelancer status
exports.updateFreelancerStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Active",
      "Inactive",
      "Blocked",
    ];

    if (!allowedStatuses.includes(status)) {
      return next(
        createError(400, "Invalid freelancer status")
      );
    }

    const freelancer =
      await Freelancer.findByIdAndUpdate(
        req.params.id,
        { status },
        {
          new: true,
          runValidators: true,
        }
      ).select("-password");

    if (!freelancer) {
      return next(
        createError(404, "Freelancer not found")
      );
    }

    res.status(200).json({
      success: true,
      message: "Freelancer status updated successfully",
      data: freelancer,
    });
  } catch (err) {
    next(err);
  }
};


// Delete freelancer
exports.deleteFreelancer = async (req, res, next) => {
  try {
    const freelancer =
      await Freelancer.findByIdAndDelete(
        req.params.id
      );

    if (!freelancer) {
      return next(
        createError(404, "Freelancer not found")
      );
    }

    res.status(200).json({
      success: true,
      message: "Freelancer deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};


// ======================================================
// SERVICE MANAGEMENT
// ======================================================

// Get all services
exports.getAllServices = async (req, res, next) => {
  try {
    const services = await Service.find()
      .populate(
        "freelancerId",
        "name email profileImage"
      )
      .populate(
        "categoryId",
        "categoryName"
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (err) {
    next(err);
  }
};


// Get single service
exports.getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(
      req.params.id
    )
      .populate(
        "freelancerId",
        "name email profileImage"
      )
      .populate(
        "categoryId",
        "categoryName"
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


// Update service status
exports.updateServiceStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Active",
      "Inactive",
      "Deleted",
    ];

    if (!allowedStatuses.includes(status)) {
      return next(
        createError(400, "Invalid service status")
      );
    }

    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!service) {
      return next(createError(404, "Service not found"));
    }

    res.status(200).json({
      success: true,
      message: "Service status updated successfully",
      data: service,
    });
  } catch (err) {
    next(err);
  }
};


// Delete service
exports.deleteService = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { status: "Deleted" },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!service) {
      return next(createError(404, "Service not found"));
    }

    res.status(200).json({
      success: true,
      message: "Service deleted successfully",
      data: service,
    });
  } catch (err) {
    next(err);
  }
};


// ======================================================
// ORDER MANAGEMENT
// ======================================================

// Get all orders
exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate(
        "clientId",
        "name email profileImage"
      )
      .populate(
        "freelancerId",
        "name email profileImage"
      )
      .populate(
        "serviceId",
        "title price"
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};


// Get single order
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(
      req.params.id
    )
      .populate(
        "clientId",
        "name email profileImage"
      )
      .populate(
        "freelancerId",
        "name email profileImage"
      )
      .populate(
        "serviceId",
        "title price deliveryTime"
      );

    if (!order) {
      return next(createError(404, "Order not found"));
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};


// Update order status by admin
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending Payment",
      "Paid",
      "In Progress",
      "Delivered",
      "Revision Requested",
      "Delivered Again",
      "Completed",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return next(
        createError(400, "Invalid order status")
      );
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      return next(createError(404, "Order not found"));
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (err) {
    next(err);
  }
};


// ======================================================
// ADMIN DASHBOARD
// ======================================================

exports.getDashboard = async (req, res, next) => {
  try {
    const [
      totalClients,
      totalFreelancers,
      totalServices,
      totalOrders,
      pendingOrders,
      completedOrders,
    ] = await Promise.all([
      Client.countDocuments(),
      Freelancer.countDocuments(),
      Service.countDocuments({
        status: { $ne: "Deleted" },
      }),
      Order.countDocuments(),
      Order.countDocuments({
        status: {
          $in: [
            "Pending Payment",
            "Paid",
            "In Progress",
            "Delivered",
            "Revision Requested",
            "Delivered Again",
          ],
        },
      }),
      Order.countDocuments({
        status: "Completed",
      }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalClients,
        totalFreelancers,
        totalServices,
        totalOrders,
        pendingOrders,
        completedOrders,
      },
    });
  } catch (err) {
    next(err);
  }
};