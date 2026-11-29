
import React from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiSearch,
  FiUserPlus,
  FiFileText,
  FiMessageCircle,
  FiCreditCard,
  FiCheckCircle,
  FiStar,
  FiBriefcase,
  FiUsers,
  FiShield,
  FiBell,
  FiTrendingUp,
} from "react-icons/fi";
import "./HowItWorks.scss";

const HowItWorks = () => {
  const clientSteps = [
    {
      icon: <FiUserPlus />,
      number: "01",
      title: "Create Your Account",
      description:
        "Sign up as a client and set up your profile to get started.",
    },
    {
      icon: <FiSearch />,
      number: "02",
      title: "Find the Right Freelancer",
      description:
        "Explore freelancer profiles, compare skills, and choose the right professional.",
    },
    {
      icon: <FiMessageCircle />,
      number: "03",
      title: "Discuss Your Requirements",
      description:
        "Connect with freelancers through real-time messaging and explain your project needs.",
    },
    {
      icon: <FiCreditCard />,
      number: "04",
      title: "Place an Order",
      description:
        "Choose a service or proceed with an agreed project and complete the payment process.",
    },
    {
      icon: <FiCheckCircle />,
      number: "05",
      title: "Receive Your Work",
      description:
        "Track your order, receive completed work, and review the freelancer.",
    },
  ];

  const freelancerSteps = [
    {
      icon: <FiUserPlus />,
      number: "01",
      title: "Join Skillora",
      description:
        "Create your freelancer account and build a professional profile.",
    },
    {
      icon: <FiBriefcase />,
      number: "02",
      title: "Publish Your Services",
      description:
        "Showcase your expertise by creating services with descriptions and pricing.",
    },
    {
      icon: <FiSearch />,
      number: "03",
      title: "Explore Projects",
      description:
        "Discover available client projects that match your skills and interests.",
    },
    {
      icon: <FiMessageCircle />,
      number: "04",
      title: "Connect With Clients",
      description:
        "Discuss requirements, clarify expectations, and keep communication organized.",
    },
    {
      icon: <FiTrendingUp />,
      number: "05",
      title: "Deliver and Grow",
      description:
        "Complete orders, receive client reviews, and build your professional reputation.",
    },
  ];

  const features = [
    {
      icon: <FiUsers />,
      title: "Freelancer Marketplace",
      description:
        "Discover talented professionals and explore their skills and services.",
    },
    {
      icon: <FiMessageCircle />,
      title: "Real-Time Messaging",
      description:
        "Communicate directly with clients and freelancers throughout the work process.",
    },
    {
      icon: <FiCreditCard />,
      title: "Online Payments",
      description:
        "Complete transactions through the platform's payment process.",
    },
    {
      icon: <FiBell />,
      title: "Instant Notifications",
      description:
        "Stay updated about important messages, orders, and platform activities.",
    },
    {
      icon: <FiStar />,
      title: "Ratings and Reviews",
      description:
        "Build trust through client feedback and freelancer ratings.",
    },
    {
      icon: <FiShield />,
      title: "Order Management",
      description:
        "Keep track of orders and monitor progress from one place.",
    },
  ];

  const StepCard = ({ step }) => (
    <div className="hiw-step-card">
      <div className="hiw-step-top">
        <div className="hiw-step-icon">{step.icon}</div>
        <span className="hiw-step-number">{step.number}</span>
      </div>

      <h3>{step.title}</h3>
      <p>{step.description}</p>
    </div>
  );

  return (
    <main className="how-it-works">

      {/* HERO SECTION */}
      <section className="hiw-hero">
        <div className="hiw-hero-content">
          <span className="hiw-eyebrow">
            <FiStar /> YOUR WORK. YOUR WAY.
          </span>

          <h1>
            Great work starts
            <br />
            with <span>the right connection.</span>
          </h1>

          <p>
            Whether you're looking to hire skilled professionals or grow
            your freelance career, Skillora makes collaboration simple.
          </p>

          <div className="hiw-hero-buttons">
            <Link to="/marketplace" className="hiw-primary-btn">
              Find Talent <FiArrowRight />
            </Link>

            <Link to="/register" className="hiw-secondary-btn">
              Become a Freelancer
            </Link>
          </div>

          <div className="hiw-hero-note">
            <FiCheckCircle />
            One platform. Endless possibilities.
          </div>
        </div>

        <div className="hiw-hero-visual">
          <div className="hiw-visual-card hiw-visual-main">
            <div className="hiw-visual-header">
              <div className="hiw-visual-avatar">S</div>
              <div>
                <strong>Project Collaboration</strong>
                <span>Work in progress</span>
              </div>
              <span className="hiw-status">Active</span>
            </div>

            <div className="hiw-visual-divider" />

            <div className="hiw-visual-task">
              <span>Website Development</span>
              <strong>Project Progress</strong>
              <div className="hiw-progress">
                <span />
              </div>
              <small>75% completed</small>
            </div>

            <div className="hiw-visual-bottom">
              <div className="hiw-mini-avatar">C</div>
              <div className="hiw-mini-avatar">F</div>
              <span>Working together</span>
            </div>
          </div>

          <div className="hiw-floating-card hiw-floating-top">
            <FiCheckCircle />
            <div>
              <strong>Order Completed</strong>
              <span>Work delivered successfully</span>
            </div>
          </div>

          <div className="hiw-floating-card hiw-floating-bottom">
            <FiStar />
            <div>
              <strong>5.0 Rating</strong>
              <span>Great collaboration!</span>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="hiw-intro">
        <span className="hiw-section-label">HOW SKILLORA WORKS</span>
        <h2>Everything you need to get work done</h2>
        <p>
          Skillora brings clients and freelancers together in one place.
          Find opportunities, share ideas, manage orders, and turn skills
          into successful projects.
        </p>
      </section>

      {/* CLIENT PROCESS */}
      <section className="hiw-process-section">
        <div className="hiw-section-heading">
          <div>
            <span className="hiw-section-label">FOR CLIENTS</span>
            <h2>Get your work done, step by step.</h2>
          </div>

          <Link to="/marketplace" className="hiw-text-link">
            Find Freelancers <FiArrowRight />
          </Link>
        </div>

        <div className="hiw-steps-grid">
          {clientSteps.map((step) => (
            <StepCard key={step.number} step={step} />
          ))}
        </div>
      </section>

      {/* FREELANCER PROCESS */}
      <section className="hiw-freelancer-section">
        <div className="hiw-section-heading">
          <div>
            <span className="hiw-section-label">FOR FREELANCERS</span>
            <h2>Turn your skills into opportunities.</h2>
          </div>

          <Link to="/register" className="hiw-text-link">
            Join as Freelancer <FiArrowRight />
          </Link>
        </div>

        <div className="hiw-steps-grid">
          {freelancerSteps.map((step) => (
            <StepCard key={step.number} step={step} />
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="hiw-features-section">
        <div className="hiw-features-heading">
          <span className="hiw-section-label">WHY SKILLORA</span>
          <h2>Everything works better together.</h2>
          <p>
            Powerful tools designed to make freelancing and collaboration
            easier.
          </p>
        </div>

        <div className="hiw-features-grid">
          {features.map((feature, index) => (
            <div className="hiw-feature-card" key={index}>
              <div className="hiw-feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="hiw-cta">
        <div>
          <span className="hiw-section-label">YOUR NEXT STEP STARTS HERE</span>
          <h2>Ready to make something happen?</h2>
          <p>
            Join Skillora and connect with people who help turn ideas into
            results.
          </p>
        </div>

        <div className="hiw-cta-buttons">
          <Link to="/marketplace" className="hiw-primary-btn">
            Hire Talent <FiArrowRight />
          </Link>

          <Link to="/register" className="hiw-cta-register">
            Start Freelancing
          </Link>
        </div>
      </section>

    </main>
  );
};

export default HowItWorks;
