// The ground of a plan (SPEC §7.6, §8.8): a wash of colour for the built-in kinds of ground and
// for a world's own kinds with a colour, then how the ground moves: hatched where it is difficult,
// blue where one wades or swims, cross-hatched where no one gets through. Styled by map.css.

export const GROUNDS = new Set(["grassland", "farmland", "heath", "scrub", "forest", "hills", "mountains", "marsh", "desert", "snow", "water", "paved"]);
export const TERRAIN_KINDS = new Set(["difficult", "shallow-water", "deep-water", "impassable"]);
const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const WATER = { wade: "shallow-water", swim: "deep-water" };

/**
 * The SVG paths that draw some cells of one kind of ground.
 * @param {string} key  the kind's key ("road", "forest", "difficult", a world's own…)
 * @param {string} d  the cells' path data
 * @param {object} [o]
 * @param {{declared?: boolean, color?: string, moves?: string}|null} [o.kind]  what the world says
 *   of the kind (from OWF 0.11), if anything
 * @param {boolean} [o.asGround]  the place's ground rather than a cell's terrain: a terrain kind
 *   named as ground does not change how it moves
 * @returns {string[]}
 */
export function groundPaths(key, d, { kind = null, asGround = false } = {}) {
  if (key === "road") return [`<path class="c-t c-t-road" d="${d}"/>`];
  const out = [];
  if (kind?.declared && HEX_COLOR.test(kind.color || "")) out.push(`<path class="c-g c-g-own" style="fill:${kind.color}" d="${d}"/>`);
  else if (GROUNDS.has(key)) out.push(`<path class="c-g c-g-${key}" d="${d}"/>`);
  else if (TERRAIN_KINDS.has(key) && key !== "difficult" && key !== "impassable") return [`<path class="c-t c-t-${key}" d="${d}"/>`];
  const moves = kind ? kind.moves : TERRAIN_KINDS.has(key) && !asGround ? { difficult: "difficult", impassable: "impassable" }[key] : null;
  const ownLook = kind?.declared || !GROUNDS.has(key); // a declared or terrain kind with no colour of its own is drawn by how it moves
  if (moves === "difficult" || moves === "impassable") out.push(`<path class="c-t c-t-${moves}" d="${d}"/>`);
  else if (WATER[moves] && ownLook && !out.length) out.push(`<path class="c-t c-t-${WATER[moves]}" d="${d}"/>`);
  return out;
}

/**
 * The hatching patterns, to put once in an <svg><defs> of the page. map.css finds them as
 * "owm-hatch" and "owm-cross"; a tool whose plans use other units names its own (id "owe" gives
 * "owe-hatch"…) and sets --owm-hatch: url(#owe-hatch) and --owm-cross on its root.
 * @param {number} [size=3]  the spacing of the lines, in the plan's own units
 * @param {string} [id="owm"]
 */
export function groundPatterns(size = 3, id = "owm") {
  const s = +size;
  return `<pattern id="${id}-hatch" patternUnits="userSpaceOnUse" width="${s}" height="${s}" patternTransform="rotate(45)"><rect width="${s}" height="${s}" class="hatch-bg"/><path d="M0 0V${s}" class="hatch-line"/></pattern>`
    + `<pattern id="${id}-cross" patternUnits="userSpaceOnUse" width="${s}" height="${s}" patternTransform="rotate(45)"><rect width="${s}" height="${s}" class="cross-bg"/><path d="M0 0V${s}M0 0H${s}" class="cross-line"/></pattern>`;
}
