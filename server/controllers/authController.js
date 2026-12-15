// const Client = require("../models/client.model");
// const Freelancer = require("../models/freelancer.model");
// const Admin = require("../models/admin.model");
const Admin = require("../models/Admin");
const Client = require("../models/Client");
const Freelancer = require("../models/Freelancer");
// const Service = require("../models/Service");
// const Order = require("../models/Order");
const createError = require("../utils/createError");
const createNotification = require("../utils/createNotification");

// Send notification to all active admins
const notifyAdmins = async ({ type, title, message, relatedId }) => {
  try {
    const admins = await Admin.find({ status: "Active" }).select("_id");

    await Promise.all(
      admins.map((admin) =>
        createNotification({
          recipientType: "ADMIN",
          recipientId: admin._id,
          type,
          title,
          message,
          relatedId: relatedId || null,
        })
      )
    );
  } catch (error) {
    console.error("Admin notification error:", error.message);
  }
};

const sendToken = (user, res, statusCode) => {
  const token = user.getSignToken();

  user.password = undefined;

  const options = {
    expires: new Date(
      Date.now() +
      process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
  };

  res
    .status(statusCode)
    .cookie("token", token, options)
    .json({
      success: true,
      data: {
        token,
        user,
      },
    });
};

// exports.register = async (req, res, next) => {
//   try {
//     const {
//       name,
//       email,
//       password,
//       role,
//       phone,
//       location,
//       bio,
//       skills,
//       experience,
//       education,
//       languages,
//       profileImage,
//       groupId,
//     } = req.body;

//     if (!name || !email || !password || !role) {
//       return next(
//         createError(400, "Name, email, password and role are required")
//       );
//     }

//     if (!["Client", "Freelancer", "Admin"].includes(role)) {
//       return next(
//         createError(400, "Role must be Client, Freelancer or Admin")
//       );
//     }

//     let user;

//     if (role === "Client") {
//       user = await Client.create({
//         groupId,
//         name,
//         email,
//         password,
//         profileImage,
//         phone,
//         location,
//       });
//     }

//     await notifyAdmins({
//       type: "NEW_CLIENT_REGISTERED",
//       title: "New Client Registered",
//       message: `${user.name} has registered as a new client.`,
//       relatedId: user._id,
//     });

//     if (role === "Freelancer") {
//       user = await Freelancer.create({
//         groupId,
//         name,
//         email,
//         password,
//         profileImage,
//         phone,
//         bio,
//         skills,
//         experience,
//         education,
//         languages,
//         location,
//       });
//       await notifyAdmins({
//         type: "NEW_FREELANCER_REGISTERED",
//         title: "New Freelancer Registered",
//         message: `${user.name} has registered as a new freelancer.`,
//         relatedId: user._id,
//       });
//     }




//     // -------------------------
//     // ADMIN
//     // -------------------------
//     if (role === "Admin") {
//       user = await Admin.create({
//         groupId,
//         name,
//         email,
//         password,
//       });
//     }

//     sendToken(user, res, 201);
//   } catch (err) {
//     next(err);
//   }

// };



exports.register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      location,
      bio,
      skills,
      experience,
      education,
      languages,
      profileImage,
      groupId,
    } = req.body;

    if (!name || !email || !password || !role) {
      return next(
        createError(400, "Name, email, password and role are required")
      );
    }

    if (!["Client", "Freelancer", "Admin"].includes(role)) {
      return next(
        createError(400, "Role must be Client, Freelancer or Admin")
      );
    }

    let user;

    // CLIENT REGISTRATION
    if (role === "Client") {
      user = await Client.create({
        groupId,
        name,
        email,
        password,
        profileImage,
        phone,
        location,
      });

      await notifyAdmins({
        type: "NEW_CLIENT_REGISTERED",
        title: "New Client Registered",
        message: `${user.name} has registered as a new client.`,
        relatedId: user._id,
      });

      return sendToken(user, res, 201);
    }

    // FREELANCER REGISTRATION
    if (role === "Freelancer") {
      user = await Freelancer.create({
        groupId,
        name,
        email,
        password,
        profileImage,
        phone,
        bio,
        skills,
        experience,
        education,
        languages,
        location,

        verificationStatus: "Pending",
        status: "Active",
      });

      await notifyAdmins({
        type: "NEW_FREELANCER_REGISTERED",
        title: "New Freelancer Registration",
        message: `${user.name} has registered and is waiting for profile verification.`,
        relatedId: user._id,
      });

      // Do not generate JWT token for pending freelancers
      return res.status(201).json({
        success: true,
        message:
          "Registration successful. Your profile is waiting for admin verification.",
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          verificationStatus: user.verificationStatus,
        },
      });
    }

    // ADMIN REGISTRATION
    if (role === "Admin") {
      user = await Admin.create({
        groupId,
        name,
        email,
        password,
      });

      return sendToken(user, res, 201);
    }

  } catch (err) {
    next(err);
  }
};




// exports.login = async (req, res, next) => {
//   try {
//     const { email, password, role } = req.body;

//     if (!email || !password || !role) {
//       return next(
//         createError(400, "Email, password and role are required")
//       );
//     }

//     let user;

//     if (role === "Client") {
//       user = await Client.findOne({ email });
//     } else if (role === "Freelancer") {
//       user = await Freelancer.findOne({ email });
//     } else if (role === "Admin") {
//       user = await Admin.findOne({ email });
//     } else {
//       return next(createError(400, "Invalid role"));
//     }

//     if (!user) {
//       return next(createError(401, "Invalid email or password"));
//     }

//     if (user.status !== "Active") {
//       return next(createError(403, "Your account is not active"));
//     }

//     const isMatch = await user.isPasswordMatch(password);

//     if (!isMatch) {
//       return next(createError(401, "Invalid email or password"));
//     }

//     sendToken(user, res, 200);
//   } catch (err) {
//     next(err);
//   }
// };




exports.login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return next(
        createError(400, "Email, password and role are required")
      );
    }

    let user;

    if (role === "Client") {
      user = await Client.findOne({ email });
    } 
    else if (role === "Freelancer") {
      user = await Freelancer.findOne({ email });
    } 
    else if (role === "Admin") {
      user = await Admin.findOne({ email });
    } 
    else {
      return next(createError(400, "Invalid role"));
    }

    if (!user) {
      return next(
        createError(401, "Invalid email or password")
      );
    }

    // Check password
    const isMatch = await user.isPasswordMatch(password);

    if (!isMatch) {
      return next(
        createError(401, "Invalid email or password")
      );
    }

    // FREELANCER VERIFICATION CHECK
    if (role === "Freelancer") {

      if (user.verificationStatus === "Pending") {
        return next(
          createError(
            403,
            "Your profile is waiting for admin verification."
          )
        );
      }

      if (user.verificationStatus === "Rejected") {
        return next(
          createError(
            403,
            user.rejectionReason
              ? `Your profile was rejected. Reason: ${user.rejectionReason}`
              : "Your profile verification was rejected."
          )
        );
      }

      if (user.verificationStatus !== "Approved") {
        return next(
          createError(403, "Your profile is not verified.")
        );
      }
    }

    // Check account status
    if (user.status !== "Active") {
      return next(
        createError(403, "Your account is not active")
      );
    }

    // Generate token only after all checks
    sendToken(user, res, 200);

  } catch (err) {
    next(err);
  }
};


exports.logout = async (req, res, next) => {
  return res
    .clearCookie("token", {
      sameSite: "none",
      secure: true,
    })
    .status(200)
    .json({
      success: true,
      data: {
        message: "User has been logged out",
      },
    });
};