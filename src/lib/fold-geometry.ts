export interface FoldLayer {
  scale: number;
  rotation: number;
}

export function generateFoldLayers(
  count = 18,
  scaleFactor = 0.88,
  rotationStep = 12,
  initialRotation = -24,
): FoldLayer[] {
  if (!Number.isInteger(count) || count < 1 || count > 128) {
    throw new RangeError("Layer count must be between 1 and 128.");
  }

  if (!Number.isFinite(scaleFactor) ||
      scaleFactor <= 0 || scaleFactor >= 1) {
    throw new RangeError("Scale factor must be between 0 and 1.");
  }

  if (!Number.isFinite(rotationStep) ||
      !Number.isFinite(initialRotation)) {
    throw new RangeError("Rotation must be finite.");
  }

  return Array.from({ length: count }, (_, index) => ({
    scale: Math.pow(scaleFactor, index),
    rotation: index * rotationStep + initialRotation,
  })).reverse();
}
