require("dotenv").config();
const express = require("express");
const http = require("http");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const morgan = require("morgan");
// socket.io
const { Server } = require("socket.io");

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
const proposalRoutes = require("./routes/proposalRoutes");
const paymentRoute = require("./routes/paymentRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const reviewRoute = require("./routes/reviewRoutes");
const connectDB = require("./config/db");

// import routes
// const authRouter = require("./routes/auth.route");
const authRouter = require("./routes/authRoutes");
const group = require("./models/GroupMaster");
const category = require("./models/Category");
const jwt = require("jsonwebtoken");
const cookie = require("cookie");

const Order = require("./models/Order");
const Client = require("./models/Client");
const Freelancer = require("./models/Freelancer");
// const userRotuer = require("./routes/user.route");
// const gigRouter = require("./routes/gig.route");
// const conversationRouter = require("./routes/conversation.route");

const app = express();
const server = http.createServer(app);   // for socket.io
const ENV = process.env;
const PORT = ENV.PORT;
const DB_URI = ENV.MONGO_URI;


// Socket.IO configuration
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Make Socket.IO available in controllers through req.app.get("io")
app.set("io", io);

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
app.use("/api/proposals", proposalRoutes);
app.use("/api/payments", paymentRoute);
app.use("/api/reviews", reviewRoute);

// Socket connection
// io.on("connection", (socket) => {
//   console.log("User connected:", socket.id);

//   socket.on("disconnect", () => {
//     console.log("User disconnected:", socket.id);
//   });
// });
// Authenticate Socket.IO connections using the existing JWT cookie
io.use((socket, next) => {
  try {
    const cookies = cookie.parse(
      socket.handshake.headers.cookie || ""
    );

    const token = cookies.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id || !["Client", "Freelancer"].includes(decoded.role)) {
      return next(new Error("Invalid chat user"));
    }

    socket.user = decoded;
    next();
  } catch (error) {
    next(new Error("Socket authentication failed"));
  }
});

// Connect authenticated users and allow authorized conversation rooms
io.on("connection", (socket) => {
  console.log("Authenticated user connected:", socket.user.id);

  socket.on("join_conversation", async (data, callback) => {
    try {
      const { clientId, freelancerId, orderId } = data || {};
      const userId = socket.user.id;
      const role = socket.user.role;

      if (!clientId || !freelancerId) {
        return callback?.({
          success: false,
          message: "Client and Freelancer IDs are required",
        });
      }

      // Verify that the logged-in user belongs to this conversation
      const isParticipant =
        (role === "Client" && userId === clientId) ||
        (role === "Freelancer" && userId === freelancerId);

      if (!isParticipant) {
        return callback?.({
          success: false,
          message: "You are not allowed to join this conversation",
        });
      }

      // Verify that both participants exist
      const [client, freelancer] = await Promise.all([
        Client.exists({ _id: clientId }),
        Freelancer.exists({ _id: freelancerId }),
      ]);

      if (!client || !freelancer) {
        return callback?.({
          success: false,
          message: "Invalid conversation participants",
        });
      }

      // Verify order ownership when this is an order conversation
      if (orderId) {
        const order = await Order.exists({
          _id: orderId,
          clientId,
          freelancerId,
        });

        if (!order) {
          return callback?.({
            success: false,
            message: "Invalid order conversation",
          });
        }
      }

      const roomId = orderId
        ? `${clientId}_${freelancerId}_${orderId}`
        : `${clientId}_${freelancerId}`;

      await socket.join(roomId);

      callback?.({
        success: true,
        message: "Joined conversation successfully",
        roomId,
      });

    } catch (error) {
      console.error("Join conversation error:", error);

      callback?.({
        success: false,
        message: "Unable to join conversation",
      });
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.user.id);
  });
});

// Error handling
app.use((err, req, res, next) => {
  const errorStatus = err.status || 500;
  const errorMessage = err.message || "Internal Server Error";
  console.log(err);
  return res.status(errorStatus).json({ success: false, error: errorMessage });
});

// app.listen(PORT, () => {
//   console.log(`Server runnning on http://localhost:${PORT}/`);
//   connectDB(DB_URI);
// });



// Start server
const startServer = async () => {
  try {
    await connectDB(DB_URI);

    server.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}/`);
      console.log("Socket.IO server is ready");
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();