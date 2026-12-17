/**
 * Single-qubit physics on the Bloch vector r = (x, y, z), |r| ≤ 1.
 * |0⟩ = +z (ground state), |1⟩ = −z.
 */

const S2 = Math.SQRT1_2;

/** Rodrigues rotation of Bloch vector v about unit `axis` by `angle` (rad). */
export function rotate([x, y, z], [kx, ky, kz], angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const dot = kx * x + ky * y + kz * z;
  const clean = (n) => (Math.abs(n) < 1e-12 ? 0 : n);
  return [
    clean(x * c + (ky * z - kz * y) * s + kx * dot * (1 - c)),
    clean(y * c + (kz * x - kx * z) * s + ky * dot * (1 - c)),
    clean(z * c + (kx * y - ky * x) * s + kz * dot * (1 - c)),
  ];
}

const gate = (name, label, axis, angle, caption, family) => ({
  name, label, axis, angle, caption, family,
  apply: (v) => rotate(v, axis, angle),
});

/**
 * Single-qubit gates as rotations of the Bloch vector (global phase dropped).
 * `axis`/`angle` let the UI animate the true rotation path, not a shortcut.
 */
export const GATES = {
  X: gate("X", "Pauli-X (bit flip)", [1, 0, 0], Math.PI, "π · x", "Pauli"),
  Y: gate("Y", "Pauli-Y", [0, 1, 0], Math.PI, "π · y", "Pauli"),
  Z: gate("Z", "Pauli-Z (phase flip)", [0, 0, 1], Math.PI, "π · z", "Pauli"),
  H: gate("H", "Hadamard", [S2, 0, S2], Math.PI, "π · x+z", "Clifford"),
  S: gate("S", "Phase gate S", [0, 0, 1], Math.PI / 2, "π/2 · z", "Clifford"),
  Sdg: gate("S†", "S-dagger", [0, 0, 1], -Math.PI / 2, "−π/2 · z", "Clifford"),
  T: gate("T", "T gate", [0, 0, 1], Math.PI / 4, "π/4 · z", "Non-Clifford"),
  Tdg: gate("T†", "T-dagger", [0, 0, 1], -Math.PI / 4, "−π/4 · z", "Non-Clifford"),
};

/** Points along the arc a gate traces, for drawing its path. */
export const gateArc = (v, { axis, angle }, n = 48) =>
  Array.from({ length: n + 1 }, (_, i) => rotate(v, axis, (angle * i) / n));

export const DEG = Math.PI / 180;

export const fromAngles = (thetaDeg, phiDeg, len = 1) => [
  len * Math.sin(thetaDeg * DEG) * Math.cos(phiDeg * DEG),
  len * Math.sin(thetaDeg * DEG) * Math.sin(phiDeg * DEG),
  len * Math.cos(thetaDeg * DEG),
];

/** θ, φ in degrees and length; φ is undefined at the poles → keep `prevPhi`. */
export function toAngles([x, y, z], prevPhi = 0) {
  const len = Math.hypot(x, y, z);
  if (len < 1e-9) return { theta: 0, phi: prevPhi, len: 0 };
  const theta = Math.acos(Math.max(-1, Math.min(1, z / len))) / DEG;
  const transverse = Math.hypot(x, y);
  const phi = transverse < 1e-6 ? prevPhi : (((Math.atan2(y, x) / DEG) % 360) + 360) % 360;
  return { theta, phi, len };
}

/**
 * Analytic solution of the Bloch equations in the rotating frame with
 * detuning ω (rad/µs), energy relaxation T1 and dephasing T2 (µs):
 *   r⊥(t) = e^{−t/T2} · R_z(ωt) r⊥(0)
 *   z(t)  = 1 − (1 − z0) e^{−t/T1}            (relaxes to |0⟩)
 */
export function evolve([x0, y0, z0], t, { T1, T2, omega }) {
  const d2 = Math.exp(-t / T2);
  const c = Math.cos(omega * t);
  const s = Math.sin(omega * t);
  return [d2 * (x0 * c - y0 * s), d2 * (x0 * s + y0 * c), 1 - (1 - z0) * Math.exp(-t / T1)];
}

export const sampleTrajectory = (r0, tEnd, params, n = 240) =>
  Array.from({ length: n + 1 }, (_, i) => evolve(r0, (tEnd * i) / n, params));

/** Derived quantities shown in the UI. */
export function observables([x, y, z]) {
  const len = Math.hypot(x, y, z);
  return {
    p0: (1 + z) / 2,
    p1: (1 - z) / 2,
    purity: (1 + len * len) / 2, // Tr(ρ²)
    coherence: Math.hypot(x, y), // |r⊥| = 2|ρ01|
    len,
  };
}

/** Illustrative parameter sets (µs, MHz). */
export const NOISE_PRESETS = [
  { id: "sc", label: "Superconducting", hint: "Transmon-like: T1 ≈ 100 µs, T2 ≈ 80 µs", T1: 100, T2: 80, f: 0.04 },
  { id: "dephase", label: "Dephasing-limited", hint: "Phase noise dominates: T2 ≪ T1", T1: 150, T2: 25, f: 0.06 },
  { id: "limit", label: "T2 = 2T1 limit", hint: "Pure amplitude damping, no extra dephasing", T1: 40, T2: 80, f: 0.03 },
];
