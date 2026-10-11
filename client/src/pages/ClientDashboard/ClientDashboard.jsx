import React from "react";
import "./ClientDashboard.scss";
import { useNavigate } from "react-router-dom";

const ClientDashboard = () => {

  const navigate = useNavigate();

  return (
    <div className="client-dashboard">

      {/* Header */}
      <div className="client-header">
        <div>
          <h1>Client Dashboard</h1>
          <p>
            Welcome Client! Manage your projects, freelancers and orders
            from here.
          </p>
        </div>

          <div className="client-header-actions">
          <button
            className="my-profile-btn"
            onClick={() => navigate("/client-profile")}
          >
            My Profile
          </button>

          <button className="post-project-btn">
            + Post a Project
          </button>
        </div>

        {/* <button className="post-project-btn">
          + Post a Project
        </button> */}
      </div>

      {/* Dashboard Content */}
      <div className="client-content">

        <h2>Quick Actions</h2>

        <div className="client-cards">

          {/* Post Projects */}
          <div className="client-card">
            <div className="card-icon">📝</div>

            <div className="card-content">
              <h3>Post Projects</h3>
              <p>
                Create and publish new projects to find suitable
                freelancers.
              </p>

              <button>Post Project</button>
            </div>
          </div>

          {/* Find Freelancers */}
          <div className="client-card">
            <div className="card-icon">👥</div>

            <div className="card-content">
              <h3>Find Freelancers</h3>
              <p>
                Browse freelancers and find the right person for
                your project.
              </p>

              <button>Find Freelancers</button>
            </div>
          </div>

          {/* Manage Orders */}
          <div className="client-card">
            <div className="card-icon">📦</div>

            <div className="card-content">
              <h3>Manage Orders</h3>
              <p>
                Track your active and completed orders in one place.
              </p>

              <button>View Orders</button>
            </div>
          </div>

          {/* Messages */}
          <div className="client-card">
            <div className="card-icon">💬</div>

            <div className="card-content">
              <h3>Messages</h3>
              <p>
                Communicate with freelancers about your projects
                and orders.
              </p>

              <button>View Messages</button>
            </div>
          </div>

          {/* Reviews */}
          <div className="client-card">
            <div className="card-icon">⭐</div>

            <div className="card-content">
              <h3>Reviews</h3>
              <p>
                Review completed orders and share your experience.
              </p>

              <button>View Reviews</button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default ClientDashboard;