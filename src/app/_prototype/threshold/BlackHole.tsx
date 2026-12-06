"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = `
  varying vec2 vUv;

  uniform float uTime;
  uniform float uAspect;
  uniform vec2 uPointer;

  float hash(float n) {
    return fract(sin(n) * 43758.5453);
  }

  float noise(float x) {
    float i = floor(x);
    float f = fract(x);

    f = f * f * (3.0 - 2.0 * f);

    return mix(hash(i), hash(i + 1.0), f);
  }

  float band(float r, float inner, float outer) {
    return smoothstep(inner, inner + 0.025, r)
      * (1.0 - smoothstep(outer - 0.09, outer, r));
  }

  float turbulence(float r, float a) {
    float t = uTime * 0.45;

    float strands =
      sin(r * 190.0 + noise(r * 42.0 + a * 2.0 - t) * 9.0);

    float detail =
      sin(r * 410.0 + sin(a * 5.0 + t) * 2.0);

    return clamp(
      0.48 + strands * 0.27 + detail * 0.11
      + noise(r * 29.0 - t) * 0.20,
      0.0,
      1.0
    );
  }

  vec3 heat(float intensity) {
    intensity = clamp(intensity, 0.0, 1.0);

    vec3 color = mix(
      vec3(0.0),
      vec3(0.65, 0.025, 0.001),
      smoothstep(0.0, 0.35, intensity)
    );

    color = mix(
      color,
      vec3(1.0, 0.24, 0.008),
      smoothstep(0.25, 0.65, intensity)
    );

    color = mix(
      color,
      vec3(1.0, 0.73, 0.22),
      smoothstep(0.60, 1.0, intensity)
    );

    return color * intensity;
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    p.x *= uAspect;

    p /= min(1.0, uAspect / 1.45);
    p += uPointer * 0.025;

    float x = p.x;
    float y = p.y;

    float shadow = length(vec2(x, y));

    float upperRadius = length(
      vec2(x, y / 0.88)
    );

    float lowerRadius = length(
      vec2(x / 0.83, y / 0.73)
    );

    float diskRadius = length(
      vec2(x, (y + 0.035) / 0.115)
    );

    float angle = atan(y, x);

    float upper =
      band(upperRadius, 0.34, 0.94)
      * smoothstep(-0.025, 0.025, y)
      * turbulence(upperRadius, angle);

    upper *= exp(-1.8 * max(upperRadius - 0.38, 0.0));

    float lower =
      band(lowerRadius, 0.35, 0.80)
      * (1.0 - smoothstep(-0.025, 0.025, y))
      * turbulence(lowerRadius, angle + 2.0);

    lower *= 0.83;

    float disk =
      band(diskRadius, 0.32, 1.38)
      * turbulence(diskRadius, angle);

    disk *= exp(-1.35 * max(diskRadius - 0.38, 0.0));

    float asymmetry =
      0.85 + 0.15 * sin(angle + 1.4);

    upper *= asymmetry;
    disk *= asymmetry;

    float photonRing = exp(
      -pow((shadow - 0.32) * 240.0, 2.0)
    ) * 0.65;

    float glow = exp(
      -pow((upperRadius - 0.61) * 5.4, 2.0)
    ) * 0.085;

    glow *= smoothstep(0.30, 0.45, shadow);

    float coreMask = smoothstep(0.31, 0.33, shadow);

    vec3 color = heat((upper + lower) * 1.6);
    color *= coreMask;

    color += heat(glow);
    color += heat(photonRing);

    float foreground = 1.0 -
      smoothstep(-0.045, 0.0, y);

    color += heat(disk * 1.75)
      * max(coreMask, foreground);

    float vignette = 1.0 -
      smoothstep(1.0, 1.55, length(p));

    color *= vignette;

    gl_FragColor = vec4(
      clamp(color, 0.0, 1.0),
      1.0
    );
  }
`;

function Singularity({ paused }: { paused: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const elapsed = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uPointer: { value: new THREE.Vector2() },
    }),
    []
  );

  useFrame(({ size, pointer }, delta) => {
    if (!material.current) return;

    const values = material.current.uniforms;

    values.uAspect.value =
      size.width / Math.max(1, size.height);

    if (paused) return;

    elapsed.current += Math.min(delta, 0.05);

    values.uTime.value = elapsed.current;

    values.uPointer.value.lerp(
      pointer,
      1 - Math.exp(-delta * 3)
    );
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />

      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

export default function BlackHole({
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
      dpr={[1, 1.5]}
      frameloop={paused ? "demand" : "always"}
      fallback={fallback}
      onCreated={() => onReady?.()}
      gl={{
        alpha: false,
        antialias: false,
        powerPreference: "default",
      }}
    >
      <Singularity paused={paused} />
    </Canvas>
  );
}
