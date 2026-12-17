import { Suspense, useEffect, useMemo, useState } from "react";
import { FiPlay, FiPause, FiRotateCcw, FiInfo, FiX } from "react-icons/fi";
import { TbRotate360, TbPointer, TbRotateClockwise2, TbZoomIn, TbZoomOut, TbFocusCentered, TbAtom2, TbWaveSine } from "react-icons/tb";
import { motion } from "framer-motion";
import lazyWithReload from "../../lib/lazyWithReload";
import { useTheme } from "../../context/ThemeContext";
import useInView from "../../hooks/useInView";
import { useIsMobile } from "../../hooks/useMediaQuery";
import ErrorBoundary from "../../components/ui/ErrorBoundary";
import PageLoader from "../../components/ui/PageLoader";
import {
  GATES, NOISE_PRESETS, evolve, fromAngles, gateArc, observables, sampleTrajectory, toAngles,
} from "../../lib/qubit";

const BlochScene = lazyWithReload(() => import("../../components/three/BlochScene"));

const BASIS = [
  { label: "|0⟩", axis: "+z", r: [0, 0, 1] },
  { label: "|1⟩", axis: "−z", r: [0, 0, -1] },
  { label: "|+⟩", axis: "+x", r: [1, 0, 0] },
  { label: "|−⟩", axis: "−x", r: [-1, 0, 0] },
  { label: "|+i⟩", axis: "+y", r: [0, 1, 0] },
  { label: "|−i⟩", axis: "−y", r: [0, -1, 0] },
];

const VIEW_PRESETS = [
  { name: "iso", label: "3D" },
  { name: "top", label: "Top" },
  { name: "x", label: "X" },
  { name: "y", label: "Y" },
];

const DIST = { def: 3.86, mobile: 4.5, min: 2.7, max: 5.6, step: 0.45 };
const f2 = (n) => (Math.abs(n) < 0.005 ? "0.00" : n.toFixed(2));

/* ------------------------------------------------------------------ */

function StateReadout({ r, phi }) {
  const o = observables(r);
  const pure = o.len > 0.995;
  const { theta } = toAngles(r, phi);
  return (
    <div className="qstate">
      {pure ? (
        <output className="qstate-eq" aria-live="polite">
          <span>
            |ψ⟩ = <b>{f2(Math.cos((theta * Math.PI) / 360))}</b>|0⟩ + <b>{f2(Math.sin((theta * Math.PI) / 360))}</b>
            e<sup>i·{Math.round(phi)}°</sup>|1⟩
          </span>
        </output>
      ) : (
        <output className="qstate-eq qstate-rho" aria-live="polite">
          <span>ρ =</span>
          <span className="matrix">
            <span>{f2(o.p0)}</span>
            <span>{f2(r[0] / 2)} {r[1] <= 0 ? "+" : "−"} {Math.abs(r[1] / 2).toFixed(2)}i</span>
            <span>{f2(r[0] / 2)} {r[1] <= 0 ? "−" : "+"} {Math.abs(r[1] / 2).toFixed(2)}i</span>
            <span>{f2(o.p1)}</span>
          </span>
          <span className="qstate-tag">mixed</span>
        </output>
      )}

      <div className="qmetrics">
        <Metric label="P(0)" value={o.p0} />
        <Metric label="P(1)" value={o.p1} />
        <Metric label="Purity" value={o.purity} min={0.5} />
        <Metric label="Coherence" value={o.coherence} />
      </div>
    </div>
  );
}

function Metric({ label, value, min = 0 }) {
  const pct = Math.max(0, Math.min(1, (value - min) / (1 - min))) * 100;
  return (
    <div className="qmetric">
      <div className="qmetric-head">
        <span>{label}</span>
        <span className="mono">{value.toFixed(2)}</span>
      </div>
      <span className="prob-track"><span className="prob-fill" style={{ width: `${pct}%` }} /></span>
    </div>
  );
}

/** One-wire circuit diagram of what has been applied since the last preparation. */
function Circuit({ origin, ops, onClear }) {
  const MAX = 9;
  const shown = ops.slice(-MAX);
  return (
    <div className="qcircuit">
      <span className="qc-in">{origin}</span>
      <div className={`qc-wire ${ops.length ? "" : "is-empty"}`} role="list" aria-label="Applied operations">
        {ops.length > MAX && <span className="qc-more">…</span>}
        {shown.map((g, i) =>
          g === "M" ? (
            <span key={i} role="listitem" className="qc-gate qc-meas" aria-label="Measurement">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16a7 7 0 0 1 14 0" /><path d="M12 16l4-6" /></svg>
            </span>
          ) : (
            <span key={i} role="listitem" className="qc-gate">{g}</span>
          )
        )}
        {!ops.length && <span className="qc-empty">apply a gate</span>}
      </div>
      {ops.length > 0 && (
        <button type="button" className="qc-clear" onClick={onClear} aria-label="Clear circuit" title="Clear circuit">
          <FiX />
        </button>
      )}
    </div>
  );
}

/** ⟨x⟩, ⟨y⟩, ⟨z⟩ over time with T1/T2 markers and a playhead. */
function DecayChart({ curve, tEnd, t, T1, T2 }) {
  const W = 320, H = 132, P = { l: 26, r: 8, t: 8, b: 20 };
  const X = (tt) => P.l + (tt / tEnd) * (W - P.l - P.r);
  const Y = (v) => P.t + ((1 - v) / 2) * (H - P.t - P.b);
  const path = (i) => curve.map((p, k) => `${k ? "L" : "M"}${X((tEnd * k) / (curve.length - 1)).toFixed(1)},${Y(p[i]).toFixed(1)}`).join("");

  return (
    <figure className="qchart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Bloch vector components versus time">
        {[1, 0, -1].map((v) => (
          <g key={v}>
            <line x1={P.l} x2={W - P.r} y1={Y(v)} y2={Y(v)} className="qchart-grid" />
            <text x={P.l - 5} y={Y(v) + 3} className="qchart-tick" textAnchor="end">{v}</text>
          </g>
        ))}
        {[["T₁", T1], ["T₂", T2]].map(([lbl, v]) =>
          v <= tEnd ? (
            <g key={lbl}>
              <line x1={X(v)} x2={X(v)} y1={P.t} y2={H - P.b} className="qchart-marker" />
              <text x={X(v)} y={H - 6} className="qchart-tick" textAnchor="middle">{lbl}</text>
            </g>
          ) : null
        )}
        <path d={path(0)} className="qchart-line lx" />
        <path d={path(1)} className="qchart-line ly" />
        <path d={path(2)} className="qchart-line lz" />
        <line x1={X(t)} x2={X(t)} y1={P.t} y2={H - P.b} className="qchart-head" />
        <text x={W - P.r} y={H - 6} className="qchart-tick" textAnchor="end">{Math.round(tEnd)} µs</text>
      </svg>
      <figcaption className="qchart-legend">
        <span className="lx">⟨x⟩</span><span className="ly">⟨y⟩</span><span className="lz">⟨z⟩</span>
      </figcaption>
    </figure>
  );
}

function ToolButton({ label, pressed, onClick, children, disabled }) {
  return (
    <button
      type="button"
      className={`qtool ${pressed ? "is-on" : ""}`}
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */

export default function BlochPlayground() {
  const { theme } = useTheme();
  const isMobile = useIsMobile();
  const [ref, near] = useInView({ once: true, rootMargin: "300px" });

  // Stage controls
  const [modeChoice, setMode] = useState(null);
  const mode = modeChoice ?? (isMobile ? "select" : "orbit");
  const [autoRotate, setAutoRotate] = useState(true);
  const [view, setView] = useState({ name: "iso", n: 0 });
  const [distChoice, setDistance] = useState(null);
  const defDist = isMobile ? DIST.mobile : DIST.def;
  const distance = distChoice ?? defDist;

  // Qubit
  const [tab, setTab] = useState("gates");
  const [r, setR] = useState(() => fromAngles(60, 45));
  const [phi, setPhi] = useState(45);
  const [circuit, setCircuit] = useState({ origin: "|ψ⟩", ops: [] });
  const [anim, setAnim] = useState(null); // gate rotation being animated
  const [arc, setArc] = useState(null);
  const [shots, setShots] = useState({ 0: 0, 1: 0 });
  const [lastResult, setLastResult] = useState(null);

  // Decoherence model (µs, MHz)
  const [noise, setNoise] = useState({ T1: 100, T2: 80, f: 0.04, preset: "sc" });
  const params = useMemo(() => ({ T1: noise.T1, T2: noise.T2, omega: 2 * Math.PI * noise.f }), [noise]);
  const [sim, setSim] = useState(null); // { r0, t, playing }

  const tEnd = 5 * noise.T1;
  const speed = tEnd / 10; // whole decay in ~10 s
  const shown = sim ? evolve(sim.r0, sim.t, params) : r;
  const { theta, phi: shownPhi, len } = toAngles(shown, phi);

  const trail = useMemo(() => (sim && sim.t > 0 ? sampleTrajectory(sim.r0, sim.t, params, 180) : null), [sim, params]);
  const curve = useMemo(() => sampleTrajectory(sim ? sim.r0 : r, tEnd, params, 200), [sim, r, tEnd, params]);

  // Time evolution loop (state updates happen in the rAF callback).
  const playing = !!sim?.playing;
  useEffect(() => {
    if (!playing) return;
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setSim((s) => {
        if (!s) return s;
        const t = Math.min(s.t + dt * speed, tEnd);
        return { ...s, t, playing: t < tEnd };
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, tEnd]);

  /** Prepare a new state: freezes any simulation and starts a fresh circuit. */
  const prepare = (next, origin = "|ψ⟩") => {
    setSim(null);
    setR(next);
    setPhi(toAngles(next, phi).phi);
    setAnim(null);
    setArc(null);
    setCircuit({ origin, ops: [] });
  };

  const applyGate = (key) => {
    const g = GATES[key];
    const from = shown;
    const next = g.apply(from);
    setSim(null);
    setR(next);
    setPhi(toAngles(next, phi).phi);
    setAnim({ from, axis: g.axis, angle: g.angle, id: performance.now() });
    setArc(gateArc(from, g));
    setCircuit((c) => ({ ...c, ops: [...c.ops, g.name] }));
  };

  const measure = (n = 1) => {
    const p0 = observables(shown).p0;
    let ones = 0;
    for (let i = 0; i < n; i++) if (Math.random() >= p0) ones++;
    setShots((s) => ({ 0: s[0] + n - ones, 1: s[1] + ones }));
    if (n === 1) {
      setLastResult(ones);
      // projective measurement collapses the state; keep it on the circuit
      setSim(null);
      setR([0, 0, ones ? -1 : 1]);
      setAnim(null);
      setArc(null);
      setCircuit((c) => ({ ...c, ops: [...c.ops, "M"] }));
    }
  };

  const togglePlay = () => {
    setAnim(null);
    setArc(null);
    if (!sim || sim.t >= tEnd) setSim({ r0: shown, t: 0, playing: true });
    else setSim({ ...sim, playing: !sim.playing });
  };
  const resetSim = () => sim && prepare(sim.r0, circuit.origin);

  const setT1 = (T1) => setNoise((n) => ({ ...n, T1, T2: Math.min(n.T2, 2 * T1), preset: null }));
  const setT2 = (T2) => setNoise((n) => ({ ...n, T2: Math.min(T2, 2 * n.T1), preset: null }));
  const total = shots[0] + shots[1];
  const zoom = (d) => setDistance(Math.min(DIST.max, Math.max(DIST.min, +(distance + d).toFixed(2))));

  const hint = mode === "select"
    ? isMobile ? "Tap the sphere to prepare a state" : "Click or drag on the sphere to set the state"
    : isMobile ? "Drag to orbit" : "Drag to orbit · switch to Select to pick a point";

  return (
    <div className="qlab" ref={ref}>
      <div className="qlab-stage">
        <div className="qlab-canvas" role="img" aria-label="Interactive 3D Bloch sphere">
          {near ? (
            <ErrorBoundary fallback={<p className="muted center-text">3D view unavailable on this device.</p>}>
              <Suspense fallback={<PageLoader label="Loading 3D" />}>
                <BlochScene
                  vector={shown}
                  instant={!!sim}
                  trail={trail}
                  arc={arc}
                  anim={anim}
                  theme={theme}
                  isMobile={isMobile}
                  mode={mode}
                  autoRotate={autoRotate}
                  view={view}
                  distance={distance}
                  onPick={(v) => prepare(v)}
                />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <PageLoader label="Loading 3D" />
          )}
        </div>

        <div className="qhud" aria-hidden="true">
          <span>θ {Math.round(theta)}°</span>
          <span>φ {Math.round(shownPhi)}°</span>
          <span>|r| {len.toFixed(2)}</span>
          {sim && <span className="qhud-time">t = {sim.t.toFixed(1)} µs</span>}
        </div>

        <div className="qtools" role="toolbar" aria-label="Sphere controls">
          <div className="qtools-seg">
            <ToolButton label="Orbit mode" pressed={mode === "orbit"} onClick={() => setMode("orbit")}><TbRotate360 /></ToolButton>
            <ToolButton label="Select point mode" pressed={mode === "select"} onClick={() => setMode("select")}><TbPointer /></ToolButton>
          </div>
          <ToolButton label="Auto-rotate" pressed={autoRotate && mode === "orbit"} disabled={mode !== "orbit"} onClick={() => setAutoRotate((a) => !a)}>
            <TbRotateClockwise2 />
          </ToolButton>
          <ToolButton label="Zoom in" onClick={() => zoom(-DIST.step)} disabled={distance <= DIST.min}><TbZoomIn /></ToolButton>
          <ToolButton label="Zoom out" onClick={() => zoom(DIST.step)} disabled={distance >= DIST.max}><TbZoomOut /></ToolButton>
          <ToolButton label="Reset view" onClick={() => { setDistance(null); setView((v) => ({ name: "iso", n: v.n + 1 })); }}>
            <TbFocusCentered />
          </ToolButton>
        </div>

        <div className="qstage-foot">
          <div className="qviews" role="group" aria-label="Camera view">
            {VIEW_PRESETS.map((v) => (
              <button key={v.name} type="button" className={`qview ${view.name === v.name ? "is-active" : ""}`}
                onClick={() => setView((cur) => ({ name: v.name, n: cur.n + 1 }))}>
                {v.label}
              </button>
            ))}
          </div>
          <p className="bloch-hint">{hint}</p>
        </div>
      </div>

      <div className="qlab-panel">
        <StateReadout r={shown} phi={shownPhi} />

        <div className="qtabs" role="tablist" aria-label="Qubit lab mode">
          {[
            ["gates", TbAtom2, <>Gates<span className="hide-sm"> &amp; measurement</span></>],
            ["noise", TbWaveSine, <>T<sub>1</sub> / T<sub>2</sub><span className="hide-sm"> decoherence</span></>],
          ].map(([id, Icon, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id}
              className={`qtab ${tab === id ? "is-active" : ""}`} onClick={() => setTab(id)}>
              {tab === id && (
                <motion.span layoutId="qtab-pill" className="qtab-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              )}
              <Icon className="qtab-icon" aria-hidden="true" />
              <span className="qtab-label">{label}</span>
            </button>
          ))}
        </div>

        {tab === "gates" ? (
          <div className="qsection">
            <Circuit origin={circuit.origin} ops={circuit.ops} onClear={() => setCircuit((c) => ({ origin: c.ops.length ? "|ψ⟩" : c.origin, ops: [] }))} />

            <div>
              <div className="gate-head">
                <p className="qlabel">Gates</p>
                <ul className="gate-legend" aria-label="Gate families">
                  <li className="fam-pauli">Pauli</li>
                  <li className="fam-clifford">Clifford</li>
                  <li className="fam-nonclifford">Non-Clifford</li>
                </ul>
              </div>
              <div className="gate-pad" role="group" aria-label="Apply a quantum gate">
                {Object.entries(GATES).map(([key, g]) => (
                  <button key={key} type="button" className={`gate-tile fam-${g.family.toLowerCase().replace(/[^a-z]/g, "")}`}
                    onClick={() => applyGate(key)} title={`${g.label}: rotate ${g.caption}`} aria-label={`Apply ${g.label}`}>
                    <span className="gate-name">{g.name}</span>
                    <span className="gate-cap">{g.caption}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="qlabel">Prepare state</p>
              <div className="state-pad" role="group" aria-label="Prepare a basis state">
                {BASIS.map((b) => (
                  <button key={b.label} type="button" className="state-tile" onClick={() => prepare(b.r, b.label)}>
                    <span className="state-ket">{b.label}</span>
                    <span className="state-axis">{b.axis}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="qsliders">
              <label className="slider">
                <span><span>θ polar</span> <span className="mono">{Math.round(theta)}°</span></span>
                <input type="range" min="0" max="180" step="1" value={Math.round(theta)}
                  onChange={(e) => prepare(fromAngles(+e.target.value, shownPhi))} />
              </label>
              <label className="slider">
                <span><span>φ azimuth</span> <span className="mono">{Math.round(shownPhi)}°</span></span>
                <input type="range" min="0" max="360" step="1" value={Math.round(shownPhi)}
                  onChange={(e) => prepare(fromAngles(theta, +e.target.value))} />
              </label>
            </div>

            <div className="measure-row">
              <button type="button" className="btn btn-primary btn-sm" onClick={() => measure(1)}>Measure</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => measure(100)} title="Sample 100 shots without collapsing">×100 shots</button>
              {total > 0 && (
                <button type="button" className="text-link" onClick={() => { setShots({ 0: 0, 1: 0 }); setLastResult(null); }}>reset</button>
              )}
              <span className="measure-out" aria-live="polite">
                {lastResult !== null && <>Collapsed to <b>|{lastResult}⟩</b> · </>}
                {total > 0 && <>counts 0:{shots[0]} / 1:{shots[1]}</>}
              </span>
            </div>
          </div>
        ) : (
          <div className="qsection">
            <div className="chip-group" role="group" aria-label="Noise presets">
              {NOISE_PRESETS.map((p) => (
                <button key={p.id} type="button" title={p.hint}
                  className={`chip ${noise.preset === p.id ? "is-active" : ""}`}
                  onClick={() => setNoise({ T1: p.T1, T2: p.T2, f: p.f, preset: p.id })}>
                  {p.label}
                </button>
              ))}
            </div>

            <div className="qsliders">
              <label className="slider">
                <span><span>T<sub>1</sub> relaxation</span> <span className="mono">{noise.T1} µs</span></span>
                <input type="range" min="10" max="200" step="1" value={noise.T1} onChange={(e) => setT1(+e.target.value)} />
              </label>
              <label className="slider">
                <span><span>T<sub>2</sub> dephasing</span> <span className="mono">{noise.T2} µs</span></span>
                <input type="range" min="5" max={2 * noise.T1} step="1" value={noise.T2} onChange={(e) => setT2(+e.target.value)} />
              </label>
              <label className="slider">
                <span><span>Detuning Δ/2π</span> <span className="mono">{(noise.f * 1000).toFixed(0)} kHz</span></span>
                <input type="range" min="0" max="0.12" step="0.005" value={noise.f}
                  onChange={(e) => setNoise((n) => ({ ...n, f: +e.target.value, preset: null }))} />
              </label>
            </div>

            <div className="sim-row">
              <span className="qlabel">Start from</span>
              {BASIS.filter((b) => ["|1⟩", "|+⟩", "|+i⟩"].includes(b.label)).map((b) => (
                <button key={b.label} type="button" className="state-tile sm" onClick={() => prepare(b.r, b.label)}>
                  <span className="state-ket">{b.label}</span>
                </button>
              ))}
              <span className="sim-spacer" />
              <button type="button" className="btn btn-primary btn-sm" onClick={togglePlay}>
                {playing ? <><FiPause aria-hidden="true" /> Pause</> : <><FiPlay aria-hidden="true" /> {sim && sim.t < tEnd ? "Resume" : "Evolve"}</>}
              </button>
              <button type="button" className="icon-btn" onClick={resetSim} disabled={!sim} aria-label="Reset to initial state" title="Reset">
                <FiRotateCcw />
              </button>
            </div>

            <DecayChart curve={curve} tEnd={tEnd} t={sim?.t ?? 0} T1={noise.T1} T2={noise.T2} />

            <div className="qinfo">
              <FiInfo aria-hidden="true" />
              <p>
                <b>T<sub>1</sub></b> (energy relaxation) pulls the qubit back to |0⟩:{" "}
                <span className="mono">z(t) = 1 − (1 − z₀)e<sup>−t/T₁</sup></span>.{" "}
                <b>T<sub>2</sub></b> (dephasing) shrinks the transverse part, which also precesses at the detuning:{" "}
                <span className="mono">r⊥(t) = r⊥(0)e<sup>−t/T₂</sup></span>. Physically T<sub>2</sub> ≤ 2T<sub>1</sub>.
                The vector moving <i>inside</i> the sphere means the state has become mixed.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
