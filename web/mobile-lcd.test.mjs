import test from "node:test";
import assert from "node:assert/strict";
import { findSafeSplit, drawMobileLCD } from "./mobile-lcd.js";

const SIZE = 240;
function screen() { return new Uint16Array(SIZE * SIZE); }
function bar(lcd, y0, y1) {
  for (let y = y0; y < y1; y++) for (let x = 0; x < SIZE; x++) lcd[y * SIZE + x] = 0xffff;
}

test("splits at a truly empty horizontal band without cutting content", () => {
  const lcd = screen(); bar(lcd, 10, 110); bar(lcd, 130, 220);
  const split = findSafeSplit(lcd);
  assert.ok(split >= 111 && split <= 128, String(split));
});

test("does not split when all center rows contain content", () => {
  const lcd = screen(); bar(lcd, 10, 220);
  assert.equal(findSafeSplit(lcd), null);
});

test("renderer never includes a synthesizer panel and preserves source pixels", () => {
  globalThis.ImageData = class ImageData {
    constructor(data, width, height) {
      this.data = data; this.width = width; this.height = height;
    }
  };
  const lcd = screen(); bar(lcd, 10, 110); bar(lcd, 130, 220);
  const calls = [];
  const sourceContext = { putImageData: img => calls.push(["lcd", img.width, img.height]) };
  const source = { width: 0, height: 0, getContext: () => sourceContext };
  globalThis.document = { createElement: () => source };
  const ctx = {
    fillRect: (...args) => calls.push(["fill", ...args]),
    drawImage: (...args) => calls.push(["draw", args[1], args[2], args[3], args[4]]),
  };
  const result = drawMobileLCD(ctx, lcd, 960, 540);
  assert.equal(result.mode, "horizontal");
  assert.equal(calls.filter(c => c[0] === "draw").length, 2);
  assert.deepEqual(calls.find(c => c[0] === "lcd"), ["lcd", 240, 240]);
});

test("ultrawide compositor fits all strips at identical scale and falls back without cropping", () => {
  globalThis.ImageData = class { constructor(data, width, height) { Object.assign(this, { data, width, height }); } };
  globalThis.document = { createElement: () => ({ getContext: () => ({ putImageData() {} }) }) };
  const draws = [];
  const ctx = { fillRect() {}, drawImage(_, ...args) { draws.push(args); } };
  const lcd = screen(); bar(lcd, 10, 110); bar(lcd, 130, 220);
  assert.equal(drawMobileLCD(ctx, lcd, 928, 420).mode, "horizontal");
  assert.equal(draws.length, 2);
  assert.equal(draws[0][3] + draws[1][3], 240);
  for (const [sx, sy, sw, sh, dx, dy, dw, dh] of draws) {
    assert.ok(sx >= 0 && sy >= 0 && sx + sw <= 240 && sy + sh <= 240);
    assert.ok(dx >= -1e-8 && dy >= -1e-8 && dx + dw <= 928 + 1e-8 && dy + dh <= 420 + 1e-8);
    assert.ok(Math.abs(dw / sw - dh / sh) < 1e-8);
  }
  assert.equal(draws[0][6], draws[1][6]);
  draws.length = 0;
  const full = screen(); bar(full, 0, 240);
  assert.equal(drawMobileLCD(ctx, full, 928, 420).mode, "original");
  assert.deepEqual(draws[0].slice(0, 4), [0, 0, 240, 240]);
  assert.deepEqual(draws[0].slice(4), [254, 0, 420, 420]);
});
