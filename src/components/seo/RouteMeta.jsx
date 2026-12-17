import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  SITE,
  NOT_FOUND,
  canonicalFor,
  findRoute,
  breadcrumbJsonLd,
} from "../../data/site";

function upsert(selector, create, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(create);
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

const setMeta = (key, content, attr = "name") =>
  upsert(`meta[${attr}="${key}"]`, "meta", { [attr]: key, content });

/**
 * Keeps <head> in sync on client-side navigation (the build already wrote the
 * correct static tags for each route's first load), scrolls to top, and sends
 * one GA page_view per navigation, after the title is updated.
 */
const firstPath = typeof window !== "undefined" ? window.location.pathname : "/";

export default function RouteMeta() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const route = findRoute(pathname);
    const meta = route ?? NOT_FOUND;
    const url = route ? canonicalFor(route.path) : SITE.url + "/";

    document.title = meta.title;
    setMeta("description", meta.description);
    setMeta("robots", route ? "index, follow, max-image-preview:large" : "noindex, follow");
    setMeta("og:title", meta.title, "property");
    setMeta("og:description", meta.description, "property");
    setMeta("og:url", url, "property");
    setMeta("twitter:title", meta.title);
    setMeta("twitter:description", meta.description);
    if (route) upsert('link[rel="canonical"]', "link", { rel: "canonical", href: url });

    // Page-specific structured data written at build time (ProfilePage,
    // publication list) only describes the page it was served with.
    if (pathname !== firstPath) document.head.querySelectorAll("script[data-route-ld]").forEach((s) => s.remove());

    // Breadcrumb structured data for the current route.
    document.head
      .querySelectorAll('script[type="application/ld+json"]')
      .forEach((s) => s.textContent.includes('"BreadcrumbList"') && s.remove());
    const crumbs = route && breadcrumbJsonLd(route);
    if (crumbs) {
      const s = document.createElement("script");
      s.type = "application/ld+json";
      s.textContent = JSON.stringify(crumbs);
      document.head.appendChild(s);
    }

    if (typeof window.gtag === "function") {
      window.gtag("event", "page_view", {
        page_title: meta.title,
        page_location: window.location.href,
        page_path: pathname,
      });
    }
  }, [pathname]);

  // Scroll to top on page change; honour in-page anchors.
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [pathname, hash]);

  return null;
}
