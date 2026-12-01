// Keyboard + mouse input. Arrow keys / WASD steer, Space or click fires.
export function createInput(canvas) {
  const keys = new Set();
  const input = {
    keys,
    aim: null, // {x, y} in screen pixels, or null
    firePressed: false,
    restartPressed: false,
    mutePressed: false,
  };
  addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    keys.add(e.key.toLowerCase());
    if (e.key === ' ') input.firePressed = true;
    if (e.key.toLowerCase() === 'r') input.restartPressed = true;
    if (e.key.toLowerCase() === 'm') input.mutePressed = true;
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.aim = { x: e.clientX - r.left, y: e.clientY - r.top };
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.aim = { x: e.clientX - r.left, y: e.clientY - r.top };
    input.firePressed = true;
  });
  input.consumeFire = () => { const f = input.firePressed; input.firePressed = false; return f; };
  input.consumeRestart = () => { const f = input.restartPressed; input.restartPressed = false; return f; };
  input.consumeMute = () => { const f = input.mutePressed; input.mutePressed = false; return f; };
  return input;
}
