import { motion, useScroll } from "framer-motion";
import { useRef } from "react";
import SectionHeading from "../components/ui/SectionHeading";
import TiltCard from "../components/ui/TiltCard";
import Reveal from "../components/ui/Reveal";
import { EDUCATION } from "../data/content";

export default function Education() {
  const listRef = useRef(null);
  // The timeline line "draws" itself as you scroll through the list.
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 80%", "end 60%"] });

  return (
    <section className="section page-top" aria-labelledby="edu-title">
      <div className="container narrow">
        <SectionHeading
          level={1}
          id="edu-title"
          eyebrow="Academic journey"
          accent="Education"
          subtitle="From higher secondary science to doctoral research in quantum machine learning."
        />

        <ol className="timeline" ref={listRef}>
          <span className="timeline-rail" aria-hidden="true">
            <motion.span className="timeline-rail-fill" style={{ scaleY: scrollYProgress }} />
          </span>

          {EDUCATION.map((edu, i) => (
            <Reveal as="li" key={edu.title} className="timeline-item" delay={i * 0.05}>
              <span className={`timeline-dot ${edu.current ? "is-current" : ""}`} aria-hidden="true" />
              <TiltCard as="article" className="card edu-card" max={6}>
                <div className="edu-logo">
                  <img src={edu.logo} alt={`${edu.institute} logo`} width="64" height="64" loading="lazy" />
                </div>
                <div className="edu-body">
                  <header className="edu-head">
                    <h2 className="edu-title">{edu.title}</h2>
                    <span className={`badge ${edu.current ? "badge-live" : ""}`}>{edu.duration}</span>
                  </header>
                  <p className="edu-inst">{edu.institute}</p>
                  <p className="muted">{edu.description}</p>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
