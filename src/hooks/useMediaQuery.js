import { useSyncExternalStore } from "react";

/** Reactive CSS media query (SSR-safe, no effect + setState round-trip). */
export default function useMediaQuery(query) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");
/** True on touch-first devices, where hover/tilt effects make no sense. */
export const useCoarsePointer = () => useMediaQuery("(hover: none), (pointer: coarse)");
export const useIsMobile = () => useMediaQuery("(max-width: 767px)");
