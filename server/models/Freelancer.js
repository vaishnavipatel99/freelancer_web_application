const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const FreelancerSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GroupMaster",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    profileImage: {
      type: String,
      default: "",
    },

    phone: {
      type: String,
      default: "",
    },

    bio: {
      type: String,
      default: "",
    },

    skills: {
      type: [String],
      default: [],
    },

    experience: {
      type: String,
      default: "",
    },

    education: {
      type: String,
      default: "",
    },

    languages: {
      type: [String],
      default: [],
    },

    location: {
      type: String,
      default: "",
    },

    portfolio: [
      {
        title: {
          type: String,
          trim: true,
          default: "",
        },
        description: {
          type: String,
          trim: true,
          default: "",
        },
        projectUrl: {
          type: String,
          trim: true,
          default: "",
        },
        imageUrl: {
          type: String,
          trim: true,
          default: "",
        },
      },
    ],
    
    status: {
      type: String,
      enum: ["Active", "Inactive", "Blocked"],
      default: "Active",
    },
    // admin verifcation details
    verificationStatus: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },

    rejectionReason: {
      type: String,
      default: "",
    },

    verifiedAt: {
      type: Date,
      default: null,
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },

  },
  {
    timestamps: true,
  }
);

FreelancerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }

  this.password = await bcrypt.hash(this.password, 10);
  next();
});

FreelancerSchema.methods.isPasswordMatch = async function (password) {
  return await bcrypt.compare(password, this.password);
};

FreelancerSchema.methods.getSignToken = function () {
  return jwt.sign(
    {
      id: this._id,
      role: "Freelancer",
    },
    process.env.JWT_SECRET
  );
};

module.exports = mongoose.model("Freelancer", FreelancerSchema);