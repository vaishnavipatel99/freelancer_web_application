import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.scss";
import request from "../../utils/request.utils";
import NotificationBell from "../../components/NotificationBell/NotificationBell";

const Navbar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("currentUser") || "null");
    } catch {
      return null;
    }
  });

  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  

  
  const normalizedRole = String(currentUser?.role || "")
    .trim()
    .toLowerCase();

  const isClient = normalizedRole === "client";
  const isFreelancer = normalizedRole === "freelancer";
  const isAdmin = normalizedRole === "admin";

  const dashboardPathMap = {
    client: "/client-dashboard",
    freelancer: "/freelancer-dashboard",
    admin: "/admin-dashboard",
  };

  const dashboardPath = dashboardPathMap[normalizedRole] || "/";

  const closeProfile = () => setProfileOpen(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);

    handleScroll();
    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    closeProfile();

    try {
      setCurrentUser(
        JSON.parse(localStorage.getItem("currentUser") || "null")
      );
    } catch {
      setCurrentUser(null);
    }
  }, [pathname]);

  // Keep navbar login state synchronized across browser tabs.
  useEffect(() => {
    const syncUser = () => {
      try {
        setCurrentUser(
          JSON.parse(localStorage.getItem("currentUser") || "null")
        );
      } catch {
        setCurrentUser(null);
      }
    };

    window.addEventListener("storage", syncUser);
    return () => window.removeEventListener("storage", syncUser);
  }, []);

  const handleLogout = async () => {
    try {
      await request.post("/auth/logout");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      localStorage.removeItem("currentUser");
      localStorage.removeItem("token");
      setCurrentUser(null);
      closeProfile();
      navigate("/login");
    }
  };

  const profilePath = isClient
    ? "/client-profile"
    : isFreelancer
      ? "/freelancer-profile"
      : dashboardPath;

  return (
    <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="navbar-container">
        <Link
          // to={currentUser ? dashboardPath : "/"}
          to="/"
          className="navbar-logo"
          onClick={closeProfile}
        >
          Skillora<span>.</span>
        </Link>

        <nav className="navbar-content">
          <div className="navbar-links">
            {!currentUser ? (
              <>
                <Link to="/" className="nav-link">Home</Link>
                <Link to="/login" className="nav-link">Find Work</Link>
                <Link to="/login" className="nav-link">Hire Talent</Link>
              </>
            ) : (
              <>
                <Link to={dashboardPath} className="nav-link">
                  Dashboard
                </Link>

                {isClient && (
                  <>
                    <Link to="/client-profile" className="nav-link">
                      My Profile
                    </Link>
                    <Link to="/post-project" className="nav-link">
                      Post a Project
                    </Link>
                    <Link to="/marketplace" className="nav-link">
                      Find Freelancers
                    </Link>
                  </>
                )}

                {isFreelancer && (
                  <>
                    <Link to="/freelancer-profile" className="nav-link">
                      My Profile
                    </Link>
                    <Link to="/freelancer-services" className="nav-link">
                      Create a Service
                    </Link>
                  </>
                )}

                {isAdmin && (
                  <Link to="/admin/categories" className="nav-link">
                    Categories
                  </Link>
                )}

                {!isClient && !isFreelancer && !isAdmin && (
                  <Link to={dashboardPath} className="nav-link">
                    Home
                  </Link>
                )}
              </>
            )}
          </div>
          <div className="navbar-actions">
  {!currentUser ? (
    <>
      <Link to="/login" className="signin-link">
        Sign in
      </Link>

      <Link to="/register" className="join-btn">
        Get Started
      </Link>
    </>
  ) : (
    <>
      <NotificationBell />

      <div className="profile-wrapper">
        <button
          type="button"
          className="profile-button"
          onClick={() => setProfileOpen(!profileOpen)}
          aria-expanded={profileOpen}
        >
          <img
            className="profile-avatar"
            src={currentUser.profileImage || "/img/noavatar.png"}
            alt=""
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = "/img/noavatar.png";
            }}
          />

          <span className="profile-name">
            {currentUser.name || "My Account"}
          </span>

          <span className="dropdown-arrow">
            {profileOpen ? "▲" : "▼"}
          </span>
        </button>

        {profileOpen && (
          <div className="profile-dropdown">
            <div className="profile-info">
              <strong>{currentUser.name || "User"}</strong>
              <span>{currentUser.email}</span>
              <small>{currentUser.role || "Member"}</small>
            </div>

            <Link
              to={dashboardPath}
              className="dropdown-link"
              onClick={closeProfile}
            >
              Dashboard
            </Link>

            <Link
              to={profilePath}
              className="dropdown-link"
              onClick={closeProfile}
            >
              My Profile
            </Link>

            <button
              type="button"
              className="logout-btn"
              onClick={handleLogout}
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </>
  )}
</div>

          {/* <div className="navbar-actions">
            {!currentUser ? (
              <>
                <Link to="/login" className="signin-link">
                  Sign in
                </Link>
                <Link to="/register" className="join-btn">
                  Get Started
                </Link>
              </>
            ) : (
              <div className="profile-wrapper">
                <button
                  type="button"
                  className="profile-button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  aria-expanded={profileOpen}
                >
                  <img
                    className="profile-avatar"
                    src={currentUser.profileImage || "/img/noavatar.png"}
                    alt=""
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = "/img/noavatar.png";
                    }}
                  />

                  <span className="profile-name">
                    {currentUser.name || "My Account"}
                  </span>

                  <span className="dropdown-arrow">
                    {profileOpen ? "▲" : "▼"}
                  </span>
                </button>

                {profileOpen && (
                  <div className="profile-dropdown">
                    <div className="profile-info">
                      <strong>{currentUser.name || "User"}</strong>
                      <span>{currentUser.email}</span>
                      <small>{currentUser.role || "Member"}</small>
                    </div>

                    <Link
                      to={dashboardPath}
                      className="dropdown-link"
                      onClick={closeProfile}
                    >
                      Dashboard
                    </Link>

                    <Link
                      to={profilePath}
                      className="dropdown-link"
                      onClick={closeProfile}
                    >
                      My Profile
                    </Link>

                    <button
                      type="button"
                      className="logout-btn"
                      onClick={handleLogout}
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div> */}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
