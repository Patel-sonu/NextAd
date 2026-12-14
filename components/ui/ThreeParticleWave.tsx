"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const COLS = 54;
const ROWS = 34;
const SPACING = 0.42;

function WavePoints({ reduce }: { reduce: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, basePositions } = useMemo(() => {
    const count = COLS * ROWS;
    const positions = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const red = new THREE.Color("#F3292C");
    const orange = new THREE.Color("#FF9B00");
    const white = new THREE.Color("#FFF3E0");
    const temp = new THREE.Color();

    let idx = 0;
    for (let ix = 0; ix < COLS; ix++) {
      for (let iz = 0; iz < ROWS; iz++) {
        const x = (ix - COLS / 2) * SPACING;
        const z = (iz - ROWS / 2) * SPACING;
        const y = Math.sin(ix * 0.25) * 0.45 + Math.cos(iz * 0.3) * 0.35;

        positions[idx * 3] = x;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z;

        base[idx * 3] = x;
        base[idx * 3 + 1] = y;
        base[idx * 3 + 2] = z;

        const t = ix / (COLS - 1);
        if (t < 0.55) {
          temp.copy(red).lerp(orange, t / 0.55);
        } else {
          temp.copy(orange).lerp(white, (t - 0.55) / 0.45);
        }
        colors[idx * 3] = temp.r;
        colors[idx * 3 + 1] = temp.g;
        colors[idx * 3 + 2] = temp.b;

        idx++;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { geometry: geo, basePositions: base };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame(({ clock, pointer }) => {
    const pts = pointsRef.current;
    if (!pts) return;

    if (!reduce) {
      const t = clock.getElapsedTime() * 0.85;
      const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;

      let idx = 0;
      for (let ix = 0; ix < COLS; ix++) {
        for (let iz = 0; iz < ROWS; iz++) {
          const bx = basePositions[idx * 3];
          const bz = basePositions[idx * 3 + 2];
          arr[idx * 3 + 1] =
            Math.sin(ix * 0.22 + t) * 0.48 +
            Math.cos(iz * 0.28 + t * 0.8) * 0.36;
          arr[idx * 3] = bx;
          arr[idx * 3 + 2] = bz;
          idx++;
        }
      }
      posAttr.needsUpdate = true;

      pts.rotation.y += (pointer.x * 0.14 - pts.rotation.y) * 0.04;
      pts.rotation.x += (-0.28 + pointer.y * 0.08 - pts.rotation.x) * 0.04;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} position={[0, -1.65, -2]} rotation={[-0.28, 0, 0]}>
      <pointsMaterial
        size={0.07}
        vertexColors
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function ThreeParticleWave({
  reduce = false,
  active = true,
}: {
  reduce?: boolean;
  active?: boolean;
}) {
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <Canvas
        frameloop={active && tabVisible && !reduce ? "always" : "demand"}
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.4, 7.5], fov: 48, near: 0.1, far: 50 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      >
        <WavePoints reduce={reduce} />
      </Canvas>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,#030814_100%)]" />
    </div>
  );
}
