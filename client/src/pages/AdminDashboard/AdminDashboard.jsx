import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUsers,
  FiBriefcase,
  FiFolder,
  FiTool,
  FiPackage,
} from "react-icons/fi";

import "./AdminDashboard.scss";

const AdminDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>
            Welcome Admin! Manage your freelancing platform from here.
          </p>
        </div>
      </div>

      <div className="admin-content">
        <h2>Admin Features</h2>

        <div className="admin-cards">
          <div
            className="admin-card"
            onClick={() => navigate("/admin/clients")}
            style={{ cursor: "pointer" }}
          >
            <div className="card-icon">
              <FiUsers />
            </div>
            <div>
              <h3>Manage Clients</h3>
              <p>View and manage registered clients.</p>
            </div>
          </div>

          <div
            className="admin-card"
            onClick={() => navigate("/admin/freelancers")}
            style={{ cursor: "pointer" }}
          >
            <div className="card-icon">
              <FiBriefcase />
            </div>
            <div>
              <h3>Manage Freelancers</h3>
              <p>View and manage freelancers.</p>
            </div>
          </div>

          <div
            className="admin-card"
            onClick={() => navigate("/admin/categories")}
            style={{ cursor: "pointer" }}
          >
            <div className="card-icon">
              <FiFolder />
            </div>
            <div>
              <h3>Manage Categories</h3>
              <p>Add, update and remove categories.</p>
            </div>
          </div>

          <div
            className="admin-card"
            onClick={() => navigate("/admin/services")}
            style={{ cursor: "pointer" }}
          >
            <div className="card-icon">
              <FiTool />
            </div>
            <div>
              <h3>Manage Services</h3>
              <p>
                Review freelancer services, view details, and remove
                inappropriate listings.
              </p>
            </div>
          </div>

          {/* <div className="admin-card">
            <div className="card-icon">
              <FiPackage />
            </div>
            <div>
              <h3>Manage Orders</h3>
              <p>Monitor and manage all orders.</p>
            </div>
          </div> */}
  
          <div
            className="admin-card"
            onClick={() => navigate("/admin/orders")}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                navigate("/admin/orders");
              }
            }}
            role="button"
            tabIndex={0}
            style={{ cursor: "pointer" }}
          >
            <div className="card-icon">
              <FiPackage />
            </div>

            <div>
              <h3>Manage Orders</h3>
              <p>View and monitor all client orders, freelancers, payments and statuses.</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
