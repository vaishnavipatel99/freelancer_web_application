import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUser,
  FiFileText,
  FiUsers,
  FiPackage,
  FiMessageCircle,
  FiStar,
  FiPlus,
  FiFolder,
} from "react-icons/fi";

import "./ClientDashboard.scss";

const ClientDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="client-dashboard">

      {/* Header */}
      <div className="client-header">
        <div className="client-header-info">
          <h1>Client Dashboard</h1>
          <p>
            Welcome Client! Manage your projects, freelancers and orders
            from here.
          </p>
        </div>

        <div className="client-header-actions">
          <button
            type="button"
            className="my-profile-btn"
            onClick={() => navigate("/client-profile")}
          >
            <FiUser />
            My Profile
          </button>
         


          <button
            type="button"
            className="post-project-btn"
            onClick={() => navigate("/post-project")}
          >
            <FiPlus />
            Post a Project
          </button>
        </div>
      </div>

      


      {/* Dashboard Content */}
      <div className="client-content">
        <h2>Quick Actions</h2>

        <div className="client-cards">

          {/* Post Projects */}
          <div className="client-card">
            <div className="card-icon">
              <FiFileText />
            </div>

            <div className="card-content">
              <h3>Post Projects</h3>
              <p>
                Create and publish new projects to find suitable
                freelancers.
              </p>

              <button
                type="button"
                onClick={() => navigate("/post-project")}
              >
                Post Project
              </button>
            </div>
          </div>
          {/* My Projects */}
          <div className="client-card">
            <div className="card-icon">
              <FiFolder />
            </div>

            <div className="card-content">
              <h3>My Projects</h3>
              <p>
                View all your posted projects, update project details,
                and delete projects when needed.
              </p>

              <button
                type="button"
                onClick={() => navigate("/my-projects")}
              >
                Manage Projects
              </button>
            </div>
          </div>

          {/* Find Freelancers */}
          <div className="client-card">
            <div className="card-icon">
              <FiUsers />
            </div>

            <div className="card-content">
              <h3>Find Freelancers</h3>
              <p>
                Browse freelancers and find the right person for
                your project.
              </p>

              <button
                type="button"
                onClick={() => navigate("/marketplace")}
              >
                Find Freelancers
              </button>
            </div>
          </div>

          {/* Manage Orders */}
          <div className="client-card">
            <div className="card-icon">
              <FiPackage />
            </div>

            <div className="card-content">
              <h3>Manage Orders</h3>
              <p>
                Track your active and completed orders in one place.
              </p>

              <button
                type="button"
                onClick={() => navigate("/orders")}
              >
                View Orders
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="client-card">
            <div className="card-icon">
              <FiMessageCircle />
            </div>

            <div className="card-content">
              <h3>Messages</h3>
              <p>
                Communicate with freelancers about your projects
                and orders.
              </p>

              <button
                type="button"
                onClick={() => navigate("/messages")}
              >
                View Messages
              </button>
            </div>
          </div>

          {/* Reviews */}
          <div className="client-card">
            <div className="card-icon">
              <FiStar />
            </div>

            <div className="card-content">
              <h3>Reviews</h3>
              <p>
                Review completed orders and share your experience.
              </p>

              <button
                type="button"
                onClick={() => navigate("/orders")}
              >
                View Orders
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
