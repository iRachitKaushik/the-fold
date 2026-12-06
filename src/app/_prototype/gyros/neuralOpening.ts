
type Vec = [number, number, number];
type Edge = [Vec, Vec];

export function generateNeuralOpening(count: number) {
  const corePositions = new Float32Array(count * 3);
  const coreNormals = new Float32Array(count * 3);
  const coreShade = new Float32Array(count);
  const coreKind = new Float32Array(count);

  let seed = 72031;
  let index = 0;

  function random() {
    seed = (
      Math.imul(seed, 1664525) + 1013904223
    ) >>> 0;

    return seed / 4294967296;
  }

  function distance(a: Vec, b: Vec) {
    return Math.hypot(
      a[0] - b[0],
      a[1] - b[1],
      a[2] - b[2]
    );
  }

  function add(
    point: Vec,
    shade: number,
    kind: number
  ) {
    if (index >= count) return;

    corePositions.set(point, index * 3);
    coreNormals.set([0, 0, 1], index * 3);

    coreShade[index] = shade;
    coreKind[index] = kind;

    index++;
  }

  // Straight medial boundary with rounded caps.
  function inner(y: number) {
    return 0.065 + 0.12 * Math.pow(
      Math.abs(y), 12
    );
  }

  // Rounded cerebral silhouette.
  function outer(y: number) {
    const envelope = Math.sqrt(
      Math.max(0, 1 - y*y)
    );

    return inner(y) +
      1.16 * envelope *
      (1 - y * 0.09) *
      (1 + 0.025 * Math.sin(y * 26));
  }

  const nodes: Vec[] = [];
  const connections: Edge[] = [];
  const outlines: Edge[] = [];
  const hubs: Vec[] = [];

  for (const side of [-1, 1]) {
    const local: Vec[] = [];
    const boundary: Vec[] = [];

    // Generate the exterior contour.
    for (let i = 0; i <= 360; i++) {
      const y = Math.cos(
        Math.PI * i / 360
      );

      boundary.push([
        side * outer(y),
        y * 1.48,
        0
      ]);
    }

    // Generate the straight inner contour.
    for (let i = 1; i <= 360; i++) {
      const y = -Math.cos(
        Math.PI * i / 360
      );

      boundary.push([
        side * inner(y),
        y * 1.48,
        0
      ]);
    }

    for (let i = 1; i < boundary.length; i++) {
      outlines.push([
        boundary[i - 1],
        boundary[i]
      ]);
    }

    // Distribute neural nodes inside each hemisphere.
    for (
      let attempt = 0;
      local.length < 155 && attempt < 100000;
      attempt++
    ) {
      const y = random() * 2 - 1;
      const x = random() * 1.35;

      if (
        x < inner(y) + 0.035 ||
        x > outer(y) - 0.035
      ) continue;

      const z =
        (random() - 0.5) * 0.24
        + Math.sin(x * 3 + y * 2) * 0.07;

      const point: Vec = [
        side * x,
        y * 1.48,
        z
      ];

      if (
        local.some(
          p => distance(p, point) < 0.095
        )
      ) continue;

      local.push(point);
    }

    const hub: Vec = [
      side * 0.105,
      -0.035,
      0.19
    ];

    hubs.push(hub);
    nodes.push(...local);

    // Connect nearby nodes into a neural graph.
    const used = new Set<string>();

    for (let i = 0; i < local.length; i++) {
      const nearest = local
        .map((point, j) => ({
          j,
          d: distance(local[i], point)
        }))
        .filter(item => item.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 4);

      for (const item of nearest) {
        const j = item.j;

        const key =
          Math.min(i, j) + ":" + Math.max(i, j);

        if (used.has(key)) continue;

        used.add(key);

        connections.push([
          local[i],
          local[j]
        ]);
      }
    }

    // Radiating connections around each energy centre.
    const central = [...local]
      .sort(
        (a, b) =>
          distance(a, hub) - distance(b, hub)
      )
      .slice(0, 24);

    for (const point of central) {
      connections.push([hub, point]);
    }
  }

  // Sample continuous filaments by arc length.
  function fillPaths(
    edges: Edge[],
    amount: number,
    shade: number,
    kind: number
  ) {
    const lengths = edges.map(
      ([a, b]) => distance(a, b)
    );

    const total = lengths.reduce(
      (sum, length) => sum + length,
      0
    );

    let segment = 0;
    let travelled = 0;

    for (let i = 0; i < amount; i++) {
      const target = total * (i + 0.5) / amount;

      while (
        segment < edges.length - 1 &&
        travelled + lengths[segment] < target
      ) {
        travelled += lengths[segment];
        segment++;
      }

      const [a, b] = edges[segment];

      const t = (target - travelled) /
        Math.max(lengths[segment], 0.000001);

      add([
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t
      ], shade, kind);
    }
  }

  // Fine interconnected neural pathways.
  fillPaths(
    connections,
    Math.floor(count * 0.70),
    0.74,
    0
  );

  // Crisp outer and medial outlines.
  fillPaths(
    outlines,
    Math.floor(count * 0.13),
    1.0,
    0.28
  );

  // Bright individual neural nodes.
  const nodeCount = Math.floor(count * 0.15);

  for (let i = 0; i < nodeCount; i++) {
    const node = nodes[i % nodes.length];

    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 0.014;

    add([
      node[0] + Math.cos(angle) * radius,
      node[1] + Math.sin(angle) * radius,
      node[2] + (random() - 0.5) * 0.012
    ], 1.0, 1.0);
  }

  // Two luminous central energy sources.
  while (index < count) {
    const hub = hubs[index % 2];

    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 0.038;

    add([
      hub[0] + Math.cos(angle) * radius,
      hub[1] + Math.sin(angle) * radius,
      hub[2] + (random() - 0.5) * 0.025
    ], 1.0, 1.0);
  }

  return {
    corePositions,
    coreNormals,
    coreShade,
    coreKind
  };
}
