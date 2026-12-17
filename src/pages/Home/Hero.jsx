import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Typewriter from "typewriter-effect";
import { FiDownload, FiArrowRight, FiChevronDown, FiAward, FiCpu } from "react-icons/fi";
import SocialLinks from "../../components/ui/SocialLinks";
import { useReducedMotion } from "../../hooks/useMediaQuery";
import { SITE } from "../../data/site";

const ease = [0.22, 1, 0.36, 1];
const item = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease },
});

export default function Hero() {
  const reducedMotion = useReducedMotion();

  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div className="hero-copy">
          <motion.p className="eyebrow" {...item(0)}>
            <span className="status-dot" aria-hidden="true" /> Research Scholar · IIT Kharagpur
          </motion.p>

          <motion.h1 id="hero-title" className="hero-title" {...item(0.08)}>
            <span className="hero-hello">Hello, I’m</span>
            <span className="name-gradient">Sudipta Majumder</span>
          </motion.h1>

          {/* A div, not a p: Typewriter renders its own <div>. */}
          <motion.div className="hero-role" {...item(0.16)}>
            <span className="muted">I’m a&nbsp;</span>
            {reducedMotion ? (
              <span>Quantum Machine Learning Researcher</span>
            ) : (
              <Typewriter
                options={{
                  strings: ["QML Researcher", "Qiskit Advocate", "Quantum Optimization Researcher", "Schrödinger Coder"],
                  autoStart: true,
                  loop: true,
                  delay: 55,
                  deleteSpeed: 30,
                }}
              />
            )}
          </motion.div>

          <motion.p className="hero-desc" {...item(0.24)}>
            CSIR Research Fellow at IIT Kharagpur and <strong>Qiskit Advocate (Tier 1)</strong>. My
            research lies in <strong>Quantum Machine Learning</strong> and{" "}
            <strong>Quantum Optimization</strong>. Exploring new techniques to bridge <strong>Quantum Computing</strong> and <strong>Machine Learning</strong>.
    
          </motion.p>

          <motion.div className="hero-actions" {...item(0.32)}>
            <a href={SITE.cvUrl} className="btn btn-primary" download="Sudipta_Majumder_CV.pdf" rel="noopener">
              <FiDownload aria-hidden="true" /> Download CV
            </a>
            <Link to="/contact" className="btn btn-ghost">
              Get in touch <FiArrowRight aria-hidden="true" />
            </Link>
          </motion.div>

          <motion.div {...item(0.4)}>
            <SocialLinks className="social-links hero-socials" />
          </motion.div>
        </div>

        <motion.figure
          className="hero-visual"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease }}
        >
          <div className="hero-stage">
            <span className="hero-disc" aria-hidden="true" />
            <span className="hero-orbit" aria-hidden="true" />
            <div className="hero-cutout">
              <img
                src="/profile-cutout-560.webp"
                srcSet="/profile-cutout-560.webp 560w, /profile-cutout-960.webp 960w"
                sizes="(max-width: 899px) 66vw, 400px"
                width="560"
                height="674"
                alt="Portrait of Sudipta Majumder"
                className="hero-portrait"
                fetchPriority="high"
                decoding="async"
              />
            </div>
          </div>

          <figcaption className="portrait-badges">
            <span className="portrait-badge badge-top">
              <FiAward aria-hidden="true" />
              <span>
                <strong>Qiskit Advocate</strong>
                <small>Tier 1</small>
              </span>
            </span>
            <span className="portrait-badge badge-bottom">
              <FiCpu aria-hidden="true" />
              <span>
                <strong>QML & Optimization</strong>
              </span>
            </span>
          </figcaption>
        </motion.figure>
      </div>

      <a href="#about" className="scroll-cue" aria-label="Scroll to About section">
        <FiChevronDown aria-hidden="true" />
      </a>
    </section>
  );
}
