// const Client = require("../models/client.model");
// const Freelancer = require("../models/freelancer.model");
// const Service = require("../models/service.model");
// const Order = require("../models/order.model");
const Admin = require("../models/Admin");
const Client = require("../models/Client");
const Freelancer = require("../models/Freelancer");
const Service = require("../models/Service");
const Project = require("../models/Project");
const Order = require("../models/Order");
const Payment = require("../models/Payment");
const createError = require("../utils/createError");


// ======================================================
// ADMIN DASHBOARD
// ======================================================

exports.getDashboardStats = async (req, res, next) => {
  try {
    // Only Admin can access dashboard
    if (req.user.role !== "Admin") {
      return next(
        createError(403, "Only admin can access dashboard")
      );
    }

    const [
      totalClients,
      activeClients,
      totalFreelancers,
      activeFreelancers,
      totalServices,
      activeServices,
      totalProjects,
      totalOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalPayments,
      successfulPayments,
    ] = await Promise.all([

      // Clients
      Client.countDocuments(),

      Client.countDocuments({
        status: "Active",
      }),

      // Freelancers
      Freelancer.countDocuments(),

      Freelancer.countDocuments({
        status: "Active",
      }),

      // Services
      Service.countDocuments({
        status: { $ne: "Deleted" },
      }),

      Service.countDocuments({
        status: "Active",
      }),

    

      
      // All client-posted projects
      Project.countDocuments(),

      // Orders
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

      Order.countDocuments({
        status: "Cancelled",
      }),

      // Payments
      Payment.countDocuments(),

      Payment.countDocuments({
        paymentStatus: "Success",
      }),
    ]);


    // ==================================================
    // TOTAL REVENUE
    // ==================================================

    const revenueResult = await Payment.aggregate([
      {
        $match: {
          paymentStatus: "Success",
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: "$amount",
          },
        },
      },
    ]);

    const totalRevenue =
      revenueResult.length > 0
        ? revenueResult[0].totalRevenue
        : 0;


    // ==================================================
    // ORDER STATUS SUMMARY
    // ==================================================

    const orderStatusSummary =
      await Order.aggregate([
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]);


    // ==================================================
    // RESPONSE
    // ==================================================

    res.status(200).json({
      success: true,
      data: {
        users: {
          totalClients,
          activeClients,
          totalFreelancers,
          activeFreelancers,
        },

        services: {
          totalServices,
          activeServices,
        },
        projects: {
            totalProjects,
        },

        orders: {
          totalOrders,
          pendingOrders,
          completedOrders,
          cancelledOrders,
        },

        payments: {
          totalPayments,
          successfulPayments,
          totalRevenue,
        },

        orderStatusSummary,
      },
    });

  } catch (err) {
    next(err);
  }
};