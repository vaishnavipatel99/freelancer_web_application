import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUser,
  FiPlus,
  FiBriefcase,
  FiClipboard,
  FiPackage,
  FiMessageCircle,
  FiStar,
} from "react-icons/fi";

import "./FreelancerDashboard.scss";

const FreelancerDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="freelancer-dashboard">

      {/* Header */}
      <div className="freelancer-header">
        <div>
          <h1>Freelancer Dashboard</h1>
          <p>
            Welcome Freelancer! Manage your services, projects,
            orders and clients from here.
          </p>
        </div>

        <div className="freelancer-header-actions">
          <button
            type="button"
            className="my-profile-btn"
            onClick={() => navigate("/freelancer-profile")}
          >
            <FiUser />
            My Profile
          </button>

          <button
            type="button"
            className="create-service-btn"
            onClick={() => navigate("/freelancer-services")}
          >
            <FiPlus />
            Create Service
          </button>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="freelancer-content">
        <h2>Quick Actions</h2>

        <div className="freelancer-cards">

          {/* My Services */}
          <div className="freelancer-card">
            <div className="card-icon">
              <FiBriefcase />
            </div>

            <div className="card-content">
              <h3>My Services</h3>
              <p>
                Create, edit and manage the services you offer
                to clients.
              </p>

              <button
                type="button"
                onClick={() => navigate("/freelancer-services")}
              >
                Manage Services
              </button>
            </div>
          </div>

          {/* View Projects */}
          <div className="freelancer-card">
            <div className="card-icon">
              <FiClipboard />
            </div>

            <div className="card-content">
              <h3>View Projects</h3>
              <p>
                Browse available projects and find opportunities
                that match your skills.
              </p>

              <button
                type="button"
                onClick={() => navigate("/available-projects")}
              >
                View Projects
              </button>
            </div>
          </div>

          {/* My Services
          <div className="freelancer-card">
            <div className="card-icon">
              <FiPackage />
            </div>

            <div className="card-content">
              <h3>Manage Services</h3>
              <p>
                Create, edit and manage the services you offer
                to clients.
              </p>

              <button
                type="button"
                onClick={() => navigate("/orders")}
              >
                View Services
              </button>
            </div>
          </div> */}

          
          {/* My Orders */}
          <div className="freelancer-card">
            <div className="card-icon">
              <FiPackage />
            </div>

            <div className="card-content">
              <h3>My Orders</h3>
              <p>
                View orders assigned to you, check their status,
                and track completed work.
              </p>

              <button
                type="button"
                onClick={() => navigate("/freelancer-orders")}
              >
                View My Orders
              </button>
            </div>
          </div>



          {/* Messages */}
          <div className="freelancer-card">
            <div className="card-icon">
              <FiMessageCircle />
            </div>

            <div className="card-content">
              <h3>Messages</h3>
              <p>
                Communicate with clients about projects and
                ongoing orders.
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
          <div className="freelancer-card">
            <div className="card-icon">
              <FiStar />
            </div>

            <div className="card-content">
              <h3>Reviews</h3>
              <p>
                Check client reviews and monitor your service
                performance.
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

export default FreelancerDashboard;
