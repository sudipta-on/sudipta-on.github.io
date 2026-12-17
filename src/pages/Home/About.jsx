import { motion } from "framer-motion";
import { FiCpu, FiLayers, FiActivity, FiCode, FiBarChart2, FiRadio, FiMapPin, FiTarget, FiUsers, FiMusic, FiPenTool, FiBookOpen, FiZap} from "react-icons/fi";
import { TbDeviceGamepad2, TbCircuitResistor, TbCamera, TbSpeakerphone } from "react-icons/tb";
import { SiPython, SiQiskit, SiNumpy, SiTensorflow, SiPytorch, SiNvidia, SiReact } from "react-icons/si";
import Reveal from "../../components/ui/Reveal";
import SectionHeading from "../../components/ui/SectionHeading";
import SocialLinks from "../../components/ui/SocialLinks";

/* ------------------------------------------------------------------ */
/* About: who I am, outside the CV. Edit freely.                       */
/* ------------------------------------------------------------------ */

const FACTS = [
  { Icon: FiMapPin, k: "Affiliation", v: "IIT Kharagpur, India" },
  { Icon: FiTarget, k: "Research focus", v: "Quantum Optimization & QML" },
  { Icon: FiUsers, k: "Community", v: "Qiskit Advocate · Tier 1" },
];

const BEYOND = [
  { Icon: FiMusic, title: "Music & Moments", text: "Enjoying music, discovering new sounds and finding inspiration beyond research." },
  { Icon: FiPenTool, title: "Creative Design", text: "Exploring visual storytelling, digital design and creative web experiences." },
  { Icon: FiBookOpen, title: "Teaching & Learning", text: "Interested in teaching and making complex scientific ideas easier to understand." },
  { Icon: FiCode, title: "Building Interactive Tools", text: "Creating educational tools, scientific visualizations and interactive quantum experiences."},
];

/* ------------------------------------------------------------------ */
/* Skills: grouped from my CV.                                        */
/* ------------------------------------------------------------------ */


const STACK = [
  { n: "Python", Icon: SiPython },
  { n: "Qiskit", Icon: SiQiskit },
  { n: "PennyLane" },
  { n: "PyTorch", Icon: SiPytorch },
  { n: "CUDA", Icon: SiNvidia },
  // { n: "NetKet" },
  // { n: "NumPy", Icon: SiNumpy },
  // { n: "JAX" },
  { n: "React", Icon: SiReact },
  // { n: "JavaScript" },
  { n: "QuTiP" },
  // { n: "Tailwind CSS" },
  // { n: "TensorFlow", Icon: SiTensorflow },
];
/* Core skills end with `*` and show as chips; the rest are listed under "Also". */
const SKILLS = [
  { id: "quantum", group: "Quantum Computing", Icon: FiCpu, items: ["Qiskit*", "PennyLane*", "Qiskit Runtime*", "QuTiP", "CUDA-Q", "IonQ",  ] },
  { id: "optimization", group: "Quantum Optimization", Icon: FiTarget, items: ["MaxCut*", "Graph Partitioning*", "QAOA Variants*", "Hybrid Optimization", "Quantum Annealing"],},
  { id: "simulation", group: "Quantum Simulation & Control", Icon: FiActivity, items: [ "QuTiP*", "NetKet*", "Measurement-based Feedback", "Quantum State Control", "Numerical Simulation", ],},
  { id: "ml", group: "Machine Learning & AI", Icon: FiLayers, items: [ "PyTorch*", "Deep Reinforcement Learning*", "PPO*", "Graph Neural Networks*", "Scikit-learn", "TensorFlow", ], },
  { id: "scientific", group: "Scientific Computing", Icon: FiBarChart2, items: [ "Python*", "Jupyter*", "NumPy", "Pandas", "Matplotlib", "Scipy", "React", "Javascript", "C++" ],},
  { id: "gpu", group: "GPU & High-Performance Computing", Icon: FiZap, items: [ "CUDA*", "GPU-Accelerated Computing*", "PyTorch GPU", "GPU-based Quantum Simulation", "Parallel Computing", ],},
];

const chipList = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0.1 } },
};
const chip = {
  hidden: { opacity: 0, y: 6 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

function SkillGrid() {
  return (
    <ul className="skg">
      {SKILLS.map(({ id, group, Icon, items }, i) => (
        <motion.li
          key={id}
          className="skg-card"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45, delay: 0.05 * i, ease: [0.22, 1, 0.36, 1] }}
        >
          <h4 className="skg-head">
            <span className="skg-icon"><Icon aria-hidden="true" /></span>
            {group}
          </h4>
          {(() => {
            const core = items.filter((n) => n.endsWith("*")).map((n) => n.slice(0, -1));
            const more = items.filter((n) => !n.endsWith("*"));
            return (
              <>
                <motion.ul className="skg-chips" aria-label={`${group}: core`} variants={chipList} initial="hidden" whileInView="show" viewport={{ once: true }}>
                  {core.map((n) => (
                    <motion.li key={n} variants={chip}>{n}</motion.li>
                  ))}
                </motion.ul>
                {more.length > 0 && (
                  <p className="skg-more">
                    <span className="skg-more-label">Also</span>
                    {more.map((n) => <span key={n} className="skg-more-item">{n}</span>)}
                  </p>
                )}
              </>
            );
          })()}
        </motion.li>
      ))}
    </ul>
  );
}

export default function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container">
        <SectionHeading id="about-title" eyebrow="About" accent="About" title="Me" />

        <Reveal className="card about-card">
          <figure className="about-figure">
            <img
              src="/illustrations/sudipta-portrait.webp"
              alt="Illustrated portrait of Sudipta Majumder in a hoodie with a |ψ⟩ logo, arms crossed"
              width="640"
              height="815"
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              <strong>Sudipta Majumder</strong>
              <span>Research Scholar · IIT Kharagpur</span>
              <SocialLinks className="social-links about-socials" />
            </figcaption>
          </figure>

          <div className="about-intro">
            <h3 className="about-lead"> Exploring the intersection of{" "} <span className="text-gradient">Quantum Computing, Physics & AI</span>.</h3>
            <p>
              I'm Sudipta Majumder, a Research Scholar in the Department of Physics at IIT Kharagpur. With a background in physics 
              and a passion for computational problem-solving, I enjoy turning complex ideas into practical implementations.
            </p>
            <dl className="about-facts">
              {FACTS.map(({ Icon, k, v }) => (
                <div key={k}>
                  <dt><Icon aria-hidden="true" /> {k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="about-beyond">
            <p className="about-subhead">Beyond research</p>
            <ul className="beyond-grid">
              {BEYOND.map(({ Icon, title, text }) => (
                <li key={title} className="beyond-item">
                  <Icon className="beyond-icon" aria-hidden="true" />
                  <div>
                    <strong>{title}</strong>
                    <span>{text}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal className="skills-head">
          <div>
            <h3 className="sub-title">Skills</h3>
            <p className="skills-sub">Core tools as chips; the rest I’ve used in research and projects.</p>
          </div>
          <div className="stack-row">
            <span className="stack-label">Daily toolkit</span>
            <ul className="stack-strip" aria-label="Daily toolkit">
              {STACK.map(({ n, Icon }) => (
                <li key={n} className="stack-chip">
                  {Icon ? <Icon aria-hidden="true" /> : <span className="stack-dot" aria-hidden="true" />}
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <SkillGrid />
      </div>
    </section>
  );
}
