import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { rotate, toAngles } from "../../lib/qubit";

/*
 * Bloch-sphere renderer (physics lives in BlochPlayground / lib/qubit).
 * Bloch (x, y, z) maps to three.js (y, z, x): |0⟩ points up, frame stays
 * right-handed. Vectors may be shorter than 1 (mixed states under T1/T2).
 */
const toThree = ([x, y, z]) => new THREE.Vector3(y, z, x);
const toBloch = (v) => [v.z, v.x, v.y];

/** Minimal palette that follows the site's design tokens. */
/* Glass sphere in the site's blue/violet; equator cyan, meridians violet;
   the state vector is amber so it always stands out against the sphere. */
const COLORS = {
  // Night: one cool family (indigo → cyan) with a warm vector for contrast.
  dark: {
    fill: "#6366f1", fillO: 0.08, glow: "#818cf8", glowI: 0.7,
    equator: "#67e8f9", equatorO: 0.65, meridian: "#a5b4fc", meridianO: 0.3,
    axis: "#64748b", label: "#cbd5e1", vec: "#fbbf24", path: "#f472b6", guide: "#7c86a8", mark: "#67e8f9",
  },
  // Day: a minimal ink-on-paper diagram, slate wireframe with a single indigo accent.
  light: {
    fill: "#0f172a", fillO: 0.025, glow: "#334155", glowI: 0.14,
    equator: "#334155", equatorO: 0.6, meridian: "#64748b", meridianO: 0.3,
    axis: "#94a3b8", label: "#475569", vec: "#4338ca", path: "#0d9488", guide: "#94a3b8", mark: "#0d9488",
  },
};

/** Fresnel rim light: transparent in the middle, glowing at the silhouette. */
const glowVertex = `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;
const glowFragment = `
  uniform vec3 uColor;
  uniform float uI;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float f = pow(1.0 - abs(dot(vN, vV)), 2.6);
    gl_FragColor = vec4(uColor, f * uI);
  }`;

function Glow({ color, intensity, additive }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(color) }, uI: { value: intensity } },
        vertexShader: glowVertex,
        fragmentShader: glowFragment,
        transparent: true,
        depthWrite: false,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    [color, intensity, additive]
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh raycast={() => null}>
      <sphereGeometry args={[1.002, 64, 64]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

/** Camera directions for the view presets (three.js space). */
const VIEWS = {
  iso: new THREE.Vector3(2.5, 1.55, 2.5).normalize(),
  top: toThree([0.03, 0, 1]).normalize(), // look down onto |0⟩, +x towards the viewer
  x: toThree([1, 0.02, 0.18]).normalize(), // face the +x axis
  y: toThree([0.02, 1, 0.18]).normalize(), // face the +y axis
};

function Axis({ dir, color, label, labelColor }) {
  const { pts, labelPos } = useMemo(() => {
    const end = dir.clone().multiplyScalar(1.18);
    return { pts: [dir.clone().multiplyScalar(-1.18), end], labelPos: end.multiplyScalar(1.1).toArray() };
  }, [dir]);
  return (
    <>
      <Line points={pts} color={color} lineWidth={1} transparent opacity={0.45} />
      <Html position={labelPos} center zIndexRange={[10, 0]}>
        <span className="bloch-label" style={{ color: labelColor }}>{label}</span>
      </Html>
    </>
  );
}

function Ring({ rotation, color, opacity, width = 0.0035 }) {
  return (
    <mesh rotation={rotation} raycast={() => null}>
      <torusGeometry args={[1, width, 6, 160]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} />
    </mesh>
  );
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * State vector. Three motion modes:
 *  - `anim` (gate): follows the true rotation about the gate axis
 *  - `instant` (time evolution / dragging): sticks to the target
 *  - otherwise: eases along the shortest arc
 */
function StateVector({ target, instant, anim, color, guide }) {
  const group = useRef();
  const shaft = useRef();
  const head = useRef();
  const tip = useRef();
  const dropLine = useRef();
  const footLine = useRef();
  const dir = useRef(null);
  const len = useRef(null);
  const animState = useRef({ id: null, t: 1 });
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const q = useMemo(() => new THREE.Quaternion(), []);

  useFrame((_, dt) => {
    let goalV = toThree(target);
    let snap = instant;

    // Gate animation: rotate the starting vector about the gate axis.
    const a = animState.current;
    if (anim && anim.id !== a.id) { a.id = anim.id; a.t = 0; }
    if (anim && a.t < 1) {
      const dur = 0.35 + 0.45 * Math.sqrt(Math.abs(anim.angle) / Math.PI);
      a.t = Math.min(1, a.t + dt / dur);
      goalV = toThree(rotate(anim.from, anim.axis, anim.angle * easeInOut(a.t)));
      snap = true;
    }

    const goalLen = goalV.length();
    if (!dir.current) {
      dir.current = goalLen > 1e-6 ? goalV.clone().normalize() : new THREE.Vector3(0, 1, 0);
      len.current = goalLen;
    }
    if (goalLen > 1e-6) {
      const goal = goalV.clone().normalize();
      const c = dir.current;
      const angle = c.angleTo(goal);
      if (snap || angle < 1e-4) c.copy(goal);
      else {
        const axis = new THREE.Vector3().crossVectors(c, goal);
        if (axis.lengthSq() < 1e-10) axis.set(1, 0, 0).cross(c);
        c.applyAxisAngle(axis.normalize(), Math.min(angle, Math.max(angle * 8 * dt, 2.5 * dt))).normalize();
      }
    }
    len.current = snap ? goalLen : len.current + (goalLen - len.current) * Math.min(1, dt * 8);
    const L = Math.max(len.current, 0.001);

    q.setFromUnitVectors(up, dir.current);
    group.current.quaternion.copy(q);
    const shaftLen = Math.max(L - 0.11, 0.001);
    shaft.current.scale.set(1, shaftLen, 1);
    shaft.current.position.y = shaftLen / 2;
    head.current.position.y = Math.max(L - 0.06, 0);
    head.current.visible = L > 0.08;
    tip.current.position.y = L;

    // Guides: tip → equatorial plane, origin → foot point.
    const p = dir.current.clone().multiplyScalar(L);
    dropLine.current?.geometry.setPositions([p.x, p.y, p.z, p.x, 0, p.z]);
    footLine.current?.geometry.setPositions([0, 0, 0, p.x, 0, p.z]);
  });

  return (
    <>
      <group ref={group}>
        <mesh ref={shaft}>
          <cylinderGeometry args={[0.016, 0.016, 1, 14]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.4} />
        </mesh>
        <mesh ref={head}>
          <coneGeometry args={[0.052, 0.12, 28]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} roughness={0.4} />
        </mesh>
        <mesh ref={tip}>
          <sphereGeometry args={[0.03, 18, 18]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </group>
      <Line ref={dropLine} points={[[0, 0, 0], [0, 0.001, 0]]} color={guide} lineWidth={1} dashed dashSize={0.035} gapSize={0.03} transparent opacity={0.9} />
      <Line ref={footLine} points={[[0, 0, 0], [0, 0.001, 0]]} color={guide} lineWidth={1} dashed dashSize={0.035} gapSize={0.03} transparent opacity={0.7} />
    </>
  );
}

/** Smoothly moves the camera for view presets and zoom buttons. */
function CameraRig({ view, distance }) {
  const { camera, controls } = useThree();
  const goal = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    goal.current = { dir: VIEWS[view.name].clone(), len: distance };
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    goal.current = { dir: (goal.current?.dir ?? camera.position.clone().normalize()), len: distance };
  }, [distance, camera]);

  useFrame((_, dt) => {
    const g = goal.current;
    if (!g) return;
    const k = 1 - Math.exp(-dt * 7);
    const curLen = camera.position.length();
    const d = camera.position.clone().normalize().lerp(g.dir, k).normalize();
    camera.position.copy(d.multiplyScalar(curLen + (g.len - curLen) * k));
    camera.lookAt(0, 0, 0);
    controls?.update?.();
    if (camera.position.clone().normalize().angleTo(g.dir) < 0.002 && Math.abs(camera.position.length() - g.len) < 0.003) {
      goal.current = null;
    }
  });
  return null;
}

export default function BlochScene({
  vector, instant = false, trail, arc, anim, theme, isMobile,
  mode = "orbit", autoRotate = true, view = { name: "iso", n: 0 }, distance = 3.86, onPick,
}) {
  const c = COLORS[theme] ?? COLORS.dark;
  const [hover, setHover] = useState(null);
  const [dragging, setDragging] = useState(false);
  const ax = useMemo(() => ({ x: toThree([1, 0, 0]), y: toThree([0, 1, 0]), z: toThree([0, 0, 1]) }), []);
  const trailPts = useMemo(() => (trail && trail.length > 1 ? trail.map(toThree) : null), [trail]);
  const arcPts = useMemo(() => (arc && arc.length > 1 ? arc.map((p) => toThree(p).multiplyScalar(1.004)) : null), [arc]);
  const axisPts = useMemo(() => (anim ? [toThree(anim.axis).multiplyScalar(-1.25), toThree(anim.axis).multiplyScalar(1.25)] : null), [anim]);
  const r = Math.hypot(...vector);
  const selecting = mode === "select";

  // End a drag-select anywhere on the page.
  useEffect(() => {
    if (!dragging) return;
    const stop = () => setDragging(false);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [dragging]);

  const pickAt = (e) => onPick?.(toBloch(e.point.clone().normalize()));
  const hoverAngles = hover ? toAngles(toBloch(hover)) : null;

  return (
    <Canvas
      camera={{ position: VIEWS.iso.clone().multiplyScalar(distance).toArray(), fov: 42 }}
      dpr={[1, isMobile ? 1.5 : 2]}
      gl={{ antialias: true, alpha: true }}
      style={{ cursor: selecting ? "crosshair" : "grab", touchAction: selecting ? "pan-y" : "none" }}
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 5, 3]} intensity={1} />

      {/* Sphere surface: in select mode, hover previews and click/drag prepares a pure state */}
      <mesh
        onPointerMove={(e) => {
          if (!selecting) return;
          e.stopPropagation();
          setHover(e.point.clone().normalize());
          if (dragging) pickAt(e);
        }}
        onPointerOut={() => setHover(null)}
        onPointerDown={(e) => {
          if (!selecting) return;
          e.stopPropagation();
          if (e.pointerType === "mouse") setDragging(true);
          pickAt(e);
        }}
      >
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial color={c.fill} transparent opacity={c.fillO} depthWrite={false} roughness={0.35} metalness={0.1} />
      </mesh>
      <Glow color={c.glow} intensity={c.glowI} additive={theme !== "light"} />
      <Ring rotation={[Math.PI / 2, 0, 0]} color={c.equator} opacity={c.equatorO} width={0.005} />
      <Ring rotation={[0, 0, 0]} color={c.meridian} opacity={c.meridianO} />
      <Ring rotation={[0, Math.PI / 2, 0]} color={c.meridian} opacity={c.meridianO} />

      {/* Purity shell: |r| < 1 means the qubit is in a mixed state */}
      {r < 0.985 && r > 0.02 && (
        <mesh>
          <sphereGeometry args={[r, 48, 32]} />
          <meshBasicMaterial color={c.path} transparent opacity={0.06} depthWrite={false} />
        </mesh>
      )}

      <Axis dir={ax.x} color={c.axis} label="x" labelColor={c.label} />
      <Axis dir={ax.y} color={c.axis} label="y" labelColor={c.label} />
      <Axis dir={ax.z} color={c.axis} label="|0⟩" labelColor={c.label} />
      <Html position={[0, -1.32, 0]} center zIndexRange={[10, 0]}>
        <span className="bloch-label" style={{ color: c.label }}>|1⟩</span>
      </Html>
      <Html position={toThree([1.36, 0, 0]).toArray()} center zIndexRange={[10, 0]}>
        <span className="bloch-label dim" style={{ color: c.label }}>|+⟩</span>
      </Html>
      <Html position={toThree([0, 1.36, 0]).toArray()} center zIndexRange={[10, 0]}>
        <span className="bloch-label dim" style={{ color: c.label }}>|+i⟩</span>
      </Html>

      {trailPts && <Line points={trailPts} color={c.path} lineWidth={1.8} transparent opacity={0.9} />}

      {/* Last gate: rotation axis and the arc the state travelled */}
      {axisPts && <Line points={axisPts} color={c.mark} lineWidth={1.2} dashed dashSize={0.06} gapSize={0.04} transparent opacity={0.8} />}
      {arcPts && <Line points={arcPts} color={c.path} lineWidth={1.8} transparent opacity={0.85} />}

      {selecting && hover && (
        <group position={hover.toArray()}>
          <mesh>
            <sphereGeometry args={[0.032, 16, 16]} />
            <meshBasicMaterial color={c.mark} />
          </mesh>
          {!isMobile && (
            <Html center position={[0, 0.13, 0]} zIndexRange={[20, 10]}>
              <span className="bloch-tip">θ {Math.round(hoverAngles.theta)}° · φ {Math.round(hoverAngles.phi)}°</span>
            </Html>
          )}
        </group>
      )}

      <StateVector target={vector} instant={instant || dragging} anim={anim} color={c.vec} guide={c.guide} />

      {!selecting && (
        <OrbitControls
          makeDefault
          enablePan={false}
          enableZoom={false}
          autoRotate={autoRotate}
          autoRotateSpeed={0.5}
          rotateSpeed={0.7}
        />
      )}
      <CameraRig view={view} distance={distance} />
    </Canvas>
  );
}
