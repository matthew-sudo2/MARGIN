import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Edges, Html, Line, OrthographicCamera } from "@react-three/drei";
import * as THREE from "three";

const INK = "#0A0A0A";
const TEXT = "#0A0A0A";
const PAPER = "#FAF9F5";
const PAPER_DEEP = "#EFECE4";
const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

type Vec3 = [number, number, number];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, inView] as const;
}

function CameraAim() {
  const { camera } = useThree();

  useEffect(() => {
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera]);

  return null;
}

type CadCanvasProps = {
  children: ReactNode;
  className?: string;
  zoom?: number;
  active?: boolean;
  cameraPosition?: Vec3;
};

function CadCanvas({
  children,
  className = "",
  zoom = 70,
  active = true,
  cameraPosition = [7, 6, 7],
}: CadCanvasProps) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();
  const frameloop: "always" | "demand" | "never" = !inView
    ? "never"
    : reduced || !active
      ? "demand"
      : "always";

  return (
    <div ref={ref} className={className} aria-hidden="true">
      <Canvas
        dpr={[1, 2]}
        frameloop={frameloop}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        style={{ width: "100%", height: "100%", background: "transparent" }}
      >
        <OrthographicCamera makeDefault position={cameraPosition} zoom={zoom} near={0.1} far={100} />
        <CameraAim />
        {children}
      </Canvas>
    </div>
  );
}

function PaperPlane({
  position,
  rotation = [0, 0, 0],
  size,
  tone = PAPER,
  opacity = 0.88,
  edgeOpacity = 0.8,
}: {
  position: Vec3;
  rotation?: Vec3;
  size: Vec3;
  tone?: string;
  opacity?: number;
  edgeOpacity?: number;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={tone}
        roughness={1}
        metalness={0}
        transparent
        opacity={opacity}
      />
      <Edges color={INK} lineWidth={1} transparent opacity={edgeOpacity} />
    </mesh>
  );
}

function Node({ position, size = 0.055 }: { position: Vec3; size?: number }) {
  return (
    <mesh position={position}>
      <octahedronGeometry args={[size, 0]} />
      <meshStandardMaterial color={INK} roughness={1} metalness={0} />
    </mesh>
  );
}

function AxisLabel({ position, children }: { position: Vec3; children: string }) {
  return (
    <Html position={position} center style={{ pointerEvents: "none", userSelect: "none" }}>
      <span
        style={{
          color: TEXT,
          fontFamily: MONO,
          fontSize: 9,
          lineHeight: 1,
          opacity: 0.42,
          letterSpacing: "0.08em",
        }}
      >
        {children}
      </span>
    </Html>
  );
}

function KnowledgeLattice() {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  useFrame((_, delta) => {
    const model = group.current;
    if (!model || reduced) return;

    const step = Math.min(delta, 0.05);
    model.rotation.y += 0.08 * step;
    model.rotation.x = THREE.MathUtils.damp(
      model.rotation.x,
      0.16 + pointer.current.y * 0.105,
      3,
      step,
    );
    model.rotation.z = THREE.MathUtils.damp(
      model.rotation.z,
      -0.08 - pointer.current.x * 0.105,
      3,
      step,
    );
  });

  const orbit = useMemo(() => {
    return Array.from({ length: 56 }, (_, index) => {
      const angle = (index / 55) * Math.PI * 2;
      return [Math.cos(angle) * 1.9, Math.sin(angle) * 0.62, Math.sin(angle) * 1.15] as Vec3;
    });
  }, []);

  const orbitB = useMemo(() => {
    return Array.from({ length: 56 }, (_, index) => {
      const angle = (index / 55) * Math.PI * 2;
      return [Math.cos(angle) * 1.35, Math.sin(angle) * 0.42, Math.sin(angle) * 1.55] as Vec3;
    });
  }, []);

  const nodes: Vec3[] = [
    [0.78, 0.52, 0.03],
    [-0.78, 0.52, 0.03],
    [0.78, -0.5, 0.03],
    [-0.78, -0.5, 0.03],
    [-1.5, 1.02, 0.3],
    [1.38, 0.78, -0.16],
    [0.52, -1.12, 0.72],
    [-1.16, -0.78, -0.46],
  ];

  return (
    <>
      <ambientLight intensity={1.35} />
      <directionalLight position={[5, 8, 6]} intensity={1.25} />
      <directionalLight position={[-6, -4, -5]} intensity={0.32} />

      <group ref={group} rotation={[0.16, 0.45, -0.08]}>
        <PaperPlane position={[0, 0, 0]} rotation={[0, 0.14, 0.08]} size={[1.58, 1.02, 0.055]} />
        <PaperPlane
          position={[-1.04, 0.72, 0.2]}
          rotation={[0.08, 0.52, 0.15]}
          size={[1.08, 0.74, 0.05]}
          tone={PAPER_DEEP}
          opacity={0.82}
        />
        <PaperPlane
          position={[1.02, 0.58, -0.14]}
          rotation={[-0.05, -0.4, -0.12]}
          size={[0.92, 0.68, 0.05]}
          opacity={0.8}
        />
        <PaperPlane
          position={[0.36, -0.78, 0.56]}
          rotation={[0.2, -0.14, 0.3]}
          size={[1.26, 0.82, 0.045]}
          tone={PAPER_DEEP}
          opacity={0.78}
        />
        <PaperPlane
          position={[-0.66, -0.54, -0.58]}
          rotation={[-0.18, 0.24, -0.22]}
          size={[0.98, 0.66, 0.045]}
          opacity={0.76}
        />

        {nodes.map((position, index) => (
          <Node key={index} position={position} />
        ))}

        <Line
          points={orbit}
          color={INK}
          lineWidth={1}
          dashed
          dashSize={0.07}
          gapSize={0.06}
          transparent
          opacity={0.26}
        />
        <Line
          points={orbitB}
          color={INK}
          lineWidth={1}
          dashed
          dashSize={0.05}
          gapSize={0.07}
          transparent
          opacity={0.2}
        />

        {[
          [nodes[0], nodes[4]],
          [nodes[0], nodes[5]],
          [nodes[2], nodes[6]],
          [nodes[1], nodes[7]],
          [nodes[4], nodes[7]],
          [nodes[5], nodes[6]],
        ].map(([a, b], index) => (
          <Line
            key={index}
            points={[a, b]}
            color={INK}
            lineWidth={1}
            transparent
            opacity={0.34}
          />
        ))}

        <Line points={[[-1.95, 0, 0], [1.95, 0, 0]]} color={INK} lineWidth={1} transparent opacity={0.22} />
        <Line points={[[0, -1.95, 0], [0, 1.95, 0]]} color={INK} lineWidth={1} transparent opacity={0.22} />
        <Line points={[[0, 0, -1.95], [0, 0, 1.95]]} color={INK} lineWidth={1} transparent opacity={0.22} />
        <AxisLabel position={[2.08, 0, 0]}>X</AxisLabel>
        <AxisLabel position={[0, 2.08, 0]}>Y</AxisLabel>
        <AxisLabel position={[0, 0, 2.08]}>Z</AxisLabel>
      </group>
    </>
  );
}

export function KnowledgeLatticeScene({ className = "" }: { className?: string }) {
  return (
    <CadCanvas className={className} zoom={72} cameraPosition={[7, 6.2, 7]}>
      <KnowledgeLattice />
    </CadCanvas>
  );
}

type StackLayer = {
  label: string;
  tone: string;
};

const stackLayers: StackLayer[] = [
  { label: "CLAIM", tone: PAPER },
  { label: "MARGINALIA", tone: PAPER_DEEP },
  { label: "GRAPH", tone: PAPER },
  { label: "ARCHIVE", tone: PAPER_DEEP },
];

function ResearchStackPlate({
  index,
  activeStep,
  reduced,
}: {
  index: number;
  activeStep: number;
  reduced: boolean;
}) {
  const mesh = useRef<THREE.Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  const active = index === activeStep;
  const spread = 0.22 + (activeStep / 2) * 0.38;
  const targetY = -0.75 + (3 - index) * spread;

  useEffect(() => {
    if (!reduced || !mesh.current) return;
    mesh.current.position.y = targetY;
    invalidate();
  }, [invalidate, reduced, targetY]);

  useFrame((_, delta) => {
    const plate = mesh.current;
    if (!plate) return;
    const step = Math.min(delta, 0.05);
    plate.position.y = THREE.MathUtils.damp(plate.position.y, targetY, reduced ? 20 : 5.5, step);
  });

  const layer = stackLayers[index];

  return (
    <group ref={mesh} position={[0, -0.75 + (3 - index) * 0.22, 0]}>
      <PaperPlane
        position={[0, 0, 0]}
        rotation={[0, 0.02 * (index - 1.5), 0]}
        size={[2.25, 0.065, 1.45]}
        tone={layer.tone}
        opacity={active ? 0.96 : 0.78}
        edgeOpacity={active ? 0.98 : 0.48}
      />
      <Html
        position={[1.46, 0, 0.08]}
        center
        style={{ pointerEvents: "none", userSelect: "none" }}
      >
        <span
          style={{
            color: TEXT,
            fontFamily: MONO,
            fontSize: 8,
            fontWeight: 500,
            letterSpacing: "0.1em",
            opacity: active ? 0.9 : 0.5,
            whiteSpace: "nowrap",
          }}
        >
          {layer.label}
        </span>
      </Html>
    </group>
  );
}

function ResearchStack({ activeStep }: { activeStep: number }) {
  const reduced = usePrefersReducedMotion();

  return (
    <>
      <ambientLight intensity={1.35} />
      <directionalLight position={[5, 7, 6]} intensity={1.2} />
      <directionalLight position={[-5, -3, -4]} intensity={0.3} />

      <group rotation={[0.42, -0.55, 0.02]} position={[0, 0.08, 0]}>
        {[0, 1, 2, 3].map((index) => (
          <ResearchStackPlate
            key={stackLayers[index].label}
            index={index}
            activeStep={activeStep}
            reduced={reduced}
          />
        ))}

        {[
          [-1.06, -0.62],
          [1.06, -0.62],
          [-1.06, 0.62],
          [1.06, 0.62],
        ].map(([x, z], index) => (
          <Line
            key={index}
            points={[
              [x, -1.04, z],
              [x, 1.12, z],
            ]}
            color={INK}
            lineWidth={1}
            dashed
            dashSize={0.055}
            gapSize={0.055}
            transparent
            opacity={0.24}
          />
        ))}
      </group>
    </>
  );
}

export function ResearchStackScene({
  activeStep,
  className = "",
}: {
  activeStep: number;
  className?: string;
}) {
  return (
    <CadCanvas className={className} zoom={82} cameraPosition={[6.5, 5.6, 7.4]}>
      <ResearchStack activeStep={Math.min(activeStep, 3)} />
    </CadCanvas>
  );
}

function PillarPrismStack() {
  return (
    <>
      <PaperPlane position={[-0.12, -0.28, 0.08]} rotation={[0, 0.25, 0.03]} size={[1.15, 0.06, 0.78]} />
      <PaperPlane position={[0.02, 0.02, 0]} rotation={[0, 0.4, -0.03]} size={[1.05, 0.06, 0.7]} tone={PAPER_DEEP} />
      <PaperPlane position={[0.16, 0.32, -0.08]} rotation={[0, 0.55, 0.04]} size={[0.95, 0.06, 0.62]} />
    </>
  );
}

function PillarTetrahedron() {
  return (
    <>
      <mesh>
        <tetrahedronGeometry args={[0.78, 0]} />
        <meshBasicMaterial color={PAPER} transparent opacity={0.12} />
        <Edges color={INK} lineWidth={1} transparent opacity={0.86} />
      </mesh>
      {[
        [0, 0.78, 0],
        [0.7, -0.32, 0.4],
        [-0.7, -0.32, 0.4],
        [0, -0.32, -0.72],
      ].map((position, index) => (
        <Node key={index} position={position as Vec3} size={0.04} />
      ))}
    </>
  );
}

function PillarSteps() {
  return (
    <>
      <PaperPlane position={[-0.46, -0.24, 0]} rotation={[0, 0.24, 0]} size={[0.52, 0.16, 0.88]} />
      <PaperPlane position={[0, 0.02, 0.02]} rotation={[0, 0.24, 0]} size={[0.52, 0.16, 0.88]} tone={PAPER_DEEP} />
      <PaperPlane position={[0.46, 0.28, 0.04]} rotation={[0, 0.24, 0]} size={[0.52, 0.16, 0.88]} />
      <Line points={[[-0.72, -0.34, 0], [0.72, 0.38, 0.05]]} color={INK} lineWidth={1} dashed dashSize={0.05} gapSize={0.05} transparent opacity={0.36} />
    </>
  );
}

function PillarCalibrationMesh() {
  const curves = useMemo(() => {
    return [0, 1, 2].map((row) => {
      const z = (row - 1) * 0.42;
      return Array.from({ length: 32 }, (_, index) => {
        const x = -0.9 + (index / 31) * 1.8;
        const y = Math.sin(x * Math.PI * 1.35 + row * 0.8) * 0.26;
        return [x, y, z] as Vec3;
      });
    });
  }, []);

  return (
    <>
      {curves.map((points, index) => (
        <Line
          key={index}
          points={points}
          color={INK}
          lineWidth={1}
          transparent
          opacity={0.82}
        />
      ))}
      {[-0.62, 0, 0.62].map((x) => (
        <Line
          key={x}
          points={[
            [x, -0.4, -0.5],
            [x, 0.4, 0.5],
          ]}
          color={INK}
          lineWidth={1}
          transparent
          opacity={0.26}
        />
      ))}
    </>
  );
}

function PillarIcon({ variant, active }: { variant: string; active: boolean }) {
  const group = useRef<THREE.Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  const reduced = usePrefersReducedMotion();
  const base = [-0.28, 0.58, 0.08] as const;

  useEffect(() => {
    if (!active && group.current) {
      group.current.rotation.set(base[0], base[1], base[2]);
      invalidate();
    }
  }, [active, invalidate]);

  useFrame((_, delta) => {
    const model = group.current;
    if (!model || !active || reduced) return;
    model.rotation.y += Math.min(delta, 0.05) * 0.9;
  });

  return (
    <>
      <ambientLight intensity={1.45} />
      <directionalLight position={[4, 6, 5]} intensity={1.1} />
      <group ref={group} rotation={[base[0], base[1], base[2]]}>
        {variant === "01" && <PillarPrismStack />}
        {variant === "02" && <PillarTetrahedron />}
        {variant === "03" && <PillarSteps />}
        {variant === "04" && <PillarCalibrationMesh />}
      </group>
    </>
  );
}

export function PillarIcon3D({ variant, active }: { variant: string; active: boolean }) {
  return (
    <CadCanvas className="h-16 w-16 shrink-0" zoom={28} active={active} cameraPosition={[5.5, 5, 6]}>
      <PillarIcon variant={variant} active={active} />
    </CadCanvas>
  );
}
