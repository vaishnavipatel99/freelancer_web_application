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
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiArrowRight,
  FiCheckCircle,
  FiShield,
  FiClock,
  FiDollarSign,
  FiStar,
  FiUsers,
  FiBriefcase,
  FiMessageSquare,
} from "react-icons/fi";
import "./Home.scss";

import { cards, projects } from "../../data";

const popular = ["Website Design", "Logo Design", "WordPress", "AI Services", "Video Editing"];

const stats = [
  { icon: <FiUsers />, value: "50K+", label: "Skilled Freelancers" },
  { icon: <FiBriefcase />, value: "120K+", label: "Projects Completed" },
  { icon: <FiStar />, value: "4.9/5", label: "Average Rating" },
  { icon: <FiDollarSign />, value: "$25M+", label: "Paid to Freelancers" },
];

const steps = [
  { no: "01", title: "Post or Search", desc: "Browse services or tell us what you need in a few words." },
  { no: "02", title: "Hire the Best", desc: "Compare profiles, reviews and prices, then choose your expert." },
  { no: "03", title: "Chat & Collaborate", desc: "Share files and feedback with built-in messaging." },
  { no: "04", title: "Pay Securely", desc: "Release payment only when you're 100% satisfied." },
];

const benefits = [
  { icon: <FiDollarSign />, title: "Budget friendly", desc: "Fixed prices for every budget. No hourly surprises." },
  { icon: <FiClock />, title: "Fast delivery", desc: "Find the right freelancer and get work started in minutes." },
  { icon: <FiShield />, title: "Secure payments", desc: "Your money is protected until the work is approved." },
  { icon: <FiMessageSquare />, title: "24/7 support", desc: "Our team is here to help you any time of day." },
];

const testimonials = [
  {
    name: "Rahul Sharma",
    role: "Founder, StartKart",
    text: "I hired a developer in one day and our website went live within a week. Amazing experience!",
    img: "https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=200",
  },
  {
    name: "Emily Carter",
    role: "Marketing Head, Bloom",
    text: "The quality of designers here is outstanding. Our new brand identity is exactly what we wanted.",
    img: "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200",
  },
  {
    name: "Arjun Mehta",
    role: "Freelance Developer",
    text: "As a freelancer I get steady clients and secure payments. This platform changed my career.",
    img: "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=200",
  },
];

const Home = () => {
  const [input, setInput] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/gigs?search=${input}`);
  };

  return (
    <div className="home">
      {/* HERO */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-left">
            <span className="badge">#1 Freelance Marketplace</span>
            <h1>
              Hire top <span>freelancers</span> for any job, online.
            </h1>
            <p>
              Millions of businesses use our platform to turn ideas into reality.
              Find skilled experts in design, development, marketing and more.
            </p>
            <form className="search" onSubmit={handleSearch}>
              <FiSearch className="search-icon" />
              <input
                type="text"
                placeholder='Try "logo design" or "react developer"'
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button type="submit">Search</button>
            </form>
            <div className="popular">
              <span>Popular:</span>
              {popular.map((item) => (
                <button key={item} onClick={() => navigate(`/gigs?search=${item}`)}>
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="hero-right">
            <img
              className="hero-img"
              src="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1200"
              alt="Freelancers working"
            />
            <div className="float-card top">
              <FiCheckCircle />
              <div>
                <b>Order Completed</b>
                <small>Logo design delivered</small>
              </div>
            </div>
            <div className="float-card bottom">
              <FiStar />
              <div>
                <b>4.9 Rating</b>
                <small>From 12K+ reviews</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUSTED BY */}
      <section className="trusted">
        <div className="container">
          <span>Trusted by:</span>
          <ul>
            <li>Meta</li>
            <li>Google</li>
            <li>Netflix</li>
            <li>P&amp;G</li>
            <li>PayPal</li>
          </ul>
        </div>
      </section>

      {/* STATS */}
      <section className="stats container">
        {stats.map((s) => (
          <div className="stat" key={s.label}>
            <div className="icon">{s.icon}</div>
            <h3>{s.value}</h3>
            <p>{s.label}</p>
          </div>
        ))}
      </section>

      {/* CATEGORIES */}
      <section className="section container">
        <div className="section-head">
          <div>
            <h2>Popular services</h2>
            <p>Explore the most in-demand categories</p>
          </div>
          <Link to="/gigs" className="link see-all">
            View all <FiArrowRight />
          </Link>
        </div>
        <div className="cat-grid">
          {cards.map((card) => (
            <Link to={`/gigs?cat=${card.title}`} className="link cat-card" key={card.id}>
              <img src={card.img} alt={card.title} />
              <div className="overlay">
                <span>{card.desc}</span>
                <h4>{card.title}</h4>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how">
        <div className="container">
          <div className="section-head center">
            <div>
              <h2>How it works</h2>
              <p>Get your work done in four simple steps</p>
            </div>
          </div>
          <div className="steps">
            {steps.map((step) => (
              <div className="step" key={step.no}>
                <span className="no">{step.no}</span>
                <h4>{step.title}</h4>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY US */}
      <section className="section container why">
        <div className="why-left">
          <h2>A whole world of freelance talent at your fingertips</h2>
          <div className="benefits">
            {benefits.map((b) => (
              <div className="benefit" key={b.title}>
                <div className="icon">{b.icon}</div>
                <div>
                  <h4>{b.title}</h4>
                  <p>{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="why-right">
          <img
            src="https://images.pexels.com/photos/7532110/pexels-photo-7532110.jpeg?auto=compress&cs=tinysrgb&w=1000"
            alt="Freelancer at work"
          />
        </div>
      </section>

      {/* PROJECTS */}
      <section className="section container">
        <div className="section-head">
          <div>
            <h2>Made by our freelancers</h2>
            <p>Get inspired by work done on our platform</p>
          </div>
        </div>
        <div className="project-grid">
          {projects.map((p) => (
            <div className="project-card" key={p.id}>
              <img className="cover" src={p.img} alt={p.cat} />
              <div className="info">
                <img src={p.pp} alt={p.username} />
                <div>
                  <h4>{p.cat}</h4>
                  <span>by {p.username}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonials">
        <div className="container">
          <div className="section-head center">
            <div>
              <h2>What our users say</h2>
              <p>Real stories from clients and freelancers</p>
            </div>
          </div>
          <div className="t-grid">
            {testimonials.map((t) => (
              <div className="t-card" key={t.name}>
                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <FiStar key={i} />
                  ))}
                </div>
                <p>"{t.text}"</p>
                <div className="user">
                  <img src={t.img} alt={t.name} />
                  <div>
                    <b>{t.name}</b>
                    <small>{t.role}</small>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container">
        <div className="cta">
          <div>
            <h2>Ready to get started?</h2>
            <p>Join as a client to hire talent, or as a freelancer to start earning.</p>
          </div>
          <div className="cta-btns">
            <Link to="/register" className="link btn primary">
              Join now
            </Link>
            <Link to="/gigs" className="link btn ghost">
              Browse services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
