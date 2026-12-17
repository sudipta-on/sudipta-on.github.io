import { Link } from "react-router-dom";
import { FiBookOpen, FiAward, FiImage, FiArrowUpRight } from "react-icons/fi";
import Hero from "./Hero";
import About from "./About";
import ResearchInterests from "./ResearchInterests";
import SectionHeading from "../../components/ui/SectionHeading";
import TiltCard from "../../components/ui/TiltCard";
import Reveal from "../../components/ui/Reveal";

const EXPLORE = [
  { to: "/publications", Icon: FiBookOpen, title: "Publications", text: "Theses and research projects on RL-based quantum control and chaos analysis." },
  { to: "/experience", Icon: FiAward, title: "Experience", text: "Internships, conferences, Qiskit Fall Fests and certifications." },
  { to: "/gallery", Icon: FiImage, title: "Gallery", text: "Moments from symposia, convocations and lab life." },
];

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <ResearchInterests />

      {/* <section className="section" aria-labelledby="explore-title">
        <div className="container">
          <SectionHeading id="explore-title" eyebrow="Explore" accent="Explore" title="More" />
          <div className="explore-grid">
            {EXPLORE.map(({ to, Icon, title, text }, i) => (
              <Reveal key={to} delay={i * 0.08}>
                <TiltCard as={Link} to={to} className="card explore-card">
                  <Icon className="explore-icon" aria-hidden="true" />
                  <h3>
                    {title} <FiArrowUpRight aria-hidden="true" className="explore-arrow" />
                  </h3>
                  <p>{text}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section> */}
    </>
  );
}
