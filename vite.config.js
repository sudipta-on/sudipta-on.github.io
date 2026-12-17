import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import {
  SITE,
  ROUTES,
  NOT_FOUND,
  canonicalFor,
  personJsonLd,
  breadcrumbJsonLd,
} from "./src/data/site.js";
import { routeJsonLd, routeText, routeImages, INDEXED_ROUTES } from "./src/data/seo.js";

/** Source files behind each route: their last change becomes <lastmod>. */
const ROUTE_SOURCES = {
  "/": ["src/pages/Home", "src/data/site.js"],
  "/education": ["src/pages/Education.jsx"],
  "/experience": ["src/pages/Experience.jsx"],
  "/publications": ["src/pages/Publications.jsx"],
  "/gallery": ["src/pages/Gallery.jsx", "src/data/galleryPhotos.js", "public/images"],
  "/contact": ["src/pages/Contact.jsx"],
};
const CONTENT_KEYS = { "/education": "EDUCATION", "/experience": "RESEARCH_EXPERIENCE", "/publications": "PAPERS" };

/**
 * Date a route's content last changed: today if its files have uncommitted
 * edits, otherwise the last commit that touched them (YYYY-MM-DD).
 * An honest lastmod is what makes Google trust the sitemap.
 */
function lastModified(route) {
  const today = new Date().toISOString().slice(0, 10);
  const files = [...(ROUTE_SOURCES[route.path] ?? []), ...(CONTENT_KEYS[route.path] ? ["src/data/content.js"] : [])];
  if (!files.length) return today;
  try {
    const dirty = execFileSync("git", ["status", "--porcelain", "--", ...files], { encoding: "utf8" }).trim();
    if (dirty) return today;
    const date = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...files], { encoding: "utf8" }).trim();
    return date || today;
  } catch {
    return today; // not a git checkout (e.g. CI without history)
  }
}

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const jsonLd = (obj, attrs = "") =>
  obj
    ? `<script type="application/ld+json"${attrs}>${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`
    : "";

/** All route-specific <head> tags, injected between <!--seo:start/end--> */
function headTags(route, { noindex = false } = {}) {
  const url = noindex ? SITE.url + "/" : canonicalFor(route.path);
  const img = SITE.url + SITE.ogImage;
  return [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}" />`,
    `<meta name="keywords" content="${esc(SITE.keywords.join(", "))}" />`,
    `<meta name="author" content="${esc(SITE.name)}" />`,
    SITE.verification?.google ? `<meta name="google-site-verification" content="${esc(SITE.verification.google)}" />` : "",
    SITE.verification?.bing ? `<meta name="msvalidate.01" content="${esc(SITE.verification.bing)}" />` : "",
    noindex
      ? `<meta name="robots" content="noindex, follow" />`
      : `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    noindex ? "" : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${route.path === "/" ? "profile" : "website"}" />`,
    `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
    `<meta property="og:locale" content="${SITE.locale}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(route.title)}" />`,
    `<meta property="og:description" content="${esc(route.description)}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(SITE.name)}" />`,
    route.path === "/" ? `<meta property="profile:first_name" content="Sudipta" />` : "",
    route.path === "/" ? `<meta property="profile:last_name" content="Majumder" />` : "",
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(route.title)}" />`,
    `<meta name="twitter:description" content="${esc(route.description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    jsonLd(personJsonLd()),
    noindex ? "" : jsonLd(breadcrumbJsonLd(route)),
    noindex ? "" : jsonLd(routeJsonLd(route), " data-route-ld"), // page-specific: dropped on client navigation
  ]
    .filter(Boolean)
    .join("\n    ");
}

/**
 * Crawler-visible fallback for bots that skip JS: the page's real content
 * (from the same data files the React pages use) plus plain links.
 */
function noscriptBlock(route) {
  const links = ROUTES.filter((r) => r.nav)
    .map((r) => `<a href="${r.path === "/" ? "/" : r.path + "/"}">${esc(r.label)}</a>`)
    .join(" · ");
  const body = route.description && route.path !== "/404" ? routeText(route) : "";
  return `<noscript><main style="font-family:system-ui;max-width:720px;margin:4rem auto;padding:0 1rem"><nav>${links}</nav><h1>${esc(route.title)}</h1><p>${esc(route.description)}</p>${body}<p>Enable JavaScript for the full interactive experience.</p></main></noscript>`;
}

function render(template, route, opts) {
  return template
    .replace(
      /<!--seo:start-->[\s\S]*?<!--seo:end-->/,
      `<!--seo:start-->\n    ${headTags(route, opts)}\n    <!--seo:end-->`
    )
    .replace(
      /<!--noscript:start-->[\s\S]*?<!--noscript:end-->/,
      `<!--noscript:start-->${noscriptBlock(route)}<!--noscript:end-->`
    );
}

/**
 * Build-time SEO: per-route static HTML (so social previews & crawlers get the
 * correct meta without running JS, and deep links work on GitHub Pages),
 * plus sitemap.xml and a 404.html that boots the SPA's NotFound page.
 */
function seoPrerender() {
  let outDir = "dist";
  return {
    name: "seo-prerender",
    apply: "build",
    configResolved(cfg) {
      outDir = path.resolve(cfg.root, cfg.build.outDir);
    },
    transformIndexHtml(html) {
      return render(html, ROUTES[0]);
    },
    closeBundle() {
      const indexPath = path.join(outDir, "index.html");
      if (!fs.existsSync(indexPath)) return;
      // Built index.html still contains the markers; each route swaps its block.
      const template = fs.readFileSync(indexPath, "utf8");

      for (const route of ROUTES.slice(1)) {
        const dir = path.join(outDir, route.path);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), render(template, route));
      }

      fs.writeFileSync(
        path.join(outDir, "404.html"),
        render(template, { path: "/404", label: "404", ...NOT_FOUND }, { noindex: true })
      );

      const xml = (s) => esc(s).replace(/'/g, "&apos;");
      const urls = INDEXED_ROUTES.map((r) => {
        const images = routeImages(r)
          .map((src) => `\n    <image:image><image:loc>${xml(encodeURI(src))}</image:loc></image:image>`)
          .join("");
        return `  <url>\n    <loc>${canonicalFor(r.path)}</loc>\n    <lastmod>${lastModified(r)}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority.toFixed(1)}</priority>${images}\n  </url>`;
      }).join("\n");
      fs.writeFileSync(
        path.join(outDir, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`
      );
      fs.writeFileSync(
        path.join(outDir, "robots.txt"),
        `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`
      );
      // GitHub Pages: serve files as-is (no Jekyll processing).
      fs.writeFileSync(path.join(outDir, ".nojekyll"), "");
    },
  };
}

export default defineConfig({
  plugins: [react(), seoPrerender()],
  base: "/",
  build: {
    target: "es2020",
    chunkSizeWarningLimit: 1000, // the lazy three.js chunk is ~900 kB raw
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        // Vendor chunks that change rarely (better caching). three.js is NOT
        // listed: it is only reached via dynamic import(), so Rollup already
        // splits it into a lazy chunk (a manual chunk would also capture Vite's
        // preload helper and force three.js to load on every page).
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/[\\/](react|react-dom|react-router|scheduler)[\\/]/.test(id)) return "react";
          if (id.includes("framer-motion") || id.includes("motion-")) return "motion";
        },
      },
    },
  },
});
