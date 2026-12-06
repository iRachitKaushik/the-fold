
const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export function generatePulsar(count: number) {
  const pulsarPositions = new Float32Array(count * 3);
  const pulsarMeta = new Float32Array(count * 2);

  const coreRadius = 0.44;
  const coreCount = Math.floor(count * 0.22);
  const fieldCount = Math.floor(count * 0.62);
  const jetCount = count - coreCount - fieldCount;

  function add(
    i: number,
    x: number,
    y: number,
    z: number,
    kind: number,
    phase: number
  ) {
    pulsarPositions.set([x, y, z], i * 3);
    pulsarMeta.set([kind, phase], i * 2);
  }

  // 01 — Compact stellar core.

  for (let i = 0; i < coreCount; i++) {
    const t = (i + 0.5) / coreCount;
    const y = 1 - 2 * t;
    const a = i * GOLDEN;
    const r = Math.sqrt(1 - y*y);

    const surface =
      coreRadius *
      (1 + 0.018 * Math.sin(y * 32 + a * 3));

    add(
      i,
      Math.cos(a) * r * surface,
      y * surface,
      Math.sin(a) * r * surface,
      0,
      t
    );
  }

  // 02 — Fine magnetic dipole field lines.

  const shells = [0.70, 0.98, 1.29, 1.60];
  const meridians = 12;
  const lines = shells.length * meridians;

  for (let j = 0; j < fieldCount; j++) {
    const line = j % lines;
    const shell = Math.floor(line / meridians);
    const meridian = line % meridians;

    const L = shells[shell];

    const amount = Math.ceil(
      (fieldCount - line) / lines
    );

    const t =
      (Math.floor(j / lines) + 0.5) / amount;

    const start = Math.asin(
      Math.sqrt(coreRadius / L)
    );

    const theta =
      start + t * (Math.PI - 2 * start);

    const phi =
      meridian / meridians * TAU
      + shell * 0.23;

    const r = L * Math.pow(
      Math.sin(theta), 2
    );

    add(
      coreCount + j,
      r * Math.sin(theta) * Math.cos(phi),
      r * Math.cos(theta),
      r * Math.sin(theta) * Math.sin(phi),
      1,
      t
    );
  }

  // 03 — Opposing polar energy jets.

  for (let j = 0; j < jetCount; j++) {
    const side = j % 2 === 0 ? 1 : -1;

    const lane = Math.floor(j / 2) % 10;

    const t =
      (Math.floor(j / 20) + 0.5) /
      Math.ceil(jetCount / 20);

    const a = lane / 10 * TAU;
    const r = 0.022 + 0.095 * t*t;

    add(
      coreCount + fieldCount + j,
      Math.cos(a) * r,
      side * (0.40 + t * 1.18),
      Math.sin(a) * r,
      2,
      t
    );
  }

  return {
    pulsarPositions,
    pulsarMeta
  };
}
