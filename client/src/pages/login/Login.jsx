// // import React, { useState } from "react";
// // import { useNavigate, Link } from "react-router-dom";
// // import "./Login.scss";
// // import request from "../../utils/request.utils";

// // const Login = () => {
// //   const navigate = useNavigate();
// //   const [username, setUsername] = useState("");
// //   const [password, setPassword] = useState("");
// //   const [error, setError] = useState(null);

// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     try {
// //       const res = await request.post("/auth/login", { username, password });

// //       localStorage.setItem("currentUser", JSON.stringify(res.data.data.user));
// //       navigate("/");
// //     } catch (err) {
// //       setError(err.response.data.error);
// //     }
// //   };

// //   return (
// //     <div className="login">
// //       <div className="container">
// //         <form onSubmit={handleSubmit}>
// //           <h1>Sign in</h1>
// //           <label htmlFor="">Username</label>
// //           <input
// //             name="username"
// //             type="text"
// //             placeholder="johndoe"
// //             onChange={(e) => setUsername(e.target.value)}
// //           />

// //           <label htmlFor="">Password</label>
// //           <input
// //             name="password"
// //             type="password"
// //             onChange={(e) => setPassword(e.target.value)}
// //           />
// //           <button type="submit">Login</button>
// //           {error && error}
// //         </form>
// //         <div className="signup">
// //           <span>New to Fiverr?</span>
// //           <Link
// //             style={{
// //               marginLeft: "5px",
// //               textDecoration: "underline",
// //               color: "blue",
// //             }}
// //             className="link"
// //             to="/register"
// //           >
// //             Register
// //           </Link>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // export default Login;

// import React, { useState } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import "./Login.scss";
// import request from "../../utils/request.utils";

// const Login = () => {
//   const navigate = useNavigate();

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [role, setRole] = useState("Client");

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     setLoading(true);
//     setError("");

//     try {
//       const res = await request.post("/auth/login", {
//         email,
//         password,
//         role,
//       });

//       console.log("Login response:", res.data);

//       // Store user information
//       localStorage.setItem(
//         "currentUser",
//         JSON.stringify(res.data.data.user)
//       );

//       // Store JWT token
//       localStorage.setItem(
//         "token",
//         res.data.data.token
//       );

//       // Store role
//       localStorage.setItem("role", role);

    
//       // Redirect according to role
//       if (role === "Client") {
//         navigate("/client-dashboard");
//       } else if (role === "Freelancer") {
//         navigate("/freelancer-dashboard");
//       } else if (role === "Admin") {
//         navigate("/admin-dashboard");
//       }


//       // navigate("/");
//     } catch (err) {
//       console.error("Login error:", err);

//       setError(
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         "Login failed. Please check your credentials."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="login">
//       <div className="container">
//         <form onSubmit={handleSubmit}>
//           <h1>Sign in</h1>

//           <label>Email</label>
//           <input
//             name="email"
//             type="email"
//             placeholder="you@example.com"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             required
//           />

//           <label>Password</label>
//           <input
//             name="password"
//             type="password"
//             placeholder="Enter your password"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             required
//           />

//           <label>Login As</label>
//           <select
//             value={role}
//             onChange={(e) => setRole(e.target.value)}
//           >
//             <option value="Client">Client</option>
//             <option value="Freelancer">Freelancer</option>
//             <option value="Admin">Admin</option>
//           </select>

//           <button type="submit" disabled={loading}>
//             {loading ? "Logging in..." : "Login"}
//           </button>

//           {error && (
//             <p className="error">
//               {error}
//             </p>
//           )}
//         </form>

//         <div className="signup">
//           <span>New to Fiverr?</span>

//           <Link
//             style={{
//               marginLeft: "5px",
//               textDecoration: "underline",
//               color: "blue",
//             }}
//             className="link"
//             to="/register"
//           >
//             Register
//           </Link>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Login;

import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { FaFacebook } from "react-icons/fa";
import { FiMail, FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import "./Login.scss";
import request from "../../utils/request.utils";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Client");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await request.post("/auth/login", {
        email,
        password,
        role,
      });

      // const user = res.data?.data?.user;
      // const token = res.data?.data?.token;

      // if (!user || !token) {
      //   throw new Error("The server did not return a valid user and token.");
      // }

      // // Keep the existing storage keys used by your application.
      // localStorage.setItem("currentUser", JSON.stringify(user));
      // localStorage.setItem("token", token);
      // localStorage.setItem("role", role);


      
      const apiUser = res.data?.data?.user;
      const token = res.data?.data?.token;

      if (!apiUser || !token) {
        throw new Error("The server did not return a valid user and token.");
      }

      // Ensure the selected role is available in currentUser.
      const user = {
        ...apiUser,
        role: apiUser.role || role,
      };

      localStorage.setItem("currentUser", JSON.stringify(user));
      localStorage.setItem("token", token);
      localStorage.setItem("role", user.role);


      if (role === "Client") {
        navigate("/client-dashboard");
      } else if (role === "Freelancer") {
        navigate("/freelancer-dashboard");
      } else if (role === "Admin") {
        navigate("/admin-dashboard");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider) => {
    setError(
      `${provider} login is not connected yet. Please use email and password.`
    );
  };

  return (
    <div className="login">
      {/* Left promotional panel */}
      <aside className="login-promo">
        <Link to="/" className="login-logo">
          fiverr<span>.</span>
        </Link>

        <div className="login-promo-content">
          <p className="login-eyebrow">
            ✦ &nbsp; WHERE GREAT WORK BEGINS
          </p>

          <h1>
            Welcome back.
            <br />
            Your next chapter <span>starts here.</span>
          </h1>

          <p className="login-description">
            Connect with talented people, discover new opportunities,
            and turn your ideas into work that matters.
          </p>

          <img
            className="login-promo-image"
            src="/img/workspace.jpg"
            alt="Professional working on a laptop"
          />

          <ul className="login-benefits">
            <li>
              <span className="benefit-check">✓</span>
              Find the right talent for your vision
            </li>
            <li>
              <span className="benefit-check">✓</span>
              Turn your skills into new opportunities
            </li>
            <li>
              <span className="benefit-check">✓</span>
              Build connections that go further
            </li>
          </ul>
        </div>

        <div className="login-promo-footer">
          <span>♧</span>
          Your next opportunity starts with a secure account.
        </div>
      </aside>

      {/* Right login panel */}
      <main className="login-main">
        <div className="login-top">
          <span>Don't have an account?</span>
          <Link to="/register" className="login-register-button">
            Join Fiverr <span>→</span>
          </Link>
        </div>

        <div className="login-form-wrapper">
          <div className="login-heading">
            <span className="login-heading-eyebrow">
              WELCOME BACK
            </span>
            <h2>Sign in to your account</h2>
            <p>Enter your details to continue your journey.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email">Email address</label>
            <div className="login-input-wrapper">
              <FiMail className="login-input-icon" />
              <input
                id="login-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label htmlFor="login-password">Password</label>
            <div className="login-input-wrapper">
              <FiLock className="login-input-icon" />
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            <label htmlFor="login-role">Login as</label>
            <select
              id="login-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="Client">Client</option>
              <option value="Freelancer">Freelancer</option>
              <option value="Admin">Admin</option>
            </select>

            <div className="login-options">
              <label className="remember-option">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </label>

              <Link to="/forgot-password" className="forgot-link">
                Forgot password?
              </Link>
            </div>

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in →"}
            </button>
          </form>

          <div className="login-divider">
            <span />
            <p>Or continue with</p>
            <span />
          </div>

          <div className="social-login">
            <button
              type="button"
              className="social-button"
              onClick={() => handleSocialLogin("Google")}
            >
              <FcGoogle size={20} />
              <span>Google</span>
            </button>

            <button
              type="button"
              className="social-button"
              onClick={() => handleSocialLogin("Facebook")}
            >
              <FaFacebook size={20} color="#1877F2" />
              <span>Facebook</span>
            </button>
          </div>

          <p className="login-bottom-text">
            New to Fiverr?
            <Link to="/register"> Create an account</Link>
          </p>
        </div>

        <div className="login-copyright">
          © 2026 Fiverr. All rights reserved.
        </div>
      </main>
    </div>
  );
};

export default Login;
