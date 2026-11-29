
const express = require("express");

const {
  submitProposal,
  getMyProposals,
  getMyProjectProposal,
  getProjectProposalsForClient,
  acceptProposal,
  rejectProposal,
} = require("../controllers/proposalController");

const isAuth = require("../middleware/jwt");
const isRole = require("../middleware/middleware-role");

const router = express.Router();

// Freelancer submits a proposal for a project
router.post(
  "/:projectId",
  isAuth,
  isRole("Freelancer"),
  submitProposal
);

// Freelancer views their submitted proposals
router.get(
  "/my-proposals",
  isAuth,
  isRole("Freelancer"),
  getMyProposals
);

// Freelancer checks their proposal for a specific project
router.get(
  "/project/:projectId",
  isAuth,
  isRole("Freelancer"),
  getMyProjectProposal
);

// Client views proposals submitted for their own project
router.get(
  "/client/project/:projectId",
  isAuth,
  isRole("Client"),
  getProjectProposalsForClient
);

// Client accepts a proposal
router.patch(
  "/:proposalId/accept",
  isAuth,
  isRole("Client"),
  acceptProposal
);

// Client rejects a proposal
router.patch(
  "/:proposalId/reject",
  isAuth,
  isRole("Client"),
  rejectProposal
);


module.exports = router;
