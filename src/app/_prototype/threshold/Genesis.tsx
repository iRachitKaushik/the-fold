"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = `
  uniform float uTime;
  uniform float uDpr;
  uniform float uScroll;
  uniform vec2 uPointer;

  attribute float aSeed;
  attribute float aKind;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;

    float morph = smoothstep(0.08, 0.94, uScroll);

    float cluster = floor(aSeed * 3.0);
    float angle = cluster * 2.094395;

    float theta = aSeed * 853.0;
    float phi = position.y * 37.0 + aSeed * 61.0;

    float radius = 0.48 * sqrt(
      fract(aSeed * 173.7)
    );

    vec3 target = vec3(
      cos(angle) * 1.65,
      sin(angle) * 1.25,
      0.0
    );

    target += radius * vec3(
      cos(theta) * sin(phi),
      sin(theta) * sin(phi),
      cos(phi)
    );

    p = mix(p, target, morph);

    float scatter = sin(morph * 3.14159265);

    p += vec3(
      sin(aSeed * 173.0),
      cos(aSeed * 281.0),
      sin(aSeed * 93.0)
    ) * scatter * 0.28;

    float pulse = pow(
      0.5 + 0.5 * sin(p.y * 5.0 - uTime * 1.8),
      5.0
    );

    p.x += sin(p.y * 4.0 + uTime) * 0.025;
    p.z += cos(p.y * 4.0 + uTime) * 0.025;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 projected = projectionMatrix * mv;

    vec2 ndc = projected.xy / projected.w;
    vec2 offset = ndc - uPointer;

    float influence = exp(
      -dot(offset, offset) * 12.0
    );

    mv.xy += offset * influence * 0.85;

    float depth = 1.0 -
      smoothstep(6.5, 10.0, -mv.z);

    vec3 silver = vec3(0.63, 0.70, 0.80);
    vec3 frost = vec3(0.97, 0.98, 1.0);

    vColor = mix(
      silver,
      frost,
      clamp(depth + pulse * 0.4, 0.0, 1.0)
    );

    vAlpha = (
      0.48 + depth * 0.34 + pulse * 0.18
    ) * mix(1.0, 0.78, aKind);

    gl_Position = projectionMatrix * mv;

    gl_PointSize = clamp(
      (1.1 + aSeed * 1.4 + pulse * 0.7)
      * uDpr
      * (8.5 / max(1.0, -mv.z)),
      1.0,
      4.0
    );
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d =
      length(gl_PointCoord - vec2(0.5));

    float alpha =
      1.0 - smoothstep(0.10, 0.5, d);

    gl_FragColor = vec4(
      vColor,
      alpha * vAlpha
    );
  }
`;

function generateDNA() {
  const positions: number[] = [];
  const seeds: number[] = [];
  const kinds: number[] = [];

  const height = 4.8;
  const radius = 0.95;
  const turns = 2.35;

  let state = 72031;

  function random() {
    state = (
      Math.imul(state, 1664525)
      + 1013904223
    ) >>> 0;

    return state / 4294967296;
  }

  function add(
    x: number,
    y: number,
    z: number,
    kind: number
  ) {
    positions.push(x, y, z);
    seeds.push(random());
    kinds.push(kind);
  }

  // Two intertwined particle strands.

  for (let strand = 0; strand < 2; strand++) {
    for (let i = 0; i < 700; i++) {
      const t = i / 699;

      const angle =
        t * Math.PI * 2 * turns
        + strand * Math.PI;

      const y = (t - 0.5) * height;

      for (let j = 0; j < 18; j++) {
        const a = random() * Math.PI * 2;
        const spread = Math.sqrt(random()) * 0.11;

        add(
          (radius + Math.cos(a) * spread)
            * Math.cos(angle),
          y + (random() - 0.5) * 0.035,
          (radius + Math.sin(a) * spread)
            * Math.sin(angle),
          0
        );
      }
    }
  }

  // Particle bridges connecting both strands.

  for (let i = 0; i < 34; i++) {
    const t = (i + 0.5) / 34;

    const angle =
      t * Math.PI * 2 * turns;

    const y = (t - 0.5) * height;

    for (let j = 0; j < 180; j++) {
      const across = random() * 2 - 1;

      add(
        radius * Math.cos(angle) * across
          + (random() - 0.5) * 0.035,
        y + (random() - 0.5) * 0.035,
        radius * Math.sin(angle) * across
          + (random() - 0.5) * 0.035,
        1
      );
    }
  }

  return {
    positions: new Float32Array(positions),
    seeds: new Float32Array(seeds),
    kinds: new Float32Array(kinds),
  };
}

function DoubleHelix({
  paused,
}: {
  paused: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const material =
    useRef<THREE.ShaderMaterial>(null);

  const elapsed = useRef(0);

  const data = useMemo(
    () => generateDNA(),
    []
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDpr: { value: 1 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(4, 4) },
    }),
    []
  );

  const gl = useThree(state => state.gl);
  const progress = useRef(0);
  const pointerTarget = useRef(
    new THREE.Vector2(4, 4)
  );

  useEffect(() => {
    const stage = gl.domElement.closest<HTMLElement>(
      "[data-genesis-stage]"
    );

    const updateScroll = () => {
      if (!stage) return;

      const hero = stage.firstElementChild;
      const distance = Math.max(
        1,
        stage.offsetHeight -
          (hero?.clientHeight ?? window.innerHeight)
      );

      const value = THREE.MathUtils.clamp(
        -stage.getBoundingClientRect().top / distance,
        0,
        1
      );

      progress.current = value;

      stage.style.setProperty(
        "--fold-progress",
        value.toFixed(4)
      );
    };

    const move = (event: PointerEvent) => {
      const rect = gl.domElement.getBoundingClientRect();

      pointerTarget.current.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      );
    };

    const leave = () => {
      pointerTarget.current.set(4, 4);
    };

    window.addEventListener("scroll", updateScroll, {
      passive: true
    });

    window.addEventListener("resize", updateScroll);
    window.addEventListener("pointermove", move);
    window.addEventListener("blur", leave);
    document.addEventListener("pointerleave", leave);

    updateScroll();

    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", leave);
      document.removeEventListener("pointerleave", leave);
    };
  }, [gl]);

  useFrame(({ size }, delta) => {
    if (!group.current || !material.current) return;

    const values = material.current.uniforms;

    group.current.scale.setScalar(
      Math.min(
        1,
        size.width / Math.max(1, size.height) * 1.5
      )
    );

    values.uDpr.value = gl.getPixelRatio();

    if (paused) return;

    elapsed.current += Math.min(delta, 0.05);

    const time = elapsed.current;

    values.uTime.value = time;

    values.uScroll.value = THREE.MathUtils.damp(
      values.uScroll.value,
      progress.current,
      5,
      delta
    );

    values.uPointer.value.lerp(
      pointerTarget.current,
      1 - Math.exp(-delta * 6)
    );

    const morph = values.uScroll.value;

    group.current.rotation.y =
      Math.sin(time * 0.32) * 0.65 * (1 - morph);

    group.current.rotation.x =
      Math.sin(time * 0.25) * 0.08 * (1 - morph);
  });

  return (
    <group rotation={[0, 0, 0]} scale={0.90}>
      <group ref={group}>
        <points frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[data.positions, 3]}
            />

            <bufferAttribute
              attach="attributes-aSeed"
              args={[data.seeds, 1]}
            />

            <bufferAttribute
              attach="attributes-aKind"
              args={[data.kinds, 1]}
            />
          </bufferGeometry>

          <shaderMaterial
            ref={material}
            uniforms={uniforms}
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </points>
      </group>
    </group>
  );
}

export default function Genesis({
  paused,
  fallback,
  onReady,
}: {
  paused: boolean;
  fallback: ReactNode;
  onReady?: () => void;
}) {
  return (
    <Canvas
      camera={{
        position: [0, 0, 8.5],
        fov: 42,
      }}
      dpr={[1, 1.5]}
      frameloop={paused ? "demand" : "always"}
      fallback={fallback}
      onCreated={() => onReady?.()}
      gl={{
        alpha: true,
        antialias: false,
        powerPreference: "default",
      }}
    >
      <DoubleHelix paused={paused} />
    </Canvas>
  );
}
