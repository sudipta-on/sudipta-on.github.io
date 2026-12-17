import { Link } from "react-router-dom";
import { FiMail } from "react-icons/fi";
import SocialLinks from "../ui/SocialLinks";
import ThemeToggle from "./ThemeToggle";
import { ROUTES, SITE } from "../../data/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="brand">
            <img src="/logo.svg" alt="" width="30" height="30" className="brand-logo" />
            <span className="brand-name">Sudipta <span className="brand-accent">Majumder</span></span>
          </Link>
          <p className="muted">
            Quantum Machine Learning · Quantum Optimization
          </p>
          <a href={`mailto:${SITE.email}`} className="text-link footer-mail">
            <FiMail aria-hidden="true" /> {SITE.email}
          </a>
        </div>

        <nav className="footer-nav" aria-label="Footer">
          <h2 className="footer-heading">Navigate</h2>
          <ul>
            {ROUTES.filter((r) => r.nav).map((r) => (
              <li key={r.path}>
                <Link to={r.path}>{r.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer-connect">
          <h2 className="footer-heading">Connect</h2>
          <SocialLinks />
          <h2 className="footer-heading">Appearance</h2>
          <ThemeToggle />
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {year} {SITE.name}. All rights reserved.</p>
        <p>Built with React &amp; three.js</p>
      </div>
    </footer>
  );
}
