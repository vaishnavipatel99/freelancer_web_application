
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
                <Link to="/marketplace" className="nav-link" onClick={closeMenus}>
                  Find Talent
                </Link>
                {/* <Link to="/gigs" className="nav-link" onClick={closeMenus}>
                  Explore Services
                </Link> */}
                <Link to="/available-projects" className="nav-link" onClick={closeMenus}>
                  Find Work
                </Link>
                <Link to="/how-it-works" className="nav-link" onClick={closeMenus}>
                  How It Works
                </Link>
              </>
            )}

            {/* CLIENT NAVIGATION */}
            {isClient && (
              <>
                <NavDropdown name="hire" label="Hire Talent">
                  <DropdownLink
                    to="/marketplace"
                    description="Search vetted freelancers by skill and rating"
                  >
                    Find Freelancers
                  </DropdownLink>
                  {/* <DropdownLink
                    to="/services"
                    description="Buy ready-to-go service packages"
                  >
                    Browse Services
                  </DropdownLink> */}
                   <ComingSoon description="Explore and purchase freelancer services">
                    Browse Services
                  </ComingSoon>
                  <ComingSoon description="Your shortlisted freelancers">
                    Saved Talent
                  </ComingSoon>
                </NavDropdown>

                <NavDropdown name="manageWork" label="Manage">
                  <DropdownLink
                    to="/orders"
                    description="Track active service orders and deliveries"
                  >
                    My Orders
                  </DropdownLink>
                  <ComingSoon description="Review proposals on your posted jobs">
                    My Posted Projects
                  </ComingSoon>
                </NavDropdown>

                <Link to="/messages" className="nav-link" onClick={closeMenus}>
                  Messages
                </Link>
                <Link to="/how-it-works" className="nav-link" onClick={closeMenus}>
                  How It Works
                </Link>

                <Link to="/post-project" className="nav-cta" onClick={closeMenus}>
                  + Post a Project
                </Link>
              </>
            )}

            {/* FREELANCER NAVIGATION */}
            {isFreelancer && (
              <>
                <NavDropdown name="findWork" label="Find Work">
                  <DropdownLink
                    to="/available-projects"
                    description="Browse open client jobs and submit proposals"
                  >
                    Browse Projects
                  </DropdownLink>
                  <ComingSoon description="Jobs you bookmarked for later">
                    Saved Projects
                  </ComingSoon>
                </NavDropdown>

                <NavDropdown name="myBusiness" label="My Business">
                  <DropdownLink
                    to="/orders"
                    description="Deliver active work and view order history"
                  >
                    My Orders
                  </DropdownLink>
                  <DropdownLink
                    to="/freelancer-services"
                    description="Edit, pause, or promote your service gigs"
                  >
                    My Services
                  </DropdownLink>
                  {/* <DropdownLink
                    to="/earnings"
                    description="Track revenue, pending clearance, and payouts"
                  >
                    Earnings
                  </DropdownLink> */}
                  <ComingSoon description="Track bids sent to client projects">
                    My Proposals
                  </ComingSoon>
                </NavDropdown>

                <Link to="/messages" className="nav-link" onClick={closeMenus}>
                  Messages
                </Link>
                <Link to="/how-it-works" className="nav-link" onClick={closeMenus}>
                  How It Works
                </Link>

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
              <>
                <Link to="/admin-dashboard" className="nav-link" onClick={closeMenus}>
                  Overview
                </Link>

                <NavDropdown name="management" label="Management">
                  <DropdownLink
                    to="/admin/categories"
                    description="Organize marketplace skills and categories"
                  >
                    Categories
                  </DropdownLink>
                     <DropdownLink
                    to="/admin/clients"
                    description="Manage client accounts"
                  >
                    Clients
                  </DropdownLink>

                  <DropdownLink
                    to="/admin/freelancers"
                    description="Manage freelancer accounts"
                  >
                    Freelancers
                  </DropdownLink>
                  <ComingSoon description="Monitor platform orders and escrow">
                    Orders & Escrow
                  </ComingSoon>
                </NavDropdown>

                <ComingSoon description="Resolve client-freelancer disputes">
                  Disputes
                </ComingSoon>
              </>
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

                  {/* {profileOpen && (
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
                  )} */}
                  
                  {profileOpen && (
                    <div className="profile-dropdown">
                      <div className="profile-info">
                        <strong>{currentUser.name || "User"}</strong>
                        <span>{currentUser.email}</span>
                        <small>{currentUser.role || "Member"}</small>
                      </div>

                      <Link to={dashboardPath} className="dropdown-link" onClick={closeMenus}>
                        Dashboard
                      </Link>

                      <Link to={profilePath} className="dropdown-link" onClick={closeMenus}>
                        My Profile
                      </Link>

                      {/* {isFreelancer && (
                        <Link to="/earnings" className="dropdown-link" onClick={closeMenus}>
                          Earnings & Payouts
                        </Link>
                      )} */}

                      {/* {isClient && (
                        <Link to="/billing" className="dropdown-link" onClick={closeMenus}>
                          Billing & Payments
                        </Link>
                      )}

                      <Link to="/settings" className="dropdown-link" onClick={closeMenus}>
                        Account Settings
                      </Link> */}

                      <button type="button" className="logout-btn" onClick={handleLogout}>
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
