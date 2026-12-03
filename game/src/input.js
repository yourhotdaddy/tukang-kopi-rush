// Keyboard and pointer input. One-shot presses are queued as named actions and taken
// once by the loop, so a press between two frames is never lost and never counted
// twice. Clicks arrive already converted to logical playfield coordinates; which
// button or customer they hit is the loop's business (it owns the layout).

export const ACT_START = 'start'; // enter / click on title & game over screens
export const ACT_SERVE = 'serve';
export const ACT_TRASH = 'trash';
export const ACT_SMILE = 'smile';
export const ACT_PAUSE = 'pause';
export const ACT_MUTE = 'mute';
export const ACT_ADD = 'add'; // carries .index (0..4)
export const ACT_SELECT = 'select'; // carries .index (customer slot)

const KEY_ACTIONS = {
  Space: ACT_SERVE,
  Enter: ACT_SERVE,
  KeyX: ACT_TRASH,
  KeyQ: ACT_SMILE,
  KeyP: ACT_PAUSE,
  Escape: ACT_PAUSE,
  KeyM: ACT_MUTE,
};

export function createInput(canvas, toLogical) {
  const queue = [];
  const clicks = [];

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code.startsWith('Digit')) {
      const n = Number.parseInt(event.code.slice(5), 10);
      if (n >= 1 && n <= 6) {
        queue.push({ type: ACT_ADD, index: n - 1 });
        event.preventDefault();
        return;
      }
    }
    const type = KEY_ACTIONS[event.code];
    if (type) {
      queue.push({ type });
      event.preventDefault();
    }
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(event.clientX, event.clientY);
    clicks.push(point);
  });

  return {
    /** All queued key actions since the last call. */
    takeActions() {
      return queue.splice(0, queue.length);
    },
    /** All clicks (logical coordinates) since the last call. */
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
  };
}
