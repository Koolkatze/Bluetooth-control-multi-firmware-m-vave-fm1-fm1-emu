import test from "node:test";
import assert from "node:assert/strict";
import { computeLCDSize, computeLCDRaster } from "./lcd-fit.js";

test("ultrawide Android display: adaptive LCD uses the entire viewport", () => {
  for (const [width, height] of [[1536, 590], [928, 420], [1080, 480], [390, 740], [320, 180]]) {
    assert.deepEqual(computeLCDSize(width, height), { width, height });
    const side = Math.min(width, height);
    assert.deepEqual(computeLCDSize(width, height, { original: true }), { width: side, height: side });
  }
});
test("rotation and opening the native toolbar use the changed viewport, not fixed margins", () => {
  assert.deepEqual(computeLCDSize(928, 420), { width: 928, height: 420 });
  assert.deepEqual(computeLCDSize(928, 322), { width: 928, height: 322 });
  assert.deepEqual(computeLCDSize(420, 928), { width: 420, height: 928 });
});
test("raster tracks viewport ratio and bounds large surfaces", () => {
  assert.deepEqual(computeLCDRaster(928, 420), { width: 928, height: 420 });
  const large = computeLCDRaster(2400, 1080);
  assert.deepEqual(large, { width: 1280, height: 576 });
  assert.deepEqual(computeLCDRaster(420, 420, { original: true }), { width: 240, height: 240 });
  assert.deepEqual(computeLCDSize(0, 0), { width: 1, height: 1 });
});
