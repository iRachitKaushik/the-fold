import { describe, expect, it } from "vitest";
import { generateFoldLayers } from "../../src/lib/fold-geometry";

describe("Fold geometry", () => {
  it("generates 18 layers by default", () => {
    expect(generateFoldLayers()).toHaveLength(18);
  });

  it("supports custom layer counts", () => {
    expect(generateFoldLayers(8)).toHaveLength(8);
  });

  it("preserves the outermost layer", () => {
    expect(generateFoldLayers().at(-1)).toEqual({
      scale: 1,
      rotation: -24,
    });
  });

  it("calculates recursive scaling correctly", () => {
    const layers = generateFoldLayers(3, 0.5);

    expect(layers.map(layer => layer.scale))
      .toEqual([0.25, 0.5, 1]);
  });

  it("calculates rotation correctly", () => {
    const layers = generateFoldLayers(3, 0.88, 15, 0);

    expect(layers.map(layer => layer.rotation))
      .toEqual([30, 15, 0]);
  });

  it("rejects invalid layer counts", () => {
    expect(() => generateFoldLayers(0)).toThrow(RangeError);
    expect(() => generateFoldLayers(129)).toThrow(RangeError);
    expect(() => generateFoldLayers(2.5)).toThrow(RangeError);
  });

  it("rejects invalid scale factors", () => {
    expect(() => generateFoldLayers(10, 0)).toThrow(RangeError);
    expect(() => generateFoldLayers(10, 1)).toThrow(RangeError);
    expect(() => generateFoldLayers(10, NaN)).toThrow(RangeError);
  });

  it("rejects invalid rotation values", () => {
    expect(() =>
      generateFoldLayers(10, 0.88, Infinity)
    ).toThrow(RangeError);
  });
});
