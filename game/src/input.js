// Keyboard and mouse for Dawncatch Ledger. The engine reads held state and
// pressed edges once per frame; clicks carry canvas coordinates for the shop.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.held = new Set();
    this.pressed = new Set();
    this.mouse = { x: 640, y: 360, down: false, clicked: null };
    this.anyGesture = false;

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      this.held.add(k);
      this.pressed.add(k);
      this.anyGesture = true;
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(k)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => { this.held.clear(); this.mouse.down = false; });

    const toCanvas = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height),
      };
    };
    canvas.addEventListener('mousemove', (e) => Object.assign(this.mouse, toCanvas(e)));
    canvas.addEventListener('mousedown', (e) => {
      Object.assign(this.mouse, toCanvas(e));
      this.mouse.down = true;
      this.mouse.clicked = { ...this.mouse };
      this.anyGesture = true;
    });
    window.addEventListener('mouseup', () => { this.mouse.down = false; });
  }

  isHeld(...keys) {
    return keys.some((k) => this.held.has(k));
  }

  wasPressed(...keys) {
    return keys.some((k) => this.pressed.has(k));
  }

  // The one action button: SPACE or mouse hold casts, hooks and reels.
  actionHeld() {
    return this.held.has(' ') || this.mouse.down;
  }

  actionPressed() {
    return this.pressed.has(' ') || this.mouse.clicked !== null;
  }

  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = null;
  }
}
