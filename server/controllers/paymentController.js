
const Payment = require("../models/Payment");

const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("clientId", "name email")
      .populate({
        path: "orderId",
        populate: [
          { path: "clientId", select: "name email" },
          { path: "freelancerId", select: "name email" },
          { path: "serviceId", select: "title name" },
        ],
      })
      .sort({ createdAt: -1 })
      .lean();

    const formattedPayments = payments.map((payment) => {
      const order =
        payment.orderId && typeof payment.orderId === "object"
          ? payment.orderId
          : null;

      const client = order?.clientId || payment.clientId;
      const freelancer = order?.freelancerId;
      const service = order?.serviceId;

      return {
        ...payment,
        client,
        freelancer,
        service,
        clientName: client?.name || "Unknown client",
        freelancerName: freelancer?.name || "Unknown freelancer",
        serviceTitle: service?.title || service?.name || "—",
        status: payment.paymentStatus,
        paymentId:
          payment.razorpayPaymentId ||
          payment.transactionId ||
          payment.razorpayOrderId,
        orderReference: order?._id || payment.orderId,
      };
    });

    const successfulPayments = formattedPayments.filter(
      (payment) => payment.paymentStatus === "Success"
    );

    const pendingPayments = formattedPayments.filter(
      (payment) => payment.paymentStatus === "Pending"
    );

    const paidRevenue = successfulPayments.reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

    return res.status(200).json({
      success: true,
      payments: formattedPayments,
      stats: {
        totalTransactions: formattedPayments.length,
        successfulPayments: successfulPayments.length,
        pendingPayments: pendingPayments.length,
        paidRevenue,
      },
    });
  } catch (error) {
    console.error("Get payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payment records.",
    });
  }
};

module.exports = { getPayments };
