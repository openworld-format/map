import test from "node:test";
import assert from "node:assert/strict";
import { groundPaths, groundPatterns, zoomAbout } from "../src/index.js";

test("ground: built-in kinds, terrain, a world's own", () => {
  assert.deepEqual(groundPaths("road", "M0"), ['<path class="c-t c-t-road" d="M0"/>']);
  assert.deepEqual(groundPaths("forest", "M0"), ['<path class="c-g c-g-forest" d="M0"/>']);
  assert.deepEqual(groundPaths("difficult", "M0"), ['<path class="c-t c-t-difficult" d="M0"/>']);
  assert.deepEqual(groundPaths("difficult", "M0", { asGround: true }), []);
  assert.deepEqual(groundPaths("deep-water", "M0"), ['<path class="c-t c-t-deep-water" d="M0"/>']);
  // a declared kind: its colour, then how it moves
  assert.deepEqual(groundPaths("bracken", "M0", { kind: { declared: true, color: "#557744", moves: "difficult" } }),
    ['<path class="c-g c-g-own" style="fill:#557744" d="M0"/>', '<path class="c-t c-t-difficult" d="M0"/>']);
  // with no colour, water is drawn as water; with one, its colour says it
  assert.deepEqual(groundPaths("mere", "M0", { kind: { declared: true, moves: "swim" } }), ['<path class="c-t c-t-deep-water" d="M0"/>']);
  assert.equal(groundPaths("mere", "M0", { kind: { declared: true, color: "#225588", moves: "swim" } }).length, 1);
  // a colour that is not one is not written
  assert.deepEqual(groundPaths("odd", "M0", { kind: { declared: true, color: "red;x" } }), []);
});

test("patterns are named by the tool", () => {
  assert.match(groundPatterns(), /id="owm-hatch".*id="owm-cross"/);
  assert.match(groundPatterns(6, "owe"), /id="owe-hatch" patternUnits="userSpaceOnUse" width="6"/);
});

test("zooming about a point keeps it under the pointer", () => {
  const v = { zoom: 1, pan: [10, 4] }, at = { x: 120, y: -60 }, base = 20;
  const under = (w) => [w.pan[0] + at.x / (base * w.zoom), w.pan[1] + at.y / (base * w.zoom)];
  const w = zoomAbout(v, 2, at, base);
  assert.equal(w.zoom, 2);
  under(w).forEach((c, i) => assert.ok(Math.abs(c - under(v)[i]) < 1e-9));
  assert.equal(zoomAbout(v, 100, at, base).zoom, 8);
});
