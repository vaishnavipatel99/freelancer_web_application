require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const morgan = require("morgan");
const dashboardRoute = require("./routes/dashboardRoute");
const clientRoute = require("./routes/clientRoutes");
const adminRoute = require("./routes/adminRoutes");
const freelancerRoute = require("./routes/freelancerRoutes");
const categoryRoute = require("./routes/categoryRoutes");
const serviceRoute = require("./routes/serviceRoutes");
const orderRoute = require("./routes/orderRoutes");
const messageRoute = require("./routes/messageRoutes");
const notificationRoute = require("./routes/notificationRoutes");
const projectRoute = require("./routes/projectRoute");
const paymentRoute = require("./routes/paymentRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const connectDB = require("./config/db");

// import routes
// const authRouter = require("./routes/auth.route");
const authRouter = require("./routes/authRoutes");
const group = require("./models/GroupMaster");
const category = require("./models/Category");
// const userRotuer = require("./routes/user.route");
// const gigRouter = require("./routes/gig.route");
// const conversationRouter = require("./routes/conversation.route");

const app = express();
const ENV = process.env;
const PORT = ENV.PORT;
const DB_URI = ENV.MONGO_URI;

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  })
);
ENV.NODE_ENV === "development" && app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

// mount routes
app.use("/api/auth", authRouter);

app.use("/api/upload", uploadRoutes);
app.use("/uploads", express.static("uploads"));
// app.use("/api/user", userRotuer);
// app.use("/api/gigs", gigRouter);
// app.use("/api/conversation", conversationRouter);

// dashboard route
app.use("/api/dashboard", dashboardRoute);
app.use("/api/clients", clientRoute);
app.use("/api/admins", adminRoute);
app.use("/api/freelancers", freelancerRoute);
app.use("/api/categories", categoryRoute);
app.use("/api/orders", orderRoute);
app.use("/api/services", serviceRoute);
app.use("/api/messages", messageRoute);
app.use("/api/notifications", notificationRoute);
app.use("/api/projects", projectRoute);
app.use("/api/payments", paymentRoute);

app.use((err, req, res, next) => {
  const errorStatus = err.status || 500;
  const errorMessage = err.message || "Internal Server Error";
  console.log(err);
  return res.status(errorStatus).json({ success: false, error: errorMessage });
});

app.listen(PORT, () => {
  console.log(`Server runnning on http://localhost:${PORT}/`);
  connectDB(DB_URI);
});
