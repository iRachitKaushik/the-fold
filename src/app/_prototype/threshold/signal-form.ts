export function signalPoint(t: number, v: number) {
  const width =
    0.12 + 0.95 * Math.pow(Math.max(0, 1 - t * t), 0.65);

  const twist = 3.8 * t + 0.5;

  const x =
    1.25 * Math.sin(Math.PI * 1.2 * t)
    + width * v * Math.cos(twist);

  const y =
    1.9 * t + 0.22 * v * Math.sin(t * 4);

  const z =
    0.8 * Math.cos(Math.PI * 1.2 * t)
    + width * v * Math.sin(twist);

  return { x, y, z };
}
