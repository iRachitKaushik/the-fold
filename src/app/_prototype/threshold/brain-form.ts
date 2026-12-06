export function generateBrain(count: number) {
  let seed = 42871;

  function random() {
    seed = (
      Math.imul(seed, 1664525) + 1013904223
    ) >>> 0;

    return seed / 4294967296;
  }

  const positions = new Float32Array(count * 3);
  const tones = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? -1 : 1;

    const theta = random() * Math.PI * 2;
    const ny = random() * 2 - 1;
    const radius = Math.sqrt(1 - ny * ny);

    const nx = radius * Math.cos(theta);
    const nz = radius * Math.sin(theta);

    // Procedural cortical folds
    const phase =
      nx * 19
      + ny * 8
      + nz * 12
      + Math.sin(ny * 9 + nz * 7) * 2.4
      + Math.sin(nx * 11 - nz * 8) * 1.6;

    const groove = Math.pow(
      0.5 + 0.5 * Math.cos(phase),
      7
    );

    const fold =
      1 - groove * 0.12
      + Math.sin(phase * 0.5) * 0.025;

    // Left and right cerebral hemispheres
    let x = side * (
      0.91 + nx * 0.83 * fold
    );

    let y = ny * 1.12 * fold;

    let z = nz * 1.42 * fold;

    // Organic asymmetry and surface detail
    x += side * Math.sin(nz * 5) * 0.025;
    y += Math.cos(nx * 6 + nz * 4) * 0.035;

    let tone =
      0.28 + (1 - groove) * 0.45
      + random() * 0.27;

    // Cerebellum
    if (i % 11 === 0) {
      const lobe = 1 + 0.04 * Math.sin(ny * 45);

      x = side * 0.45 + nx * 0.51 * lobe;
      y = -0.91 + ny * 0.43 * lobe;
      z = -0.74 + nz * 0.62 * lobe;

      tone = 0.35 + random() * 0.5;
    }

    // Brainstem
    if (i % 67 === 0) {
      const t = random();

      x = Math.cos(theta) * (0.13 + 0.08 * t);
      y = -0.95 - t * 0.69;
      z = -0.34 + Math.sin(theta) * 0.17;

      tone = 0.4 + random() * 0.4;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    tones[i] = tone;
  }

  return { positions, tones };
}
