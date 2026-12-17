import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import Layout from "./components/layout/Layout";
import RouteMeta from "./components/seo/RouteMeta";
import PageLoader from "./components/ui/PageLoader";
import ErrorBoundary from "./components/ui/ErrorBoundary";
import lazyWithReload from "./lib/lazyWithReload";
import Home from "./pages/Home/Home";

// Home ships in the main bundle (fastest first paint); other pages are split.
const Education = lazyWithReload(() => import("./pages/Education"));
const Experience = lazyWithReload(() => import("./pages/Experience"));
const Publications = lazyWithReload(() => import("./pages/Publications"));
const Gallery = lazyWithReload(() => import("./pages/Gallery"));
const GameZone = lazyWithReload(() => import("./pages/GameZone"));
const Contact = lazyWithReload(() => import("./pages/Contact"));
const NotFound = lazyWithReload(() => import("./pages/NotFound"));

export default function App() {
  return (
    <>
      <RouteMeta />
      <Layout>
        <ErrorBoundary fallback={<PageError />}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/education" element={<Education />} />
              <Route path="/experience" element={<Experience />} />
              <Route path="/publications" element={<Publications />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/game-zone" element={<GameZone />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </Layout>
    </>
  );
}

function PageError() {
  return (
    <section className="section page-top center-text">
      <div className="container narrow">
        <h1 className="section-title">Something went wrong</h1>
        <p className="muted" style={{ margin: "12px 0 24px" }}>
          This page failed to load. Please check your connection and try again.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </div>
    </section>
  );
}
