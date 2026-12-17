import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiMenu, FiX } from "react-icons/fi";
import { ROUTES, SITE, findRoute } from "../../data/site";
import SocialLinks from "../ui/SocialLinks";

const NAV = ROUTES.filter((r) => r.nav);

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(null);
  const [hovered, setHovered] = useState(null);
  const { pathname } = useLocation();
  const activePath = findRoute(pathname)?.path;
  const pillAt = hovered ?? activePath;

  // Cursor-following light on the glass (CSS vars, no re-render).
  const onGlassMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  // Close the drawer when the route changes (derived during render, no effect).
  if (open && openedAt !== pathname) {
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll + close on Escape while the mobile drawer is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    setOpenedAt(pathname);
    setOpen((o) => !o);
  };

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <a href="#main" className="skip-link">Skip to content</a>
      <nav className="navbar" aria-label="Primary" onPointerMove={onGlassMove}>
        <span className="nav-spotlight" aria-hidden="true" />
        <Link to="/" className="brand" aria-label={`${SITE.name} – Home`}>
          <img src="/logo.svg" alt="" width="34" height="34" className="brand-logo" />
          <span className="brand-name">
            Sudipta <span className="brand-accent">Majumder</span>
          </span>
        </Link>

        <ul className="nav-links" onPointerLeave={() => setHovered(null)}>
          {NAV.map((r) => (
            <li key={r.path}>
              <NavLink
                to={r.path}
                end={r.path === "/"}
                className="nav-link"
                onPointerEnter={() => setHovered(r.path)}
                onFocus={() => setHovered(r.path)}
                onBlur={() => setHovered(null)}
              >
                {pillAt === r.path && (
                  <motion.span
                    layoutId="nav-pill"
                    className={`nav-pill ${r.path === activePath ? "is-active" : ""}`}
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    aria-hidden="true"
                  />
                )}
                <span className="nav-label">{r.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="menu-toggle icon-btn"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={toggle}
        >
          {open ? <FiX /> : <FiMenu />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="drawer-backdrop"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              id="mobile-menu"
              className="drawer"
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <ul className="drawer-list">
                {NAV.map((r, i) => (
                  <motion.li
                    key={r.path}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * i }}
                  >
                    <NavLink to={r.path} end={r.path === "/"} className="drawer-link" onClick={() => setOpen(false)}>
                      {r.label}
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
              <div className="drawer-connect">
                <span className="drawer-connect-label">Connect</span>
                <SocialLinks className="social-links drawer-socials" />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
