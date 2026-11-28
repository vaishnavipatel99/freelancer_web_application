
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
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

  const profilePath = isClient
    ? "/client-profile"
    : isFreelancer
      ? "/freelancer-profile"
      : dashboardPath;

  const closeMenus = () => {
    setProfileOpen(false);
    setMobileOpen(false);
    setActiveDropdown(null);
  };

  const toggleDropdown = (name) => {
    setProfileOpen(false);
    setActiveDropdown((prev) => (prev === name ? null : name));
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);

    handleScroll();
    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    closeMenus();

    try {
      setCurrentUser(
        JSON.parse(localStorage.getItem("currentUser") || "null")
      );
    } catch {
      setCurrentUser(null);
    }
  }, [pathname]);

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
      closeMenus();
      navigate("/login");
    }
  };

  // Reusable dropdown
  const NavDropdown = ({ name, label, children }) => (
    <div className="nav-dropdown-wrapper">
      <button
        type="button"
        className={`nav-dropdown-trigger ${
          activeDropdown === name ? "active" : ""
        }`}
        onClick={() => toggleDropdown(name)}
        aria-expanded={activeDropdown === name}
      >
        {label}
        <span className="nav-chevron">
          {activeDropdown === name ? "▲" : "▼"}
        </span>
      </button>

      {activeDropdown === name && (
        <div className="nav-dropdown-menu">
          {children}
        </div>
      )}
    </div>
  );

  const DropdownLink = ({ to, children, description }) => (
    <Link to={to} className="nav-dropdown-item" onClick={closeMenus}>
      <span className="nav-dropdown-item-title">{children}</span>
      {description && (
        <span className="nav-dropdown-description">{description}</span>
      )}
    </Link>
  );

  const ComingSoon = ({ children, description }) => (
    <div className="nav-dropdown-item disabled">
      <span className="nav-dropdown-item-title">
        {children}
        <span className="coming-soon-badge">Soon</span>
      </span>
      {description && (
        <span className="nav-dropdown-description">{description}</span>
      )}
    </div>
  );

  return (
    <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="navbar-container">

        {/* LOGO */}
        <Link to="/" className="navbar-logo" onClick={closeMenus}>
          Skillora<span>.</span>
        </Link>

        {/* MOBILE TOGGLE */}
        <button
          type="button"
          className={`mobile-menu-btn ${mobileOpen ? "open" : ""}`}
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          <span />
          <span />
          <span />
        </button>

        {/* NAVIGATION */}
        <nav className={`navbar-content ${mobileOpen ? "mobile-open" : ""}`}>
          <div className="navbar-links">

            {/* GUEST NAVIGATION */}
            {!currentUser && (
              <>
                <Link to="/" className="nav-link" onClick={closeMenus}>
                  Explore
                </Link>

                <Link
                  to="/marketplace"
                  className="nav-link"
                  onClick={closeMenus}
                >
                  Find Talent
                </Link>

                <Link
                  to="/login"
                  className="nav-link"
                  onClick={closeMenus}
                >
                  Find Work
                </Link>
              </>
            )}

            {/* CLIENT NAVIGATION */}
            {isClient && (
              <>
                <NavDropdown name="discover" label="Discover">
                  <DropdownLink
                    to="/marketplace"
                    description="Explore freelancers and their profiles"
                  >
                    Find Freelancers
                  </DropdownLink>

                  <DropdownLink
                    to="/marketplace"
                    description="Explore available talent"
                  >
                    Browse Categories
                  </DropdownLink>

                  <ComingSoon description="Your bookmarked freelancers">
                    Saved Talent
                  </ComingSoon>
                </NavDropdown>

                <NavDropdown name="manageWork" label="Manage Work">
                  <ComingSoon description="Manage the projects you posted">
                    My Projects
                  </ComingSoon>

                  <DropdownLink
                    to="/orders"
                    description="Track your active orders"
                  >
                    My Orders
                  </DropdownLink>
                </NavDropdown>

                <Link
                  to="/post-project"
                  className="nav-cta"
                  onClick={closeMenus}
                >
                  + Post a Project
                </Link>
              </>
            )}

            {/* FREELANCER NAVIGATION */}
            {isFreelancer && (
              <>
                <NavDropdown name="findWork" label="Find Work">
                  <ComingSoon description="Discover projects posted by clients">
                    Browse Projects
                  </ComingSoon>

                  <ComingSoon description="Keep track of saved opportunities">
                    Saved Projects
                  </ComingSoon>
                </NavDropdown>

                <NavDropdown name="myBusiness" label="My Business">
                  <DropdownLink
                    to="/freelancer-services"
                    description="Manage your freelance services"
                  >
                    My Services
                  </DropdownLink>

                  <ComingSoon description="Track proposals submitted to clients">
                    My Proposals
                  </ComingSoon>

                  <DropdownLink
                    to="/orders"
                    description="Manage current and completed orders"
                  >
                    My Orders
                  </DropdownLink>
                </NavDropdown>

                <Link
                  to="/freelancer-services"
                  className="nav-cta"
                  onClick={closeMenus}
                >
                  + Create a Service
                </Link>
              </>
            )}

            {/* ADMIN NAVIGATION */}
            {isAdmin && (
              <NavDropdown name="management" label="Management">
                <DropdownLink
                  to="/admin/categories"
                  description="Create and manage categories"
                >
                  Manage Categories
                </DropdownLink>

                <ComingSoon>Manage Users</ComingSoon>
                <ComingSoon>Manage Projects</ComingSoon>
                <ComingSoon>Manage Orders</ComingSoon>
              </NavDropdown>
            )}
          </div>

          {/* RIGHT SIDE ACTIONS */}
          <div className="navbar-actions">
            {!currentUser ? (
              <>
                <Link
                  to="/login"
                  className="signin-link"
                  onClick={closeMenus}
                >
                  Sign In
                </Link>

                <Link
                  to="/register"
                  className="join-btn"
                  onClick={closeMenus}
                >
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
                    onClick={() => {
                      setActiveDropdown(null);
                      setProfileOpen((prev) => !prev);
                    }}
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
                        onClick={closeMenus}
                      >
                        Dashboard
                      </Link>

                      <Link
                        to={profilePath}
                        className="dropdown-link"
                        onClick={closeMenus}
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
        </nav>
      </div>
    </header>
  );
};

export default Navbar;









// import React, { useEffect, useState } from "react";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import "./Navbar.scss";
// import request from "../../utils/request.utils";
// import NotificationBell from "../../components/NotificationBell/NotificationBell";

// const Navbar = () => {
//   const navigate = useNavigate();
//   const { pathname } = useLocation();

//   const [currentUser, setCurrentUser] = useState(() => {
//     try {
//       return JSON.parse(localStorage.getItem("currentUser") || "null");
//     } catch {
//       return null;
//     }
//   });

//   const [profileOpen, setProfileOpen] = useState(false);
//   const [scrolled, setScrolled] = useState(false);

  

  
//   const normalizedRole = String(currentUser?.role || "")
//     .trim()
//     .toLowerCase();

//   const isClient = normalizedRole === "client";
//   const isFreelancer = normalizedRole === "freelancer";
//   const isAdmin = normalizedRole === "admin";

//   const dashboardPathMap = {
//     client: "/client-dashboard",
//     freelancer: "/freelancer-dashboard",
//     admin: "/admin-dashboard",
//   };

//   const dashboardPath = dashboardPathMap[normalizedRole] || "/";

//   const closeProfile = () => setProfileOpen(false);

//   useEffect(() => {
//     const handleScroll = () => setScrolled(window.scrollY > 10);

//     handleScroll();
//     window.addEventListener("scroll", handleScroll);

//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   useEffect(() => {
//     closeProfile();

//     try {
//       setCurrentUser(
//         JSON.parse(localStorage.getItem("currentUser") || "null")
//       );
//     } catch {
//       setCurrentUser(null);
//     }
//   }, [pathname]);

//   // Keep navbar login state synchronized across browser tabs.
//   useEffect(() => {
//     const syncUser = () => {
//       try {
//         setCurrentUser(
//           JSON.parse(localStorage.getItem("currentUser") || "null")
//         );
//       } catch {
//         setCurrentUser(null);
//       }
//     };

//     window.addEventListener("storage", syncUser);
//     return () => window.removeEventListener("storage", syncUser);
//   }, []);

//   const handleLogout = async () => {
//     try {
//       await request.post("/auth/logout");
//     } catch (error) {
//       console.error("Logout failed:", error);
//     } finally {
//       localStorage.removeItem("currentUser");
//       localStorage.removeItem("token");
//       setCurrentUser(null);
//       closeProfile();
//       navigate("/login");
//     }
//   };

//   const profilePath = isClient
//     ? "/client-profile"
//     : isFreelancer
//       ? "/freelancer-profile"
//       : dashboardPath;

//   return (
//     <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
//       <div className="navbar-container">
//         <Link
//           // to={currentUser ? dashboardPath : "/"}
//           to="/"
//           className="navbar-logo"
//           onClick={closeProfile}
//         >
//           Skillora<span>.</span>
//         </Link>

//         <nav className="navbar-content">
//           <div className="navbar-links">
//             {!currentUser ? (
//               <>
//                 <Link to="/" className="nav-link">Home</Link>
//                 <Link to="/login" className="nav-link">Find Work</Link>
//                 <Link to="/login" className="nav-link">Hire Talent</Link>
//               </>
//             ) : (
//               <>
//                 <Link to={dashboardPath} className="nav-link">
//                   Dashboard
//                 </Link>

//                 {isClient && (
//                   <>
//                     <Link to="/client-profile" className="nav-link">
//                       My Profile
//                     </Link>
//                     <Link to="/post-project" className="nav-link">
//                       Post a Project
//                     </Link>
//                     <Link to="/marketplace" className="nav-link">
//                       Find Freelancers
//                     </Link>
//                   </>
//                 )}

//                 {isFreelancer && (
//                   <>
//                     <Link to="/freelancer-profile" className="nav-link">
//                       My Profile
//                     </Link>
//                     <Link to="/freelancer-services" className="nav-link">
//                       Create a Service
//                     </Link>
//                   </>
//                 )}

//                 {isAdmin && (
//                   <Link to="/admin/categories" className="nav-link">
//                     Categories
//                   </Link>
//                 )}

//                 {!isClient && !isFreelancer && !isAdmin && (
//                   <Link to={dashboardPath} className="nav-link">
//                     Home
//                   </Link>
//                 )}
//               </>
//             )}
//           </div>
//           <div className="navbar-actions">
//   {!currentUser ? (
//     <>
//       <Link to="/login" className="signin-link">
//         Sign in
//       </Link>

//       <Link to="/register" className="join-btn">
//         Get Started
//       </Link>
//     </>
//   ) : (
//     <>
//       <NotificationBell />

//       <div className="profile-wrapper">
//         <button
//           type="button"
//           className="profile-button"
//           onClick={() => setProfileOpen(!profileOpen)}
//           aria-expanded={profileOpen}
//         >
//           <img
//             className="profile-avatar"
//             src={currentUser.profileImage || "/img/noavatar.png"}
//             alt=""
//             onError={(event) => {
//               event.currentTarget.onerror = null;
//               event.currentTarget.src = "/img/noavatar.png";
//             }}
//           />

//           <span className="profile-name">
//             {currentUser.name || "My Account"}
//           </span>

//           <span className="dropdown-arrow">
//             {profileOpen ? "▲" : "▼"}
//           </span>
//         </button>

//         {profileOpen && (
//           <div className="profile-dropdown">
//             <div className="profile-info">
//               <strong>{currentUser.name || "User"}</strong>
//               <span>{currentUser.email}</span>
//               <small>{currentUser.role || "Member"}</small>
//             </div>

//             <Link
//               to={dashboardPath}
//               className="dropdown-link"
//               onClick={closeProfile}
//             >
//               Dashboard
//             </Link>

//             <Link
//               to={profilePath}
//               className="dropdown-link"
//               onClick={closeProfile}
//             >
//               My Profile
//             </Link>

//             <button
//               type="button"
//               className="logout-btn"
//               onClick={handleLogout}
//             >
//               Sign Out
//             </button>
//           </div>
//         )}
//       </div>
//     </>
//   )}
// </div>

//           {/* <div className="navbar-actions">
//             {!currentUser ? (
//               <>
//                 <Link to="/login" className="signin-link">
//                   Sign in
//                 </Link>
//                 <Link to="/register" className="join-btn">
//                   Get Started
//                 </Link>
//               </>
//             ) : (
//               <div className="profile-wrapper">
//                 <button
//                   type="button"
//                   className="profile-button"
//                   onClick={() => setProfileOpen(!profileOpen)}
//                   aria-expanded={profileOpen}
//                 >
//                   <img
//                     className="profile-avatar"
//                     src={currentUser.profileImage || "/img/noavatar.png"}
//                     alt=""
//                     onError={(event) => {
//                       event.currentTarget.onerror = null;
//                       event.currentTarget.src = "/img/noavatar.png";
//                     }}
//                   />

//                   <span className="profile-name">
//                     {currentUser.name || "My Account"}
//                   </span>

//                   <span className="dropdown-arrow">
//                     {profileOpen ? "▲" : "▼"}
//                   </span>
//                 </button>

//                 {profileOpen && (
//                   <div className="profile-dropdown">
//                     <div className="profile-info">
//                       <strong>{currentUser.name || "User"}</strong>
//                       <span>{currentUser.email}</span>
//                       <small>{currentUser.role || "Member"}</small>
//                     </div>

//                     <Link
//                       to={dashboardPath}
//                       className="dropdown-link"
//                       onClick={closeProfile}
//                     >
//                       Dashboard
//                     </Link>

//                     <Link
//                       to={profilePath}
//                       className="dropdown-link"
//                       onClick={closeProfile}
//                     >
//                       My Profile
//                     </Link>

//                     <button
//                       type="button"
//                       className="logout-btn"
//                       onClick={handleLogout}
//                     >
//                       Sign Out
//                     </button>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div> */}
//         </nav>
//       </div>
//     </header>
//   );
// };

// export default Navbar;
