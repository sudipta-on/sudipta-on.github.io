import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { SITE } from "../data/site";
import useMediaQuery from "../hooks/useMediaQuery";

/**
 * preference: "system" | "light" | "dark"  (what the user picked)
 * theme:      "light" | "dark"             (what is actually applied)
 * The inline script in index.html applies the same logic before first paint.
 */
const ThemeContext = createContext({ preference: "system", theme: "dark", setPreference: () => {} });

const STORAGE_KEY = "theme";

const readPreference = () => {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
};

export function ThemeProvider({ children }) {
  const [preference, setPref] = useState(readPreference);
  const systemLight = useMediaQuery("(prefers-color-scheme: light)");
  const theme = preference === "system" ? (systemLight ? "light" : "dark") : preference;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", SITE.themeColor[theme]);
  }, [theme]);

  /**
   * Change the theme. With `origin` ({x, y} in viewport px) and View
   * Transitions support, the new theme is revealed as a circle growing from
   * that point; otherwise colours cross-fade briefly.
   */
  const setPreference = useCallback(
    (next, origin) => {
      try {
        if (next === "system") localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* private mode: still applies for this session */
      }

      const root = document.documentElement;
      const nextTheme = next === "system" ? (systemLight ? "light" : "dark") : next;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (nextTheme === theme || reduced || !document.startViewTransition) {
        if (nextTheme !== theme && !reduced) {
          root.classList.add("theme-transition");
          window.setTimeout(() => root.classList.remove("theme-transition"), 450);
        }
        setPref(next);
        return;
      }

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? window.innerHeight / 2;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      root.classList.add("theme-vt");
      const transition = document.startViewTransition(() => {
        // Apply synchronously so the browser snapshots the finished new theme.
        root.dataset.theme = nextTheme;
        root.style.colorScheme = nextTheme;
        flushSync(() => setPref(next));
      });
      transition.ready
        .then(() => {
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: 700, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        })
        .catch(() => {});
      const cleanup = () => root.classList.remove("theme-vt");
      transition.finished.then(cleanup, cleanup);
      window.setTimeout(cleanup, 1500); // safety net if the browser drops the transition
    },
    [systemLight, theme]
  );

  return (
    <ThemeContext.Provider value={{ preference, theme, setPreference }}>
      {children}
    </ThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext);
