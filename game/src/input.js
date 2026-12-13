export function attachInput(canvas, handlers) {
  const state = { down: false, x: 0, y: 0, keys: new Set() };
  function pos(e) {
    const r = canvas.getBoundingClientRect();
    const cx = (e.touches ? e.touches[0].clientX : e.clientX);
    const cy = (e.touches ? e.touches[0].clientY : e.clientY);
    return { x: (cx - r.left) * (canvas.width / r.width), y: (cy - r.top) * (canvas.height / r.height) };
  }
  canvas.addEventListener("pointerdown", e => { const p = pos(e); state.down = true; state.x = p.x; state.y = p.y; handlers.onDown(p.x, p.y); });
  window.addEventListener("pointerup", e => { if (state.down) { state.down = false; handlers.onUp(state.x, state.y); } });
  canvas.addEventListener("pointermove", e => { const p = pos(e); state.x = p.x; state.y = p.y; });
  window.addEventListener("keydown", e => {
    if (["Space", "ArrowUp", "ArrowDown"].includes(e.code)) e.preventDefault();
    if (!state.keys.has(e.code)) handlers.onKey(e.code, true);
    state.keys.add(e.code);
  });
  window.addEventListener("keyup", e => { state.keys.delete(e.code); handlers.onKey(e.code, false); });
  return state;
}
export function hit(x, y, r) { return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
