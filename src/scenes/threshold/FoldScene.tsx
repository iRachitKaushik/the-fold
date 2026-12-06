"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

import FoldStructure from "@/components/architecture/FoldStructure";

function RecursiveStructure({ paused }: { paused: boolean }) {
  const group = useRef<THREE.Group>(null);
  const elapsed = useRef(0);

  const shape = useMemo(() => {
    const outer = new THREE.Shape();

    outer.moveTo(-1.65, -1.65);
    outer.lineTo(1.65, -1.65);
    outer.lineTo(1.65, 1.65);
    outer.lineTo(-1.65, 1.65);
    outer.closePath();

    const hole = new THREE.Path();

    hole.moveTo(-1.34, -1.34);
    hole.lineTo(-1.34, 1.34);
    hole.lineTo(1.34, 1.34);
    hole.lineTo(1.34, -1.34);
    hole.closePath();

    outer.holes.push(hole);

    return outer;
  }, []);

  const settings = useMemo(
    () => ({
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 3,
      steps: 1,
    }),
    [],
  );

  useFrame((_, delta) => {
    if (paused || !group.current) return;

    elapsed.current += Math.min(delta, 0.05);

    const time = elapsed.current;

    group.current.rotation.x =
      0.12 + Math.sin(time * 0.35) * 0.12;

    group.current.rotation.y =
      -0.25 + Math.sin(time * 0.5) * 0.28;

    group.current.rotation.z =
      Math.sin(time * 0.25) * 0.08;
  });

  return (
    <group ref={group} rotation={[0.12, -0.25, 0]}>
      {Array.from({ length: 12 }, (_, index) => {
        const scale = Math.pow(0.88, index);

        return (
          <mesh
            key={index}
            position={[0, 0, -index * 0.19]}
            rotation={[0, 0, index * Math.PI / 15]}
            scale={scale}
          >
            <extrudeGeometry args={[shape, settings]} />

            <meshStandardMaterial
              color="#C4CAD1"
              metalness={0.65}
              roughness={0.28}
            />
          </mesh>
        );
      })}
    </group>
  );
}

export default function FoldScene() {
  const [paused, setPaused] = useState(false);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "1",
      }}
    >
      <Canvas
        camera={{
          position: [1.8, 1.4, 8],
          fov: 42,
          near: 0.1,
          far: 100,
        }}
        dpr={[1, 1.5]}
        frameloop={paused ? "demand" : "always"}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "default",
        }}
        fallback={<FoldStructure />}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
      >
        <ambientLight intensity={0.45} />

        <directionalLight
          position={[5, 6, 5]}
          intensity={4}
          color="#F5F7FA"
        />

        <directionalLight
          position={[-4, -2, 3]}
          intensity={2}
          color="#81A1C1"
        />

        <directionalLight
          position={[0, 4, -5]}
          intensity={3}
          color="#C4CAD1"
        />

        <RecursiveStructure paused={paused} />
      </Canvas>

      <button
        type="button"
        onClick={() => setPaused(value => !value)}
        style={{
          position: "absolute",
          top: "12px",
          right: "12px",
          padding: "8px 12px",
          background: "var(--background)",
          border: "1px solid var(--border-active)",
          color: "var(--text-secondary)",
          fontSize: "var(--text-xs)",
        }}
      >
        {paused ? "Resume motion" : "Pause motion"}
      </button>
    </div>
  );
}
