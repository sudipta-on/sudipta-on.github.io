/**
 * Single source of truth for site identity and per-route SEO.
 *
 * Plain JS on purpose (no JSX, no browser APIs): it is imported both by the
 * React app at runtime and by the Vite build plugin (vite.config.js), which
 * pre-renders one HTML file per route with the correct <head> tags.
 */

export const SITE = {
  url: "https://sudipta-on.github.io",
  name: "Sudipta Majumder",
  shortName: "S. Majumder",
  locale: "en_IN",
  jobTitle: "CSIR Research Fellow (PhD Scholar), Department of Physics",
  affiliation: "Indian Institute of Technology Kharagpur",
  email: "sudiptam.iitkgp.phy@gmail.com",
  image: "/profile.jpg",
  ogImage: "/og-image.jpg",
  themeColor: { dark: "#05060f", light: "#f5f7fb" },
  cvUrl:
    // Direct-download form of the Drive file (view link: /file/d/<id>/view).
    "https://drive.google.com/uc?export=download&id=1Z4ljvFgnUgyivyBokqwOukc5w6gSjuXV",
  gaId: "G-EP819KY4MT",
  /**
   * Search-engine ownership codes. Paste the "content" value from
   * Google Search Console (HTML tag method) / Bing Webmaster Tools; empty = no tag.
   */
  verification: { google: "", bing: "" },
  keywords: [
    "Sudipta Majumder",
    "quantum machine learning",
    "quantum computing",
    "quantum graph neural networks",
    "quantum optimization",
    "QAOA",
    "Qiskit Advocate",
    "QGNN",
    "quantum control",
    "reinforcement learning",
    "IIT Kharagpur",
    "physics PhD",
    "Qiskit",
    "QuTiP",
  ],
  knowsAbout: [
    "Quantum Machine Learning",
    "Quantum Computing",
    "Quantum Optimization",
    "Quantum Approximate Optimization Algorithm",
    "Quantum Graph Neural Networks",
    "Quantum Control",
    "Deep Reinforcement Learning",
    "Open Quantum Systems",
  ],
  alumniOf: [
    "Indian Institute of Technology Kharagpur",
    "University of Kalyani",
  ],
};

export const SOCIALS = [
  { id: "github", label: "GitHub", url: "https://github.com/sudipta-on" },
  {
    id: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/in/sudipta-majumder/",
  },
  {
    id: "scholar",
    label: "Google Scholar",
    url: "https://scholar.google.com/citations?user=QufoZPUAAAAJ&hl=en",
  },
  {
    id: "researchgate",
    label: "ResearchGate",
    url: "https://www.researchgate.net/profile/Sudipta-Majumder-3",
  },
];

/**
 * Routes: `nav` controls whether a route appears in the navbar / sitemap.
 * `priority` and `changefreq` feed sitemap.xml.
 */
export const ROUTES = [
  {
    path: "/",
    label: "Home",
    nav: true,
    priority: 1.0,
    changefreq: "monthly",
    title: "Sudipta Majumder | Quantum Machine Learning Researcher, IIT Kharagpur",
    description:
      "Sudipta Majumder is a CSIR Research Fellow at IIT Kharagpur and Qiskit Advocate (Tier 1) researching Quantum Machine Learning and Quantum Optimization, currently working on QAOA.",
  },
  {
    path: "/education",
    label: "Education",
    nav: true,
    priority: 0.8,
    changefreq: "yearly",
    title: "Education | Sudipta Majumder",
    description:
      "Academic background of Sudipta Majumder: PhD (ongoing) and M.Sc. in Physics at IIT Kharagpur, B.Sc. in Physics from the University of Kalyani.",
  },
  {
    path: "/experience",
    label: "Experience",
    nav: true,
    priority: 0.8,
    changefreq: "monthly",
    title: "Experience, Projects & Talks | Sudipta Majumder",
    description:
      "Research experience, projects, talks and outreach, conferences (Qiskit Fall Fest, IndoML) and certifications of quantum machine learning researcher Sudipta Majumder.",
  },
  {
    path: "/publications",
    label: "Publications",
    nav: true,
    priority: 0.9,
    changefreq: "monthly",
    title: "Publications | Sudipta Majumder",
    description:
      "Papers and preprints by Sudipta Majumder on quantum machine learning and quantum optimization, with BibTeX and APA citations. Ph.D. results are being written up.",
  },
  {
    path: "/gallery",
    label: "Gallery",
    nav: true,
    priority: 0.5,
    changefreq: "monthly",
    title: "Gallery | Sudipta Majumder",
    description:
      "Photos from conferences, symposia, convocations and lab life of Sudipta Majumder at IIT Kharagpur and beyond.",
  },
  {
    path: "/game-zone",
    label: "Game Zone",
    nav: false, // hidden from menu & sitemap, still reachable by URL
    priority: 0.3,
    changefreq: "yearly",
    title: "Game Zone | Sudipta Majumder",
    description: "Play quantum-inspired mini games created by Sudipta Majumder.",
  },
  {
    path: "/contact",
    label: "Contact",
    nav: true,
    priority: 0.7,
    changefreq: "yearly",
    title: "Contact | Sudipta Majumder",
    description:
      "Get in touch with Sudipta Majumder for research collaborations in quantum machine learning, academic queries or talks.",
  },
];

export const NOT_FOUND = {
  title: "Page not found | Sudipta Majumder",
  description: "The page you are looking for does not exist.",
};

/** Canonical URLs use a trailing slash: GitHub Pages serves /x/ for /x. */
export const canonicalFor = (path) =>
  SITE.url + (path === "/" ? "/" : `${path.replace(/\/$/, "")}/`);

export const findRoute = (pathname) => {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return ROUTES.find((r) => r.path === clean);
};

/** schema.org structured data shared by every page. */
export const personJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE.url}/#person`,
      name: SITE.name,
      givenName: "Sudipta",
      familyName: "Majumder",
      alternateName: SITE.shortName,
      description:
        "Physics PhD researcher at IIT Kharagpur working on quantum machine learning and quantum optimization (QAOA); Qiskit Advocate (Tier 1).",
      url: `${SITE.url}/`,
      image: SITE.url + SITE.image,
      email: `mailto:${SITE.email}`,
      jobTitle: SITE.jobTitle,
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: SITE.affiliation,
        sameAs: "https://www.iitkgp.ac.in/",
      },
      alumniOf: SITE.alumniOf.map((name) => ({
        "@type": "CollegeOrUniversity",
        name,
      })),
      knowsAbout: SITE.knowsAbout,
      memberOf: {
        "@type": "ProgramMembership",
        programName: "Qiskit Advocate Program (Tier 1)",
        hostingOrganization: { "@type": "Organization", name: "IBM Quantum", url: "https://www.ibm.com/quantum" },
      },
      homeLocation: { "@type": "Place", name: "West Bengal, India" },
      sameAs: SOCIALS.map((s) => s.url),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: `${SITE.url}/`,
      name: `${SITE.name} — Portfolio`,
      inLanguage: "en",
      publisher: { "@id": `${SITE.url}/#person` },
    },
  ],
});

export const breadcrumbJsonLd = (route) =>
  route.path === "/"
    ? null
    : {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE.url}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: route.label,
            item: canonicalFor(route.path),
          },
        ],
      };
