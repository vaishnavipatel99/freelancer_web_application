// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   FiArrowLeft,
//   FiFolder,
//   FiRefreshCw,
//   FiCalendar,
//   FiDollarSign,
//   FiTag,
//   FiSearch,
//   FiUser,
//   FiClock,
//   FiEye,
//   FiX,
// } from "react-icons/fi";

// import request from "../../utils/request.utils";
// import "./AvailableProjects.scss";

// const AvailableProjects = () => {
//   const navigate = useNavigate();

//   const [projects, setProjects] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const [search, setSearch] = useState("");
//   const [categoryId, setCategoryId] = useState("");
//   const [maxBudget, setMaxBudget] = useState("");
//   const [selectedProject, setSelectedProject] = useState(null);

//   const token = localStorage.getItem("token");
//   const currentUser = JSON.parse(
//     localStorage.getItem("currentUser") || "null"
//   );

//   const role = String(
//     currentUser?.role || localStorage.getItem("role") || ""
//   )
//     .trim()
//     .toLowerCase();

//   const authConfig = {
//     headers: {
//       Authorization: `Bearer ${token}`,
//     },
//   };

//   const getErrorMessage = (err, fallback) =>
//     err.response?.data?.error ||
//     err.response?.data?.message ||
//     err.message ||
//     fallback;

//   const loadProjects = useCallback(async () => {
//     if (!token) {
//       navigate("/login");
//       return;
//     }

//     if (role !== "freelancer") {
//       setError("Only freelancers can access available projects.");
//       setLoading(false);
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");

//       const [projectResponse, categoryResponse] = await Promise.all([
//         request.get("/projects", authConfig),
//         request.get("/categories", authConfig),
//       ]);

//       const projectData = projectResponse.data.data || [];
//       const categoryData = categoryResponse.data.data || [];

//       // Show only open projects that freelancers can discover.
//       setProjects(
//         projectData.filter(
//           (project) =>
//             String(project.status || "Open").toLowerCase() === "open"
//         )
//       );

//       setCategories(categoryData);
//     } catch (err) {
//       console.error("Load available projects error:", err.response?.data || err);
//       setError(
//         getErrorMessage(err, "Unable to load available projects.")
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [navigate, token, role]);

//   useEffect(() => {
//     loadProjects();
//   }, [loadProjects]);

//   const formatDate = (value) => {
//     if (!value) return "Not specified";

//     const date = new Date(value);

//     return Number.isNaN(date.getTime())
//       ? "Not specified"
//       : date.toLocaleDateString("en-IN", {
//           day: "2-digit",
//           month: "short",
//           year: "numeric",
//         });
//   };

//   const filteredProjects = useMemo(() => {
//     const keyword = search.trim().toLowerCase();

//     return projects.filter((project) => {
//       const category =
//         typeof project.categoryId === "object"
//           ? project.categoryId?._id
//           : project.categoryId;

//       const searchableText = [
//         project.title,
//         project.description,
//         ...(Array.isArray(project.skillsRequired)
//           ? project.skillsRequired
//           : []),
//       ]
//         .join(" ")
//         .toLowerCase();

//       const matchesSearch =
//         !keyword || searchableText.includes(keyword);

//       const matchesCategory =
//         !categoryId || String(category) === String(categoryId);

//       const matchesBudget =
//         maxBudget === "" ||
//         Number(project.budget || 0) <= Number(maxBudget);

//       return matchesSearch && matchesCategory && matchesBudget;
//     });
//   }, [projects, search, categoryId, maxBudget]);

//   const clearFilters = () => {
//     setSearch("");
//     setCategoryId("");
//     setMaxBudget("");
//   };

//   if (loading) {
//     return (
//       <div className="available-projects-page">
//         <div className="available-projects-loading">
//           <FiRefreshCw className="available-loading-icon" />
//           Loading available projects...
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="available-projects-page">
//       {/* Topbar */}
//       <div className="available-projects-topbar">
//         <button
//           type="button"
//           className="available-back-btn"
//           onClick={() => navigate("/freelancer-dashboard")}
//         >
//           <FiArrowLeft />
//           Back to Dashboard
//         </button>

//         <button
//           type="button"
//           className="available-refresh-btn"
//           onClick={loadProjects}
//         >
//           <FiRefreshCw />
//           Refresh Projects
//         </button>
//       </div>

//       {/* Heading */}
//       <header className="available-projects-heading">
//         <span className="available-projects-eyebrow">
//           FREELANCER WORKSPACE
//         </span>

//         <h1>Explore Available Projects</h1>

//         <p>
//           Discover client projects that match your skills, explore their
//           requirements, and find your next opportunity.
//         </p>

//         <div className="available-projects-count">
//           <FiFolder />
//           {filteredProjects.length}{" "}
//           {filteredProjects.length === 1 ? "Project" : "Projects"} Found
//         </div>
//       </header>

//       {error && (
//         <div className="available-projects-alert">
//           {error}
//           <button type="button" onClick={loadProjects}>
//             Try Again
//           </button>
//         </div>
//       )}

//       {/* Search and filters */}
//       <section className="available-projects-filters">
//         <div className="available-search-field">
//           <FiSearch />
//           <input
//             type="search"
//             placeholder="Search projects, descriptions, or skills..."
//             value={search}
//             onChange={(event) => setSearch(event.target.value)}
//           />
//         </div>

//         <select
//           aria-label="Filter by category"
//           value={categoryId}
//           onChange={(event) => setCategoryId(event.target.value)}
//         >
//           <option value="">All Categories</option>
//           {categories.map((category) => (
//             <option key={category._id} value={category._id}>
//               {category.categoryName}
//             </option>
//           ))}
//         </select>

//         <input
//           aria-label="Maximum budget"
//           type="number"
//           min="0"
//           placeholder="Max budget (₹)"
//           value={maxBudget}
//           onChange={(event) => setMaxBudget(event.target.value)}
//         />

//         <button
//           type="button"
//           className="available-clear-btn"
//           onClick={clearFilters}
//         >
//           Clear
//         </button>
//       </section>

//       {/* Project list */}
//       {!error && filteredProjects.length === 0 ? (
//         <div className="available-projects-empty">
//           <div className="available-empty-icon">
//             <FiFolder />
//           </div>

//           <h2>
//             {projects.length === 0
//               ? "No Open Projects Yet"
//               : "No Matching Projects"}
//           </h2>

//           <p>
//             {projects.length === 0
//               ? "There are currently no open client projects. Check back later for new opportunities."
//               : "Try changing your search or filters to find more projects."}
//           </p>

//           <button
//             type="button"
//             className="available-primary-btn"
//             onClick={clearFilters}
//           >
//             Clear Filters
//           </button>
//         </div>
//       ) : (
//         <div className="available-projects-list">
//           {filteredProjects.map((project) => {
//             const categoryName =
//               typeof project.categoryId === "object"
//                 ? project.categoryId?.categoryName
//                 : categories.find(
//                     (category) =>
//                       category._id === project.categoryId
//                   )?.categoryName;

//             const client =
//               typeof project.clientId === "object"
//                 ? project.clientId
//                 : null;

//             return (
//               <article
//                 className="available-project-card"
//                 key={project._id}
//               >
//                 <div className="available-card-top">
//                   <div className="available-project-title-group">
//                     <div className="available-project-icon">
//                       <FiFolder />
//                     </div>

//                     <div>
//                       <h2>{project.title}</h2>
//                       <span className="available-posted-date">
//                         Posted {formatDate(project.createdAt)}
//                       </span>
//                     </div>
//                   </div>

//                   <span className="available-status">Open</span>
//                 </div>

//                 <p className="available-project-description">
//                   {project.description}
//                 </p>

//                 <div className="available-project-meta">
//                   <span>
//                     <FiTag />
//                     {categoryName || "Category not available"}
//                   </span>

//                   <span>
//                     <FiDollarSign />
//                     ₹{Number(project.budget || 0).toLocaleString("en-IN")}
//                   </span>

//                   <span>
//                     <FiCalendar />
//                     Due {formatDate(project.deadline)}
//                   </span>
//                 </div>

//                 {Array.isArray(project.skillsRequired) &&
//                   project.skillsRequired.length > 0 && (
//                     <div className="available-project-skills">
//                       <strong>Required Skills</strong>
//                       <div className="available-skill-tags">
//                         {project.skillsRequired.map((skill, index) => (
//                           <span key={`${skill}-${index}`}>{skill}</span>
//                         ))}
//                       </div>
//                     </div>
//                   )}

//                 <div className="available-project-footer">
//                   <div className="available-client-info">
//                     <FiUser />
//                     <span>
//                       {client?.name || "Client"}
//                     </span>
//                   </div>

//                   <button
//                     type="button"
//                     className="available-details-btn"
//                     onClick={() => setSelectedProject(project)}
//                   >
//                     <FiEye />
//                     View Details
//                   </button>
//                 </div>
//               </article>
//             );
//           })}
//         </div>
//       )}

//       {/* Project details modal */}
//       {selectedProject && (
//         <div
//           className="available-modal-overlay"
//           onClick={() => setSelectedProject(null)}
//         >
//           <section
//             className="available-project-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="available-modal-title"
//             onClick={(event) => event.stopPropagation()}
//           >
//             <div className="available-modal-header">
//               <div>
//                 <span className="available-projects-eyebrow">
//                   PROJECT DETAILS
//                 </span>
//                 <h2 id="available-modal-title">
//                   {selectedProject.title}
//                 </h2>
//               </div>

//               <button
//                 type="button"
//                 className="available-modal-close"
//                 onClick={() => setSelectedProject(null)}
//                 aria-label="Close project details"
//               >
//                 <FiX />
//               </button>
//             </div>

//             <div className="available-modal-meta">
//               <span>
//                 <FiDollarSign />
//                 Budget: ₹
//                 {Number(selectedProject.budget || 0).toLocaleString("en-IN")}
//               </span>

//               <span>
//                 <FiCalendar />
//                 Deadline: {formatDate(selectedProject.deadline)}
//               </span>

//               <span>
//                 <FiTag />
//                 {typeof selectedProject.categoryId === "object"
//                   ? selectedProject.categoryId?.categoryName || "Category not available"
//                   : categories.find(
//                       (category) =>
//                         category._id === selectedProject.categoryId
//                     )?.categoryName || "Category not available"}
//               </span>

//               <span>
//                 <FiClock />
//                 Posted: {formatDate(selectedProject.createdAt)}
//               </span>
//             </div>

//             <h3>Project Description</h3>
//             <p className="available-modal-description">
//               {selectedProject.description}
//             </p>

//             <h3>Required Skills</h3>
//             <div className="available-skill-tags">
//               {(selectedProject.skillsRequired || []).map((skill, index) => (
//                 <span key={`${skill}-${index}`}>{skill}</span>
//               ))}
//             </div>

//             <div className="available-modal-actions">
//               <button
//                 type="button"
//                 className="available-back-modal-btn"
//                 onClick={() => setSelectedProject(null)}
//               >
//                 Close
//               </button>
//             </div>
//           </section>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AvailableProjects;

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiFolder,
  FiRefreshCw,
  FiCalendar,
  FiDollarSign,
  FiTag,
  FiSearch,
  FiUser,
  FiClock,
  FiEye,
  FiX,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./AvailableProjects.scss";

const AvailableProjects = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);

  const token = localStorage.getItem("token");
  const currentUser = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const role = String(
    currentUser?.role || localStorage.getItem("role") || ""
  )
    .trim()
    .toLowerCase();

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const getErrorMessage = (err, fallback) =>
    err.response?.data?.error ||
    err.response?.data?.message ||
    err.message ||
    fallback;

  const loadProjects = useCallback(async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    if (role !== "freelancer") {
      setError("Only freelancers can access available projects.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [projectResponse, categoryResponse] = await Promise.all([
        request.get("/projects", authConfig),
        request.get("/categories", authConfig),
      ]);

      const projectData = projectResponse.data.data || [];
      const categoryData = categoryResponse.data.data || [];

      // Show only open projects that freelancers can discover.
      setProjects(
        projectData.filter(
          (project) =>
            String(project.status || "Open").toLowerCase() === "open"
        )
      );

      setCategories(categoryData);
    } catch (err) {
      console.error("Load available projects error:", err.response?.data || err);
      setError(
        getErrorMessage(err, "Unable to load available projects.")
      );
    } finally {
      setLoading(false);
    }
  }, [navigate, token, role]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const formatDate = (value) => {
    if (!value) return "Not specified";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "Not specified"
      : date.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  const filteredProjects = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return projects.filter((project) => {
      const category =
        typeof project.categoryId === "object"
          ? project.categoryId?._id
          : project.categoryId;

      const searchableText = [
        project.title,
        project.description,
        ...(Array.isArray(project.skillsRequired)
          ? project.skillsRequired
          : []),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !keyword || searchableText.includes(keyword);

      const matchesCategory =
        !categoryId || String(category) === String(categoryId);

      const matchesBudget =
        maxBudget === "" ||
        Number(project.budget || 0) <= Number(maxBudget);

      return matchesSearch && matchesCategory && matchesBudget;
    });
  }, [projects, search, categoryId, maxBudget]);

  const clearFilters = () => {
    setSearch("");
    setCategoryId("");
    setMaxBudget("");
  };

  if (loading) {
    return (
      <div className="available-projects-page">
        <div className="available-projects-loading">
          <FiRefreshCw className="available-loading-icon" />
          Loading available projects...
        </div>
      </div>
    );
  }

  return (
    <div className="available-projects-page">
      {/* Topbar */}
      <div className="available-projects-topbar">
        <button
          type="button"
          className="available-back-btn"
          onClick={() => navigate("/freelancer-dashboard")}
        >
          <FiArrowLeft />
          Back to Dashboard
        </button>

        <button
          type="button"
          className="available-refresh-btn"
          onClick={loadProjects}
        >
          <FiRefreshCw />
          Refresh Projects
        </button>
      </div>

      {/* Page introduction */}
      <header className="available-projects-heading">
        <div className="available-heading-copy">
          <span className="available-projects-eyebrow">
            FREELANCER WORKSPACE
          </span>
          <h1>Explore Available Projects</h1>
          <p>
            Discover client projects that match your skills, review the
            requirements, and find your next opportunity.
          </p>
        </div>

        <div className="available-projects-count">
          <span className="available-count-icon"><FiFolder /></span>
          <span>
            <strong>{filteredProjects.length}</strong>
            <small>{filteredProjects.length === 1 ? "Project" : "Projects"} found</small>
          </span>
        </div>
      </header>

      {error && (
        <div className="available-projects-alert">
          {error}
          <button type="button" onClick={loadProjects}>
            Try Again
          </button>
        </div>
      )}

      {/* Search and filters */}
      <section className="available-projects-filter-section">
        <div className="available-section-heading">
          <div>
            <h2>Find your next project</h2>
            <p>Use the filters to narrow down opportunities that fit your expertise.</p>
          </div>
          <span className="available-filter-label"><FiSearch /> Project discovery</span>
        </div>

        <div className="available-projects-filters">
        <div className="available-search-field">
          <FiSearch />
          <input
            type="search"
            placeholder="Search projects, descriptions, or skills..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          aria-label="Filter by category"
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.categoryName}
            </option>
          ))}
        </select>

        <input
          aria-label="Maximum budget"
          type="number"
          min="0"
          placeholder="Max budget (₹)"
          value={maxBudget}
          onChange={(event) => setMaxBudget(event.target.value)}
        />

        <button
          type="button"
          className="available-clear-btn"
          onClick={clearFilters}
        >
          Clear
        </button>
        </div>
      </section>

      {/* Project list */}
      <div className="available-results-heading">
        <div>
          <h2>Open opportunities</h2>
          <p>Browse the latest projects posted by clients.</p>
        </div>
        <span>{filteredProjects.length} results</span>
      </div>
      {!error && filteredProjects.length === 0 ? (
        <div className="available-projects-empty">
          <div className="available-empty-icon">
            <FiFolder />
          </div>

          <h2>
            {projects.length === 0
              ? "No Open Projects Yet"
              : "No Matching Projects"}
          </h2>

          <p>
            {projects.length === 0
              ? "There are currently no open client projects. Check back later for new opportunities."
              : "Try changing your search or filters to find more projects."}
          </p>

          <button
            type="button"
            className="available-primary-btn"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="available-projects-list">
          {filteredProjects.map((project) => {
            const categoryName =
              typeof project.categoryId === "object"
                ? project.categoryId?.categoryName
                : categories.find(
                    (category) =>
                      category._id === project.categoryId
                  )?.categoryName;

            const client =
              typeof project.clientId === "object"
                ? project.clientId
                : null;

            return (
              <article
                className="available-project-card"
                key={project._id}
              >
                <div className="available-card-top">
                  <div className="available-project-title-group">
                    <div className="available-project-icon">
                      <FiFolder />
                    </div>

                    <div>
                      <h2>{project.title}</h2>
                      <span className="available-posted-date">
                        Posted {formatDate(project.createdAt)}
                      </span>
                    </div>
                  </div>

                  <span className="available-status">Open</span>
                </div>

                <p className="available-project-description">
                  {project.description}
                </p>

                <div className="available-project-meta">
                  <span>
                    <FiTag />
                    {categoryName || "Category not available"}
                  </span>

                  <span>
                    <FiDollarSign />
                    ₹{Number(project.budget || 0).toLocaleString("en-IN")}
                  </span>

                  <span>
                    <FiCalendar />
                    Due {formatDate(project.deadline)}
                  </span>
                </div>

                {Array.isArray(project.skillsRequired) &&
                  project.skillsRequired.length > 0 && (
                    <div className="available-project-skills">
                      <strong>Required Skills</strong>
                      <div className="available-skill-tags">
                        {project.skillsRequired.map((skill, index) => (
                          <span key={`${skill}-${index}`}>{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}

                <div className="available-project-footer">
                  <div className="available-client-info">
                    <FiUser />
                    <span>
                      {client?.name || "Client"}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="available-details-btn"
                    onClick={() => setSelectedProject(project)}
                  >
                    <FiEye />
                    View Details
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Project details modal */}
      {selectedProject && (
        <div
          className="available-modal-overlay"
          onClick={() => setSelectedProject(null)}
        >
          <section
            className="available-project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="available-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="available-modal-header">
              <div>
                <span className="available-projects-eyebrow">
                  PROJECT DETAILS
                </span>
                <h2 id="available-modal-title">
                  {selectedProject.title}
                </h2>
              </div>

              <button
                type="button"
                className="available-modal-close"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
              >
                <FiX />
              </button>
            </div>

            <div className="available-modal-meta">
              <span>
                <FiDollarSign />
                Budget: ₹
                {Number(selectedProject.budget || 0).toLocaleString("en-IN")}
              </span>

              <span>
                <FiCalendar />
                Deadline: {formatDate(selectedProject.deadline)}
              </span>

              <span>
                <FiTag />
                {typeof selectedProject.categoryId === "object"
                  ? selectedProject.categoryId?.categoryName || "Category not available"
                  : categories.find(
                      (category) =>
                        category._id === selectedProject.categoryId
                    )?.categoryName || "Category not available"}
              </span>

              <span>
                <FiClock />
                Posted: {formatDate(selectedProject.createdAt)}
              </span>
            </div>

            <h3>Project Description</h3>
            <p className="available-modal-description">
              {selectedProject.description}
            </p>

            <h3>Required Skills</h3>
            <div className="available-skill-tags">
              {(selectedProject.skillsRequired || []).map((skill, index) => (
                <span key={`${skill}-${index}`}>{skill}</span>
              ))}
            </div>

            <div className="available-modal-actions">
              <button
                type="button"
                className="available-back-modal-btn"
                onClick={() => setSelectedProject(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default AvailableProjects;
