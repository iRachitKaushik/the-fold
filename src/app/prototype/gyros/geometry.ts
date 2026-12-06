export function generateGyroid(count: number) {
  const positions: number[] = [];
  const normals: number[] = [];
  const seeds: number[] = [];

  let seed = 72031;

  function random() {
    seed = (
      Math.imul(1664525, seed) + 1013904223
    ) >>> 0;

    return seed / 4294967296;
  }

  const radius = 1.65;
  const frequency = 3.2;

  for (
    let attempt = 0;
    seeds.length < count && attempt < count * 200;
    attempt++
  ) {
    const x = (random() * 2 - 1) * radius;
    const y = (random() * 2 - 1) * radius;
    const z = (random() * 2 - 1) * radius;

    if (x * x + y * y + z * z > radius * radius) {
      continue;
    }

    const a = x * frequency;
    const b = y * frequency;
    const c = z * frequency;

    const field =
      Math.sin(a) * Math.cos(b)
      + Math.sin(b) * Math.cos(c)
      + Math.sin(c) * Math.cos(a);

    if (Math.abs(field) > 0.075) continue;

    const nx =
      Math.cos(a) * Math.cos(b)
      - Math.sin(c) * Math.sin(a);

    const ny =
      Math.cos(b) * Math.cos(c)
      - Math.sin(a) * Math.sin(b);

    const nz =
      Math.cos(c) * Math.cos(a)
      - Math.sin(b) * Math.sin(c);

    const length = Math.hypot(nx, ny, nz);

    if (length < 0.0001) continue;

    const correction =
      field / (frequency * length * length);

    const px = x - correction * nx;
    const py = y - correction * ny;
    const pz = z - correction * nz;

    if (Math.hypot(px, py, pz) > radius) continue;

    positions.push(px, py, pz);

    normals.push(
      nx / length,
      ny / length,
      nz / length
    );

    seeds.push(random());
  }

  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    seeds: new Float32Array(seeds),
  };
}


export function generateMotionTargets(count: number) {
  const vortex = new Float32Array(count * 3);
  const chaos = new Float32Array(count * 3);

  const golden = Math.PI * (3 - Math.sqrt(5));

  // Preserve the original vortex.
  for (let i = 0; i < count; i++) {
    const u = i * golden;
    const v = i * 1.324717957;

    const r = 1.18 + 0.34 * Math.cos(v);

    const vx = r * Math.cos(u);
    const vy = r * Math.sin(u);
    const vz = 0.34 * Math.sin(v);

    const tilt = 0.52;

    vortex[i * 3] = vx;
    vortex[i * 3 + 1] =
      vy * Math.cos(tilt) - vz * Math.sin(tilt);
    vortex[i * 3 + 2] =
      vy * Math.sin(tilt) + vz * Math.cos(tilt);
  }

  // Higher-precision Lorenz integration.
  type Vec = [number, number, number];

  let state: Vec = [0.1, 0, 0];

  function derivative(p: Vec): Vec {
    const [x, y, z] = p;

    return [
      10 * (y - x),
      x * (28 - z) - y,
      x * y - (8 / 3) * z
    ];
  }

  function add(a: Vec, b: Vec, k: number): Vec {
    return [
      a[0] + b[0] * k,
      a[1] + b[1] * k,
      a[2] + b[2] * k
    ];
  }

  function advance() {
    const dt = 0.004;

    const k1 = derivative(state);
    const k2 = derivative(add(state, k1, dt / 2));
    const k3 = derivative(add(state, k2, dt / 2));
    const k4 = derivative(add(state, k3, dt));

    state = [
      state[0] + dt / 6 *
        (k1[0] + 2*k2[0] + 2*k3[0] + k4[0]),
      state[1] + dt / 6 *
        (k1[1] + 2*k2[1] + 2*k3[1] + k4[1]),
      state[2] + dt / 6 *
        (k1[2] + 2*k2[2] + 2*k3[2] + k4[2])
    ];
  }

  // Remove the initial transient.
  for (let i = 0; i < 4000; i++) advance();

  const path: Vec[] = [];
  const distances: number[] = [0];

  // A shorter trajectory reveals individual loops.
  for (let i = 0; i < 6500; i++) {
    advance();

    const [x, y, z] = state;

    const point: Vec = [
      x / 14.5,
      (z - 25) / 18.5,
      (y - x) / 26
    ];

    if (path.length) {
      const prev = path[path.length - 1];

      distances.push(
        distances[distances.length - 1] +
        Math.hypot(
          point[0] - prev[0],
          point[1] - prev[1],
          point[2] - prev[2]
        )
      );
    }

    path.push(point);
  }

  // Distribute particles evenly along the trajectory.
  const total = distances[distances.length - 1];

  let segment = 0;

  for (let i = 0; i < count; i++) {
    const target =
      total * i / Math.max(1, count - 1);

    while (
      segment < path.length - 2 &&
      distances[segment + 1] < target
    ) {
      segment++;
    }

    const length =
      distances[segment + 1] - distances[segment];

    const f =
      (target - distances[segment]) /
      Math.max(length, 0.000001);

    for (let axis = 0; axis < 3; axis++) {
      chaos[i * 3 + axis] =
        path[segment][axis] * (1 - f) +
        path[segment + 1][axis] * f;
    }
  }

  return { vortex, chaos };
}
