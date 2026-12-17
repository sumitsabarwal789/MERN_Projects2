import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import { AdditiveBlending, DoubleSide, MathUtils } from "three";
import { useReducedMotion } from "motion/react";

// Resolves a CSS color token (e.g. --color-accent) to a concrete color three.js can use,
// so the 3D scene follows the Astryx theme instead of hard-coding the brand color.
function readTokenColor(token, fallback) {
  if (typeof document === "undefined") return fallback;
  const probe = document.createElement("span");
  probe.style.color = `var(${token}, ${fallback})`;
  document.body.appendChild(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color || fallback;
}

function Cross({ color, still }) {
  const group = useRef();
  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    // Sway rather than spin, so the cross always reads as a cross.
    if (!still) g.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.6;
    // Lean toward the pointer for a little parallax depth.
    g.rotation.x = MathUtils.damp(g.rotation.x, -state.pointer.y * 0.35, 3, dt);
    g.rotation.z = MathUtils.damp(g.rotation.z, state.pointer.x * 0.15, 3, dt);
  });

  return (
    <group ref={group}>
      {[
        [0.78, 2.4, 0.78],
        [2.4, 0.78, 0.78],
      ].map((args, i) => (
        <RoundedBox key={i} args={args} radius={0.22} smoothness={8} castShadow>
          <meshPhysicalMaterial
            color={color}
            roughness={0.18}
            metalness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.08}
            sheen={0.4}
          />
        </RoundedBox>
      ))}
    </group>
  );
}

function Capsule({ position, rotation, scale = 1, tinted, color }) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow>
      <capsuleGeometry args={[0.2, 0.55, 12, 24]} />
      <meshPhysicalMaterial
        color={tinted ? color : "white"}
        roughness={0.12}
        clearcoat={1}
        transmission={tinted ? 0 : 0.35}
        thickness={0.6}
      />
    </mesh>
  );
}

function Orb({ position, scale, color }) {
  return (
    <mesh position={position} scale={scale}>
      <sphereGeometry args={[1, 48, 48]} />
      <meshPhysicalMaterial color={color} roughness={0.05} clearcoat={1} transparent opacity={0.85} />
    </mesh>
  );
}

// Holographic rings orbiting the cross, and a scanner ring that sweeps up and down over it.
function HoloRings({ color, still }) {
  const outer = useRef();
  const inner = useRef();
  const scan = useRef();
  useFrame((state, dt) => {
    if (still) return;
    const t = state.clock.elapsedTime;
    if (outer.current) outer.current.rotation.z += dt * 0.25;
    if (inner.current) inner.current.rotation.z -= dt * 0.4;
    if (scan.current) {
      // Ease in and out at the ends of each sweep, like a scanner.
      const y = Math.sin(t * 0.9) * 1.5;
      scan.current.position.y = y;
      scan.current.material.opacity = 0.55 - Math.abs(y) * 0.25;
    }
  });

  const line = { color, transparent: true, toneMapped: false, blending: AdditiveBlending, depthWrite: false };
  return (
    <group>
      <mesh ref={outer} rotation={[1.25, 0.25, 0]}>
        <torusGeometry args={[2.45, 0.012, 8, 160]} />
        <meshBasicMaterial {...line} opacity={0.7} />
      </mesh>
      <mesh ref={inner} rotation={[1.9, -0.5, 0]}>
        {/* An open arc, so the two rings read as different instruments. */}
        <torusGeometry args={[2.05, 0.02, 4, 48, Math.PI * 1.6]} />
        <meshBasicMaterial {...line} opacity={0.5} />
      </mesh>
      <mesh ref={scan} rotation={[-Math.PI / 2, 0, 0]} position={[0, still ? -0.4 : 0, 0]}>
        <ringGeometry args={[1.55, 1.62, 96]} />
        <meshBasicMaterial {...line} side={DoubleSide} opacity={0.5} />
      </mesh>
    </group>
  );
}

export default function HeroScene() {
  const still = useReducedMotion();
  const accent = useMemo(() => readTokenColor("--color-accent", "rgb(16, 185, 129)"), []);
  const speed = still ? 0 : 1.6;

  return (
    <Canvas
      camera={{ position: [0, 0, 7.5], fov: 38 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      shadows
      aria-hidden
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} castShadow />

      <Float speed={speed} rotationIntensity={0.5} floatIntensity={1.1}>
        <Cross color={accent} still={still} />
      </Float>

      <HoloRings color={accent} still={still} />
      <Sparkles count={70} scale={[7, 5, 3]} size={2.2} speed={still ? 0 : 0.35} opacity={0.8} color={accent} />

      <Float speed={speed * 1.2} rotationIntensity={1.2} floatIntensity={1.6}>
        <Capsule position={[-1.9, -0.4, 0.6]} rotation={[0.6, 0.2, 0.9]} />
      </Float>
      <Float speed={speed * 0.9} rotationIntensity={1} floatIntensity={1.4}>
        <Capsule position={[2.5, 0.3, 0.4]} rotation={[-0.4, 0.3, -0.7]} tinted color={accent} scale={0.9} />
      </Float>
      <Float speed={speed * 1.4} rotationIntensity={0.8} floatIntensity={2}>
        <Orb position={[2.1, 1.6, -0.8]} scale={0.22} color={accent} />
      </Float>
      <Float speed={speed} rotationIntensity={0.6} floatIntensity={1.8}>
        <Orb position={[-1.9, -1.7, 0.2]} scale={0.14} color="white" />
      </Float>

      {/* Studio lighting made of in-scene panels, so no HDR file is downloaded. */}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.4} position={[0, 4, -4]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="ring" intensity={1.5} position={[4, 2, 3]} scale={2.5} color={accent} />
      </Environment>

      <ContactShadows position={[0, -2.6, 0]} opacity={0.35} blur={2.6} scale={12} far={4.5} />
    </Canvas>
  );
}
