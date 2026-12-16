# OpenWorld Map

The map layer shared by the [OpenWorld](https://openworld.observer) viewer and editor: moving a plan by hand, and drawing its ground. The geometry of the cells themselves, square or hex, is in [openworld-core](https://github.com/openworld-format/core) (`DMShape.grid`).

```bash
npm install openworld-map
```

## Moving a plan by hand

```js
import { gestures } from "openworld-map";

const g = gestures(planElement, {
  pan: (dx, dy) => { /* the pointer moved dx, dy pixels: move the view */ },
  zoom: (f, at) => { /* zoom by f about the client point at {x, y} */ },
  canStart: (ev) => !ev.target.closest("button"), // optional: what a press may not drag
});
// g.moving: a drag or a pinch is under way; g.destroy() removes the listeners
```

A press that moves more than 5 pixels is a drag, and the click that ends it is swallowed. Two fingers pan and zoom together. The wheel zooms (faster with ctrl, as a trackpad pinch sends it). While a drag or a pinch is under way, the element has class `panning`.

`zoomAbout(view, f, at, base)` does the arithmetic for a view kept as `{ zoom, pan }`, with the pan in plan units from the centre of the frame: what is under the point stays under it.

## Drawing the ground

```js
import { groundPaths, groundPatterns } from "openworld-map";
import "openworld-map/css";

// once in the page
svgDefs.innerHTML = groundPatterns();
// for some cells of one kind of ground; kind is what the world declares of it (OWF 0.11), if anything
paths.push(...groundPaths("forest", d));
paths.push(...groundPaths("bracken", d, { kind: { declared: true, color: "#557744", moves: "difficult" } }));
```

The styles apply inside an element with class `owm`; their colours are custom properties (`--g-forest`, `--c-shallow`, `--c-hatch`…) that can be set again on it.

## Licence

MIT
