// Keyboard and mouse, read as one state: where the pointer is, whether the
// reel button is held, and which keys were just pressed this frame.
export function createInput(canvas) {
  const state = {
    mouseX: 640, mouseY: 360, mouseDown: false,
    clicked: false, clickX: 0, clickY: 0,
    pressed: new Set(), held: new Set(),
  };
  function toLocal(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }
  canvas.addEventListener('pointermove', (event) => {
    const p = toLocal(event);
    state.mouseX = p.x; state.mouseY = p.y;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLocal(event);
    state.mouseX = p.x; state.mouseY = p.y;
    state.mouseDown = true;
    state.clicked = true; state.clickX = p.x; state.clickY = p.y;
  });
  window.addEventListener('pointerup', () => { state.mouseDown = false; });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    state.pressed.add(event.code);
    state.held.add(event.code);
  });
  window.addEventListener('keyup', (event) => { state.held.delete(event.code); });
  window.addEventListener('blur', () => { state.held.clear(); state.mouseDown = false; });
  return {
    state,
    // True while the player holds the reel: mouse down or Space held.
    reeling() { return state.mouseDown || state.held.has('Space'); },
    endFrame() { state.clicked = false; state.pressed.clear(); },
  };
}

// A point-in-rect hit test used by buttons.
export function hit(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
