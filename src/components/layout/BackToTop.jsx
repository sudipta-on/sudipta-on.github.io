import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { FiArrowUp } from "react-icons/fi";

/** Floating corner button with a scroll-progress ring; appears after scrolling. */
export default function BackToTop() {
  const { scrollY, scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setVisible(y > 600));

  const R = 22;

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          className="back-to-top"
          aria-label="Back to top"
          title="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          initial={{ opacity: 0, scale: 0.6, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 24 }}
          whileHover={{ y: -4, scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: "spring", stiffness: 380, damping: 24 }}
        >
          <svg className="btt-ring" viewBox="0 0 52 52" aria-hidden="true">
            <circle cx="26" cy="26" r={R} className="btt-track" />
            <motion.circle
              cx="26" cy="26" r={R}
              className="btt-progress"
              style={{ pathLength: scrollYProgress }}
            />
          </svg>
          <FiArrowUp className="btt-icon" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
