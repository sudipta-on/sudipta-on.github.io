import { useState } from "react";
import { FiRotateCw } from "react-icons/fi";

/**
 * 3D flip card. Click / tap / Enter / Space toggles between the faces, so a
 * second click always returns it to the front (no hover flip, which used to
 * fight with the click state). Escape also flips it back.
 *
 * Both faces share one grid cell, so the card grows to fit the taller face.
 * Links inside a face should call `e.stopPropagation()` so they don't flip.
 * `actions` (e.g. a link button) sit in both faces' footer, beside the hint.
 */
export default function FlipCard({ label, front, back, actions, className = "" }) {
  const [flipped, setFlipped] = useState(false);
  const toggle = () => setFlipped((f) => !f);

  return (
    <div
      className={`flip-card ${flipped ? "is-flipped" : ""} ${className}`}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${label}: ${flipped ? "show summary" : "show details"}`}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        } else if (e.key === "Escape" && flipped) {
          setFlipped(false);
        }
      }}
    >
      <div className="flip-inner">
        <div className="flip-face flip-front" aria-hidden={flipped} inert={flipped ? true : undefined}>
          {front}
          <div className="flip-foot">
            {actions}
            <span className="flip-hint" aria-hidden="true">
              <FiRotateCw /> Details
            </span>
          </div>
        </div>
        <div className="flip-face flip-back" aria-hidden={!flipped} inert={!flipped ? true : undefined}>
          {back}
          <div className="flip-foot">
            {actions}
            <span className="flip-hint" aria-hidden="true">
              <FiRotateCw /> Back
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
