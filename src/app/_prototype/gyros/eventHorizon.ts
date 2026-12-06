
const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

function orbitPosition(
  radius: number,
  angle: number,
  kind: number
): [number, number, number] {
  let x = radius * Math.cos(angle);
  let y: number;
  let z: number;

  const wave = Math.sin(angle);

  if (kind < 0.5) {
    const q = Math.max(
      0,
      Math.min(1, (radius - 0.82) / 1.28)
    );

    if (wave > 0) {
      // Gravitational-lensing-inspired upper arc.
      const width = 1.05 + q * 0.10;

      const lens = Math.exp(
        -Math.pow(Math.abs(x) / width, 4.0)
      );

      y = wave * (
        radius * 0.16 +
        lens * (0.68 + q * 0.08)
      );

      z = -0.16 * wave;
    } else {
      // Foreground accretion disk.
      y = radius * 0.19 * wave;
      z = -0.20 * wave;
    }
  } else {
    // Secondary arc below the event horizon.
    y = radius * wave;
    z = -0.25;
  }

  // Signature diagonal orientation.
  const tilt = -0.23;

  const px =
    x * Math.cos(tilt) -
    y * Math.sin(tilt);

  const py =
    x * Math.sin(tilt) +
    y * Math.cos(tilt);

  x = px;

  return [x, py, z];
}

export function generateEventHorizon(
  count: number
) {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const orbits = new Float32Array(count * 4);

  const diskCount = Math.floor(count * 0.98);
  const bands = 64;

  for (let i = 0; i < diskCount; i++) {
    const band = i % bands;
    const j = Math.floor(i / bands);

    const q = band / (bands - 1);

    // Preserve a subtle division between ring bands.
    const gap = q > 0.58 ? 0.045 : 0;

    const radius = 0.82 + q * 1.23 + gap;

    const amount = Math.ceil(
      (diskCount - band) / bands
    );

    const angle =
      (
        j + 0.32 * Math.sin(
          (j + 1) * 12.9898 + band * 78.233
        )
      ) / Math.max(1, amount) * TAU +
      band * GOLDEN;

    const brightness =
      (0.43 + 0.57 * Math.exp(-q * 2.0)) *
      (0.82 + 0.18 * Math.cos(q * 62));

    positions.set(
      orbitPosition(radius, angle, 0),
      i * 3
    );

    orbits.set([
      radius,
      angle,
      0,
      brightness
    ], i * 4);

    seeds[i] = (i * 0.61803398875) % 1;
  }

  // Fine lower photon-ring-inspired arcs.
  const arcCount = count - diskCount;

  for (let j = 0; j < arcCount; j++) {
    const i = diskCount + j;

    const band = j % 7;
    const index = Math.floor(j / 7);

    const amount = Math.ceil(
      (arcCount - band) / 7
    );

    const t =
      index / Math.max(1, amount - 1);

    const angle =
      Math.PI + 0.14 +
      t * (Math.PI - 0.28);

    const radius = 0.804 + band * 0.003;

    positions.set(
      orbitPosition(radius, angle, 1),
      i * 3
    );

    orbits.set([
      radius,
      angle,
      1,
      0.48 + band * 0.045
    ], i * 4);

    seeds[i] = (i * 0.61803398875) % 1;
  }

  return {
    positions,
    seeds,
    horizonOrbits: orbits
  };
}
