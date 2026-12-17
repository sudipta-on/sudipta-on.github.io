import { useRef } from "react";
import { useCoarsePointer, useReducedMotion } from "../../hooks/useMediaQuery";

/**
 * Card that tilts in 3D toward the pointer with a moving light glare.
 * Pure CSS transforms driven by CSS variables (no re-renders while moving).
 * Disabled automatically on touch devices and with reduced motion.
 */
export default function TiltCard({
  as: Tag = "div",
  className = "",
  max = 10,
  children,
  ...rest
}) {
  const ref = useRef(null);
  const frame = useRef(0);
  const coarse = useCoarsePointer();
  const reduced = useReducedMotion();
  const disabled = coarse || reduced;

  const onMove = (e) => {
    const el = ref.current;
    if (!el || disabled) return;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width; // 0..1
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--rx", `${(0.5 - py) * max}deg`);
      el.style.setProperty("--ry", `${(px - 0.5) * max}deg`);
      el.style.setProperty("--gx", `${px * 100}%`);
      el.style.setProperty("--gy", `${py * 100}%`);
      el.dataset.tilting = "";
    });
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    delete el.dataset.tilting;
  };

  return (
    <Tag
      ref={ref}
      className={`tilt ${className}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      {...rest}
    >
      {children}
      <span className="tilt-glare" aria-hidden="true" />
    </Tag>
  );
}
