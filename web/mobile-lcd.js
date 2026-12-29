// Mobile LCD compositor. Firmware stays byte-identical: this operates on the
// 240x240 RGB565 pixels published by the emulated display controller.
//
// A square framebuffer contains no semantic widget information. We only place
// two horizontal strips side by side when a genuinely empty row separates them.
// Otherwise the complete, unmodified LCD is shown, never the instrument body.
const SIDE = 240;
const cachedSurfaces = new WeakMap(); // reuse raster and backing canvas across LCD frames

export function findSafeSplit(lcd) {
  if (!lcd || lcd.length !== SIDE * SIDE) return null;
  const corners = [lcd[0], lcd[SIDE - 1], lcd[(SIDE - 1) * SIDE], lcd[SIDE * SIDE - 1]];
  // Avoid guessing from dark foregrounds: pick the most common corner colour.
  const bg = corners.sort((a, b) => corners.filter(x => x === a).length - corners.filter(x => x === b).length).at(-1);
  const dist = (a, b) => Math.max(
    Math.abs(((a >> 11) & 31) - ((b >> 11) & 31)) * 255 / 31,
    Math.abs(((a >> 5) & 63) - ((b >> 5) & 63)) * 255 / 63,
    Math.abs((a & 31) - (b & 31)) * 255 / 31
  );
  const empty = [];
  const activity = [];
  for (let y = 0; y < SIDE; y++) {
    let n = 0;
    for (let x = 0; x < SIDE; x++) if (dist(lcd[y * SIDE + x], bg) > 24) n++;
    empty.push(n === 0);
    activity.push(n);
  }
  // Require a 4-row blank band; do not cut text, knobs or waveforms.
  let best = null, nearest = Infinity;
  for (let y = 65; y <= 175; y++) {
    if (!empty[y - 2] || !empty[y - 1] || !empty[y] || !empty[y + 1]) continue;
    const delta = Math.abs(y - 120);
    if (delta < nearest) { nearest = delta; best = y; }
  }
  // Both halves must contain real content; empty boot frames are not a layout.
  if (best === null || !activity.slice(0, best).some(Boolean) || !activity.slice(best).some(Boolean)) return null;
  return best;
}

export function drawMobileLCD(ctx, lcd, width, height, { horizontal = true } = {}) {
  if (!lcd || lcd.length !== SIDE * SIDE) return { mode: "missing" };
  let cached = cachedSurfaces.get(ctx);
  if (!cached) {
    const source = document.createElement("canvas");
    source.width = source.height = SIDE;
    const pixels = new Uint8ClampedArray(SIDE * SIDE * 4);
    cached = { source, pixels, image: new ImageData(pixels, SIDE, SIDE),
      sourceContext: source.getContext("2d") };
    cachedSurfaces.set(ctx, cached);
  }
  const { source, pixels } = cached;
  let visible = false;
  for (let i = 0; i < lcd.length; i++) {
    const p = lcd[i], j = i * 4;
    pixels[j] = ((p >> 11) & 31) * 255 / 31;
    pixels[j + 1] = ((p >> 5) & 63) * 255 / 63;
    pixels[j + 2] = (p & 31) * 255 / 31;
    pixels[j + 3] = 255;
    if (p !== 0) visible = true;
  }
  cached.sourceContext.putImageData(cached.image, 0, 0);
  ctx.fillStyle = "#06080c";
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = false;

  function place(sx, sy, sw, sh, dx, dy, dw, dh) {
    const scale = Math.min(dw / sw, dh / sh);
    const w = sw * scale, h = sh * scale;
    ctx.drawImage(source, sx, sy, sw, sh, dx + (dw - w) / 2, dy + (dh - h) / 2, w, h);
  }
  const split = horizontal && width > height * 1.3 ? findSafeSplit(lcd) : null;
  if (split !== null) {
    // Scale both strips uniformly, with a tiny separator and no frame
    // around them. Center the complete pair in the real ultrawide viewport.
    const gap = Math.min(4, width * 0.01);
    const scale = Math.min((width - gap) / (SIDE * 2),
      height / Math.max(split, SIDE - split));
    const columnWidth = SIDE * scale;
    const left = (width - 2 * columnWidth - gap) / 2;
    const topHeight = split * scale;
    const bottomHeight = (SIDE - split) * scale;
    ctx.drawImage(source, 0, 0, SIDE, split, left,
      (height - topHeight) / 2, columnWidth, topHeight);
    ctx.drawImage(source, 0, split, SIDE, SIDE - split,
      left + columnWidth + gap, (height - bottomHeight) / 2, columnWidth, bottomHeight);
    return { mode: "horizontal", split, visible };
  }
  place(0, 0, SIDE, SIDE, 0, 0, width, height);
  return { mode: "original", visible };
}
