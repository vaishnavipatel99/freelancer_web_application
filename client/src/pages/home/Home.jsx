// import React from "react";
// import "./Home.scss";

// import {
//   TrustedBy,
//   Featured,
//   Slide,
//   CatCard,
//   Features,
//   ProjectCard,
// } from "../../components";
// import { cards, projects } from "../../data";

// const Home = () => {
//   return (
//     <div className="home">
//       <Featured />
//       <TrustedBy />
//       <Slide slidesToShow={5} arrowsScroll={5}>
//         {cards.map((card) => (
//           <CatCard item={card} key={card.id} />
//         ))}
//       </Slide>
//       <Features />
//       <Slide slidesToShow={4} arrowsScroll={4}>
//         {projects.map((project) => (
//           <ProjectCard item={project} key={project.id} />
//         ))}
//       </Slide>
//     </div>
//   );
// };

// export default Home;
// import React, { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import {
//   FiSearch,
//   FiArrowRight,
//   FiCheckCircle,
//   FiShield,
//   FiClock,
//   FiDollarSign,
//   FiStar,
//   FiUsers,
//   FiBriefcase,
//   FiMessageSquare,
// } from "react-icons/fi";
// import "./Home.scss";

// import { cards, projects } from "../../data";

// const popular = ["Website Design", "Logo Design", "WordPress", "AI Services", "Video Editing"];

// const stats = [
//   { icon: <FiUsers />, value: "50K+", label: "Skilled Freelancers" },
//   { icon: <FiBriefcase />, value: "120K+", label: "Projects Completed" },
//   { icon: <FiStar />, value: "4.9/5", label: "Average Rating" },
//   { icon: <FiDollarSign />, value: "$25M+", label: "Paid to Freelancers" },
// ];

// const steps = [
//   { no: "01", title: "Post or Search", desc: "Browse services or tell us what you need in a few words." },
//   { no: "02", title: "Hire the Best", desc: "Compare profiles, reviews and prices, then choose your expert." },
//   { no: "03", title: "Chat & Collaborate", desc: "Share files and feedback with built-in messaging." },
//   { no: "04", title: "Pay Securely", desc: "Release payment only when you're 100% satisfied." },
// ];

// const benefits = [
//   { icon: <FiDollarSign />, title: "Budget friendly", desc: "Fixed prices for every budget. No hourly surprises." },
//   { icon: <FiClock />, title: "Fast delivery", desc: "Find the right freelancer and get work started in minutes." },
//   { icon: <FiShield />, title: "Secure payments", desc: "Your money is protected until the work is approved." },
//   { icon: <FiMessageSquare />, title: "24/7 support", desc: "Our team is here to help you any time of day." },
// ];

// const testimonials = [
//   {
//     name: "Rahul Sharma",
//     role: "Founder, StartKart",
//     text: "I hired a developer in one day and our website went live within a week. Amazing experience!",
//     img: "https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=200",
//   },
//   {
//     name: "Emily Carter",
//     role: "Marketing Head, Bloom",
//     text: "The quality of designers here is outstanding. Our new brand identity is exactly what we wanted.",
//     img: "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200",
//   },
//   {
//     name: "Arjun Mehta",
//     role: "Freelance Developer",
//     text: "As a freelancer I get steady clients and secure payments. This platform changed my career.",
//     img: "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=200",
//   },
// ];

// const Home = () => {
//   const [input, setInput] = useState("");
//   const navigate = useNavigate();

//   const handleSearch = (e) => {
//     e.preventDefault();
//     navigate(`/gigs?search=${input}`);
//   };

//   return (
//     <div className="home">
//       {/* HERO */}
//       <section className="hero">
//         <div className="container hero-inner">
//           <div className="hero-left">
//             <span className="badge">#1 Freelance Marketplace</span>
//             <h1>
//               Hire top <span>freelancers</span> for any job, online.
//             </h1>
//             <p>
//               Millions of businesses use our platform to turn ideas into reality.
//               Find skilled experts in design, development, marketing and more.
//             </p>
//             <form className="search" onSubmit={handleSearch}>
//               <FiSearch className="search-icon" />
//               <input
//                 type="text"
//                 placeholder='Try "logo design" or "react developer"'
//                 value={input}
//                 onChange={(e) => setInput(e.target.value)}
//               />
//               <button type="submit">Search</button>
//             </form>
//             <div className="popular">
//               <span>Popular:</span>
//               {popular.map((item) => (
//                 <button key={item} onClick={() => navigate(`/gigs?search=${item}`)}>
//                   {item}
//                 </button>
//               ))}
//             </div>
//           </div>
//           <div className="hero-right">
//             <img
//               className="hero-img"
//               src="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1200"
//               alt="Freelancers working"
//             />
//             <div className="float-card top">
//               <FiCheckCircle />
//               <div>
//                 <b>Order Completed</b>
//                 <small>Logo design delivered</small>
//               </div>
//             </div>
//             <div className="float-card bottom">
//               <FiStar />
//               <div>
//                 <b>4.9 Rating</b>
//                 <small>From 12K+ reviews</small>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* TRUSTED BY */}
//       <section className="trusted">
//         <div className="container">
//           <span>Trusted by:</span>
//           <ul>
//             <li>Meta</li>
//             <li>Google</li>
//             <li>Netflix</li>
//             <li>P&amp;G</li>
//             <li>PayPal</li>
//           </ul>
//         </div>
//       </section>

//       {/* STATS */}
//       <section className="stats container">
//         {stats.map((s) => (
//           <div className="stat" key={s.label}>
//             <div className="icon">{s.icon}</div>
//             <h3>{s.value}</h3>
//             <p>{s.label}</p>
//           </div>
//         ))}
//       </section>

//       {/* CATEGORIES */}
//       <section className="section container">
//         <div className="section-head">
//           <div>
//             <h2>Popular services</h2>
//             <p>Explore the most in-demand categories</p>
//           </div>
//           <Link to="/gigs" className="link see-all">
//             View all <FiArrowRight />
//           </Link>
//         </div>
//         <div className="cat-grid">
//           {cards.map((card) => (
//             <Link to={`/gigs?cat=${card.title}`} className="link cat-card" key={card.id}>
//               <img src={card.img} alt={card.title} />
//               <div className="overlay">
//                 <span>{card.desc}</span>
//                 <h4>{card.title}</h4>
//               </div>
//             </Link>
//           ))}
//         </div>
//       </section>

//       {/* HOW IT WORKS */}
//       <section className="how">
//         <div className="container">
//           <div className="section-head center">
//             <div>
//               <h2>How it works</h2>
//               <p>Get your work done in four simple steps</p>
//             </div>
//           </div>
//           <div className="steps">
//             {steps.map((step) => (
//               <div className="step" key={step.no}>
//                 <span className="no">{step.no}</span>
//                 <h4>{step.title}</h4>
//                 <p>{step.desc}</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* WHY US */}
//       <section className="section container why">
//         <div className="why-left">
//           <h2>A whole world of freelance talent at your fingertips</h2>
//           <div className="benefits">
//             {benefits.map((b) => (
//               <div className="benefit" key={b.title}>
//                 <div className="icon">{b.icon}</div>
//                 <div>
//                   <h4>{b.title}</h4>
//                   <p>{b.desc}</p>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//         <div className="why-right">
//           <img
//             src="https://images.pexels.com/photos/7532110/pexels-photo-7532110.jpeg?auto=compress&cs=tinysrgb&w=1000"
//             alt="Freelancer at work"
//           />
//         </div>
//       </section>

//       {/* PROJECTS */}
//       <section className="section container">
//         <div className="section-head">
//           <div>
//             <h2>Made by our freelancers</h2>
//             <p>Get inspired by work done on our platform</p>
//           </div>
//         </div>
//         <div className="project-grid">
//           {projects.map((p) => (
//             <div className="project-card" key={p.id}>
//               <img className="cover" src={p.img} alt={p.cat} />
//               <div className="info">
//                 <img src={p.pp} alt={p.username} />
//                 <div>
//                   <h4>{p.cat}</h4>
//                   <span>by {p.username}</span>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* TESTIMONIALS */}
//       <section className="testimonials">
//         <div className="container">
//           <div className="section-head center">
//             <div>
//               <h2>What our users say</h2>
//               <p>Real stories from clients and freelancers</p>
//             </div>
//           </div>
//           <div className="t-grid">
//             {testimonials.map((t) => (
//               <div className="t-card" key={t.name}>
//                 <div className="stars">
//                   {[...Array(5)].map((_, i) => (
//                     <FiStar key={i} />
//                   ))}
//                 </div>
//                 <p>"{t.text}"</p>
//                 <div className="user">
//                   <img src={t.img} alt={t.name} />
//                   <div>
//                     <b>{t.name}</b>
//                     <small>{t.role}</small>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* CTA */}
//       <section className="container">
//         <div className="cta">
//           <div>
//             <h2>Ready to get started?</h2>
//             <p>Join as a client to hire talent, or as a freelancer to start earning.</p>
//           </div>
//           <div className="cta-btns">
//             <Link to="/register" className="link btn primary">
//               Join now
//             </Link>
//             <Link to="/gigs" className="link btn ghost">
//               Browse services
//             </Link>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// };

// export default Home;


import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiArrowRight,
  FiCheckCircle,
  FiShield,
  FiClock,
  FiDollarSign,
  FiStar,
  FiMessageSquare,
  FiBriefcase,
  FiRefreshCw,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./Home.scss";

const API_SERVER = "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_SERVER}${image.startsWith("/") ? "" : "/"}${image}`;
};

const steps = [
  {
    no: "01",
    title: "Explore Services",
    desc: "Browse available services and find the right expertise for your project.",
  },
  {
    no: "02",
    title: "Choose Your Freelancer",
    desc: "Compare service details, prices and freelancer profiles before hiring.",
  },
  {
    no: "03",
    title: "Chat & Collaborate",
    desc: "Discuss your requirements and share updates through messaging.",
  },
  {
    no: "04",
    title: "Complete Your Project",
    desc: "Track progress, review the delivery and complete your order.",
  },
];

const benefits = [
  {
    icon: <FiDollarSign />,
    title: "Clear Pricing",
    desc: "Explore services with transparent prices before placing an order.",
  },
  {
    icon: <FiClock />,
    title: "Flexible Delivery",
    desc: "Choose services based on their delivery time and your requirements.",
  },
  {
    icon: <FiShield />,
    title: "Order Tracking",
    desc: "Keep track of your order progress from start to completion.",
  },
  {
    icon: <FiMessageSquare />,
    title: "Easy Communication",
    desc: "Stay connected with freelancers through built-in messaging.",
  },
];

const Home = () => {
  const navigate = useNavigate();

  const [input, setInput] = useState("");

  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);

  const [categoryLoading, setCategoryLoading] = useState(true);
  const [serviceLoading, setServiceLoading] = useState(true);

  const [categoryError, setCategoryError] = useState("");
  const [serviceError, setServiceError] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoryLoading(true);
        setCategoryError("");

        const response = await request.get("/categories");
        setCategories(response.data.data || []);
      } catch (error) {
        console.error("Home categories error:", error);
        setCategoryError(
          error.response?.data?.message ||
            error.response?.data?.error ||
            "Unable to load categories."
        );
      } finally {
        setCategoryLoading(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setServiceLoading(true);
        setServiceError("");

        const response = await request.get("/services");
        setServices((response.data.data || []).slice(0, 8));
      } catch (error) {
        console.error("Home services error:", error);
        setServiceError(
          error.response?.data?.message ||
            error.response?.data?.error ||
            "Unable to load services."
        );
      } finally {
        setServiceLoading(false);
      }
    };

    fetchServices();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();

    const search = input.trim();

    if (!search) {
      navigate("/marketplace");
      return;
    }

    navigate(`/marketplace?search=${encodeURIComponent(search)}`);
  };

  const handlePopularSearch = (categoryName) => {
    navigate(`/marketplace?search=${encodeURIComponent(categoryName)}`);
  };

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

  return (
    <main className="home">
      {/* HERO */}
      <section className="hero">
        
        <div className="container hero-inner">
          <div className="hero-left">
            <span className="hero-badge">
              <FiCheckCircle />
              Welcome to SkillBridge
            </span>

            <h1>
              Find the right talent.
              <span> Bring your ideas to life.</span>
            </h1>

            <p>
              Connect with skilled freelancers, explore professional services
              and find the expertise you need to make your next project happen.
            </p>

            <form className="search" onSubmit={handleSearch}>
              <FiSearch className="search-icon" />

              <input
                type="search"
                placeholder='Try "website development" or "logo design"'
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />

              <button type="submit">Search Services</button>
            </form>

            <div className="popular">
              <span>Popular categories:</span>

              {categoryLoading ? (
                <small>Loading categories...</small>
              ) : (
                categories.slice(0, 5).map((category) => (
                  <button
                    type="button"
                    key={category._id}
                    onClick={() =>
                      handlePopularSearch(category.categoryName)
                    }
                  >
                    {category.categoryName}
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="hero-right">
            <img
              className="hero-img"
              src="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1200"
              alt="People collaborating on a project"
            />

            <div className="float-card top">
              <FiCheckCircle />
              <div>
                <b>Find Your Expert</b>
                <small>Explore professional services</small>
              </div>
            </div>

            <div className="float-card bottom">
              <FiBriefcase />
              <div>
                <b>One Place, Many Skills</b>
                <small>Discover services on SkillBridge</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section container">
        <div className="section-head">
          <div>
            <span className="section-label">EXPLORE</span>
            <h2>Explore popular categories</h2>
            <p>Find services that match your project requirements.</p>
          </div>

          <Link to="/marketplace" className="link see-all">
            View all services <FiArrowRight />
          </Link>
        </div>

        {categoryLoading ? (
          <div className="home-state">
            <div className="home-spinner" />
            <p>Loading categories...</p>
          </div>
        ) : categoryError ? (
          <div className="home-state home-error">
            <p>{categoryError}</p>
            <button onClick={() => window.location.reload()}>
              Try again
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="home-state">
            <p>No categories are available yet.</p>
          </div>
        ) : (
          <div className="cat-grid">
            {categories.map((category) => (
              <Link
                to={`/marketplace?categoryId=${category._id}`}
                className="link cat-card"
                key={category._id}
              >
                {category.image ? (
                  <img
                    src={getImageUrl(category.image)}
                    alt={category.categoryName}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="category-placeholder">
                    <FiBriefcase />
                  </div>
                )}

                <div className="overlay">
                  <span>{category.description || "Explore services"}</span>
                  <h3>{category.categoryName}</h3>
                  <small>
                    Explore category <FiArrowRight />
                  </small>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* FEATURED SERVICES */}
      <section className="featured-section">
        <div className="container section">
          <div className="section-head">
            <div>
              <span className="section-label">HANDPICKED FOR YOU</span>
              <h2>Featured services</h2>
              <p>Discover services offered by our registered freelancers.</p>
            </div>

            <Link to="/marketplace" className="link see-all">
              Browse marketplace <FiArrowRight />
            </Link>
          </div>

          {serviceLoading ? (
            <div className="home-state">
              <div className="home-spinner" />
              <p>Loading featured services...</p>
            </div>
          ) : serviceError ? (
            <div className="home-state home-error">
              <p>{serviceError}</p>
              <button onClick={() => window.location.reload()}>
                Try again
              </button>
            </div>
          ) : services.length === 0 ? (
            <div className="home-state">
              <p>No services are available at the moment.</p>
              <Link to="/marketplace" className="home-outline-btn">
                Explore marketplace
              </Link>
            </div>
          ) : (
            <div className="service-grid">
              {services.map((service) => {
                const freelancer = service.freelancerId;
                const category = service.categoryId;
                const image = service.images?.[0];

                const freelancerId =
                  typeof freelancer === "object"
                    ? freelancer?._id
                    : freelancer;

                return (
                  <article className="home-service-card" key={service._id}>
                    <button
                      type="button"
                      className="service-image"
                      onClick={() => navigate(`/service/${service._id}`)}
                      aria-label={`View ${service.title}`}
                    >
                      {image ? (
                        <img
                          src={getImageUrl(image)}
                          alt={service.title}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="service-placeholder">
                          <FiBriefcase />
                          <span>SkillBridge Service</span>
                        </div>
                      )}

                      <span className="service-category">
                        {category?.categoryName || "General"}
                      </span>
                    </button>

                    <div className="service-card-body">
                      <div className="service-freelancer">
                        {freelancer?.profileImage ? (
                          <img
                            src={getImageUrl(freelancer.profileImage)}
                            alt={freelancer.name || "Freelancer"}
                          />
                        ) : (
                          <div className="service-avatar-placeholder">
                            {(freelancer?.name || "F")
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                        )}

                        <div>
                          <span>{freelancer?.name || "Freelancer"}</span>

                          {freelancer?.location && (
                            <small>{freelancer.location}</small>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        className="service-title"
                        onClick={() => navigate(`/service/${service._id}`)}
                      >
                        {service.title}
                      </button>

                      <p className="service-description">
                        {service.description}
                      </p>

                      <div className="service-meta">
                        <span>
                          <FiClock />
                          {service.deliveryTime} days
                        </span>

                        <span>
                          <FiRefreshCw />
                          {service.revisions ?? 0} revisions
                        </span>
                      </div>

                      <div className="service-footer">
                        <div className="service-price">
                          <small>Starting at</small>
                          <strong>₹{formatPrice(service.price)}</strong>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigate(`/service/${service._id}`)}
                        >
                          View Details <FiArrowRight />
                        </button>
                      </div>

                      {freelancerId && (
                        <button
                          type="button"
                          className="service-profile-link"
                          onClick={() =>
                            navigate(`/freelancer/${freelancerId}`)
                          }
                        >
                          View freelancer profile
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how">
        <div className="container">
          <div className="section-head center">
            <div>
              <span className="section-label">SIMPLE PROCESS</span>
              <h2>How SkillBridge works</h2>
              <p>Get your project moving in four simple steps.</p>
            </div>
          </div>

          <div className="steps">
            {steps.map((step) => (
              <div className="step" key={step.no}>
                <span className="step-number">{step.no}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="section container why">
        <div className="why-left">
          <span className="section-label">WHY SKILLBRIDGE</span>

          <h2>A better way to connect with freelance talent.</h2>

          <p className="why-intro">
            From discovering services to completing an order, SkillBridge
            brings the essential tools together in one place.
          </p>

          <div className="benefits">
            {benefits.map((benefit) => (
              <div className="benefit" key={benefit.title}>
                <div className="benefit-icon">{benefit.icon}</div>

                <div>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="why-right">
          <img
            src="https://images.pexels.com/photos/7532110/pexels-photo-7532110.jpeg?auto=compress&cs=tinysrgb&w=1000"
            alt="Freelancer working on a laptop"
          />

          <div className="why-image-note">
            <FiCheckCircle />
            <div>
              <strong>Your project, your way.</strong>
              <span>Find the services that fit your needs.</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container">
        <div className="cta">
          <div>
            <span className="cta-label">LET'S GET STARTED</span>
            <h2>Have a project in mind?</h2>
            <p>
              Discover talented freelancers or join SkillBridge and start
              offering your own services.
            </p>
          </div>

          <div className="cta-btns">
            <Link to="/register" className="link btn primary">
              Join SkillBridge <FiArrowRight />
            </Link>

            <Link to="/marketplace" className="link btn ghost">
              Browse services
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;
