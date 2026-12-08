import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { Object3D, PerspectiveCamera, type Group, type InstancedMesh } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { BODIES, type BodyDef, type BodyId } from "@/lib/hermes/bodies";
import { useHermes } from "@/lib/hermes/store";

const CYAN = "#5ee7ff";
const AMBER = "#e8b15a";

function Planet({
  body,
  selected,
  moons,
  onSelect,
}: {
  body: BodyDef;
  selected: boolean;
  moons: number;
  onSelect: (id: BodyId) => void;
}) {
  const ref = useRef<Group>(null);
  const angle = useRef(body.phase);
  const color = body.amber ? AMBER : CYAN;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.12);
    if (!ref.current) return;
    if (body.orbit === 0) {
      ref.current.rotation.y += dt * 0.15;
      return;
    }
    angle.current += body.speed * dt;
    ref.current.position.set(
      Math.cos(angle.current) * body.orbit,
      Math.sin(angle.current * 2) * 0.08,
      Math.sin(angle.current) * body.orbit,
    );
    ref.current.rotation.y += dt * 0.4;
  });

  const moonAngles = useMemo(
    () => Array.from({ length: moons }, (_, i) => (i / Math.max(moons, 1)) * Math.PI * 2),
    [moons],
  );

  return (
    <group ref={ref}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect(body.id);
        }}
      >
        <sphereGeometry args={[body.radius, body.orbit === 0 ? 48 : 28, 28]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={selected ? 1.15 : body.orbit === 0 ? 1.8 : 0.55}
          metalness={0.35}
          roughness={0.2}
          transparent
          opacity={body.orbit === 0 ? 1 : 0.82}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[body.radius * 1.12, 18, 18]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={selected ? 0.75 : 0.32} />
      </mesh>
      <mesh
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(body.id);
        }}
      >
        <sphereGeometry args={[Math.max(body.radius * 1.9, 0.6), 10, 10]} />
        <meshBasicMaterial />
      </mesh>
      {body.rings && (
        <mesh rotation={[1.15, 0.2, 0.4]}>
          <ringGeometry args={[body.radius * 1.45, body.radius * 2.25, 80]} />
          <meshBasicMaterial color={AMBER} side={2} transparent opacity={0.72} />
        </mesh>
      )}
      {moonAngles.map((a, i) => (
        <mesh
          key={a}
          position={[Math.cos(a) * (body.radius + 0.55), 0.12, Math.sin(a) * (body.radius + 0.55)]}
        >
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshBasicMaterial color={CYAN} />
        </mesh>
      ))}
    </group>
  );
}

function Holodeck() {
  const spokes = 18;
  return (
    <group>
      {Array.from({ length: 9 }, (_, i) => {
        const r = 2.4 + i * 1.85;
        return (
          <mesh key={r} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r, r + 0.012, 140]} />
            <meshBasicMaterial color={CYAN} transparent opacity={i % 3 === 0 ? 0.28 : 0.12} side={2} />
          </mesh>
        );
      })}
      {Array.from({ length: spokes }, (_, i) => (
        <mesh key={i} rotation={[0, (i / spokes) * Math.PI, 0]}>
          <boxGeometry args={[0.01, 0.01, 36]} />
          <meshBasicMaterial color={CYAN} transparent opacity={0.12} />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[18.2, 28, 18]} />
        <meshBasicMaterial color={CYAN} wireframe transparent opacity={0.045} />
      </mesh>
    </group>
  );
}

function ScanRing() {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += Math.min(delta, 0.12) * 0.55;
  });
  return (
    <group ref={ref}>
      <mesh rotation={[1.15, 0.15, 0.35]}>
        <torusGeometry args={[1.85, 0.014, 12, 96]} />
        <meshBasicMaterial color={AMBER} />
      </mesh>
      <mesh rotation={[0.4, 0.8, 0.2]}>
        <torusGeometry args={[2.35, 0.008, 8, 80]} />
        <meshBasicMaterial color={CYAN} transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function Orbits() {
  return (
    <>
      {BODIES.filter((b) => b.orbit > 0).map((b) => (
        <mesh key={b.id} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[b.orbit - 0.01, b.orbit + 0.01, 160]} />
          <meshBasicMaterial color={CYAN} transparent opacity={0.3} side={2} />
        </mesh>
      ))}
    </>
  );
}

function Belt() {
  const mesh = useRef<InstancedMesh>(null);
  const built = useRef(false);
  const pivot = useRef<Group>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.12);
    if (mesh.current && !built.current) {
      const dummy = new Object3D();
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * Math.PI * 2;
        const r = 9.05 + (i % 7) * 0.06;
        dummy.position.set(Math.cos(a) * r, ((i % 5) - 2) * 0.05, Math.sin(a) * r);
        dummy.scale.setScalar(0.03 + (i % 4) * 0.012);
        dummy.updateMatrix();
        mesh.current.setMatrixAt(i, dummy.matrix);
      }
      mesh.current.instanceMatrix.needsUpdate = true;
      built.current = true;
    }
    if (pivot.current) pivot.current.rotation.y += dt * 0.03;
  });

  return (
    <group ref={pivot}>
      <instancedMesh ref={mesh} args={[undefined, undefined, 90]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color={CYAN} />
      </instancedMesh>
    </group>
  );
}

function Frame({ controlsRef }: { controlsRef: RefObject<OrbitControlsImpl | null> }) {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const persp = camera as PerspectiveCamera;
    const narrow = size.width < 800;
    persp.fov = narrow ? 58 : 38;
    persp.position.set(0, narrow ? 20 : 16, narrow ? 24 : 30);
    persp.near = 0.1;
    persp.far = 280;
    persp.updateProjectionMatrix();
    const controls = controlsRef.current;
    if (!controls) return;
    controls.target.set(0, 0.2, 0);
    controls.update();
  }, [camera, controlsRef, size.width, size.height]);
  return null;
}

function Scene() {
  const selected = useHermes((s) => s.selected);
  const skills = useHermes((s) => s.skills.length);
  const select = useHermes((s) => s.select);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  return (
    <>
      <color attach="background" args={["#05070b"]} />
      <ambientLight intensity={0.22} />
      <pointLight position={[0, 0, 0]} intensity={46} distance={34} color={AMBER} />
      <pointLight position={[10, 7, 6]} intensity={10} color={CYAN} />
      <Stars radius={90} depth={40} count={400} factor={3} fade speed={0} />
      <Holodeck />
      <ScanRing />
      <Orbits />
      <Belt />
      {BODIES.map((body) => (
        <Planet
          key={body.id}
          body={body}
          selected={selected === body.id}
          moons={body.id === "skills" ? Math.min(6, Math.max(skills, 1)) : body.id === "agents" ? 4 : 0}
          onSelect={select}
        />
      ))}
      <OrbitControls
        ref={controlsRef}
        target={[0, 0.2, 0]}
        enablePan={false}
        minDistance={6}
        maxDistance={48}
        maxPolarAngle={Math.PI / 1.7}
        minPolarAngle={0.35}
        enableDamping
        dampingFactor={0.08}
        autoRotate={selected == null}
        autoRotateSpeed={0.22}
      />
      <Frame controlsRef={controlsRef} />
    </>
  );
}

function Pace() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    invalidate();
    if (reduced) return;
    const id = window.setInterval(() => invalidate(), 120);
    return () => window.clearInterval(id);
  }, [invalidate]);
  return null;
}

export function SolarScene() {
  return (
    <Canvas
      frameloop="demand"
      camera={{ position: [0, 16, 30], fov: 38, near: 0.1, far: 280 }}
      dpr={1}
      gl={{ antialias: false, alpha: false, powerPreference: "low-power" }}
    >
      <Pace />
      <Scene />
    </Canvas>
  );
}
