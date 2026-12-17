import { useEffect, useRef } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useReducedMotion } from "../../hooks/useMediaQuery";

/**
 * Lightweight 2D-canvas particle network with faux depth (parallax layers).
 *
 * Interactions
 *  - hover: nearby nodes are nudged away and "grab" lines link them to the cursor
 *  - click/tap on empty page space: a ripple spawns a small burst of new nodes
 *
 * Budget
 *  - node count scales with viewport area; clicks can add at most EXTRA_MAX
 *    nodes, which fade out after NODE_LIFE so the network never grows unbounded
 *  - links/dots are batched into a handful of alpha buckets (≈10 stroke/fill
 *    calls per frame instead of hundreds)
 *  - pauses when the tab is hidden; reduced motion draws static frames only
 */
const NODE_LIFE = 45_000; // ms before a click-spawned node fades out
const FADE = 2_500;
const BUCKETS = 6;
const INTERACTIVE = "a, button, input, select, textarea, label, summary, [role='tab'], [role='button'], canvas, .qlab, .navbar, .drawer";

export default function Background() {
  const canvasRef = useRef(null);
  const { theme } = useTheme();
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const dark = theme === "dark";
    const dot = dark ? "148, 163, 255" : "79, 70, 229";
    const link = dark ? "129, 140, 248" : "99, 102, 241";
    const grab = dark ? "34, 211, 238" : "8, 145, 178";

    let w = 0, h = 0, raf = 0, mobile = false;
    let particles = [];
    let ripples = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let scrollY = window.scrollY;

    const makeNode = (x, y, z = Math.random(), burst = 0, angle = 0) => ({
      x, y, z,
      vx: (Math.random() - 0.5) * 0.25 * (0.4 + z) + Math.cos(angle) * burst,
      vy: (Math.random() - 0.5) * 0.25 * (0.4 + z) + Math.sin(angle) * burst,
      r: 0.6 + z * 1.8,
      born: 0, // 0 = permanent; otherwise spawn time (ms)
    });

    const init = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      mobile = w < 768;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(110, (w * h) / (mobile ? 16000 : 13000)));
      particles = Array.from({ length: count }, () => makeNode(Math.random() * w, Math.random() * h));
      ripples = [];
    };

    const extraMax = () => (mobile ? 24 : 60);

    const spawn = (cx, cy) => {
      const now = performance.now();
      const n = mobile ? 3 : 5;
      for (let i = 0; i < n; i++) {
        const z = 0.45 + Math.random() * 0.55;
        // place it so that after the parallax offset it appears under the cursor
        const y = (((cy + scrollY * z * 0.15) % h) + h) % h;
        const p = makeNode(cx, y, z, reduced ? 0 : 1.6 + Math.random() * 1.4, (Math.PI * 2 * i) / n + Math.random() * 0.6);
        p.born = now;
        particles.push(p);
      }
      // keep the click budget: retire the oldest spawned nodes first
      const spawned = particles.filter((p) => p.born);
      const over = spawned.length - extraMax();
      if (over > 0) {
        spawned.sort((a, b) => a.born - b.born).slice(0, over).forEach((p) => {
          p.born = Math.min(p.born, now - NODE_LIFE + FADE); // start fading now
        });
      }
      ripples.push({ x: cx, y: cy, t: now });
    };

    // Reused buckets so the draw loop does not allocate per frame.
    const linkPaths = Array.from({ length: BUCKETS }, () => []);
    const dotPaths = Array.from({ length: BUCKETS }, () => []);

    const draw = (now = performance.now()) => {
      ctx.clearRect(0, 0, w, h);
      const maxD = mobile ? 95 : 130;
      const maxD2 = maxD * maxD;
      const grabD = mobile ? 0 : 150;

      // update + cull
      let write = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let life = 1;
        if (p.born) {
          const age = now - p.born;
          if (age > NODE_LIFE) continue; // dead
          life = Math.min(1, age / 400, (NODE_LIFE - age) / FADE);
        }
        p.life = life;
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          // burst velocity decays back to a gentle drift
          const sp = Math.hypot(p.vx, p.vy);
          if (sp > 0.35) { p.vx *= 0.965; p.vy *= 0.965; }
          // gentle repulsion from the pointer
          const dx = p.x - pointer.x, dy = p.sy - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 9000) {
            const f = (1 - d2 / 9000) * 1.2;
            const d = Math.sqrt(d2 || 1);
            p.x += (dx / d) * f;
            p.y += (dy / d) * f;
          }
          if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20;
          if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20;
        }
        // parallax: nearer particles drift more with scroll
        p.sy = (((p.y - scrollY * p.z * 0.15) % h) + h) % h;
        particles[write++] = p;
      }
      particles.length = write;

      // links (batched by alpha bucket)
      for (const b of linkPaths) b.length = 0;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x, dy = a.sy - b.sy;
          const d2 = dx * dx + dy * dy;
          if (d2 < maxD2) {
            const alpha = (1 - Math.sqrt(d2) / maxD) * (0.5 + (a.z + b.z) / 2) * Math.min(a.life, b.life);
            const k = Math.min(BUCKETS - 1, (alpha * BUCKETS) | 0);
            linkPaths[k].push(a.x, a.sy, b.x, b.sy);
          }
        }
      }
      ctx.lineWidth = 0.7;
      for (let k = 0; k < BUCKETS; k++) {
        const seg = linkPaths[k];
        if (!seg.length) continue;
        ctx.strokeStyle = `rgba(${link}, ${((k + 0.5) / BUCKETS) * 0.28})`;
        ctx.beginPath();
        for (let s = 0; s < seg.length; s += 4) {
          ctx.moveTo(seg[s], seg[s + 1]);
          ctx.lineTo(seg[s + 2], seg[s + 3]);
        }
        ctx.stroke();
      }

      // grab lines to the cursor
      if (pointer.active && grabD) {
        ctx.lineWidth = 0.9;
        for (const p of particles) {
          const dx = p.x - pointer.x, dy = p.sy - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < grabD) {
            ctx.strokeStyle = `rgba(${grab}, ${(1 - d / grabD) * 0.45 * p.life})`;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(p.x, p.sy);
            ctx.stroke();
          }
        }
      }

      // dots (batched by alpha bucket)
      for (const b of dotPaths) b.length = 0;
      for (const p of particles) {
        const alpha = (0.25 + p.z * 0.55) * p.life;
        dotPaths[Math.min(BUCKETS - 1, ((alpha / 0.8) * BUCKETS) | 0)].push(p);
      }
      for (let k = 0; k < BUCKETS; k++) {
        const list = dotPaths[k];
        if (!list.length) continue;
        ctx.fillStyle = `rgba(${dot}, ${((k + 0.5) / BUCKETS) * 0.8})`;
        ctx.beginPath();
        for (const p of list) {
          ctx.moveTo(p.x + p.r, p.sy);
          ctx.arc(p.x, p.sy, p.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      // click ripples
      ripples = ripples.filter((r) => now - r.t < 700);
      for (const r of ripples) {
        const k = (now - r.t) / 700;
        ctx.strokeStyle = `rgba(${grab}, ${(1 - k) * 0.5})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 6 + k * 46, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const loop = (now) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduced) draw();
      else raf = requestAnimationFrame(loop);
    };

    const onResize = () => { init(); start(); };
    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
    };
    const onLeave = () => { pointer.x = pointer.y = -9999; pointer.active = false; };
    const onScroll = () => { scrollY = window.scrollY; if (reduced) draw(); };
    const onVis = () => (document.hidden ? cancelAnimationFrame(raf) : start());
    // `click` (not pointerdown) so a scroll gesture on touch never spawns nodes
    const onClick = (e) => {
      if (e.button !== 0 || !(e.target instanceof Element) || e.target.closest(INTERACTIVE)) return;
      if (window.getSelection?.().toString()) return; // user was selecting text
      spawn(e.clientX, e.clientY);
      if (reduced) draw();
    };

    init();
    start();
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [theme, reduced]);

  return (
    <div className="bg-layer" aria-hidden="true">
      <div className="bg-aurora" />
      <canvas ref={canvasRef} className="bg-canvas" />
      <div className="bg-vignette" />
    </div>
  );
}
