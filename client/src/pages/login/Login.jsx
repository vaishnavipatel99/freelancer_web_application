// import React, { useState } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import "./Login.scss";
// import request from "../../utils/request.utils";

// const Login = () => {
//   const navigate = useNavigate();
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState(null);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const res = await request.post("/auth/login", { username, password });

//       localStorage.setItem("currentUser", JSON.stringify(res.data.data.user));
//       navigate("/");
//     } catch (err) {
//       setError(err.response.data.error);
//     }
//   };

//   return (
//     <div className="login">
//       <div className="container">
//         <form onSubmit={handleSubmit}>
//           <h1>Sign in</h1>
//           <label htmlFor="">Username</label>
//           <input
//             name="username"
//             type="text"
//             placeholder="johndoe"
//             onChange={(e) => setUsername(e.target.value)}
//           />

//           <label htmlFor="">Password</label>
//           <input
//             name="password"
//             type="password"
//             onChange={(e) => setPassword(e.target.value)}
//           />
//           <button type="submit">Login</button>
//           {error && error}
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
import "./Login.scss";
import request from "../../utils/request.utils";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Client");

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

      console.log("Login response:", res.data);

      // Store user information
      localStorage.setItem(
        "currentUser",
        JSON.stringify(res.data.data.user)
      );

      // Store JWT token
      localStorage.setItem(
        "token",
        res.data.data.token
      );

      // Store role
      localStorage.setItem("role", role);

    
      // Redirect according to role
      if (role === "Client") {
        navigate("/client-dashboard");
      } else if (role === "Freelancer") {
        navigate("/freelancer-dashboard");
      } else if (role === "Admin") {
        navigate("/admin-dashboard");
      }


      // navigate("/");
    } catch (err) {
      console.error("Login error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <div className="container">
        <form onSubmit={handleSubmit}>
          <h1>Sign in</h1>

          <label>Email</label>
          <input
            name="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            name="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <label>Login As</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="Client">Client</option>
            <option value="Freelancer">Freelancer</option>
            <option value="Admin">Admin</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

          {error && (
            <p className="error">
              {error}
            </p>
          )}
        </form>

        <div className="signup">
          <span>New to Fiverr?</span>

          <Link
            style={{
              marginLeft: "5px",
              textDecoration: "underline",
              color: "blue",
            }}
            className="link"
            to="/register"
          >
            Register
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
