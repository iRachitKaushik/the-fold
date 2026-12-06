"use client";

import {
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";

import {
  Canvas,
  useFrame,
  useThree,
} from "@react-three/fiber";

import * as THREE from "three";
import { generateBrain } from "./brain-form";

const vertexShader = `
  uniform float uTime;
  uniform float uDpr;
  uniform float uPresence;
  uniform float uAspect;
  uniform vec2 uPointer;

  attribute float aTone;

  varying float vLight;
  varying float vPulse;

  void main() {
    vec3 p = position;

    // Subtle neural movement
    float wave = sin(
      position.y * 6.0
      + position.z * 4.0
      - uTime * 1.5
    );

    p += normalize(position + vec3(0.001))
      * wave * 0.022;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 projected = projectionMatrix * mv;

    vec2 ndc = projected.xy / projected.w;

    // Cursor-driven particle deformation
    vec2 difference = ndc - uPointer;
    difference.x *= uAspect;

    float distanceToCursor = length(difference);

    float influence =
      exp(-distanceToCursor * distanceToCursor * 20.0)
      * uPresence;

    vec2 direction =
      difference / max(distanceToCursor, 0.015);

    float ripple = sin(
      distanceToCursor * 25.0 - uTime * 6.0
    );

    mv.xy += direction * influence
      * (0.7 + ripple * 0.18);

    mv.z += influence * ripple * 0.2;

    // Animated neural signals
    float signal = sin(
      position.x * 5.0
      + position.y * 6.0
      + position.z * 4.0
      - uTime * 2.0
    );

    vPulse = pow(
      max(0.0, signal),
      12.0
    );

    float depth = clamp(
      1.1 - (-mv.z - 5.5) * 0.17,
      0.2,
      1.0
    );

    vLight = clamp(
      aTone * depth
      + influence * 0.4
      + vPulse * 0.3,
      0.12,
      1.0
    );

    gl_Position = projectionMatrix * mv;

    gl_PointSize = clamp(
      (1.1 + aTone * 1.1 + vPulse * 0.6)
      * uDpr
      * 7.0 / max(1.0, -mv.z),
      1.0,
      4.5
    );
  }
`;

const fragmentShader = `
  varying float vLight;
  varying float vPulse;

  void main() {
    float d = length(
      gl_PointCoord - vec2(0.5)
    );

    float alpha =
      1.0 - smoothstep(0.08, 0.5, d);

    if (alpha < 0.04) discard;

    vec3 titanium = vec3(0.38, 0.45, 0.55);
    vec3 frost = vec3(0.96, 0.98, 1.0);
    vec3 neural = vec3(0.48, 0.72, 1.0);

    vec3 color = mix(
      titanium,
      frost,
      vLight
    );

    color = mix(
      color,
      neural,
      vPulse * 0.55
    );

    gl_FragColor = vec4(
      color,
      alpha * vLight * 0.9
    );
  }
`;

function NeuralBrain({
  paused,
}: {
  paused: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const elapsed = useRef(0);

  const target = useRef(new THREE.Vector2());
  const active = useRef(false);

  const gl = useThree(state => state.gl);

  const particles = useMemo(
    () => generateBrain(42000),
    []
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDpr: { value: 1 },
      uPresence: { value: 0 },
      uAspect: { value: 1 },
      uPointer: {
        value: new THREE.Vector2(),
      },
    }),
    []
  );

  useEffect(() => {
    function move(event: PointerEvent) {
      if (event.pointerType === "touch") return;

      const rect =
        gl.domElement.getBoundingClientRect();

      if (!rect.width || !rect.height) return;

      const x =
        (event.clientX - rect.left) / rect.width;

      const y =
        (event.clientY - rect.top) / rect.height;

      active.current =
        x >= 0 && x <= 1 && y >= 0 && y <= 1;

      target.current.set(
        x * 2 - 1,
        -(y * 2 - 1)
      );
    }

    function leave() {
      active.current = false;
    }

    function out(event: PointerEvent) {
      if (!event.relatedTarget) leave();
    }

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerout", out);
    window.addEventListener("blur", leave);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", out);
      window.removeEventListener("blur", leave);
    };
  }, [gl]);

  useFrame(({ size }, delta) => {
    if (!group.current || !material.current) return;

    const u = material.current.uniforms;

    u.uDpr.value = gl.getPixelRatio();

    u.uAspect.value =
      size.width / Math.max(1, size.height);

    group.current.scale.setScalar(
      Math.min(1.15, u.uAspect.value * 1.15)
    );

    if (paused) return;

    const dt = Math.min(delta, 0.05);

    elapsed.current += dt;
    const time = elapsed.current;

    u.uTime.value = time;

    u.uPointer.value.lerp(
      target.current,
      1 - Math.exp(-dt * 8)
    );

    u.uPresence.value = THREE.MathUtils.damp(
      u.uPresence.value,
      active.current ? 1 : 0,
      5,
      dt
    );

    const px = active.current ? target.current.x : 0;
    const py = active.current ? target.current.y : 0;

    group.current.rotation.y =
      THREE.MathUtils.damp(
        group.current.rotation.y,
        -0.35 + px * 0.38
        + Math.sin(time * 0.3) * 0.16,
        3,
        dt
      );

    group.current.rotation.x =
      THREE.MathUtils.damp(
        group.current.rotation.x,
        0.24 + py * 0.24,
        3,
        dt
      );

    group.current.rotation.z =
      -0.08 + Math.sin(time * 0.2) * 0.04;
  });

  return (
    <group ref={group} rotation={[0.24, -0.35, -0.08]}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particles.positions, 3]}
          />

          <bufferAttribute
            attach="attributes-aTone"
            args={[particles.tones, 1]}
          />
        </bufferGeometry>

        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </points>
    </group>
  );
}

export default function LivingFold({
  paused,
  fallback,
  onReady,
}: {
  paused: boolean;
  fallback: ReactNode;
  onReady: () => void;
}) {
  return (
    <Canvas
      camera={{
        position: [0, 0, 7.2],
        fov: 40,
      }}
      dpr={[1, 1.5]}
      frameloop={paused ? "demand" : "always"}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "default",
      }}
      fallback={fallback}
      onCreated={() => onReady()}
    >
      <NeuralBrain paused={paused} />
    </Canvas>
  );
}
