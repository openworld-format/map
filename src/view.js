// A plan's view: how far it is zoomed and where it is panned, kept within bounds. The plan's own
// code draws it; this only does the arithmetic of zooming about a point.

/**
 * Zoom about a point so that what is under it stays under it.
 * @param {{zoom: number, pan: [number, number]}} v  pan in plan units, from the centre of the frame
 * @param {number} f  factor
 * @param {{x: number, y: number}} at  the point, in pixels from the centre of the frame
 * @param {number} base  pixels per plan unit at zoom 1
 * @param {[number, number]} [range=[0.25, 8]]  the zoom's bounds
 * @returns {{zoom: number, pan: [number, number]}}
 */
export function zoomAbout(v, f, at, base, [min, max] = [0.25, 8]) {
  const zoom = Math.max(min, Math.min(max, v.zoom * f));
  const s0 = base * v.zoom, s1 = base * zoom;
  return { zoom, pan: [v.pan[0] + at.x / s0 - at.x / s1, v.pan[1] + at.y / s0 - at.y / s1] };
}
