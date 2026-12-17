/**
 * Build-time SEO helpers (imported only by vite.config.js, never by the app,
 * so none of this ships to the browser).
 *
 *  - routeJsonLd(route): extra schema.org data per page
 *  - routeText(route):   crawler-readable HTML (inside <noscript>) built from
 *                        the same data the React pages render
 *  - routeImages(route): image URLs for the image sitemap
 */
import { SITE, ROUTES, canonicalFor } from "./site.js";
import { EDUCATION, RESEARCH_EXPERIENCE, PROJECTS, TALKS, EVENTS, CERTIFICATIONS, PAPERS, RESEARCH_WORKS } from "./content.js";

const WORKS = [...PAPERS, ...RESEARCH_WORKS];
import { galleryPhotos } from "./galleryPhotos.js";

const PERSON = { "@id": `${SITE.url}/#person` };

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const cleanName = (n) => n.replace(/^(prof\.?|dr\.?)\s+/i, "");

/* ------------------------------------------------------------------ */
/* Structured data                                                     */
/* ------------------------------------------------------------------ */

function workJsonLd(p) {
  const base = {
    name: p.title,
    headline: p.title,
    datePublished: p.year,
    keywords: p.tags.join(", "),
    abstract: p.description,
    inLanguage: "en",
    author: (p.authors?.length ? p.authors : [SITE.name]).map((a) =>
      a === SITE.name ? PERSON : { "@type": "Person", name: cleanName(a) }
    ),
    ...(p.pdfLink || p.link ? { url: p.pdfLink || p.link } : {}),
  };
  if (p.type === "Thesis") {
    return {
      "@type": "Thesis",
      ...base,
      inSupportOf: "Master of Science (M.Sc.) in Physics",
      sourceOrganization: { "@type": "CollegeOrUniversity", name: "Indian Institute of Technology Kharagpur" },
    };
  }
  if (p.type === "Poster") {
    return {
      "@type": "CreativeWork",
      genre: "Conference poster",
      ...base,
      recordedAt: { "@type": "Event", name: p.venue, location: { "@type": "Place", name: p.institution } },
    };
  }
  if (p.type === "Journal" || p.type === "Conference") {
    return { "@type": "ScholarlyArticle", ...base, isPartOf: { "@type": "Periodical", name: p.venue } };
  }
  if (p.type === "Preprint") return { "@type": "ScholarlyArticle", genre: "Preprint", ...base, publisher: p.venue };
  return { "@type": "CreativeWork", genre: "Research project", ...base };
}

export function routeJsonLd(route) {
  const url = canonicalFor(route.path);
  if (route.path === "/") {
    // Google's ProfilePage rich result: this page is about one person.
    return {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": `${url}#profile`,
      url,
      name: route.title,
      dateModified: new Date().toISOString().slice(0, 10),
      mainEntity: PERSON,
      isPartOf: { "@id": `${SITE.url}/#website` },
    };
  }
  if (route.path === "/publications") {
    return {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `Publications by ${SITE.name}`,
      url,
      itemListElement: WORKS.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: workJsonLd(p) })),
    };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Crawler-readable text                                               */
/* ------------------------------------------------------------------ */

const list = (items, fn) => `<ul>${items.map((x) => `<li>${fn(x)}</li>`).join("")}</ul>`;

export function routeText(route) {
  switch (route.path) {
    case "/":
      return `<p>${esc(SITE.name)} is a ${esc(SITE.jobTitle)} at ${esc(SITE.affiliation)} and a Qiskit Advocate (Tier 1).</p>
<h2>Research interests</h2>${list(SITE.knowsAbout, esc)}`;
    case "/education":
      return list(EDUCATION, (e) => `<strong>${esc(e.title)}</strong>, ${esc(e.institute)} (${esc(e.duration)}). ${esc(e.description)}`);
    case "/experience":
      return `<h2>Research experience</h2>${list(RESEARCH_EXPERIENCE, (r) => `<strong>${esc(r.role)}</strong>, ${esc(r.org)} (${esc(r.period)}): ${esc(r.project)}. Supervisor: ${esc(r.supervisor)}.`)}
<h2>Projects</h2>${list(PROJECTS, (p) => `<strong>${esc(p.title)}</strong>: ${esc(p.summary)}`)}
<h2>Talks and outreach</h2>${list(TALKS, (t) => `${esc(t.type)}: <strong>${esc(t.title)}</strong>, ${esc(t.event)}${t.date ? ` (${esc(t.date)})` : ""}`)}
<h2>Conferences and workshops</h2>${list(EVENTS, (e) => `<strong>${esc(e.title)}</strong>, ${esc(e.place)} (${esc(e.year)}), ${esc(e.role)}`)}
<h2>Certifications</h2>${list(CERTIFICATIONS, (c) => `<strong>${esc(c.title)}</strong>, ${esc(c.issuer)} (${esc(c.year)})`)}`;
    case "/publications":
      return list(WORKS, (p) => `<strong>${esc(p.title)}</strong>. ${p.authors ? esc(p.authors.join(", ")) + ". " : ""}<em>${esc(p.venue)}</em>, ${esc(p.institution)}, ${esc(p.year)}. ${esc(p.description)}`);
    case "/gallery":
      return list(galleryPhotos, (g) => `${esc(g.title)}${g.date ? ` (${esc(g.date)})` : ""}`);
    case "/contact":
      return `<p>Email: <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p>`;
    default:
      return "";
  }
}

/* ------------------------------------------------------------------ */
/* Image sitemap                                                       */
/* ------------------------------------------------------------------ */

export function routeImages(route) {
  const abs = (src) => (src.startsWith("http") ? src : SITE.url + src);
  if (route.path === "/") return [SITE.image, SITE.ogImage, "/illustrations/sudipta-portrait.webp"].map(abs);
  if (route.path === "/gallery") return galleryPhotos.map((g) => abs(g.src));
  if (route.path === "/contact") return [abs("/illustrations/sudipta-wave.webp")];
  return [];
}

export const INDEXED_ROUTES = ROUTES.filter((r) => r.nav);
