import { lazy } from "react";

const KEY = "chunk-reload-at";

/**
 * React.lazy that survives redeploys: if a code-split chunk 404s (an open tab
 * still references old hashed filenames), reload once to fetch the new build.
 * Guarded by a timestamp so it can never loop.
 */
export default function lazyWithReload(factory) {
  return lazy(() =>
    factory().catch((err) => {
      const last = Number(sessionStorage.getItem(KEY) || 0);
      if (Date.now() - last > 10_000) {
        sessionStorage.setItem(KEY, String(Date.now()));
        window.location.reload();
        return new Promise(() => {}); // keep Suspense fallback while reloading
      }
      throw err;
    })
  );
}
