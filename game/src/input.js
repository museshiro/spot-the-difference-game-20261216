// input.js — mouse + keyboard plumbing for the canvas.
// Pointer events are converted into the game's fixed 1280x800 view space;
// the keyboard drives a crosshair that can guess without a mouse at all.
import { VIEW, PANEL } from './config.js';

export function toViewCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

/** Which panel (0 left, 1 right) a view point falls in, with panel-local xy. */
export function panelAt(x, y) {
  for (const [side, px] of [[0, PANEL.leftX], [1, PANEL.rightX]]) {
    if (x >= px && x <= px + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h) {
      return { side, x: x - px, y: y - PANEL.y };
    }
  }
  return null;
}

export class Crosshair {
  constructor() {
    this.side = 0; this.x = PANEL.w / 2; this.y = PANEL.h / 2; this.visible = false;
  }
  move(dx, dy) {
    this.visible = true;
    this.x = Math.max(8, Math.min(PANEL.w - 8, this.x + dx));
    this.y = Math.max(8, Math.min(PANEL.h - 8, this.y + dy));
  }
  switchSide() { this.visible = true; this.side = this.side ? 0 : 1; }
  viewPoint() {
    return { x: (this.side ? PANEL.rightX : PANEL.leftX) + this.x, y: PANEL.y + this.y };
  }
}

/**
 * Wire DOM events to game callbacks:
 * onPointer(x, y), onHover(x, y), onKey(action) where action is one of
 * 'guess' | 'hint' | 'pause' | 'restart' | 'mute' | 'menu' | 'switch' |
 * 'move:dx,dy' | 'level:n' | 'confirm'.
 */
export function attachInput(canvas, { onPointer, onHover, onKey }) {
  canvas.addEventListener('pointerdown', (event) => {
    canvas.focus();
    const p = toViewCoords(canvas, event);
    onPointer(p.x, p.y);
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = toViewCoords(canvas, event);
    onHover(p.x, p.y);
  });
  canvas.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 44 : 15;
    const moves = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
      a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step],
    };
    let action = null;
    if (moves[event.key]) action = `move:${moves[event.key][0]},${moves[event.key][1]}`;
    else if (event.key === 'Enter' || event.key === ' ') action = 'guess';
    else if (event.key === 'Tab') action = 'switch';
    else if (event.key === 'h' || event.key === 'H') action = 'hint';
    else if (event.key === 'p' || event.key === 'P') action = 'pause';
    else if (event.key === 'r' || event.key === 'R') action = 'restart';
    else if (event.key === 'm' || event.key === 'M') action = 'mute';
    else if (event.key === 'Escape') action = 'menu';
    else if (/^[1-5]$/.test(event.key)) action = `level:${event.key}`;
    if (action) { event.preventDefault(); onKey(action); }
  });
}
