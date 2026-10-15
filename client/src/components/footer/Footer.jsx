// import React from "react";
// import "./Footer.scss";

// const Footer = () => {
//   return (
//     <div className="footer">
//       <div className="container">
//         <div className="top">
//           <div className="item">
//             <h2>Categories</h2>
//             <span>Graphics & Design</span>
//             <span>Digital Marketing</span>
//             <span>Writing & Translation</span>
//             <span>Video & Animation</span>
//             <span>Music & Audio</span>
//             <span>Programming & Tech</span>
//             <span>Data</span>
//             <span>Business</span>
//             <span>Lifestyle</span>
//             <span>Photography</span>
//             <span>Sitemap</span>
//           </div>
//           <div className="item">
//             <h2>About</h2>
//             <span>Press & News</span>
//             <span>Partnerships</span>
//             <span>Privacy Policy</span>
//             <span>Terms of Service</span>
//             <span>Intellectual Property Claims</span>
//             <span>Investor Relations</span>
//             <span>Contact Sales</span>
//           </div>
//           <div className="item">
//             <h2>Support</h2>
//             <span>Help & Support</span>
//             <span>Trust & Safety</span>
//             <span>Selling on Skillora</span>
//             <span>Buying on Skillora</span>
//           </div>
//           <div className="item">
//             <h2>Community</h2>
//             <span>Customer Success Stories</span>
//             <span>Community hub</span>
//             <span>Forum</span>
//             <span>Events</span>
//             <span>Blog</span>
//             <span>Influencers</span>
//             <span>Affiliates</span>
//             <span>Podcast</span>
//             <span>Invite a Friend</span>
//             <span>Become a Seller</span>
//             <span>Community Standards</span>
//           </div>
//           <div className="item">
//             <h2>More From Skillora</h2>
//             <span>Skillora Business</span>
//             <span>Skillora Pro</span>
//             <span>Skillora Logo Maker</span>
//             <span>Skillora Guides</span>
//             <span>Get Inspired</span>
//             <span>Skillora Select</span>
//             <span>ClearVoice</span>
//             <span>Skillora Workspace</span>
//             <span>Learn</span>
//             <span>Working Not Working</span>
//           </div>
//         </div>
//         <hr />
//         <div className="bottom">
//           <div className="left">
//             <h2>skillora</h2>
//             <span>© Skillora International Ltd. 2023</span>
//           </div>
//           <div className="right">
//             <div className="social">
//               <img src="/img/twitter.png" alt="" />
//               <img src="/img/facebook.png" alt="" />
//               <img src="/img/linkedin.png" alt="" />
//               <img src="/img/pinterest.png" alt="" />
//               <img src="/img/instagram.png" alt="" />
//             </div>
//             <div className="link">
//               <img src="/img/language.png" alt="" />
//               <span>English</span>
//             </div>
//             <div className="link">
//               <img src="/img/coin.png" alt="" />
//               <span>USD</span>
//             </div>
//             <img src="/img/accessibility.png" alt="" />
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Footer;


import React from "react";
import { Link } from "react-router-dom";
import {
  FiFacebook,
  FiInstagram,
  FiLinkedin,
  FiTwitter,
  FiArrowUpRight,
} from "react-icons/fi";
import "./Footer.scss";

const footerSections = [
  {
    title: "Categories",
    links: [
      "Graphics & Design",
      "Digital Marketing",
      "Writing & Translation",
      "Video & Animation",
      "Programming & Tech",
      "Data & AI",
      "Business",
      "Photography",
    ],
  },
  {
    title: "For Clients",
    links: [
      "How to Hire",
      "Explore Services",
      "Post a Project",
      "Manage Orders",
      "Client Success Stories",
      "Help & Support",
    ],
  },
  {
    title: "For Freelancers",
    links: [
      "Become a Freelancer",
      "Create a Service",
      "Find Projects",
      "Manage Orders",
      "Freelancer Resources",
      "Community",
    ],
  },
  {
    title: "About Skillora",
    links: [
      "About Us",
      "Our Community",
      "Careers",
      "Contact Us",
      "Privacy Policy",
      "Terms of Service",
    ],
  },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Main footer */}
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              skillora<span>.</span>
            </Link>

            <p className="footer-description">
              Find the right talent. Build something amazing.
              Skillora connects businesses with skilled freelancers
              to bring great ideas to life.
            </p>

            <div className="footer-trust">
              <span className="trust-dot" />
              Connecting talent with opportunity
            </div>
          </div>

          <div className="footer-links">
            {footerSections.map((section) => (
              <div className="footer-column" key={section.title}>
                <h3>{section.title}</h3>

                {section.links.map((link) => (
                  <Link
                    to="/"
                    className="footer-link"
                    key={link}
                    onClick={() => {
                      // Replace with the appropriate route when available.
                    }}
                  >
                    {link}
                    <FiArrowUpRight className="footer-link-icon" />
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter-style call to action */}
        <div className="footer-cta">
          <div>
            <h3>Great work starts with the right connection.</h3>
            <p>
              Discover talented people and exciting opportunities on Skillora.
            </p>
          </div>

          <Link to="/" className="footer-cta-button">
            Explore Skillora
            <FiArrowUpRight />
          </Link>
        </div>

        {/* Bottom footer */}
        <div className="footer-bottom">
          <div className="footer-bottom-left">
            <Link to="/" className="footer-bottom-logo">
              skillora<span>.</span>
            </Link>

            <span className="footer-copyright">
              © {currentYear} Skillora. All rights reserved.
            </span>
          </div>

          <div className="footer-socials">
            <a
              href="https://www.linkedin.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
            >
              <FiLinkedin />
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <FiInstagram />
            </a>

            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
            >
              <FiFacebook />
            </a>

            <a
              href="https://twitter.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Twitter"
            >
              <FiTwitter />
            </a>
          </div>

          <div className="footer-legal">
            <Link to="/">Privacy</Link>
            <Link to="/">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
