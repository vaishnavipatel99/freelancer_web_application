
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiCreditCard,
  FiRefreshCw,
  FiSearch,
} from "react-icons/fi";
import request from "../../utils/request.utils";
import "./AdminPayments.scss";

const AdminPayments = () => {
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");

      // Requires a backend GET /api/payments endpoint.
      const response = await request.get("/payments");
      const data = response.data;

      const records = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.payments)
        ? data.payments
        : [];

      setPayments(records);
    } catch (err) {
      console.error("Unable to load payments:", err);
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to load payments. Check the backend payment endpoint."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const getId = (value) => {
    if (!value) return "";
    if (typeof value === "object") {
      return String(value._id || value.id || "");
    }
    return String(value);
  };

  const getName = (value, fallback = "—") => {
    if (!value) return fallback;
    if (typeof value === "object") {
      return value.name || value.fullName || value.email || fallback;
    }
    return fallback;
  };

  const getStatus = (payment) => {
    const raw =
      payment.status ||
      payment.paymentStatus ||
      (payment.razorpayPaymentId ? "Paid" : "Pending");

    const value = String(raw).toLowerCase();

    if (["captured", "success", "successful", "paid"].includes(value)) {
      return "Paid";
    }
    if (["failed", "failure"].includes(value)) return "Failed";
    if (["refunded", "refund"].includes(value)) return "Refunded";
    if (["created", "pending", "authorized"].includes(value)) {
      return "Pending";
    }

    return raw;
  };

  const getDate = (payment) => {
    const value =
      payment.paidAt ||
      payment.paymentDate ||
      payment.createdAt ||
      payment.updatedAt;

    if (!value) return "—";

    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "—"
      : date.toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
  };

  const getAmount = (payment) => {
    const amount = Number(payment.amount ?? payment.totalAmount ?? 0);

    // Razorpay order amounts are usually in paise. Only divide when
    // your backend explicitly returns the amount in paise.
    if (payment.amountUnit === "paise") return amount / 100;

    return amount;
  };

  const getOrder = (payment) => payment.orderId || payment.order || {};

  const filteredPayments = payments.filter((payment) => {
    const order = getOrder(payment);
    const client = payment.clientId || order.clientId || payment.client;
    const freelancer =
      payment.freelancerId || order.freelancerId || payment.freelancer;
    const service = payment.serviceId || order.serviceId || payment.service;

    const searchText = [
      getId(payment._id),
      getId(payment.razorpayPaymentId),
      getId(payment.transactionId),
      getId(payment.razorpayOrderId),
      getId(order._id || order),
      getName(client, ""),
      getName(freelancer, ""),
      service?.title || service?.serviceName || service?.name || "",
      getStatus(payment),
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchText.includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || getStatus(payment) === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const paidPayments = payments.filter(
    (payment) => getStatus(payment) === "Paid"
  );

  const paidRevenue = paidPayments.reduce(
    (total, payment) => total + getAmount(payment),
    0
  );

  const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  const statuses = [
    "All",
    ...new Set(payments.map(getStatus).filter(Boolean)),
  ];

  return (
    <div className="admin-payments-page">
      {/* <header className="admin-payments-header">
        <div>
          <span className="payments-eyebrow">ADMINISTRATION</span>
          <h1>Manage Payments</h1>
          <p>View payment transactions recorded by Skillora.</p>
        </div>

        <div className="payments-header-actions">
          <button
            type="button"
            onClick={fetchPayments}
            disabled={loading}
            className="payments-btn payments-refresh"
          >
            <FiRefreshCw />
            {loading ? "Loading..." : "Refresh"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin-dashboard")}
            className="payments-btn payments-back"
          >
            <FiArrowLeft />
            Dashboard
          </button>
        </div>
      </header> */}

      
      <header className="admin-payments-header">
        <div className="admin-payments-header-content">
          <button
            type="button"
            className="payments-back-button"
            onClick={() => navigate("/admin-dashboard")}
          >
            <FiArrowLeft />
            Back to Dashboard
          </button>

          <h1>Manage Payments</h1>
          <p>View payment transactions recorded by Skillora.</p>
        </div>

        <button
          type="button"
          className="payments-refresh-button"
          onClick={fetchPayments}
          disabled={loading}
        >
          <FiRefreshCw className={loading ? "payments-refresh-spinning" : ""} />
          Refresh
        </button>
      </header>


      <section className="payments-stats">
        <div className="payments-stat-card">
          <span>Total Transactions</span>
          <strong>{loading ? "—" : payments.length}</strong>
        </div>

        <div className="payments-stat-card">
          <span>Successful Payments</span>
          <strong>{loading ? "—" : paidPayments.length}</strong>
        </div>

        <div className="payments-stat-card">
          <span>Paid Revenue</span>
          <strong>{loading ? "—" : formatCurrency(paidRevenue)}</strong>
        </div>

        <div className="payments-stat-card">
          <span>Pending Payments</span>
          <strong>
            {loading
              ? "—"
              : payments.filter((p) => getStatus(p) === "Pending").length}
          </strong>
        </div>
      </section>

      <section className="payments-list">
        <div className="payments-list-heading">
          <div>
            <h2>Payment Transactions</h2>
            <p>Search transactions and filter by payment status.</p>
          </div>
          <span className="payments-count">
            {filteredPayments.length} records
          </span>
        </div>

        <div className="payments-filters">
          <div className="payments-search">
            <FiSearch />
            <input
              type="search"
              placeholder="Search payment ID, order, client or service..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            aria-label="Filter payments by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status === "All" ? "All Payment Statuses" : status}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="payments-message">Loading payment transactions...</div>
        ) : error ? (
          <div className="payments-message payments-error">
            <p>{error}</p>
            <button type="button" onClick={fetchPayments}>
              Try Again
            </button>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="payments-message">
            <FiCreditCard size={38} />
            <h3>No payment records found</h3>
            <p>
              {payments.length === 0
                ? "No payments have been returned by the backend yet."
                : "Try another search term or payment status."}
            </p>
          </div>
        ) : (
          <div className="payments-table-wrapper">
            <table className="payments-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Payment ID</th>
                  <th>Client</th>
                  <th>Freelancer</th>
                  <th>Service</th>
                  <th>Amount</th>
                  <th>Payment Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayments.map((payment) => {
                  const order = getOrder(payment);
                  const client =
                    payment.clientId || order.clientId || payment.client;
                  const freelancer =
                    payment.freelancerId ||
                    order.freelancerId ||
                    payment.freelancer;
                  const service =
                    payment.serviceId || order.serviceId || payment.service;

                  const orderId = getId(order._id || order);
                  const paymentId =
                    getId(payment.razorpayPaymentId) ||
                    getId(payment.transactionId) ||
                    getId(payment._id);

                  const status = getStatus(payment);

                  return (
                    <tr key={getId(payment._id) || paymentId}>
                      <td>
                        <span className="payments-id">
                          {orderId ? `#${orderId.slice(-8)}` : "—"}
                        </span>
                      </td>
                      <td>
                        <span className="payments-transaction-id">
                          {paymentId || "—"}
                        </span>
                      </td>
                      <td>{getName(client, "Unknown client")}</td>
                      <td>{getName(freelancer, "Unknown freelancer")}</td>
                      <td>
                        {service?.title ||
                          service?.serviceName ||
                          service?.name ||
                          "—"}
                      </td>
                      <td className="payments-amount">
                        {formatCurrency(getAmount(payment))}
                      </td>
                      <td>{getDate(payment)}</td>
                      <td>
                        <span
                          className={`payments-status status-${String(status)
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")}`}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminPayments;
