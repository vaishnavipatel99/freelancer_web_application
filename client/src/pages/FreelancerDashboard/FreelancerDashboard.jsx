import React from "react";
import "./FreelancerDashboard.scss";
import { useNavigate } from "react-router-dom";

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
            className="my-profile-btn"
            onClick={() => navigate("/freelancer-profile")}
          >
            My Profile
          </button>

          <button className="create-service-btn" 
            onClick={() => navigate("/freelancer-services")}
          >
            + Create Service
          </button>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="freelancer-content">

        <h2>Quick Actions</h2>

        <div className="freelancer-cards">

          {/* My Services */}
          <div className="freelancer-card">
            <div className="card-icon">💼</div>

            <div className="card-content">
              <h3>My Services</h3>

              <p>
                Create, edit and manage the services you offer
                to clients.
              </p>

              <button onClick={() => navigate("/freelancer-services")}>
                Manage Services
              </button>
            </div>
          </div>

          {/* View Projects */}
          <div className="freelancer-card">
            <div className="card-icon">📋</div>

            <div className="card-content">
              <h3>View Projects</h3>

              <p>
                Browse available projects and find opportunities
                that match your skills.
              </p>

              <button>
                View Projects
              </button>
            </div>
          </div>

          {/* My Orders */}
          <div className="freelancer-card">
            <div className="card-icon">📦</div>

            <div className="card-content">
              <h3>Manage Orders</h3>

              <p>
                Track your active orders, deliveries and
                completed work.
              </p>

              <button>
                View Orders
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="freelancer-card">
            <div className="card-icon">💬</div>

            <div className="card-content">
              <h3>Messages</h3>

              <p>
                Communicate with clients about projects and
                ongoing orders.
              </p>

              <button>
                View Messages
              </button>
            </div>
          </div>

          {/* Reviews */}
          <div className="freelancer-card">
            <div className="card-icon">⭐</div>

            <div className="card-content">
              <h3>Reviews</h3>

              <p>
                Check client reviews and monitor your service
                performance.
              </p>

              <button>
                View Reviews
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default FreelancerDashboard;