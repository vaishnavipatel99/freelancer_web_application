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



import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import "./Navbar.scss";
import request from "../../utils/request.utils";

const Navbar = () => {
  const navigate = useNavigate();
  const [active, setActive] = useState(false);
  const [open, setOpen] = useState(false);

  const { pathname } = useLocation();

  const isActive = () => {
    window.scrollY > 0 ? setActive(true) : setActive(false);
  };

  useEffect(() => {
    window.addEventListener("scroll", isActive);

    return () => {
      window.removeEventListener("scroll", isActive);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await request.post("/auth/logout");

      localStorage.removeItem("currentUser");
      localStorage.removeItem("token");

      navigate("/");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const currentUser = JSON.parse(
    localStorage.getItem("currentUser")
  );

  // Check whether logged-in user is a Freelancer
  const isFreelancer = currentUser?.role === "Freelancer";

  return (
    <div
      className={
        active || pathname !== "/"
          ? "navbar active"
          : "navbar"
      }
    >
      <div className="container">

        {/* Logo */}
        <div className="logo">
          <Link className="link" to="/">
            <span className="text">fiverr</span>
            <span className="dot">.</span>
          </Link>
        </div>

        <div className="links">

          <span>Fiverr Business</span>
          <span>Explore</span>
          <span>English</span>

          {/* Login */}
          {!currentUser && (
            <Link className="link" to="/login">
              Sign in
            </Link>
          )}

          {/* Become a Seller */}
          {!currentUser && (
            <Link className="link" to="/register">
              <span>Become a Seller</span>
            </Link>
          )}

          {/* Logged in user */}
          {currentUser && (
            <div
              className="user"
              onClick={() => setOpen(!open)}
            >

              {/* Profile Image */}
              <img
                src={
                  currentUser.profileImage
                    ? currentUser.profileImage
                    : "/img/noavatar.png"
                }
                alt={currentUser.name}
              />

              {/* User Name */}
              <span>{currentUser.name}</span>

              {/* Dropdown */}
              {open && (
                <div className="options">

                  {/* User Information */}
                  <div className="userInfo">
                    <strong>{currentUser.name}</strong>
                    <span>{currentUser.email}</span>
                    <small>{currentUser.role}</small>
                  </div>

                  {/* Freelancer Options */}
                  {isFreelancer && (
                    <>
                      <Link
                        className="link"
                        to="/mygigs"
                        onClick={() => setOpen(false)}
                      >
                        Gigs
                      </Link>

                      <Link
                        className="link"
                        to="/add"
                        onClick={() => setOpen(false)}
                      >
                        Add New Gig
                      </Link>
                    </>
                  )}

                  {/* Common Options */}
                  <Link
                    className="link"
                    to="/orders"
                    onClick={() => setOpen(false)}
                  >
                    Orders
                  </Link>

                  <Link
                    className="link"
                    to="/messages"
                    onClick={() => setOpen(false)}
                  >
                    Messages
                  </Link>

                  <Link
                    className="link"
                    onClick={handleLogout}
                  >
                    Logout
                  </Link>

                </div>
              )}
            </div>
          )}

          {/* Join */}
          {!currentUser && (
            <Link className="link" to="/register">
              <button>Join</button>
            </Link>
          )}

        </div>
      </div>

      {active ||
        (pathname !== "/" && (
          <>
            <hr />

            <div className="menu">
              <span>Test 01</span>
              <span>Test 02</span>
            </div>
          </>
        ))}
    </div>
  );
};

export default Navbar;
