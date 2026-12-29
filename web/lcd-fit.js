// Android LCD layout uses the real WebView aspect ratio after native insets.
// Original is the largest possible square. Adaptive fills the viewport;
// the compositor, not CSS, decides how to fit firmware pixels without distortion.
export function computeLCDSize(viewportWidth, viewportHeight, { original = false } = {}) {
  const width = Math.max(1, Math.floor(Number(viewportWidth)) || 1);
  const height = Math.max(1, Math.floor(Number(viewportHeight)) || 1);
  if (!original) return { width, height };
  const side = Math.min(width, height);
  return { width: side, height: side };
}

// Bound the raster allocation independently of the CSS layout, keeping the
// true aspect ratio on ultrawide phones and avoiding giant HiDPI canvases.
export function computeLCDRaster(width, height, { original = false } = {}) {
  if (original) return { width: 240, height: 240 };
  const scale = Math.min(1, 1280 / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)) };
}
