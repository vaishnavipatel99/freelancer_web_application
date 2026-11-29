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
const Review = require("../models/Review");
const mongoose = require("mongoose");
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


// ClientDashboard stats

exports.getClientDashboardStats = async (req, res, next) => {
  try {
    // Only Clients can access this dashboard
    if (req.user.role !== "Client") {
      return next(
        createError(403, "Only clients can access this dashboard")
      );
    }

    const clientId = req.user.id;

    // ==========================================
    // CLIENT PROFILE COMPLETION
    // ==========================================

    const client = await Client.findById(clientId).select("-password");

    if (!client) {
      return next(createError(404, "Client not found"));
    }

    const profileFields = [
      client.name?.trim(),
      client.profileImage?.trim(),
      client.phone?.trim(),
      client.location?.trim(),
    ];

    const completedFields = profileFields.filter(Boolean).length;

    const profileCompletion = Math.round(
      (completedFields / profileFields.length) * 100
    );



    // ==========================================
    // CLIENT STATISTICS
    // ==========================================

    const [
      totalProjects,
      openProjects,
      totalOrders,
      completedOrders,
      reviewsSubmitted,
    ] = await Promise.all([
      // Total projects posted by this client
      Project.countDocuments({
        clientId,
      }),

      // Open projects posted by this client
      Project.countDocuments({
        clientId,
        status: "Open",
      }),

      // Total orders placed by this client
      Order.countDocuments({
        clientId,
      }),

      // Completed orders
      Order.countDocuments({
        clientId,
        status: "Completed",
      }),

      // Reviews submitted by this client
      Review.countDocuments({
        clientId,
        status: "Active",
      }),
    ]);

    // ==========================================
    // TOTAL SPENDING
    // Only successful payments are counted
    // ==========================================

    const spendingResult = await Payment.aggregate([
      {
        $match: {
          clientId: new mongoose.Types.ObjectId(clientId),
          paymentStatus: "Success",
        },
      },
      {
        $group: {
          _id: null,
          totalSpending: {
            $sum: "$amount",
          },
        },
      },
    ]);

    const totalSpending =
      spendingResult.length > 0
        ? spendingResult[0].totalSpending
        : 0;

    // ==========================================
    // RECENT ORDERS (LATEST 5)
    // ==========================================

    const recentOrders = await Order.find({
      clientId,
    })
      .populate(
        "freelancerId",
        "name profileImage"
      )
      .populate(
        "serviceId",
        "title description price deliveryTime images"
      )
      .sort({
        createdAt: -1,
      })
      .limit(5);

    // ==========================================
    // RESPONSE
    // ==========================================

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalProjects,
          openProjects,
          totalOrders,
          completedOrders,
          totalSpending,
          reviewsSubmitted,
        },
         profile: {
          profileCompletion,
          completedFields,
          totalFields: profileFields.length,
        },
        recentOrders,
      },
    });
  } catch (err) {
    next(err);
  }
};

// FreelancerDashboard stats

exports.getFreelancerDashboardStats = async (req, res, next) => {
  try {
    if (req.user.role !== "Freelancer") {
      return next(
        createError(403, "Only freelancers can access dashboard statistics")
      );
    }

    const freelancerId = req.user.id;

    // Fetch freelancer profile
    const freelancer = await Freelancer.findById(freelancerId)
      .select("-password");

    if (!freelancer) {
      return next(createError(404, "Freelancer not found"));
    }

    // ==================================================
    // PROFILE COMPLETION
    // ==================================================

    const profileFields = [
      freelancer.profileImage,
      freelancer.phone,
      freelancer.bio,
      freelancer.skills?.length > 0,
      freelancer.experience,
      freelancer.education,
      freelancer.languages?.length > 0,
      freelancer.location,
      freelancer.portfolio?.length > 0,
    ];

    const completedFields = profileFields.filter(Boolean).length;

    const profileCompletion = Math.round(
      (completedFields / profileFields.length) * 100
    );

    // ==================================================
    // BASIC STATISTICS
    // ==================================================

    const [
      activeServices,
      totalOrders,
      completedOrders,
      averageRatingResult,
      recentOrders,
      freelancerOrders,
    ] = await Promise.all([
      // Active services
      Service.countDocuments({
        freelancerId,
        status: "Active",
      }),

      // Total orders
      Order.countDocuments({
        freelancerId,
      }),

      // Completed orders
      Order.countDocuments({
        freelancerId,
        status: "Completed",
      }),

      // Average rating from active reviews
      Review.aggregate([
        {
          $match: {
            freelancerId: freelancer._id,
            status: "Active",
          },
        },
        {
          $group: {
            _id: null,
            averageRating: { $avg: "$rating" },
            totalReviews: { $sum: 1 },
          },
        },
      ]),

      // Latest 5 orders
      Order.find({
        freelancerId,
      })
        .populate("clientId", "name profileImage")
        .populate("serviceId", "title images")
        .sort({ createdAt: -1 })
        .limit(5),

      // Freelancer's order IDs for payment calculation
      Order.find({
        freelancerId,
      }).select("_id"),
    ]);

    // ==================================================
    // EARNINGS
    // ==================================================

    // const freelancerOrderIds = freelancerOrders.map(
    //   (order) => order._id
    // );

    // const earningsResult = await Payment.aggregate([
    //   {
    //     $match: {
    //       orderId: {
    //         $in: freelancerOrderIds,
    //       },
    //       paymentStatus: "Success",
    //     },
    //   },
    //   {
    //     $group: {
    //       _id: null,
    //       totalEarnings: {
    //         $sum: "$amount",
    //       },
    //     },
    //   },
    // ]);

    // const totalEarnings =
    //   earningsResult.length > 0
    //     ? earningsResult[0].totalEarnings
    //     : 0;
    // ==================================================
    // EARNINGS & PENDING PAYMENTS
    // ==================================================

    const freelancerOrderIds = freelancerOrders.map(
      (order) => order._id
    );

    const paymentSummary = await Payment.aggregate([
      {
        $match: {
          orderId: {
            $in: freelancerOrderIds,
          },
          paymentStatus: {
            $in: ["Success", "Pending"],
          },
        },
      },
      {
        $group: {
          _id: "$paymentStatus",
          totalAmount: {
            $sum: "$amount",
          },
        },
      },
    ]);

    const totalEarnings =
      paymentSummary.find((item) => item._id === "Success")
        ?.totalAmount || 0;

    const pendingPayments =
      paymentSummary.find((item) => item._id === "Pending")
        ?.totalAmount || 0;


    // ==================================================
    // MONTHLY EARNINGS
    // ==================================================

    const monthlyEarnings = await Payment.aggregate([
      {
        $match: {
          orderId: {
            $in: freelancerOrderIds,
          },
          paymentStatus: "Success",
        },
      },
      {
        $addFields: {
          earningsDate: {
            $ifNull: ["$paymentDate", "$createdAt"],
          },
        },
      },
      {
        $match: {
          earningsDate: {
            $ne: null,
          },
        },
      },
      {
        $group: {
          _id: {
            year: {
              $year: "$earningsDate",
            },
            month: {
              $month: "$earningsDate",
            },
          },
          earnings: {
            $sum: "$amount",
          },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          month: "$_id.month",
          earnings: 1,
        },
      },
    ]);
    // ==================================================
    // BEST-PERFORMING SERVICES
    // ==================================================

    const bestPerformingServices = await Order.aggregate([
      {
        $match: {
          freelancerId: new mongoose.Types.ObjectId(freelancerId),
          status: "Completed",
        },
      },
      {
        $group: {
          _id: "$serviceId",

          completedOrders: {
            $sum: 1,
          },

          completedOrderValue: {
            $sum: "$amount",
          },
        },
      },
      {
        $sort: {
          completedOrderValue: -1,
          completedOrders: -1,
        },
      },
      {
        $limit: 5,
      },
      {
        $lookup: {
          from: Service.collection.name,
          localField: "_id",
          foreignField: "_id",
          as: "service",
        },
      },
      {
        $unwind: {
          path: "$service",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,

          serviceId: "$_id",

          serviceTitle: {
            $ifNull: ["$service.title", "Service unavailable"],
          },

          serviceImage: {
            $arrayElemAt: ["$service.images", 0],
          },

          completedOrders: 1,
          completedOrderValue: 1,
        },
      },
    ]);
    // ==================================================
    // RATINGS
    // ==================================================

    const averageRating =
      averageRatingResult.length > 0
        ? Number(
          averageRatingResult[0].averageRating.toFixed(1)
        )
        : 0;

    const totalReviews =
      averageRatingResult.length > 0
        ? averageRatingResult[0].totalReviews
        : 0;

    // ==================================================
    // RESPONSE
    // ==================================================

    res.status(200).json({
      success: true,
      data: {
        stats: {
          activeServices,
          totalOrders,
          completedOrders,
          totalEarnings,
          pendingPayments,
          averageRating,
          totalReviews,
        },
        monthlyEarnings,
        bestPerformingServices,
        profile: {
          profileCompletion,
          completedFields,
          totalFields: profileFields.length,
        },

        recentOrders,
      },
    });
  } catch (err) {
    next(err);
  }
};
