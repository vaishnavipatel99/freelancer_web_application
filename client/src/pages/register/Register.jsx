// // import React, { useState } from "react";
// // import { Link, useNavigate } from "react-router-dom";
// // import "./Register.scss";
// // import upload from "../../utils/upload.utils";
// // import request from "../../utils/request.utils";

// // const Register = () => {
// //   const [loading, setLoading] = useState(false);
// //   const navigate = useNavigate();
// //   const [user, setUser] = React.useState({
// //     username: "",
// //     email: "",
// //     img: "",
// //     password: "",
// //     country: "",
// //     phone: "",
// //     desc: "",
// //     isSeller: false,
// //   });
// //   const [file, setFile] = React.useState(null);

// //   const handleChange = (e) => {
// //     setUser({ ...user, [e.target.name]: e.target.value });
// //   };

// //   const handleSeller = () => {
// //     setUser({ ...user, isSeller: !user.isSeller });
// //   };

// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     setLoading(true);
// //     const url = await upload(file);
// //     const newUser = { ...user, img: url };
// //     await request.post("/auth/register", newUser);
// //     setLoading(false);
// //     navigate("/login");
// //   };

// //   return (
// //     <div className="register">
// //       <form onSubmit={handleSubmit}>
// //         <div className="left">
// //           <h1>Create a new account</h1>
// //           <label htmlFor="">Username</label>
// //           <input
// //             name="username"
// //             type="text"
// //             placeholder="johndoe"
// //             onChange={handleChange}
// //           />
// //           <label htmlFor="">Email</label>
// //           <input
// //             name="email"
// //             type="email"
// //             placeholder="email"
// //             onChange={handleChange}
// //           />
// //           <label htmlFor="">Password</label>
// //           <input name="password" type="password" onChange={handleChange} />
// //           <label htmlFor="">Profile Picture</label>
// //           <input type="file" onChange={(e) => setFile(e.target.files[0])} />
// //           <label htmlFor="">Country</label>
// //           <input
// //             name="country"
// //             type="text"
// //             placeholder="Usa"
// //             onChange={handleChange}
// //           />
// //           <button disabled={loading ? true : false} type="submit">
// //             {loading ? "Registering..." : "Register"}
// //           </button>
// //           <div>
// //             <span>Already have an account?</span>
// //             <Link
// //               style={{
// //                 marginLeft: "5px",
// //                 textDecoration: "underline",
// //                 color: "blue",
// //               }}
// //               className="link"
// //               to="/login"
// //             >
// //               Login
// //             </Link>
// //           </div>
// //         </div>
// //         <div className="right">
// //           <h1>I want to become a seller</h1>
// //           <div className="toggle">
// //             <label htmlFor="">Activate the seller account</label>
// //             <label className="switch">
// //               <input type="checkbox" onChange={handleSeller} />
// //               <span className="slider round"></span>
// //             </label>
// //           </div>
// //           <label htmlFor="">Phone Number</label>
// //           <input
// //             name="phone"
// //             type="text"
// //             placeholder="+1 234 567 89"
// //             onChange={handleChange}
// //           />
// //           <label htmlFor="">Description</label>
// //           <textarea
// //             placeholder="A short description of yourself"
// //             name="desc"
// //             id=""
// //             cols="30"
// //             rows="10"
// //             onChange={handleChange}
// //           ></textarea>
// //         </div>
// //       </form>
// //     </div>
// //   );
// // };

// // export default Register;




// import React, { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import "./Register.scss";
// import upload from "../../utils/upload.utils";
// import request from "../../utils/request.utils";

// const Register = () => {
//   const navigate = useNavigate();

//   const [loading, setLoading] = useState(false);
//   const [file, setFile] = useState(null);

//   const [user, setUser] = useState({
//     name: "",
//     email: "",
//     password: "",
//     role: "Client",

//     phone: "",
//     location: "",

//     bio: "",
//     skills: "",
//     experience: "",
//     education: "",
//     languages: "",
//   });

//   const [errors, setErrors] = useState({});


//   const groupIds = {
//     Client: "6ac392dadcc608f838c8b95b",
//     Freelancer: "6ac392f1dcc608f838c8b95d",
//   };

//   // const handleChange = (e) => {
//   //   setUser({
//   //     ...user,
//   //     [e.target.name]: e.target.value,
//   //   });
//   // };


//     const handleChange = (e) => {
//     const { name, value } = e.target;

//     setUser({
//       ...user,
//       [name]: value,
//     });

//     // Remove error while user is correcting the field
//     setErrors({
//       ...errors,
//       [name]: "",
//     });
//   };

//   // =========================
//   // Validation
//   // =========================

//   const validate = () => {
//     const newErrors = {};

//     // -------------------------
//     // Name
//     // -------------------------

//     const name = user.name.trim();

//    if (!name) {
//       newErrors.name = "Name is required.";
//     } else if (name.length < 2) {
//       newErrors.name = "Name must contain at least 2 characters.";
//     } else if (name.length > 50) {
//       newErrors.name = "Name cannot exceed 50 characters.";
//     } else if (!/^[A-Za-z][A-Za-z ]*$/.test(name)) {
//       newErrors.name =
//         "Name must start with a letter and contain only letters and spaces.";
//     }

//     // -------------------------
//     // Email
//     // -------------------------

//     const email = user.email.trim();

//     if (!email) {
//       newErrors.email = "Email is required.";
//     } else if (email.length > 100) {
//       newErrors.email = "Email cannot exceed 100 characters.";
//     } else if (
//       !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
//     ) {
//       newErrors.email = "Enter a valid email address.";
//     }

//     // -------------------------
//     // Password
//     // -------------------------

//     const password = user.password;

//     if (!password) {
//       newErrors.password = "Password is required.";
//     } else if (password.length < 8) {
//       newErrors.password =
//         "Password must contain at least 8 characters.";
//     } else if (password.length > 64) {
//       newErrors.password =
//         "Password cannot exceed 64 characters.";
//     } else if (!/[A-Z]/.test(password)) {
//       newErrors.password =
//         "Password must contain at least one uppercase letter.";
//     } else if (!/[a-z]/.test(password)) {
//       newErrors.password =
//         "Password must contain at least one lowercase letter.";
//     } else if (!/[0-9]/.test(password)) {
//       newErrors.password =
//         "Password must contain at least one number.";
//     } else if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\]/+=;']/ .test(password)) {
//       newErrors.password =
//         "Password must contain at least one special character.";
//     }

//     // -------------------------
//     // Role
//     // -------------------------

//     if (!["Client", "Freelancer"].includes(user.role)) {
//       newErrors.role = "Please select a valid role.";
//     }

//     // -------------------------
//     // Phone
//     // -------------------------

//     const phone = user.phone.trim();

//     if (!phone) {
//       newErrors.phone = "Phone number is required.";
//     } else if (!/^[6-9]\d{9}$/.test(phone)) {
//       newErrors.phone =
//         "Enter a valid 10-digit Indian mobile number.";
//     }

//     // -------------------------
//     // Location
//     // -------------------------

//     const location = user.location.trim();

//     if (!location) {
//       newErrors.location = "Location is required.";
//     } else if (location.length < 2) {
//       newErrors.location =
//         "Location must contain at least 2 characters.";
//     } else if (location.length > 100) {
//       newErrors.location =
//         "Location cannot exceed 100 characters.";
//     }

//     // =========================
//     // Freelancer Validation
//     // =========================

//     if (user.role === "Freelancer") {
//       // -----------------------
//       // Bio
//       // -----------------------

//       const bio = user.bio.trim();

//       if (!bio) {
//         newErrors.bio = "Bio is required for freelancers.";
//       } else if (bio.length < 20) {
//         newErrors.bio =
//           "Bio must contain at least 20 characters.";
//       } else if (bio.length > 500) {
//         newErrors.bio =
//           "Bio cannot exceed 500 characters.";
//       }

//       // -----------------------
//       // Skills
//       // -----------------------

//       const skills = user.skills
//         .split(",")
//         .map((skill) => skill.trim())
//         .filter(Boolean);

//       if (skills.length === 0) {
//         newErrors.skills =
//           "Please enter at least one skill.";
//       } else if (skills.length > 10) {
//         newErrors.skills =
//           "You can add a maximum of 10 skills.";
//       } else if (
//         skills.some(
//           (skill) =>
//             skill.length < 2 ||
//             skill.length > 30
//         )
//       ) {
//         newErrors.skills =
//           "Each skill must contain 2–30 characters.";
//       }

//       // -----------------------
//       // Experience
//       // -----------------------

//       const experience = user.experience.trim();

//       if (!experience) {
//         newErrors.experience =
//           "Experience is required.";
//       } else if (!/^\d+$/.test(experience)) {
//         newErrors.experience =
//           "Experience must be a number.";
//       } else if (Number(experience) > 50) {
//         newErrors.experience =
//           "Experience cannot exceed 50 years.";
//       }

//       // -----------------------
//       // Education
//       // -----------------------

//       const education = user.education.trim();

//       if (!education) {
//         newErrors.education =
//           "Education is required.";
//       } else if (education.length < 2) {
//         newErrors.education =
//           "Education must contain at least 2 characters.";
//       } else if (education.length > 150) {
//         newErrors.education =
//           "Education cannot exceed 150 characters.";
//       }

//       // -----------------------
//       // Languages
//       // -----------------------

//       const languages = user.languages
//         .split(",")
//         .map((language) => language.trim())
//         .filter(Boolean);

//       if (languages.length === 0) {
//         newErrors.languages =
//           "Please enter at least one language.";
//       } else if (languages.length > 5) {
//         newErrors.languages =
//           "You can add a maximum of 5 languages.";
//       }
//     }

//     // -------------------------
//     // Profile Image
//     // -------------------------

//     if (file) {
//       const allowedTypes = [
//         "image/jpeg",
//         "image/png",
//         "image/webp",
//       ];

//       if (!allowedTypes.includes(file.type)) {
//         newErrors.file =
//           "Only JPG, PNG and WEBP images are allowed.";
//       }

//       // 2 MB
//       if (file.size > 2 * 1024 * 1024) {
//         newErrors.file =
//           "Profile image must be smaller than 2 MB.";
//       }
//     }

//     setErrors(newErrors);

//     return Object.keys(newErrors).length === 0;
//   };


//   const handleSubmit = async (e) => {
//     e.preventDefault();

//      if (!validate()) {
//         return;
//       }


//     try {
//       setLoading(true);

//       let imageUrl = "";

//       if (file) {
//         imageUrl = await upload(file);
//       }

//       const newUser = {
//         groupId: groupIds[user.role],

//         name: user.name,
//         email: user.email,
//         password: user.password,
//         role: user.role,

//         profileImage: imageUrl,
//         phone: user.phone,
//         location: user.location,

//         bio: user.bio,
//         skills: user.skills
//           ? user.skills.split(",").map((s) => s.trim())
//           : [],

//         experience: user.experience,
//         education: user.education,

//         languages: user.languages
//           ? user.languages.split(",").map((l) => l.trim())
//           : [],
//       };

//       console.log(newUser);

//       await request.post("/auth/register", newUser);

//       navigate("/login");
//     } catch (err) {
//       console.log(err);
//       alert(
//         err.response?.data?.message ||
//         "Registration failed"
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="register">
//       <form onSubmit={handleSubmit}>

//         <div className="left">
//           <h1>Create Account</h1>

//           <label>Name</label>
//           <input
//             type="text"
//             name="name"
//             placeholder="Enter name"
//             onChange={handleChange}
//             required
//           />
//           {errors.name && (
//             <span className="validation-error">
//               {errors.name}
//             </span>
//           )}

//           <label>Email</label>
//           <input
//             type="email"
//             name="email"
//             placeholder="Enter email"
//             onChange={handleChange}
//             required
//           />

//           {errors.email && (
//             <span className="validation-error">
//               {errors.email}
//             </span>
//           )}

//           <label>Password</label>
//           <input
//             type="password"
//             name="password"
//             onChange={handleChange}
//             required
//           />

//           {errors.password && (
//             <span className="validation-error">
//               {errors.password}
//             </span>
//           )}

//           <label>Role</label>
//           <select
//             name="role"
//             value={user.role}
//             onChange={handleChange}
//           >
//             <option value="Client">Client</option>
//             <option value="Freelancer">Freelancer</option>
//           </select>

//           <label>Profile Image</label>
//           <input
//             type="file"
//             onChange={(e) => setFile(e.target.files[0])}
//           />

//           <label>Phone</label>
//           <input
//             type="text"
//             name="phone"
//             onChange={handleChange}
//           />

//           {errors.phone && (
//             <span className="validation-error">
//               {errors.phone}
//             </span>
//           )}

//           <label>Location</label>
//           <input
//             type="text"
//             name="location"
//             onChange={handleChange}
//           />
          
//           {errors.location && (
//             <span className="validation-error">
//               {errors.location}
//             </span>
//           )}

//           <button disabled={loading}>
//             {loading ? "Registering..." : "Register"}
//           </button>

//           <div>
//             <span>Already have an account?</span>

//             <Link
//               className="link"
//               to="/login"
//               style={{
//                 marginLeft: "5px",
//                 color: "blue",
//                 textDecoration: "underline",
//               }}
//             >
//               Login
//             </Link>
//           </div>
//         </div>

//         {user.role === "Freelancer" && (
//           <div className="right">
//             <h1>Freelancer Details</h1>

//             <label>Bio</label>
//             <textarea
//               name="bio"
//               rows="4"
//               onChange={handleChange}
//             />

//             <label>Skills</label>
//             <input
//               type="text"
//               name="skills"
//               placeholder="React, Node, MongoDB"
//               onChange={handleChange}
//             />

//             <label>Experience</label>
//             <input
//               type="text"
//               name="experience"
//               onChange={handleChange}
//             />

//             <label>Education</label>
//             <input
//               type="text"
//               name="education"
//               onChange={handleChange}
//             />

//             <label>Languages</label>
//             <input
//               type="text"
//               name="languages"
//               placeholder="English, Hindi"
//               onChange={handleChange}
//             />
//           </div>
//         )}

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

  const [errors, setErrors] = useState({});

  const groupIds = {
    Client: "6ac392dadcc608f838c8b95b",
    Freelancer: "6ac392f1dcc608f838c8b95d",
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setUser({
      ...user,
      [name]: value,
    });

    // Remove error while user is correcting the field
    setErrors({
      ...errors,
      [name]: "",
    });
  };

  // =========================
  // Validation
  // =========================

  const validate = () => {
    const newErrors = {};

    // -------------------------
    // Name
    // -------------------------

    const name = user.name.trim();

    if (!name) {
      newErrors.name = "Name is required.";
    } else if (name.length < 2) {
      newErrors.name = "Name must contain at least 2 characters.";
    } else if (name.length > 50) {
      newErrors.name = "Name cannot exceed 50 characters.";
    } else if (!/^[A-Za-z][A-Za-z ]*$/.test(name)) {
      newErrors.name =
        "Name must start with a letter and contain only letters and spaces.";
    }

    // -------------------------
    // Email
    // -------------------------

    const email = user.email.trim();

    if (!email) {
      newErrors.email = "Email is required.";
    } else if (email.length > 100) {
      newErrors.email = "Email cannot exceed 100 characters.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email address.";
    }

    // -------------------------
    // Password
    // -------------------------

    const password = user.password;

    if (!password) {
      newErrors.password = "Password is required.";
    } else if (password.length < 8) {
      newErrors.password = "Password must contain at least 8 characters.";
    } else if (password.length > 64) {
      newErrors.password = "Password cannot exceed 64 characters.";
    } else if (!/[A-Z]/.test(password)) {
      newErrors.password =
        "Password must contain at least one uppercase letter.";
    } else if (!/[a-z]/.test(password)) {
      newErrors.password =
        "Password must contain at least one lowercase letter.";
    } else if (!/[0-9]/.test(password)) {
      newErrors.password = "Password must contain at least one number.";
    } else if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\]/+=;']/.test(password)) {
      newErrors.password =
        "Password must contain at least one special character.";
    }

    // -------------------------
    // Role
    // -------------------------

    if (!["Client", "Freelancer"].includes(user.role)) {
      newErrors.role = "Please select a valid role.";
    }

    // -------------------------
    // Phone
    // -------------------------

    const phone = user.phone.trim();

    if (!phone) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^[6-9]\d{9}$/.test(phone)) {
      newErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    // -------------------------
    // Location
    // -------------------------

    const location = user.location.trim();

    if (!location) {
      newErrors.location = "Location is required.";
    } else if (location.length < 2) {
      newErrors.location = "Location must contain at least 2 characters.";
    } else if (location.length > 100) {
      newErrors.location = "Location cannot exceed 100 characters.";
    }

    // =========================
    // Freelancer Validation
    // =========================

    if (user.role === "Freelancer") {
      // -----------------------
      // Bio
      // -----------------------

      const bio = user.bio.trim();

      if (!bio) {
        newErrors.bio = "Bio is required for freelancers.";
      } else if (bio.length < 20) {
        newErrors.bio = "Bio must contain at least 20 characters.";
      } else if (bio.length > 500) {
        newErrors.bio = "Bio cannot exceed 500 characters.";
      }

      // -----------------------
      // Skills
      // -----------------------

      const skills = user.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      if (skills.length === 0) {
        newErrors.skills = "Please enter at least one skill.";
      } else if (skills.length > 10) {
        newErrors.skills = "You can add a maximum of 10 skills.";
      } else if (
        skills.some((skill) => skill.length < 2 || skill.length > 30)
      ) {
        newErrors.skills = "Each skill must contain 2–30 characters.";
      }

      // -----------------------
      // Experience
      // -----------------------

      const experience = user.experience.trim();

      if (!experience) {
        newErrors.experience = "Experience is required.";
      } else if (!/^\d+$/.test(experience)) {
        newErrors.experience = "Experience must be a number.";
      } else if (Number(experience) > 50) {
        newErrors.experience = "Experience cannot exceed 50 years.";
      }

      // -----------------------
      // Education
      // -----------------------

      const education = user.education.trim();

      if (!education) {
        newErrors.education = "Education is required.";
      } else if (education.length < 2) {
        newErrors.education = "Education must contain at least 2 characters.";
      } else if (education.length > 150) {
        newErrors.education = "Education cannot exceed 150 characters.";
      }

      // -----------------------
      // Languages
      // -----------------------

      const languages = user.languages
        .split(",")
        .map((language) => language.trim())
        .filter(Boolean);

      if (languages.length === 0) {
        newErrors.languages = "Please enter at least one language.";
      } else if (languages.length > 5) {
        newErrors.languages = "You can add a maximum of 5 languages.";
      }
    }

    // -------------------------
    // Profile Image
    // -------------------------

    if (file) {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

      if (!allowedTypes.includes(file.type)) {
        newErrors.file = "Only JPG, PNG and WEBP images are allowed.";
      }

      // 2 MB
      if (file.size > 2 * 1024 * 1024) {
        newErrors.file = "Profile image must be smaller than 2 MB.";
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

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
      alert(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

return (
  <div className={`register ${user.role === "Freelancer" ? "freelancer-mode" : "client-mode"}`}>
    {/* LEFT PROMOTIONAL PANEL */}
    <aside className="register-promo">
      <Link to="/" className="promo-logo">
        Skillora<span>.</span>
      </Link>

      <div className="promo-content">
        <p className="promo-eyebrow">✦ WHERE GREAT WORK BEGINS</p>

        <h1>
          Your next chapter starts <span>here.</span>
        </h1>

        <p className="promo-description">
          Connect with the right people. Bring your ideas to life.
          Do work that matters.
        </p>

        <img
          className="promo-image"
          src="/img/workspace.jpg"
          alt="Freelancer working on a laptop"
        />

        <ul className="promo-benefits">
          <li>✓ Find the right talent for your vision</li>
          <li>✓ Turn your skills into new opportunities</li>
          <li>✓ Build connections that go further</li>
        </ul>
      </div>

      <p className="promo-footer">
        ♧ Your next opportunity starts with a secure account.
      </p>
    </aside>

    {/* RIGHT REGISTRATION PANEL */}
    <main className="register-main">
      <div className="register-top">
        <span>Already have an account?</span>
        <Link to="/login" className="login-button">
          Login →
        </Link>
      </div>

      <div className="register-form-wrapper">
        <div className="register-heading">
          <span>JOIN THE COMMUNITY</span>
          <h2>Create Account</h2>
          <p>A little about you. A world of opportunities ahead.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="left">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Enter your full name"
              value={user.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
            {errors.name && (
              <span className="validation-error">{errors.name}</span>
            )}

            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={user.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
            {errors.email && (
              <span className="validation-error">{errors.email}</span>
            )}

            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Create a strong password"
              value={user.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
            {errors.password && (
              <span className="validation-error">{errors.password}</span>
            )}

            <label htmlFor="role">Role</label>
            <div className="select-control">
              <select
                id="role"
                name="role"
                value={user.role}
                onChange={handleChange}
              >
                <option value="Client">Client</option>
                <option value="Freelancer">Freelancer</option>
              </select>
            </div>

            <label htmlFor="profileImage">Profile Image</label>
            <label className="upload-box" htmlFor="profileImage">
              <span className="upload-icon">♙</span>
              <span className="upload-copy">
                <strong>
                  {file ? file.name : "Upload your photo"}
                </strong>
                <small>JPG, PNG or WEBP · Max 2 MB</small>
              </span>
              <input
                id="profileImage"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
            {errors.file && (
              <span className="validation-error">{errors.file}</span>
            )}

            <div className="register-two-columns">
              <div>
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="Enter phone number"
                  value={user.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                  required
                />
                {errors.phone && (
                  <span className="validation-error">{errors.phone}</span>
                )}
              </div>

              <div>
                <label htmlFor="location">Location</label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  placeholder="City, country"
                  value={user.location}
                  onChange={handleChange}
                  required
                />
                {errors.location && (
                  <span className="validation-error">{errors.location}</span>
                )}
              </div>
            </div>

            {user.role === "Freelancer" && (
              <section className="freelancer-details">
                <h3>Freelancer Details</h3>

                <label htmlFor="bio">Bio</label>
                <textarea
                  id="bio"
                  name="bio"
                  rows="4"
                  placeholder="Tell us about yourself"
                  value={user.bio}
                  onChange={handleChange}
                  required
                />
                {errors.bio && (
                  <span className="validation-error">{errors.bio}</span>
                )}

                <label htmlFor="skills">Skills</label>
                <input
                  id="skills"
                  name="skills"
                  placeholder="React, Node, MongoDB"
                  value={user.skills}
                  onChange={handleChange}
                  required
                />
                {errors.skills && (
                  <span className="validation-error">{errors.skills}</span>
                )}

                <label htmlFor="experience">Experience (years)</label>
                <input
                  id="experience"
                  name="experience"
                  type="number"
                  min="0"
                  max="50"
                  placeholder="Years of experience"
                  value={user.experience}
                  onChange={handleChange}
                  required
                />
                {errors.experience && (
                  <span className="validation-error">{errors.experience}</span>
                )}

                <label htmlFor="education">Education</label>
                <input
                  id="education"
                  name="education"
                  placeholder="Enter your education"
                  value={user.education}
                  onChange={handleChange}
                  required
                />
                {errors.education && (
                  <span className="validation-error">{errors.education}</span>
                )}

                <label htmlFor="languages">Languages</label>
                <input
                  id="languages"
                  name="languages"
                  placeholder="English, Hindi"
                  value={user.languages}
                  onChange={handleChange}
                  required
                />
                {errors.languages && (
                  <span className="validation-error">{errors.languages}</span>
                )}
              </section>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "Registering..." : "Register →"}
            </button>

            <div className="signin">
              Already have an account?
              <Link to="/login" className="link">
                Login
              </Link>
            </div>
          </div>
        </form>
      </div>

      <footer className="register-copyright">
        © 2026 Skillora. All rights reserved.
      </footer>
    </main>
  </div>
);


};  

export default Register;
