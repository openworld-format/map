// How a plan is moved by hand: drag to pan, the wheel or two fingers to zoom about a point.
// The plan's own code keeps the view (a scale and a pan, a scroll position…); gestures only say
// how much the pointer moved, in screen pixels, and by what factor to zoom about which point.

/**
 * @param {Element} el  the element the plan is drawn in; gestures start on it
 * @param {object} o
 * @param {(ev: PointerEvent) => boolean} [o.canStart]  whether a press, or a finger, may move the
 *   plan (say no on a button drawn over it, or while a tool uses the drag for itself)
 * @param {(dx: number, dy: number, ev: PointerEvent) => void} o.pan  the pointer moved by dx, dy since the last call
 * @param {(f: number, at: {x: number, y: number}) => void} o.zoom  zoom by f about the client point at
 * @param {() => void} [o.start]  a drag or a pinch begins to move the plan
 * @param {() => void} [o.end]  it stops
 * @param {number} [o.threshold=5]  pixels a press moves before it is a drag rather than a click
 * @param {boolean | ((ev: WheelEvent) => boolean)} [o.wheel=true]  the wheel zooms (with ctrl, as a
 *   trackpad pinch sends it, faster); a function says for each turn of it whether it does
 * @returns {{ destroy(): void, readonly moving: boolean }}
 */
export function gestures(el, o) {
  const threshold = o.threshold ?? 5;
  const fingers = new Map(); // touches on the plan: pointerId -> [x, y]
  let drag = null, pinch = null, noClick = false;
  const off = [];
  const on = (t, type, fn, opts) => { t.addEventListener(type, fn, opts); off.push(() => t.removeEventListener(type, fn, opts)); };
  const pinchOf = () => { const [[ax, ay], [bx, by]] = [...fingers.values()]; return { x: (ax + bx) / 2, y: (ay + by) / 2, d: Math.max(1, Math.hypot(ax - bx, ay - by)) }; };
  const swallowClick = () => { noClick = true; setTimeout(() => (noClick = false), 0); };
  const begin = () => { el.classList.add("panning"); o.start?.(); };
  const stop = () => { el.classList.remove("panning"); o.end?.(); };

  on(el, "pointerdown", (ev) => {
    if (o.canStart && !o.canStart(ev)) return;
    if (ev.pointerType === "touch") {
      fingers.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (fingers.size === 2) { if (drag?.moved) stop(); drag = null; pinch = pinchOf(); begin(); return; }
      if (fingers.size > 2) return;
    }
    if (ev.button !== 0) return;
    drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, moved: false };
  });
  on(window, "pointermove", (ev) => {
    if (fingers.has(ev.pointerId)) fingers.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (pinch) {
      if (!fingers.has(ev.pointerId) || fingers.size !== 2) return;
      const now = pinchOf();
      o.pan(now.x - pinch.x, now.y - pinch.y, ev);
      o.zoom(now.d / pinch.d, now);
      pinch = now;
      return;
    }
    if (!drag || ev.pointerId !== drag.id) return;
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < threshold) return;
      drag.moved = true;
      begin();
    }
    drag.x = ev.clientX; drag.y = ev.clientY;
    o.pan(dx, dy, ev);
  });
  const up = (ev) => {
    fingers.delete(ev.pointerId);
    if (pinch && fingers.size < 2) { pinch = null; swallowClick(); stop(); }
    if (!drag || ev.pointerId !== drag.id) return;
    if (drag.moved) { swallowClick(); stop(); }
    drag = null;
  };
  on(window, "pointerup", up);
  on(window, "pointercancel", up);
  // a drag is not a click
  on(el, "click", (ev) => { if (noClick) { noClick = false; ev.stopPropagation(); ev.preventDefault(); } }, { capture: true });
  if (o.wheel !== false) on(el, "wheel", (ev) => {
    if (typeof o.wheel === "function" && !o.wheel(ev)) return;
    ev.preventDefault();
    const dy = ev.deltaY * (ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? 400 : 1);
    o.zoom(Math.exp(-dy * (ev.ctrlKey ? 0.01 : 0.0015)), { x: ev.clientX, y: ev.clientY });
  }, { passive: false });

  return {
    destroy() { off.splice(0).forEach((f) => f()); },
    get moving() { return !!(drag?.moved || pinch); },
  };
}
