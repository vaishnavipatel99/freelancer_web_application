// import React, { useEffect, useState } from "react";
// import { Link, useLocation, useNavigate } from "react-router-dom";

// import "./Navbar.scss";
// import request from "../../utils/request.utils";

// const Navbar = () => {
//   const navigate = useNavigate();
//   const [active, setActive] = useState(false);
//   const [open, setOpen] = useState(false);

//   const { pathname } = useLocation();

//   const isActive = () => {
//     window.scrollY > 0 ? setActive(true) : setActive(false);
//   };

//   useEffect(() => {
//     window.addEventListener("scroll", isActive);
//     return () => {
//       window.removeEventListener("scroll", isActive);
//     };
//   }, []);

//   const handleLogout = async () => {
//     await request.post("/auth/logout");
//     localStorage.removeItem("currentUser");
//     navigate("/");
//   };
//   const currentUser = JSON.parse(localStorage.getItem("currentUser"));

//   return (
//     <div className={active || pathname !== "/" ? "navbar active" : "navbar"}>
//       <div className="container">
//         <div className="logo">
//           <Link className="link" to="/">
//             <span className="text">fiverr</span>
//             <span className="dot">.</span>
//           </Link>
//         </div>
//         <div className="links">
//           <span>Fiverr Buisness</span>
//           <span>Explore</span>
//           <span>English</span>
//           {!currentUser && (
//             <Link className="link" to="login">
//               Sign in
//             </Link>
//           )}
            
//           {!currentUser?.isSeller && <Link className="link" to="/register"><span>Become a Seller</span></Link>}
//           {currentUser && (
//             <div className="user" onClick={() => setOpen(!open)}>
//               <img src={currentUser?.img || "./img/noavatar.png"} alt="" />
//               <span>{currentUser?.username}</span>
//               {open && (
//                 <div className="options">
//                   {currentUser?.isSeller && (
//                     <>
//                       <Link className="link" to="mygigs">
//                         Gigs
//                       </Link>
//                       <Link className="link" to="add">
//                         Add New Gig
//                       </Link>
//                     </>
//                   )}
//                   <Link className="link" to="orders">
//                     Orders
//                   </Link>
//                   <Link className="link" to="messages">
//                     Messages
//                   </Link>
//                   <Link className="link" onClick={handleLogout}>
//                     Logout
//                   </Link>
//                 </div>
//               )}
//             </div>
//           )}
//           {!currentUser && (
//             <Link className="link" to="/register">
//               <button>Join</button>
//             </Link>
//           )}
//         </div>
//       </div>
//       {active ||
//         (pathname !== "/" && (
//           <>
//             <hr />
//             <div className="menu">
//               <span>Test 01</span>
//               <span>Test 02</span>
//             </div>
//           </>
//         ))}
//     </div>
//   );
// };

// export default Navbar;



// import React, { useEffect, useState } from "react";
// import { Link, useLocation, useNavigate } from "react-router-dom";

// import "./Navbar.scss";
// import request from "../../utils/request.utils";

// const Navbar = () => {
//   const navigate = useNavigate();
//   const [active, setActive] = useState(false);
//   const [open, setOpen] = useState(false);

//   const { pathname } = useLocation();

//   const isActive = () => {
//     window.scrollY > 0 ? setActive(true) : setActive(false);
//   };

//   useEffect(() => {
//     window.addEventListener("scroll", isActive);

//     return () => {
//       window.removeEventListener("scroll", isActive);
//     };
//   }, []);

//   const handleLogout = async () => {
//     try {
//       await request.post("/auth/logout");

//       localStorage.removeItem("currentUser");
//       localStorage.removeItem("token");

//       navigate("/");
//     } catch (err) {
//       console.error("Logout error:", err);
//     }
//   };

//   const currentUser = JSON.parse(
//     localStorage.getItem("currentUser")
//   );

//   // Check whether logged-in user is a Freelancer
//   const isFreelancer = currentUser?.role === "Freelancer";

//   return (
//     <div
//       className={
//         active || pathname !== "/"
//           ? "navbar active"
//           : "navbar"
//       }
//     >
//       <div className="container">

//         {/* Logo */}
//         <div className="logo">
//           <Link className="link" to="/">
//             <span className="text">Skillora</span>
//             <span className="dot">.</span>
//           </Link>
//         </div>

//         <div className="links">

//           <span>Fiverr Business</span>
//           <span>Explore</span>
//           <span>English</span>

//           {/* Login */}
//           {!currentUser && (
//             <Link className="link" to="/login">
//               Sign in
//             </Link>
//           )}

//           {/* Become a Seller */}
//           {!currentUser && (
//             <Link className="link" to="/register">
//               <span>Become a Seller</span>
//             </Link>
//           )}

//           {/* Logged in user */}
//           {currentUser && (
//             <div
//               className="user"
//               onClick={() => setOpen(!open)}
//             >

//               {/* Profile Image */}
//               <img
//                 src={
//                   currentUser.profileImage
//                     ? currentUser.profileImage
//                     : "/img/noavatar.png"
//                 }
//                 alt={currentUser.name}
//               />

//               {/* User Name */}
//               <span>{currentUser.name}</span>

//               {/* Dropdown */}
//               {open && (
//                 <div className="options">

//                   {/* User Information */}
//                   <div className="userInfo">
//                     <strong>{currentUser.name}</strong>
//                     <span>{currentUser.email}</span>
//                     <small>{currentUser.role}</small>
//                   </div>

//                   {/* Freelancer Options */}
//                   {isFreelancer && (
//                     <>
//                       <Link
//                         className="link"
//                         to="/mygigs"
//                         onClick={() => setOpen(false)}
//                       >
//                         Gigs
//                       </Link>

//                       <Link
//                         className="link"
//                         to="/add"
//                         onClick={() => setOpen(false)}
//                       >
//                         Add New Gig
//                       </Link>
//                     </>
//                   )}

//                   {/* Common Options */}
//                   <Link
//                     className="link"
//                     to="/orders"
//                     onClick={() => setOpen(false)}
//                   >
//                     Orders
//                   </Link>

//                   <Link
//                     className="link"
//                     to="/messages"
//                     onClick={() => setOpen(false)}
//                   >
//                     Messages
//                   </Link>

//                   <Link
//                     className="link"
//                     onClick={handleLogout}
//                   >
//                     Logout
//                   </Link>

//                 </div>
//               )}
//             </div>
//           )}

//           {/* Join */}
//           {!currentUser && (
//             <Link className="link" to="/register">
//               <button>Join</button>
//             </Link>
//           )}

//         </div>
//       </div>

//       {active ||
//         (pathname !== "/" && (
//           <>
//             <hr />

//             <div className="menu">
//               <span>Test 01</span>
//               <span>Test 02</span>
//             </div>
//           </>
//         ))}
//     </div>
//   );
// };

// export default Navbar;




import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.scss";
import request from "../../utils/request.utils";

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
          to={currentUser ? dashboardPath : "/"}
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
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
