/** Page content. Edit entries here; components render whatever is listed. */

export const EDUCATION = [
  {
    title: "Ph.D. in Physics",
    institute: "IIT Kharagpur",
    duration: "2025 – Present",
    logo: "/logos/iitkgp.png",
    current: true,
    description:
      "Researching quantum machine learning and combinatorial quantum optimization under Prof. Sonjoy Majumder, with a focus on hybrid learning architectures and Quantum Graph Neural Networks (QGNNs).",
  },
  {
    title: "M.Sc. in Physics",
    institute: "IIT Kharagpur",
    duration: "2023 – 2025",
    logo: "/logos/iitkgp.png",
    description:
      "Focused on quantum computing and quantum machine learning under Prof. Sonjoy Majumder, developing rigorous foundations in quantum information theory, statistical learning, and computational physics.",
  },
  {
    title: "B.Sc. in Physics",
    institute: "Chakdaha College, University of Kalyani",
    duration: "2020 – 2023",
    logo: "/logos/ku.webp",
    description:
      "Built strong foundations in classical and quantum physics while developing computational skills in Python and numerical modelling.",
  },
  {
    title: "Higher Secondary (Science)",
    institute: "WBCHSE",
    duration: "2018 – 2020",
    logo: "/logos/WBCHSE.png",
    description:
      "Developed a strong aptitude for science and mathematics, laying the groundwork for pursuing physics academically.",
  },
];

/* ------------------------------------------------------------------ */
/* Experience page. Each list renders as its own section; an empty     */
/* list hides that section.                                            */
/* ------------------------------------------------------------------ */

export const RESEARCH_EXPERIENCE = [
  {
    role: "Master’s Thesis Researcher",
    org: "IIT Kharagpur",
    unit: "Department of Physics",
    period: "Aug 2024 – Apr 2025",
    supervisor: "Prof. Sonjoy Majumder",
    project: "Quantum control of quantum state evolution under weak measurement using deep reinforcement learning",
    points: [
      "Built a deep-RL control framework with a custom quantum environment for training PPO agents.",
      "Modelled system dynamics under continuous weak measurement with a stochastic master equation solver.",
      "Controlled state evolution in harmonic and double-well (symmetric and asymmetric) potentials.",
      "Compared reward functions, policy convergence and the effect of squeezing and quantum feedback control.",
    ],
    tags: ["Deep RL", "PPO", "Stochastic master equations", "Quantum feedback"],
  },
  {
    role: "Summer Research Intern",
    org: "IISER Bhopal",
    period: "May – Jul 2024",
    supervisor: "Prof. Kuntal Roy",
    project: "Quantum Many-Body Problem using NetKet",
    points: [
      "Addressed the exponential scaling of the Hilbert space in interacting quantum systems using Neural Quantum States (NQS) and Variational Monte Carlo (VMC) in NetKet 3.0.",
      "Implemented neural network wavefunction ansätze—specifically Restricted Boltzmann Machines (RBMs) and Feed-Forward Neural Networks (FFNNs)—to capture complex quantum correlations beyond traditional exact diagonalisation and QMC limits.",
      "Benchmarked these architectures on canonical lattice Hamiltonians, including the Ising, Heisenberg, and Hubbard models, demonstrating the flexibility and accuracy of NQS-based frameworks.",
    ],
    tags: ["NetKet", "VMC", "Neural quantum states", "RBM"],
    link: "https://drive.google.com/file/d/1Kn4iohZ3EIMQp9ydTvgwjcaD8wV-rNM0/view?usp=sharing",
    linkText: "Internship report",
  },
];

export const PROJECTS = [
  {
    title: "PyAlert (pyalert-mail): Automated Job-Monitoring Utility",
    kind: "Open-source package · PyPI",
    summary:
      "Developed and published a lightweight Python library on PyPI to automate email notifications and real-time monitoring for long-running computational and HPC jobs.",
    points: [
      "Engineered a plug-and-play decorator and notification interface to alert researchers upon script completion, milestones, or runtime exceptions.",
      "Packaged, documented, and distributed on PyPI to streamline asynchronous workflow management across remote servers and local workstations.",
    ],
    tags: ["Python", "PyPI", "Automation", "HPC"],
    link: "https://pypi.org/project/pyalert-mail/",
    linkText: "PyPI package",
  },
  {
    title: "QuantumVerse: Interactive Quantum Learning Platform",
    kind: "Industrial project · WISER Summer School",
    summary:
      "Built and deployed an interactive web platform for structured quantum computing education, concept exploration, and hands-on learning workflows.",
    points: [
      "Engineered a responsive frontend using React and Tailwind CSS to present foundational and applied quantum computing concepts through modular, self-paced pathways.",
      "Deployed publicly to lower the barrier to entry for students and early-stage researchers exploring quantum algorithms and software tooling.",
    ],
    tags: ["React", "Tailwind CSS", "Quantum Computing", "EdTech"],
    link: "https://sudipta-on.github.io/Quantumverse/",
    linkText: "Live platform",
  },
  {
    title: "Chaos in Skies: Time-Series Analysis of Meteorological Parameters",
    kind: "Mini project · M.Sc.",
    summary:
      "Nonlinear dynamical and chaos-theoretic analysis of meteorological time series across major Indian cities to assess extreme weather predictability.",
    points: [
      "Analysed multi-city temperature, humidity, and wind-velocity time series to uncover underlying nonlinear and chaotic signatures.",
      "Collaborated with Swarajit Dhar and Jyotinmoy Karmakar under the supervision of Prof. Krishna Kumar at IIT Kharagpur.",
    ],
    tags: ["Chaos Theory", "Time Series", "Nonlinear Dynamics"],
  },
  {
    title: "Portable IoT Biometric Attendance System",
    kind: "Hardware · Innovation Lab",
    summary:
      "Engineered a low-cost, standalone fingerprint authentication terminal on an ESP32 microcontroller within a ₹1,500 hardware budget.",
    points: [
      "Interfaced optical biometric sensors with an ESP32 for low-latency, automated attendance logging.",
      "Implemented wireless telemetry and cloud-synchronisation pipelines for seamless deployment.",
    ],
    tags: ["ESP32", "IoT", "Microcontrollers"],
  },
  {
    title: "Numerical Solutions of the Schrödinger Equation",
    kind: "Term project · B.Sc.",
    summary:
      "Developed a Python-based finite-difference eigensolver for the radial Schrödinger equation applied to the hydrogen atom.",
    points: [
      "Computed discrete energy spectra and corresponding eigenstates via matrix diagonalisation of the finite-difference Hamiltonian.",
      "Completed under Prof. Mintu Debnath, establishing core methodology in computational quantum mechanics.",
    ],
    tags: ["Python", "Finite difference", "Computational QM"],
  },
  {
    title: "Dirac Equation & the Prediction of Antiparticles",
    kind: "Term paper · M.Sc.",
    summary:
      "Theoretical review examining the relativistic formulation of the Dirac equation and its prediction of antimatter.",
    points: [
      "Analysed spinor solutions, negative-energy states, and Lorentz covariance within relativistic quantum mechanics.",
      "Authored under Prof. Tirtha Shankar Ray during the first semester of the M.Sc. programme.",
    ],
    tags: ["Relativistic QM", "Theory"],
  },
];

/** Talks, posters, teaching and community roles. `type` is shown as a badge. */
export const TALKS = [
  {
    type: "Mentorship",
    title: "Quantum Global Summer School 2026 - Mentor",
    event: "QGSS26",
    place: "IBM Quantum",
    year: "2026",
    text: "Mentored participants in quantum computing concepts and practical learning activities.",
  },
  {
    type: "Community",
    title: "Qiskit Advocate · Tier 1",
    event: "IBM Quantum Qiskit Advocate Program",
    year: "2026",
    text: "Contributing to the quantum computing community through knowledge sharing and educational engagement.",
  },
  {
    type: "Talk", // or "Outreach" depending on your badge styling
    title: "AI for Connected Worlds: An Introduction to Graph Neural Networks",
    event: "AI Horizons: Empowering Human Capital for Atmanirbhar Bharat",
    place: "Uluberia College",
    year: "2026",
    text: "Delivered an introductory talk on Graph Neural Networks (GNNs), covering geometric deep learning concepts, message-passing frameworks, and non-Euclidean data representations for undergraduate students.",
  },
  {
  type: "Mentorship",
  title: "Teaching Assistant – Quantum Computing Workshop",
  event: "Workshop on Quantum Computing & Algorithms",
  place: "IIT Kharagpur Research Park",
  year: "2026",
  text: "Assisted participants with hands-on sessions, technical concepts and practical exercises."
}
];

/** Conferences, workshops and schools attended. */
export const EVENTS = [
  
  {
    year: "2026",
    title: "CoMSAR '26",
    place: "Jadavpur University, Kolkata",
    role: "Poster Presenter",
    highlight: "poster",
    text: "Presented research on Hardware-native QAOA for the Maximum Independent Set problem, showcasing hardware-efficient circuit compilation and gate/depth reductions.",
  },
  {
    year: "2026",
    title: "WISER Summer School",
    place: "WISER",
    role: "Participant",
    text: "Participated in specialised lectures and technical sessions exploring quantum computing and emerging research methodologies.",
  },
  {
    year: "2026",
    title: "Platinum Jubilee Conference on Contemporary Physics",
    place: "IIT Kharagpur",
    role: "Poster Presenter",
    highlight: "poster",
    text: "Presented research on Quantum Graph Recurrent Neural Networks (QGRNNs) and graph-based approaches to modelling Hamiltonian dynamics.",
  },
  {
    year: "2026",
    title: "Quantum Machine Learning for Healthcare",
    place: "India AI Pre-Summit",
    role: "Participant",
    text: "Engaged in expert colloquia on clinical QML applications, including practical implementations of QAOA for combinatorial optimisation.",
  },
  {
    year: "2025",
    title: "Indian Symposium on Machine Learning (IndoML)",
    place: "BITS Hyderabad",
    role: "Participant",
    text: "Explored emerging paradigms and open theoretical challenges in machine learning alongside academic and industry researchers.",
  },
  {
    year: "2025",
    title: "Qiskit Fall Fest 2025",
    place: "IISc Bangalore",
    role: "Participant",
    text: "Completed advanced, hands-on technical sessions covering Qiskit 2.x workflows and modern quantum software architecture.",
  },
  {
    year: "2025",
    title: "Familiarisation Workshop on Quantum Computing",
    place: "IISc Bengaluru",
    role: "Participant",
    text: "Attended intensive lectures spanning foundational quantum information protocols and near-term applications.",
  },
  {
    year: "2024",
    title: "Qiskit Fall Fest 2024",
    place: "BITS Pilani Goa × IBM Quantum",
    role: "Hackathon runner-up",
    highlight: "award",
    text: "Designed and executed a quantum workflow prototype leveraging Qiskit Runtime primitives to secure second place.",
  },
];

export const CERTIFICATIONS = [
  {
    title: "IBM Certified Quantum Computation using Qiskit v2.X Developer – Associate",
    issuer: "IBM Quantum",
    year: "2026",
    details:
      "Validated proficiency in designing, transpiling, and executing quantum circuits using the Qiskit v2.x SDK, Sampler/Estimator Runtime primitives, and OpenQASM 3 on IBM Quantum backends.",
    link: "https://www.credly.com/badges/7112c748-ceec-4e51-ba25-4608b8c3a44d/public_url", // Paste your Credly badge URL here
  },
  {
    title: "Qiskit Global Summer School 2025",
    issuer: "IBM Quantum",
    year: "2025",
    details: "Advanced quantum computing topics including circuit optimisation and Qiskit Runtime primitives.",
    link: "https://www.credly.com/badges/c760a343-8f15-4c89-ae74-2f9f010d5c2a/public_url",
  },
  {
    title: "Machine Learning Specialization",
    issuer: "DeepLearning.AI · Coursera",
    year: "2024",
    details: "Andrew Ng’s specialization: supervised and unsupervised learning, neural networks, decision trees and ensembles.",
    link: "https://coursera.org/share/3536ff1011cb6b99e1d81cc41fc03f11",
  },
  {
    title: "Crash Course on Python",
    issuer: "Google · Coursera",
    year: "2023",
    details: "Functions, loops, conditionals, debugging and basic automation in Python.",
    link: "https://coursera.org/share/50d63b62fa6574ddb32af66436cb5439",
  },
];

/**
 * Research output. `pdfLink` / `link` empty = button hidden.
 * `authors` may be omitted when the author list is not final.
 */
/**
 * Peer-reviewed papers and preprints. Empty for now: the Publications page
 * shows a "work in progress" panel until the first entry lands here.
 *
 * Shape (type: "Journal" | "Conference" | "Preprint"):
 * {
 *   id: "qaoa-2027",
 *   title: "…",
 *   type: "Journal",
 *   year: "2027",
 *   venue: "Physical Review A",        // journal, proceedings or "arXiv"
 *   institution: "IIT Kharagpur",
 *   authors: ["Sudipta Majumder", "…"],
 *   description: "Abstract…",
 *   tags: ["QAOA"],
 *   link: "https://doi.org/…",         // DOI or arXiv URL
 *   pdfLink: "",
 * }
 */
export const PAPERS = [];

/** Theses, posters and research projects. */
export const RESEARCH_WORKS = [
  // {
  //   id: "msc-thesis",
  //   title: "Quantum Control of Quantum State Due to Weak Measurement using Deep Reinforcement Learning",
  //   type: "Thesis",
  //   year: "2025",
  //   venue: "M.Sc. Thesis",
  //   institution: "IIT Kharagpur",
  //   authors: ["Sudipta Majumder", "Prof. Sonjoy Majumder", "Sabyasachi Mukhapadhayay", "Shreya Bhatt"],
  //   description:
  //     "Developed a deep reinforcement learning-based control framework for quantum state evolution under weak measurements. Simulated stochastic master equations to optimise feedback-driven quantum dynamics.",
  //   tags: ["Reinforcement Learning", "Quantum Control", "Weak Measurement"],
  //   pdfLink: "",
  // },
  
];

export const GAMES = [
  {
    title: "Tic Tac Toe",
    desc: "Classic brain game vs AI or a friend.",
    img: "/qgames/tic_tac_toe.png",
    link: "https://game-zone-self.vercel.app/tic-tac-toe",
  },
  {
    title: "Quantum Tetris",
    desc: "Classic Tetris with a twist of quantum uncertainty.",
    img: "/qgames/q_tetris.png",
    link: "https://game-zone-self.vercel.app/qtetris",
  },
  {
    title: "Flappy Bird",
    desc: "A simple flying game with smooth controls.",
    img: "/qgames/flappy_bird.png",
    link: "https://game-zone-self.vercel.app/flappy",
  },
];
