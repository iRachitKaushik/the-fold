
type Vec = [number, number, number];

const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

const fract = (n: number) => n - Math.floor(n);

export function generateNeuralCore(count: number) {
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const j = Math.floor(i / 2);

    const u = 1 - 2 * fract(
      (j + 0.5) * 0.754877666
    );

    const angle = j * GOLDEN;
    const radial = Math.sqrt(1 - u * u);

    const nx = radial * Math.cos(angle);
    const ny = u;
    const nz = radial * Math.sin(angle);

    // Curved cerebral folds.
    const phase =
      ny * 13
      + nz * 6
      + Math.sin(nx * 4 + nz * 3) * 2.4
      + Math.sin(nz * 6 - ny * 2) * 1.7
      + side * 0.17;

    const groove = Math.pow(
      0.5 + 0.5 * Math.cos(phase),
      7
    );

    const secondary =
      Math.sin(nx * 16 + ny * 9 + nz * 7);

    const fold =
      1.0 - groove * 0.13 + secondary * 0.018;

    // Two distinct cerebral hemispheres.
    const taper = 1 - Math.max(0, -ny) * 0.13;

    const x = side * Math.max(
      0.065,
      0.69 + nx * 0.63 * fold * taper
    );

    const y = ny * 0.94 * fold + 0.08;
    const z = nz * 1.0 * fold * taper;

    positions.set([x, y, z], i * 3);

    const normal: Vec = [
      side * nx / 0.63,
      ny / 0.94,
      nz
    ];

    const length = Math.hypot(...normal) || 1;

    normals.set(
      normal.map(n => n / length),
      i * 3
    );

    seeds[i] = fract(
      (i + 1) * 0.61803398875
    );
  }

  return { positions, normals, seeds };
}

function bezier(
  a: number,
  b: number,
  c: number,
  d: number,
  t: number
) {
  const k = 1 - t;

  return (
    k*k*k*a +
    3*k*k*t*b +
    3*k*t*t*c +
    t*t*t*d
  );
}

export function generateNeuralTargets(count: number) {
  const synapse = new Float32Array(count * 3);
  const cognition = new Float32Array(count * 3);

  let state = 72031;

  function random() {
    state = (
      Math.imul(state, 1664525) + 1013904223
    ) >>> 0;

    return state / 4294967296;
  }

  // ===================================
  // 02 — SYNAPTIC PATHWAYS
  // ===================================

  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const branch = Math.floor(i / 2) % 7;

    const t = random();
    const spread = (branch - 3) / 3;

    const x = side * bezier(
      1.58, 1.19, 0.68, 0.17, t
    );

    const y = bezier(
      0, spread * 0.12,
      spread * 1.15,
      spread * 0.83,
      t
    );

    const z =
      Math.sin(t * Math.PI) *
      Math.sin(branch * 1.7) * 0.35;

    const width = 0.015 + (1 - t) * 0.055;
    const angle = random() * TAU;
    const radius = Math.sqrt(random()) * width;

    synapse.set([
      x + Math.cos(angle) * radius,
      y + Math.sin(angle) * radius,
      z + (random() - 0.5) * width
    ], i * 3);
  }

  // ===================================
  // 03 — COGNITION NETWORK
  // ===================================

  const nodes: Vec[] = [
    [-1.35,  0.75,  0.10],
    [-1.35,  0.00, -0.24],
    [-1.35, -0.75,  0.15],

    [ 0.00,  1.00, -0.22],
    [ 0.00,  0.33,  0.30],
    [ 0.00, -0.33, -0.30],
    [ 0.00, -1.00,  0.22],

    [ 1.35,  0.75, -0.10],
    [ 1.35,  0.00,  0.24],
    [ 1.35, -0.75, -0.15]
  ];

  const edges: [number, number][] = [
    [0,3], [0,4],
    [1,3], [1,4], [1,5],
    [2,5], [2,6],
    [3,4], [4,5], [5,6],
    [3,7], [4,7], [4,8],
    [5,8], [5,9], [6,9]
  ];

  for (let i = 0; i < count; i++) {
    // Luminous node clusters.
    if (i % 5 < 2) {
      const node =
        nodes[Math.floor(random() * nodes.length)];

      const u = random() * 2 - 1;
      const a = random() * TAU;
      const r = 0.135 * Math.cbrt(random());
      const ring = Math.sqrt(1 - u*u);

      cognition.set([
        node[0] + Math.cos(a) * ring * r,
        node[1] + u * r,
        node[2] + Math.sin(a) * ring * r
      ], i * 3);

      continue;
    }

    // Fine neural connections.
    const edge =
      edges[Math.floor(random() * edges.length)];

    const a = nodes[edge[0]];
    const b = nodes[edge[1]];
    const t = random();

    const bend =
      Math.sin(t * Math.PI) * 0.055;

    cognition.set([
      a[0] + (b[0] - a[0]) * t
        + (random() - 0.5) * 0.018,

      a[1] + (b[1] - a[1]) * t
        + bend
        + (random() - 0.5) * 0.018,

      a[2] + (b[2] - a[2]) * t
        + (random() - 0.5) * 0.018
    ], i * 3);
  }

  return { synapse, cognition };
}
