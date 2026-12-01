// Starlight Salvage — keyboard + mouse input. One clear job: read controls.
export function createInput(canvas) {
  const keys = new Set();
  const input = {
    keys, mouseX: null, mouseY: null, mouseDown: false,
    firing: false, paused: false, muted: false,
    restartPressed: false, startPressed: false,
    anyKeyPressed: false,
  };
  const moveKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's', 'A', 'D', 'W', 'S'];

  window.addEventListener('keydown', (event) => {
    if (moveKeys.includes(event.key)) event.preventDefault();
    if (event.key === ' ') event.preventDefault();
    if (!event.repeat) {
      input.anyKeyPressed = true;
      if (event.key === 'p' || event.key === 'P') input.paused = !input.paused;
      if (event.key === 'm' || event.key === 'M') input.muted = !input.muted;
      if (event.key === 'r' || event.key === 'R') input.restartPressed = true;
      if (event.key === 'Enter' || event.key === ' ') input.startPressed = true;
    }
    keys.add(event.key);
    input.firing = keys.has(' ') || input.mouseDown;
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.key);
    input.firing = keys.has(' ') || input.mouseDown;
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  });
  canvas.addEventListener('mousedown', (event) => {
    event.preventDefault();
    input.mouseDown = true;
    input.firing = true;
    input.startPressed = true;
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  });
  window.addEventListener('mouseup', () => {
    input.mouseDown = false;
    input.firing = keys.has(' ');
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  return input;
}

export function moveDirection(input) {
  let x = 0; let y = 0;
  if (input.keys.has('ArrowLeft') || input.keys.has('a') || input.keys.has('A')) x -= 1;
  if (input.keys.has('ArrowRight') || input.keys.has('d') || input.keys.has('D')) x += 1;
  if (input.keys.has('ArrowUp') || input.keys.has('w') || input.keys.has('W')) y -= 1;
  if (input.keys.has('ArrowDown') || input.keys.has('s') || input.keys.has('S')) y += 1;
  return { x, y };
}
