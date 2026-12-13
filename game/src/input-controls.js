// Keyboard + mouse input, translated into game coordinates (1280×480)
// regardless of how large the canvas is scaled on screen.
import { VIEW_W, VIEW_H } from './game-state.js';

export function attachInput(canvas, handlers) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * VIEW_W,
      y: (event.clientY - rect.top) / rect.height * VIEW_H,
    };
  };
  canvas.addEventListener('pointermove', (e) => handlers.onAim(toGame(e)));
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    handlers.onPress(toGame(e));
  });
  canvas.addEventListener('pointerup', (e) => handlers.onRelease(toGame(e)));
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Space') e.preventDefault();
    handlers.onKey(e.key.toLowerCase(), true);
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') e.preventDefault();
    handlers.onKey(e.key.toLowerCase(), false);
  });
}
