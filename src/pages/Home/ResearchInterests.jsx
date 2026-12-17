import SectionHeading from "../../components/ui/SectionHeading";
import Reveal from "../../components/ui/Reveal";
import BlochPlayground from "./BlochPlayground";

/** Research themes. `status`: current | core | next | past */
const THEMES = [
  { title: "Quantum Optimization", status: "current", statusLabel: "Current research", 
    text: "Investigating variational quantum algorithms for combinatorial optimization, with a particular focus on QAOA and its extensions. My work explores graph partitioning, circuit structure, parameter optimization, solution quality and computational resource requirements across different graph instances.", 
    methods: [ "QAOA & its variants", "MaxCut", "Graph partitioning", "PennyLane", "Classical optimization", ], },
  { title: "Quantum Machine Learning", status: "core", statusLabel: "Research interest",
    text: "Exploring hybrid quantum–classical learning models that combine parameterized quantum circuits with classical machine learning techniques. I am particularly interested in quantum feature representations, trainability and understanding the potential and limitations of quantum-enhanced learning.",
    methods: [ "Hybrid quantum–classical models", "Parameterized quantum circuits", "Quantum kernels", "Variational algorithms",],},
  { title: "Graph Learning & Quantum Algorithms", status: "next", statusLabel: "Emerging direction",
    text: "Exploring the intersection of graph neural networks and quantum algorithms, particularly for structured optimization problems and quantum systems. This includes investigating GNN-based approaches for QAOA initialization and exploring quantum graph recurrent models for Hamiltonian dynamics.",
    methods: [ "Graph Neural Networks", "GNN-based QAOA", "Quantum Graph Learning", "Hamiltonian dynamics", ],},
  // { title: "Learning-based Quantum Control", status: "past", statusLabel: "M.Sc. research",
  //   text: "Studied measurement-based feedback control of quantum systems using deep reinforcement learning. The work focused on using policy optimization to steer quantum states under continuous weak measurement, with an emphasis on state preparation and feedback-driven control.",
  //   methods: [ "Deep Reinforcement Learning", "Proximal Policy Optimization", "QuTiP", "Stochastic master equations", "Quantum state control", ], },
];

const APPROACH = [ "Variational quantum algorithms", "Graph-based learning", "Hybrid quantum–classical methods", "Reinforcement learning", "Numerical quantum simulation",];
/** Generic depth-p QAOA circuit: H layer, then cost U_C(γ) and mixer U_M(β), repeated, then measure. */
function QaoaCircuit() {
  const wires = [14, 30, 46, 62];
  return (
    <figure className="qaoa">
      <svg viewBox="0 0 300 78" role="img" aria-label="Schematic QAOA circuit: Hadamard layer, cost unitary U_C(gamma), mixer unitary U_M(beta), repeated p times, then measurement">
        {wires.map((y) => <line key={y} x1="22" x2="292" y1={y} y2={y} className="qaoa-wire" />)}
        {wires.map((y) => <text key={`k${y}`} x="2" y={y + 3.5} className="qaoa-ket">|0⟩</text>)}
        {wires.map((y) => (
          <g key={`h${y}`}>
            <rect x="34" y={y - 6} width="12" height="12" rx="2" className="qaoa-gate" />
            <text x="40" y={y + 3.5} className="qaoa-gl">H</text>
          </g>
        ))}
        <rect x="66" y="4" width="98" height="68" rx="8" className="qaoa-repeat" />
        <text x="160" y="77" className="qaoa-p" textAnchor="end">× p</text>
        <rect x="76" y="7" width="38" height="62" rx="4" className="qaoa-block cost" />
        <text x="95" y="36" className="qaoa-bl" textAnchor="middle">U<tspan dy="2" fontSize="5">C</tspan></text>
        <text x="95" y="46" className="qaoa-par" textAnchor="middle">(γ)</text>
        <rect x="120" y="7" width="38" height="62" rx="4" className="qaoa-block mix" />
        <text x="139" y="36" className="qaoa-bl" textAnchor="middle">U<tspan dy="2" fontSize="5">M</tspan></text>
        <text x="139" y="46" className="qaoa-par" textAnchor="middle">(β)</text>
        {wires.map((y) => (
          <g key={`m${y}`}>
            <rect x="182" y={y - 6} width="14" height="12" rx="2" className="qaoa-gate" />
            <path d={`M185 ${y + 3}a4 4 0 0 1 8 0M189 ${y + 3}l3 -5`} className="qaoa-meter" />
          </g>
        ))}
        <text x="206" y="34" className="qaoa-note">classical optimizer</text>
        <text x="206" y="44" className="qaoa-note">updates γ, β</text>
        <path d="M250 52 C 250 74, 140 82, 120 73" className="qaoa-loop" markerEnd="url(#qaoa-arrow)" />
        <defs>
          <marker id="qaoa-arrow" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0L6 3L0 6z" className="qaoa-arrowhead" />
          </marker>
        </defs>
      </svg>
      <figcaption>QAOA: alternate cost and mixer layers, then tune γ, β classically.</figcaption>
    </figure>
  );
}

export default function ResearchInterests() {
  return (
    <section id="research" className="section" aria-labelledby="research-title">
      <div className="container">
        <SectionHeading id="research-title" eyebrow="Research" accent="Research" title="Interests" />

        <div className="ri">
          <Reveal className="ri-statement">
            <p className="ri-kicker">Research statement</p>
            <p className="ri-lead">
              I work where quantum computing meets machine learning: how variational quantum algorithms tackle hard
              optimization problems, and how quantum models can learn from structured data.
            </p>
            <QaoaCircuit />
            <div className="ri-approach">
              <p className="ri-kicker">Approach</p>
              <ul>
                {APPROACH.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </div>
          </Reveal>

          <ol className="ri-themes">
            {THEMES.map((t, i) => (
              <Reveal as="li" key={t.title} className={`ri-theme is-${t.status}`} delay={i * 0.06}>
                <span className="ri-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <div className="ri-body">
                  <header className="ri-head">
                    <h3>{t.title}</h3>
                    <span className="ri-status">{t.statusLabel}</span>
                  </header>
                  <p className="ri-text">{t.text}</p>
                  <p className="ri-methods">
                    {t.methods.map((m) => <span key={m}>{m}</span>)}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal className="lab-head">
          <h3 className="sub-title">Qubit lab</h3>
          <p>
            Explore the dynamics of a single qubit through an interactive Bloch sphere. Apply quantum gates, prepare different states, perform measurements and introduce T<sub>1</sub> and T<sub>2</sub> noise to observe how quantum states evolve from pure to mixed states.
          </p>
        </Reveal>
        <Reveal>
          <BlochPlayground />
        </Reveal>
      </div>
    </section>
  );
}
