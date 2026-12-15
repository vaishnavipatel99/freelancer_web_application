
const Proposal = require("../models/Proposal");
const Project = require("../models/Project");
const Order = require("../models/Order");
const Notification = require("../models/Notification");
const createError = require("../utils/createError");

// ---------------------------------
// SUBMIT PROPOSAL (Freelancer only)
// ---------------------------------
exports.submitProposal = async (req, res, next) => {
  try {
    const {
      coverLetter,
      proposedBudget,
      deliveryTime,
      relevantExperience,
    } = req.body;

    const projectId = req.params.projectId;
    const freelancerId = req.user.id;

    // Validate required fields
    if (
      !coverLetter?.trim() ||
      proposedBudget == null ||
      deliveryTime == null
    ) {
      return next(
        createError(400, "Please provide all required proposal details")
      );
    }

    if (coverLetter.trim().length < 20) {
      return next(
        createError(400, "Cover letter must contain at least 20 characters")
      );
    }

    if (coverLetter.trim().length > 2000) {
      return next(
        createError(400, "Cover letter cannot exceed 2000 characters")
      );
    }

    if (
      !Number.isFinite(Number(proposedBudget)) ||
      Number(proposedBudget) <= 0
    ) {
      return next(
        createError(400, "Proposed budget must be greater than zero")
      );
    }

    if (
      !Number.isInteger(Number(deliveryTime)) ||
      Number(deliveryTime) <= 0
    ) {
      return next(
        createError(400, "Delivery time must be a positive number of days")
      );
    }

    if (
      relevantExperience &&
      relevantExperience.trim().length > 1000
    ) {
      return next(
        createError(400, "Relevant experience cannot exceed 1000 characters")
      );
    }

    // Check whether project exists and is open
    const project = await Project.findById(projectId);

    if (!project) {
      return next(createError(404, "Project not found"));
    }

    if (project.status !== "Open") {
      return next(
        createError(400, "You can only submit proposals for open projects")
      );
    }

    // Check duplicate proposal
    const existingProposal = await Proposal.findOne({
      projectId,
      freelancerId,
    });

    if (existingProposal) {
      return next(
        createError(409, "You have already submitted a proposal for this project")
      );
    }

    // Create proposal
    const proposal = await Proposal.create({
      projectId,
      freelancerId,
      coverLetter: coverLetter.trim(),
      proposedBudget: Number(proposedBudget),
      deliveryTime: Number(deliveryTime),
      relevantExperience: relevantExperience?.trim() || "",
    });

    // Notify the client about the new proposal
    try {
      await Notification.create({
        recipientType: "CLIENT",
        recipientId: project.clientId,
        type: "NEW_PROPOSAL_RECEIVED",
        title: "New Proposal Received",
        message: `A freelancer has submitted a proposal for your project "${project.title}".`,
        relatedId: project._id,
      });
    } catch (notificationError) {
      console.error(
        "New proposal notification error:",
        notificationError.message
      );
    }

    res.status(201).json({
      success: true,
      message: "Proposal submitted successfully",
      data: proposal,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return next(createError(400, "Invalid project ID"));
    }

    // Handle duplicate submission if simultaneous requests occur
    if (err.code === 11000) {
      return next(
        createError(409, "You have already submitted a proposal for this project")
      );
    }

    next(err);
  }
};

// ---------------------------------
// GET MY PROPOSALS (Freelancer only)
// ---------------------------------
exports.getMyProposals = async (req, res, next) => {
  try {
    const proposals = await Proposal.find({
      freelancerId: req.user.id,
    })
      .populate({
        path: "projectId",
        select: "title budget deadline status categoryId",
        populate: {
          path: "categoryId",
          select: "categoryName",
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: proposals.length,
      data: proposals,
    });
  } catch (err) {
    next(err);
  }
};


// ---------------------------------
// GET MY PROPOSAL FOR A PROJECT
// (Freelancer only)
// ---------------------------------
exports.getMyProjectProposal = async (req, res, next) => {
  try {
    const proposal = await Proposal.findOne({
      projectId: req.params.projectId,
      freelancerId: req.user.id,
    });

    res.status(200).json({
      success: true,
      exists: !!proposal,
      data: proposal,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return next(createError(400, "Invalid project ID"));
    }

    next(err);
  }
};


// ---------------------------------
// GET PROPOSALS FOR A CLIENT'S PROJECT
// (Client only)
// ---------------------------------
exports.getProjectProposalsForClient = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    // Check whether the project belongs to the logged-in client
    const project = await Project.findOne({
      _id: projectId,
      clientId: req.user.id,
    });

    if (!project) {
      return next(
        createError(404, "Project not found or you are not authorized to view it")
      );
    }

    // Get all proposals submitted for this project
    const proposals = await Proposal.find({ projectId })
      .populate({
        path: "freelancerId",
        select:
          "name email profileImage bio skills experience education languages location portfolio",
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: proposals.length,
      data: proposals,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return next(createError(400, "Invalid project ID"));
    }

    next(err);
  }
};


// ---------------------------------
// ACCEPT PROPOSAL (Client only)
// ---------------------------------
exports.acceptProposal = async (req, res, next) => {
  let projectId;
  let projectLocked = false;
  let createdOrder = null;

  try {
    const { proposalId } = req.params;

    // Find the proposal
    const proposal = await Proposal.findById(proposalId);

    if (!proposal) {
      return next(createError(404, "Proposal not found"));
    }

    projectId = proposal.projectId;

    // Check project ownership
    const project = await Project.findOne({
      _id: projectId,
      clientId: req.user.id,
      status: "Open",
    });

    if (!project) {
      return next(
        createError(404, "Project not found, already assigned, or unauthorized")
      );
    }

    if (proposal.status !== "Pending") {
      return next(createError(400, "This proposal is no longer pending"));
    }

    // Atomically reserve the project so only one proposal can be accepted
    const lockedProject = await Project.findOneAndUpdate(
      {
        _id: projectId,
        clientId: req.user.id,
        status: "Open",
      },
      {
        $set: { status: "In Progress" },
      },
      { new: true }
    );

    if (!lockedProject) {
      return next(
        createError(409, "Another proposal has already been accepted")
      );
    }

    projectLocked = true;

    // Calculate delivery date from proposed delivery days
    const deliveryDate = new Date();
    deliveryDate.setDate(
      deliveryDate.getDate() + proposal.deliveryTime
    );

    // Create an order from the accepted proposal
    createdOrder = await Order.create({
      clientId: req.user.id,
      freelancerId: proposal.freelancerId,
      projectId: project._id,
      serviceId: null,
      amount: proposal.proposedBudget,
      requirements: [
        `Project: ${project.title}`,
        project.description,
        `Freelancer proposal: ${proposal.coverLetter}`,
      ],
      status: "Pending Payment",
      orderDate: new Date(),
      deliveryDate,
    });

    // Mark selected proposal as Accepted
    const accepted = await Proposal.findOneAndUpdate(
      {
        _id: proposal._id,
        status: "Pending",
      },
      {
        $set: { status: "Accepted" },
      },
      { new: true }
    );

    if (!accepted) {
      throw new Error("Proposal status could not be updated");
    }

    // Reject all other pending proposals for this project
    const rejectedProposals = await Proposal.find({
      projectId,
      _id: { $ne: proposal._id },
      status: "Pending",
    }).select("freelancerId");

    await Proposal.updateMany(
      {
        projectId,
        _id: { $ne: proposal._id },
        status: "Pending",
      },
      {
        $set: { status: "Rejected" },
      }
    );

    // Notify the accepted freelancer
    await Notification.create({
      recipientType: "FREELANCER",
      recipientId: proposal.freelancerId,
      type: "PROPOSAL_ACCEPTED",
      title: "Proposal Accepted",
      message: `Your proposal for "${project.title}" has been accepted. Please wait for the client to complete payment.`,
      relatedId: createdOrder._id,
    });

    // Notify rejected freelancers
    const rejectedIds = [
      ...new Set(
        rejectedProposals.map((item) => item.freelancerId.toString())
      ),
    ];

    if (rejectedIds.length > 0) {
      await Notification.insertMany(
        rejectedIds.map((freelancerId) => ({
          recipientType: "FREELANCER",
          recipientId: freelancerId,
          type: "PROPOSAL_REJECTED",
          title: "Proposal Not Selected",
          message: `The client selected another freelancer for "${project.title}".`,
          relatedId: project._id,
        }))
      );
    }

    res.status(200).json({
      success: true,
      message: "Proposal accepted and order created successfully",
      data: {
        proposal: accepted,
        order: createdOrder,
      },
    });
  } catch (err) {
    // Compensate if order creation or proposal updates fail
    if (createdOrder) {
      await Order.findByIdAndDelete(createdOrder._id).catch(() => { });
    }

    if (projectLocked && projectId) {
      await Project.updateOne(
        {
          _id: projectId,
          clientId: req.user.id,
          status: "In Progress",
        },
        {
          $set: { status: "Open" },
        }
      ).catch(() => { });
    }

    if (err.name === "CastError") {
      return next(createError(400, "Invalid proposal ID"));
    }

    next(err);
  }
};



// ---------------------------------
// REJECT PROPOSAL (Client only)
// ---------------------------------
exports.rejectProposal = async (req, res, next) => {
  try {
    const { proposalId } = req.params;

    const proposal = await Proposal.findById(proposalId);

    if (!proposal) {
      return next(createError(404, "Proposal not found"));
    }

    // Check that the project belongs to this client
    const project = await Project.findOne({
      _id: proposal.projectId,
      clientId: req.user.id,
    });

    if (!project) {
      return next(
        createError(404, "Project not found or unauthorized")
      );
    }

    if (project.status !== "Open") {
      return next(
        createError(400, "Proposals cannot be rejected after the project is assigned")
      );
    }

    if (proposal.status !== "Pending") {
      return next(
        createError(400, "This proposal is no longer pending")
      );
    }

    // Update proposal status
    const rejected = await Proposal.findOneAndUpdate(
      {
        _id: proposalId,
        status: "Pending",
      },
      {
        $set: { status: "Rejected" },
      },
      { new: true }
    );

    if (!rejected) {
      return next(
        createError(409, "This proposal has already been processed")
      );
    }

    // Notify freelancer
    await Notification.create({
      recipientType: "FREELANCER",
      recipientId: proposal.freelancerId,
      type: "PROPOSAL_REJECTED",
      title: "Proposal Not Selected",
      message: `Your proposal for "${project.title}" was not selected by the client.`,
      relatedId: project._id,
    });

    res.status(200).json({
      success: true,
      message: "Proposal rejected successfully",
      data: rejected,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return next(createError(400, "Invalid proposal ID"));
    }

    next(err);
  }
};

