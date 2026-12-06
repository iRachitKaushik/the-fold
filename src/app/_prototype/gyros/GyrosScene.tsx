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
import { generateGyroid, generateMotionTargets } from "./geometry";
import { generateEventHorizon } from "./eventHorizon";
import { generatePulsar } from "./pulsarGeometry";

const vertexShader = `
  uniform float uTime;
  uniform float uDpr;
  uniform float uAspect;
  uniform float uScroll;
  uniform float uPointerOn;
  uniform vec2 uPointer;

  attribute vec3 aNormal;
  attribute vec4 aHorizonOrbit;
  attribute vec3 aPulsarPosition;
  attribute vec2 aPulsarMeta;
  attribute vec3 aChaos;
  attribute float aSeed;

  varying vec3 vColor;
  varying float vAlpha;

  vec3 horizonPosition(
      float radius,
      float angle,
      float kind
    ) {
      float x = radius * cos(angle);
      float y;
      float z;

      float wave = sin(angle);

      if (kind < 0.5) {
        float q = clamp(
          (radius - 0.82) / 1.28,
          0.0,
          1.0
        );

        if (wave > 0.0) {
          float width = 1.05 + q * 0.10;

          float lens = exp(
            -pow(abs(x) / width, 4.0)
          );

          y = wave * (
            radius * 0.16 +
            lens * (0.68 + q * 0.08)
          );

          z = -0.16 * wave;
        } else {
          y = radius * 0.19 * wave;
          z = -0.20 * wave;
        }
      } else {
        y = radius * wave;
        z = -0.25;
      }

      float tilt = -0.23;

      return vec3(
        x * cos(tilt) - y * sin(tilt),
        x * sin(tilt) + y * cos(tilt),
        z
      );
    }

  void main() {
    float openingWeight =
      1.0 - smoothstep(0.05, 0.48, uScroll);

    float radius = aHorizonOrbit.x;
    float orbitAngle = aHorizonOrbit.y;
    float kind = aHorizonOrbit.z;

    // Differential orbital motion.
    float speed =
      0.24 / pow(radius, 1.35);

    if (kind < 0.5) {
      orbitAngle += uTime * speed;
    }

    vec3 p = horizonPosition(
      radius,
      orbitAngle,
      kind
    );

    // Restrained, coherent breathing motion.
    p *= 1.13 + sin(uTime * 0.65) * 0.012;

    float angle = mix(
      atan(position.z, position.x),
      orbitAngle,
      openingWeight
    );

    // Scroll-driven shape transformations.
    float first = smoothstep(0.05, 0.48, uScroll);
    float second = smoothstep(0.52, 0.98, uScroll);

    // PULSAR — rotating stellar magnetosphere.

    float pulsarWeight = first * (1.0 - second);

    vec3 pulsar = aPulsarPosition;

    float pulsarKind = aPulsarMeta.x;
    float pulsarPhase = aPulsarMeta.y;

    // Continuous stellar rotation.

    float pulsarSpin = uTime * 0.38;

    // Flowing polar particles.

    if (pulsarKind > 1.5) {
      pulsarPhase = fract(
        pulsarPhase + uTime * 0.32
      );

      float jetSide = sign(pulsar.y);

      float jetAngle =
        atan(pulsar.z, pulsar.x)
        + pulsarPhase * 2.8;

      float jetWidth =
        0.022 + 0.095 *
        pulsarPhase * pulsarPhase;

      pulsar = vec3(
        cos(jetAngle) * jetWidth,
        jetSide * (0.40 + pulsarPhase * 1.18),
        sin(jetAngle) * jetWidth
      );
    }

    // Subtle magnetic-field motion.

    if (
      pulsarKind > 0.5 &&
      pulsarKind < 1.5
    ) {
      pulsar *= 1.0 + 0.022 * sin(
        pulsarPhase * 12.0 - uTime * 1.6
      );
    }

    float pc = cos(pulsarSpin);
    float ps = sin(pulsarSpin);

    pulsar.xz =
      mat2(pc, -ps, ps, pc) * pulsar.xz;

    // Elegant magnetic-axis inclination.

    float magneticTilt = 0.32;

    float tc = cos(magneticTilt);
    float ts = sin(magneticTilt);

    pulsar.xy =
      mat2(tc, -ts, ts, tc) * pulsar.xy;

    float pulsarSignal = pow(
      0.5 + 0.5 * sin(
        pulsarPhase * 12.56637
        - uTime * 3.0
      ),
      7.0
    );

    vec3 chaos = aChaos;

    chaos += vec3(
      sin(uTime + aSeed * 80.0),
      cos(uTime * 0.8 + aSeed * 90.0),
      sin(uTime * 0.6 + aSeed * 60.0)
    ) * 0.004;

    p = mix(p, pulsar, first);
    p = mix(p, chaos, second);

    float scatter =
      sin(first * 3.14159265)
      + sin(second * 3.14159265);

    p += vec3(
      sin(aSeed * 173.0),
      cos(aSeed * 291.0),
      sin(aSeed * 97.0)
    ) * scatter * 0.23;

    // Screen-space cursor physics.
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;

    vec2 ndc = clip.xy / clip.w;
    vec2 offset = ndc - uPointer;

    offset.x *= uAspect;

    float dist = length(offset);

    float influence =
      exp(-dist * dist * 13.0) * uPointerOn;

    vec2 direction =
      offset / max(dist, 0.001);

    vec2 swirl =
      vec2(-direction.y, direction.x);

    float falloff = smoothstep(0.0, 0.08, dist);

    mv.xy += (
      direction * 0.40 + swirl * 0.21
    ) * influence * falloff;

    // High-definition silver particle shading.
    vec3 n = normalize(normalMatrix * aNormal);

    vec3 light =
      normalize(vec3(-0.45, 0.85, 1.0));

    float diffuse = abs(dot(n, light));

    float rim = pow(
      1.0 - abs(n.z),
      2.0
    );

    float depth =
      1.0 - smoothstep(4.6, 8.1, -mv.z);

    float pulse = pow(
      0.5 + 0.5 * sin(
        p.y * 5.0 + angle * 2.0 - uTime * 1.7
      ),
      4.0
    );

    vec3 silver = vec3(0.69, 0.74, 0.81);
    vec3 frost = vec3(0.98, 0.99, 1.0);

    vColor = mix(
      silver,
      frost,
      clamp(
        diffuse * 0.45
        + rim * 0.3
        + depth * 0.35
        + influence * 0.3,
        0.0,
        1.0
      )
    );

    vAlpha = clamp(
      0.30
      + diffuse * 0.24
      + rim * 0.12
      + depth * 0.28
      + pulse * 0.15
      + influence * 0.15,
      0.0,
      0.98
    );

    // EVENT HORIZON — illumination.

    float filament = aHorizonOrbit.w;

    float energy = pow(
      0.5 + 0.5 * sin(
        orbitAngle * 3.0
        - uTime * 1.4
        + radius * 4.0
      ),
      5.0
    );

    vec3 horizonSilver = mix(
      vec3(0.68, 0.72, 0.80),
      vec3(0.99, 0.99, 1.0),
      clamp(
        filament + energy * 0.25,
        0.0,
        1.0
      )
    );

    vColor = mix(
      vColor,
      horizonSilver,
      openingWeight
    );

    vAlpha = mix(
      vAlpha,
      clamp(
        filament * 0.88 + energy * 0.22,
        0.08,
        0.98
      ),
      openingWeight
    );

    // PULSAR — layered stellar illumination.

    float pulsarAlpha;
    float pulsarSize;

    if (pulsarKind < 0.5) {
      // Fine luminous stellar surface.

      pulsarAlpha =
        0.32 + depth * 0.32
        + pulsarSignal * 0.20;

      pulsarSize = 0.76;

    } else if (pulsarKind < 1.5) {
      // Delicate magnetic field filaments.

      pulsarAlpha =
        0.23 + depth * 0.22
        + pulsarSignal * 0.48;

      pulsarSize = 0.56;

    } else {
      // Softly fading polar energy streams.

      float jetFade =
        smoothstep(0.0, 0.09, pulsarPhase)
        * (1.0 - smoothstep(
          0.72, 1.0, pulsarPhase
        ));

      pulsarAlpha =
        jetFade * (
          0.46 + pulsarSignal * 0.44
        );

      pulsarSize = 0.70;
    }

    vec3 pulsarSilver = mix(
      vec3(0.65, 0.69, 0.76),
      vec3(0.98, 0.99, 1.0),
      clamp(
        depth * 0.65 +
        pulsarSignal * 0.55,
        0.0,
        1.0
      )
    );

    vColor = mix(
      vColor,
      pulsarSilver,
      pulsarWeight
    );

    vAlpha = mix(
      vAlpha,
      pulsarAlpha,
      pulsarWeight
    );

    // NEBULA LENS

    float lens = smoothstep(
      0.035, 0.82, influence
    );

    float cloud = 0.5 + 0.5 * sin(
      p.x * 5.0
      + p.y * 3.0
      + p.z * 4.0
      + uTime * 0.45
    );

    float detail = 0.5 + 0.5 * sin(
      p.z * 9.0 - p.y * 6.0
    );

    // 13 — SPECTRAL GLASS

    vec3 sapphire = vec3(98.0, 117.0, 181.0) / 255.0;
    vec3 crystal = vec3(135.0, 201.0, 209.0) / 255.0;
    vec3 lavender = vec3(196.0, 164.0, 223.0) / 255.0;
    vec3 pearl = vec3(244.0, 241.0, 255.0) / 255.0;

    vec3 shadow = mix(
      sapphire,
      crystal,
      detail
    );

    vec3 luminous = mix(
      lavender,
      pearl,
      detail
    );

    vec3 spectralGlass = mix(
      shadow,
      luminous,
      smoothstep(0.08, 0.85, cloud)
    );

    spectralGlass = mix(
      spectralGlass,
      pearl,
      smoothstep(0.86, 1.0, cloud * detail)
    );

    vColor = mix(vColor, spectralGlass, lens * 0.92);

    // Reduce visual crowding in Chaos.
    vAlpha *= mix(
      1.0,
      0.18 + aSeed * 0.48,
      second
    );

    vAlpha = min(
      1.0,
      vAlpha + lens * 0.22
    );

    gl_Position = projectionMatrix * mv;

    gl_PointSize = clamp(
      mix(
        1.65 + aSeed * 1.45 + pulse * 0.35,
        0.85 + aSeed * 0.85,
        second
      )
      * mix(
        1.0,
        mix(
          0.72 + aHorizonOrbit.w * 0.25,
          0.58,
          kind
        ),
        openingWeight
      )
      * mix(
        1.0,
        pulsarSize,
        pulsarWeight
      )
      * (1.0 + lens * 1.8)
      * uDpr
      * (6.4 / max(1.0, -mv.z)),
      1.0,
      7.0
    );
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d =
      length(gl_PointCoord - vec2(0.5));

    if (d > 0.5) discard;

    float core =
      1.0 - smoothstep(0.18, 0.48, d);

    gl_FragColor = vec4(
      vColor,
      core * vAlpha
    );
  }
`;

function Sculpture({
  paused,
}: {
  paused: boolean;
}) {
  const group = useRef<THREE.Group>(null);

  const material =
    useRef<THREE.ShaderMaterial>(null);

  const elapsed = useRef(0);
  const scroll = useRef(0);
  const pointerOn = useRef(0);

  const pointer = useRef(
    new THREE.Vector2(0, 0)
  );

  const gl = useThree(state => state.gl);

  const mobile = useThree(
    state => state.size.width < 640
  );

  const data = useMemo(
    () => {
      const base = generateGyroid(mobile ? 14000 : 30000);

      return {
        ...base,
        ...generateMotionTargets(base.seeds.length),
        ...generatePulsar(base.seeds.length),
        horizonOrbits: generateEventHorizon(
          base.seeds.length
        ).horizonOrbits,
      };
    },
    [mobile]
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDpr: { value: 1 },
      uAspect: { value: 1 },
      uScroll: { value: 0 },
      uPointerOn: { value: 0 },
      uPointer: {
        value: new THREE.Vector2(0, 0),
      },
    }),
    []
  );

  useEffect(() => {
    const track = gl.domElement.closest<HTMLElement>(
      "[data-gyros-track]"
    );

    function updateScroll() {
      if (!track) return;

      const screen = track.querySelector<HTMLElement>(
        "[data-gyros-screen]"
      );

      const distance = Math.max(
        1,
        track.offsetHeight -
          (screen?.offsetHeight ?? window.innerHeight)
      );

      scroll.current = THREE.MathUtils.clamp(
        -track.getBoundingClientRect().top / distance,
        0,
        1
      );

      track.style.setProperty(
        "--gyros-progress",
        scroll.current.toFixed(4)
      );
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;

      const rect =
        gl.domElement.getBoundingClientRect();

      if (
        !rect.width ||
        !rect.height ||
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      ) {
        pointerOn.current = 0;
        return;
      }

      pointerOn.current = 1;

      pointer.current.set(
        ((event.clientX - rect.left)
          / rect.width) * 2 - 1,
        -((event.clientY - rect.top)
          / rect.height) * 2 + 1
      );
    }

    function leave() {
      pointerOn.current = 0;
    }

    window.addEventListener("pointermove", move);
    window.addEventListener("blur", leave);
    document.addEventListener("pointerleave", leave);

    window.addEventListener("scroll", updateScroll, {
      passive: true
    });

    window.addEventListener("resize", updateScroll);

    updateScroll();

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", leave);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [gl]);

  useFrame(({ size }, delta) => {
    if (!group.current || !material.current) return;

    const values = material.current.uniforms;

    const aspect =
      size.width / Math.max(1, size.height);

    values.uAspect.value = aspect;
    values.uDpr.value = gl.getPixelRatio();

    group.current.scale.setScalar(
      THREE.MathUtils.lerp(
        Math.min(1, aspect * 1.08),
        Math.min(1, aspect * 0.88),
        1 - THREE.MathUtils.smoothstep(
          values.uScroll.value, 0.05, 0.48
        )
      )
    );

    if (paused) return;

    elapsed.current += Math.min(delta, 0.05);

    const time = elapsed.current;

    values.uTime.value = time;

    values.uScroll.value = THREE.MathUtils.damp(
      values.uScroll.value,
      scroll.current,
      4.5,
      delta
    );

    values.uPointer.value.lerp(
      pointer.current,
      1 - Math.exp(-delta * 8)
    );

    values.uPointerOn.value = THREE.MathUtils.damp(
      values.uPointerOn.value,
      pointerOn.current,
      7,
      delta
    );

    const active = values.uPointerOn.value;

    const chaosBlend = THREE.MathUtils.smoothstep(
      values.uScroll.value, 0.52, 0.98
    );

    const tiltX = THREE.MathUtils.lerp(
      0.2 + pointer.current.y * 0.12 * active,
      0.06 + pointer.current.y * 0.06 * active,
      chaosBlend
    );

    const tiltY = THREE.MathUtils.lerp(
      Math.sin(time * 0.26) * 0.55
        + pointer.current.x * 0.16 * active,
      Math.sin(time * 0.26) * 0.12
        + pointer.current.x * 0.08 * active,
      chaosBlend
    );

    const horizonWeight = 1 -
      THREE.MathUtils.smoothstep(
        values.uScroll.value, 0.05, 0.48
      );

    group.current.rotation.x =
      THREE.MathUtils.damp(
        group.current.rotation.x,
        THREE.MathUtils.lerp(
          tiltX,
          0.025 + pointer.current.y * 0.055 * active,
          horizonWeight
        ),
        3,
        delta
      );

    group.current.rotation.y =
      THREE.MathUtils.damp(
        group.current.rotation.y,
        THREE.MathUtils.lerp(
          tiltY,
          Math.sin(time * 0.20) * 0.065
            + pointer.current.x * 0.065 * active,
          horizonWeight
        ),
        3,
        delta
      );

    group.current.rotation.z =
      Math.sin(time * 0.18) * 0.06;
  });

  return (
    <group ref={group} rotation={[0.25, 0, 0]}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[data.positions, 3]}
          />

          <bufferAttribute
            attach="attributes-aNormal"
            args={[data.normals, 3]}
          />

          <bufferAttribute
            attach="attributes-aHorizonOrbit"
            args={[data.horizonOrbits, 4]}
          />

          <bufferAttribute
            attach="attributes-aPulsarPosition"
            args={[data.pulsarPositions, 3]}
          />

          <bufferAttribute
            attach="attributes-aPulsarMeta"
            args={[data.pulsarMeta, 2]}
          />

          <bufferAttribute
            attach="attributes-aChaos"
            args={[data.chaos, 3]}
          />

          <bufferAttribute
            attach="attributes-aSeed"
            args={[data.seeds, 1]}
          />
        </bufferGeometry>

        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.NormalBlending}
          toneMapped={false}
        />
      </points>
    </group>
  );
}


function GraphicsReady({
  onReady,
}: {
  onReady: () => void;
}) {
  const frames = useRef(0);

  useFrame(() => {
    if (frames.current >= 2) return;

    frames.current += 1;

    if (frames.current === 2) {
      onReady();
    }
  });

  return null;
}

export default function GyrosScene({
  paused,
  onReady,
  onContextReady,
  fallback,
}: {
  paused: boolean;
  onReady: () => void;
  onContextReady: () => void;
  fallback: ReactNode;
}) {
  return (
    <Canvas
      onCreated={onContextReady}
      camera={{
        position: [0, 0, 6.4],
        fov: 38,
      }}
      dpr={[1, 1.5]}
      frameloop={paused ? "demand" : "always"}
      fallback={fallback}
      gl={{
        alpha: true,
        antialias: false,
        powerPreference: "default",
      }}
    >
      <Sculpture paused={paused} />
      <GraphicsReady onReady={onReady} />
    </Canvas>
  );
}
