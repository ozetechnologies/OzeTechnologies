import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, createPortal, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// Scene colours (three.js materials cannot read CSS tokens): steel, accent violet, accent blue.
const STEEL = "#c3c7d4";
const VIOLET = "#6f5cff";
const BLUE = "#5aa2ff";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function Ring({
  radius,
  tube,
  tilt,
  speed,
  axis,
  scroll,
  animate,
}: {
  radius: number;
  tube: number;
  tilt: [number, number, number];
  speed: number;
  axis: "x" | "y";
  scroll: { current: number };
  animate: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current || !animate) return;
    ref.current.rotation[axis] =
      state.clock.elapsedTime * speed + scroll.current * 2.4 * Math.sign(speed);
  });
  return (
    <group rotation={tilt}>
      <group ref={ref}>
        <mesh>
          <torusGeometry args={[radius, tube, 4, 180]} />
          <meshStandardMaterial color={STEEL} metalness={1} roughness={0.16} />
        </mesh>
        <mesh position={[radius, 0, 0]}>
          <sphereGeometry args={[tube * 2.2, 20, 20]} />
          <meshStandardMaterial
            color={BLUE}
            emissive={VIOLET}
            emissiveIntensity={3}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function FloatShard({
  children,
  speed,
  animate,
  position,
  scale,
}: {
  children: ReactNode;
  speed: number;
  animate: boolean;
  position: [number, number, number];
  scale: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const offset = useRef(Math.random() * 10000);
  useFrame((state) => {
    if (!ref.current || !animate) return;
    const t = offset.current + state.clock.elapsedTime;
    ref.current.rotation.x = (Math.cos((t / 4) * speed) / 8) * 2;
    ref.current.rotation.y = (Math.sin((t / 4) * speed) / 8) * 2;
    ref.current.position.y = Math.sin((t / 4) * speed) * 0.16;
  });
  return (
    <group position={position} scale={scale}>
      <group ref={ref}>{children}</group>
    </group>
  );
}

function Sculpture({ small, animate }: { small: boolean; animate: boolean }) {
  const rig = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const dust = useRef<THREE.Points>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const scroll = useRef(0);
  const { viewport, size } = useThree();

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const shards = useMemo(() => {
    const rnd = seeded(42);
    return Array.from({ length: small ? 7 : 16 }, () => {
      const a = rnd() * Math.PI * 2;
      const r = 2.6 + rnd() * 1.6;
      return {
        position: [Math.cos(a) * r, (rnd() - 0.5) * 3.4, Math.sin(a) * r - 0.5] as [
          number,
          number,
          number,
        ],
        scale: 0.05 + rnd() * 0.13,
        speed: 0.6 + rnd() * 1.4,
        accent: rnd() > 0.72,
      };
    });
  }, [small]);

  const dustPositions = useMemo(() => {
    const rnd = seeded(7);
    const count = small ? 180 : 420;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.4 + rnd() * 4.5;
      const a = rnd() * Math.PI * 2;
      const b = Math.acos(2 * rnd() - 1);
      arr[i * 3] = r * Math.sin(b) * Math.cos(a);
      arr[i * 3 + 1] = r * Math.cos(b) * 0.7;
      arr[i * 3 + 2] = r * Math.sin(b) * Math.sin(a);
    }
    return arr;
  }, [small]);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const s = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.4);
    scroll.current = s;
    const g = rig.current;
    if (!g) return;
    const k = 1 - Math.exp(-d * 3);
    g.rotation.y += (pointer.current.x * 0.45 + s * 1.1 - g.rotation.y) * k;
    g.rotation.x += (pointer.current.y * 0.28 + s * 0.35 - g.rotation.x) * k;
    g.position.y += (baseY + s * 1.4 - g.position.y) * k;
    const target = baseScale * (1 + s * 0.25);
    g.scale.setScalar(g.scale.x + (target - g.scale.x) * k);
    if (!animate) return;
    if (core.current) {
      core.current.rotation.y += d * 0.22;
      core.current.rotation.x += d * 0.12;
    }
    if (dust.current) dust.current.rotation.y = state.clock.elapsedTime * 0.02 + s * 0.4;
  });

  const wide = size.width >= 1024;
  const baseScale = wide ? Math.min(1, viewport.width / 4.4) : Math.min(0.68, viewport.width / 3.5);
  const baseX = wide ? viewport.width * 0.2 : 0;
  const baseY = wide ? 0.25 : 0.12;

  return (
    <>
      <group ref={rig} position={[baseX, baseY, 0]} scale={baseScale}>
        <group ref={core}>
          <mesh>
            <icosahedronGeometry args={[0.95, 1]} />
            <meshStandardMaterial color={STEEL} metalness={1} roughness={0.2} flatShading />
          </mesh>
          <mesh scale={1.32}>
            <icosahedronGeometry args={[0.95, 1]} />
            <meshBasicMaterial color={VIOLET} wireframe transparent opacity={0.28} />
          </mesh>
        </group>
        <Ring
          radius={1.62}
          tube={0.05}
          tilt={[0.5, 0, 0.3]}
          speed={0.28}
          axis="y"
          scroll={scroll}
          animate={animate}
        />
        <Ring
          radius={1.95}
          tube={0.028}
          tilt={[1.2, 0.4, 0]}
          speed={-0.2}
          axis="x"
          scroll={scroll}
          animate={animate}
        />
        <Ring
          radius={2.3}
          tube={0.065}
          tilt={[-0.35, 0.2, 1.1]}
          speed={0.14}
          axis="y"
          scroll={scroll}
          animate={animate}
        />
        {shards.map((s, i) => (
          <FloatShard
            key={i}
            speed={animate ? s.speed : 0}
            animate={animate}
            position={s.position}
            scale={s.scale}
          >
            <mesh>
              <octahedronGeometry args={[1, 0]} />
              {s.accent ? (
                <meshStandardMaterial
                  color={BLUE}
                  emissive={VIOLET}
                  emissiveIntensity={1.6}
                  metalness={0.6}
                  roughness={0.3}
                  flatShading
                />
              ) : (
                <meshStandardMaterial color={STEEL} metalness={1} roughness={0.25} flatShading />
              )}
            </mesh>
          </FloatShard>
        ))}
      </group>
      <points ref={dust} position={[baseX, baseY, 0]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dustPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={STEEL}
          size={0.022}
          sizeAttenuation
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </points>
    </>
  );
}

function Lightformer({
  form = "rect",
  intensity = 1,
  color = "white",
  scale = 1,
  position,
  rotation,
}: {
  form?: "rect" | "ring";
  intensity?: number;
  color?: string;
  scale?: number | [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const ref = useRef<THREE.Mesh>(null);
  useLayoutEffect(() => {
    const material = ref.current?.material;
    if (!(material instanceof THREE.MeshBasicMaterial)) return;
    material.color.set(color).multiplyScalar(intensity);
  }, [color, intensity]);
  return (
    <mesh
      ref={ref}
      scale={scale}
      {...(position ? { position } : {})}
      {...(rotation ? { rotation } : {})}
    >
      {form === "ring" ? <ringGeometry args={[0.25, 0.5, 64]} /> : <planeGeometry args={[1, 1]} />}
      <meshBasicMaterial toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

function StudioEnvironment({
  children,
  resolution = 64,
}: {
  children: ReactNode;
  resolution?: number;
}) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useRef<THREE.CubeCamera>(null);
  const [virtualScene] = useState(() => new THREE.Scene());
  const fbo = useMemo(() => {
    const target = new THREE.WebGLCubeRenderTarget(resolution);
    target.texture.type = THREE.HalfFloatType;
    return target;
  }, [resolution]);

  useEffect(() => () => fbo.dispose(), [fbo]);

  useEffect(() => {
    let frame = 0;
    let previous: THREE.Texture | null = null;
    const capture = () => {
      if (!camera.current) {
        frame = requestAnimationFrame(capture);
        return;
      }
      const autoClear = gl.autoClear;
      gl.autoClear = true;
      camera.current.update(gl, virtualScene);
      gl.autoClear = autoClear;
      previous = scene.environment;
      scene.environment = fbo.texture;
    };
    frame = requestAnimationFrame(capture);
    return () => {
      cancelAnimationFrame(frame);
      if (previous !== null || scene.environment === fbo.texture) scene.environment = previous;
    };
  }, [fbo, gl, scene, virtualScene]);

  return createPortal(
    <>
      <color attach="background" args={["#050608"]} />
      {children}
      <cubeCamera ref={camera} args={[0.1, 1000, fbo]} />
    </>,
    virtualScene,
  );
}

function ReadySignal({ onReady }: { onReady: () => void }) {
  const sent = useRef(false);
  useFrame(() => {
    if (sent.current) return;
    sent.current = true;
    onReady();
  });
  return null;
}

export default function HeroScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [small] = useState(() => window.innerWidth < 768);
  const [reduce] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) =>
      setVisible(entries[0]?.isIntersecting ?? true),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} data-scene-ready={ready ? "true" : undefined} className="h-full w-full">
      <Canvas
        dpr={small ? 1 : [1, 1.35]}
        frameloop={reduce ? "demand" : visible ? "always" : "never"}
        camera={{ position: [0, 0, 7], fov: 38, near: 0.5, far: 40 }}
        gl={{ antialias: !small, alpha: true, powerPreference: "high-performance" }}
      >
        <ReadySignal onReady={() => setReady(true)} />
        <fog attach="fog" args={["#08090d", small ? 9 : 7, small ? 18 : 16]} />
        <directionalLight position={[4, 6, 5]} intensity={small ? 1.55 : 1.2} />
        <pointLight position={[-4, -1, 3]} intensity={small ? 52 : 40} color={VIOLET} />
        <pointLight position={[4, 2, -2]} intensity={small ? 40 : 30} color={BLUE} />
        <StudioEnvironment resolution={64}>
          <Lightformer
            form="rect"
            intensity={5}
            position={[0, 6, 2]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[12, 3, 1]}
          />
          <Lightformer
            form="rect"
            intensity={3}
            position={[-7, 1, 2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[8, 1.2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={6}
            color={VIOLET}
            position={[7, -1, 1]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[8, 2.5, 1]}
          />
          <Lightformer
            form="ring"
            intensity={4}
            color={BLUE}
            position={[0, -5, -4]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[6, 6, 6]}
          />
          <Lightformer form="rect" intensity={2} position={[0, 0, 9]} scale={[3, 8, 1]} />
        </StudioEnvironment>
        <Sculpture small={small} animate={!reduce} />
      </Canvas>
    </div>
  );
}
