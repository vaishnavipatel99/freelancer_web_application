// import React, { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import "./Register.scss";
// import upload from "../../utils/upload.utils";
// import request from "../../utils/request.utils";

// const Register = () => {
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();
//   const [user, setUser] = React.useState({
//     username: "",
//     email: "",
//     img: "",
//     password: "",
//     country: "",
//     phone: "",
//     desc: "",
//     isSeller: false,
//   });
//   const [file, setFile] = React.useState(null);

//   const handleChange = (e) => {
//     setUser({ ...user, [e.target.name]: e.target.value });
//   };

//   const handleSeller = () => {
//     setUser({ ...user, isSeller: !user.isSeller });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     const url = await upload(file);
//     const newUser = { ...user, img: url };
//     await request.post("/auth/register", newUser);
//     setLoading(false);
//     navigate("/login");
//   };

//   return (
//     <div className="register">
//       <form onSubmit={handleSubmit}>
//         <div className="left">
//           <h1>Create a new account</h1>
//           <label htmlFor="">Username</label>
//           <input
//             name="username"
//             type="text"
//             placeholder="johndoe"
//             onChange={handleChange}
//           />
//           <label htmlFor="">Email</label>
//           <input
//             name="email"
//             type="email"
//             placeholder="email"
//             onChange={handleChange}
//           />
//           <label htmlFor="">Password</label>
//           <input name="password" type="password" onChange={handleChange} />
//           <label htmlFor="">Profile Picture</label>
//           <input type="file" onChange={(e) => setFile(e.target.files[0])} />
//           <label htmlFor="">Country</label>
//           <input
//             name="country"
//             type="text"
//             placeholder="Usa"
//             onChange={handleChange}
//           />
//           <button disabled={loading ? true : false} type="submit">
//             {loading ? "Registering..." : "Register"}
//           </button>
//           <div>
//             <span>Already have an account?</span>
//             <Link
//               style={{
//                 marginLeft: "5px",
//                 textDecoration: "underline",
//                 color: "blue",
//               }}
//               className="link"
//               to="/login"
//             >
//               Login
//             </Link>
//           </div>
//         </div>
//         <div className="right">
//           <h1>I want to become a seller</h1>
//           <div className="toggle">
//             <label htmlFor="">Activate the seller account</label>
//             <label className="switch">
//               <input type="checkbox" onChange={handleSeller} />
//               <span className="slider round"></span>
//             </label>
//           </div>
//           <label htmlFor="">Phone Number</label>
//           <input
//             name="phone"
//             type="text"
//             placeholder="+1 234 567 89"
//             onChange={handleChange}
//           />
//           <label htmlFor="">Description</label>
//           <textarea
//             placeholder="A short description of yourself"
//             name="desc"
//             id=""
//             cols="30"
//             rows="10"
//             onChange={handleChange}
//           ></textarea>
//         </div>
//       </form>
//     </div>
//   );
// };

// export default Register;




import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Register.scss";
import upload from "../../utils/upload.utils";
import request from "../../utils/request.utils";

const Register = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);

  const [user, setUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "Client",

    phone: "",
    location: "",

    bio: "",
    skills: "",
    experience: "",
    education: "",
    languages: "",
  });

  const groupIds = {
    Client: "6ac392dadcc608f838c8b95b",
    Freelancer: "6ac392f1dcc608f838c8b95d",
  };

  const handleChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      let imageUrl = "";

      if (file) {
        imageUrl = await upload(file);
      }

      const newUser = {
        groupId: groupIds[user.role],

        name: user.name,
        email: user.email,
        password: user.password,
        role: user.role,

        profileImage: imageUrl,
        phone: user.phone,
        location: user.location,

        bio: user.bio,
        skills: user.skills
          ? user.skills.split(",").map((s) => s.trim())
          : [],

        experience: user.experience,
        education: user.education,

        languages: user.languages
          ? user.languages.split(",").map((l) => l.trim())
          : [],
      };

      console.log(newUser);

      await request.post("/auth/register", newUser);

      navigate("/login");
    } catch (err) {
      console.log(err);
      alert(
        err.response?.data?.message ||
        "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register">
      <form onSubmit={handleSubmit}>

        <div className="left">
          <h1>Create Account</h1>

          <label>Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter name"
            onChange={handleChange}
            required
          />

          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter email"
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            onChange={handleChange}
            required
          />

          <label>Role</label>
          <select
            name="role"
            value={user.role}
            onChange={handleChange}
          >
            <option value="Client">Client</option>
            <option value="Freelancer">Freelancer</option>
          </select>

          <label>Profile Image</label>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
          />

          <label>Phone</label>
          <input
            type="text"
            name="phone"
            onChange={handleChange}
          />

          <label>Location</label>
          <input
            type="text"
            name="location"
            onChange={handleChange}
          />

          <button disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>

          <div>
            <span>Already have an account?</span>

            <Link
              className="link"
              to="/login"
              style={{
                marginLeft: "5px",
                color: "blue",
                textDecoration: "underline",
              }}
            >
              Login
            </Link>
          </div>
        </div>

        {user.role === "Freelancer" && (
          <div className="right">
            <h1>Freelancer Details</h1>

            <label>Bio</label>
            <textarea
              name="bio"
              rows="4"
              onChange={handleChange}
            />

            <label>Skills</label>
            <input
              type="text"
              name="skills"
              placeholder="React, Node, MongoDB"
              onChange={handleChange}
            />

            <label>Experience</label>
            <input
              type="text"
              name="experience"
              onChange={handleChange}
            />

            <label>Education</label>
            <input
              type="text"
              name="education"
              onChange={handleChange}
            />

            <label>Languages</label>
            <input
              type="text"
              name="languages"
              placeholder="English, Hindi"
              onChange={handleChange}
            />
          </div>
        )}

      </form>
    </div>
  );
};

export default Register;
