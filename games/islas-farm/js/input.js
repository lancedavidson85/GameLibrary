/* Keyboard, mouse and touch, boiled down to: where to walk, how far to look, and whether to jump or use something. */
const MOVES = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const $ = id => document.getElementById(id);

/* Phones hold back "click" while another finger is down, so answer the moment a finger lands. Keyboard presses still come through click. */
export function tap(button, act) {
  button.addEventListener("pointerdown", e => {
    if (e.button > 0) return;
    e.preventDefault();
    act();
  });
  button.addEventListener("click", e => { if (e.detail === 0) act(); });
}

export class Input {
  constructor(view, { onUse, onJump, onHelp, onPause, onSound, onTool, onSeed }) {
    this.view = view;
    this.keys = new Set();
    this.lookX = this.lookY = this.zoom = 0;
    this.sinceLook = 9;
    this.stick = { id: null, x: 0, y: 0 };
    this.looker = null;
    this.active = this.touch = false;

    addEventListener("keydown", e => {
      if (!this.active || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === "KeyP" || e.code === "Escape") { onPause(); return; }
      if (MOVES[e.code] || e.code === "Space") e.preventDefault();
      if (e.code === "KeyE" && !e.repeat) onUse();
      if (e.code === "Space" && !e.repeat) onJump();
      if (e.code === "KeyH" && !e.repeat) onHelp();
      if (e.code === "KeyM" && !e.repeat) onSound?.();
      if (e.code === "KeyT" && !e.repeat) onTool?.();
      if (e.code === "KeyQ" && !e.repeat) onSeed?.();
      this.keys.add(e.code);
    });
    addEventListener("keyup", e => this.keys.delete(e.code));
    addEventListener("blur", () => this.release());
    document.addEventListener("pointerlockchange", () => { if (!document.pointerLockElement && this.active) onPause(); });

    view.addEventListener("pointerdown", e => this.press(e));
    view.addEventListener("pointermove", e => this.drag(e));
    for (const end of ["pointerup", "pointercancel"]) view.addEventListener(end, e => this.lift(e));
    view.addEventListener("wheel", e => {
      if (!this.active) return;
      e.preventDefault();
      this.zoom += Math.sign(e.deltaY);
    }, { passive: false });
    view.addEventListener("contextmenu", e => e.preventDefault());

    tap($("useBtn"), onUse);
    tap($("prompt"), onUse);
    tap($("jumpBtn"), onJump);
    /* Stop double taps and pinches from zooming the page during play. */
    let lastTap = 0;
    document.addEventListener("touchend", e => {
      const now = e.timeStamp;
      if (now - lastTap < 350 && !e.target.closest(".sheet")) e.preventDefault();
      lastTap = now;
    }, { passive: false });
    for (const g of ["gesturestart", "gesturechange", "dblclick"]) document.addEventListener(g, e => e.preventDefault(), { passive: false });
    if (matchMedia("(pointer: coarse)").matches) this.useTouch();
    addEventListener("pointerdown", e => { if (e.pointerType === "touch") this.useTouch(); }, { capture: true });
  }

  useTouch() {
    if (this.touch) return;
    this.touch = true;
    document.body.classList.add("by-touch");
    $("touch").hidden = !this.active;
  }

  /* Some browsers refuse to capture the mouse. Dragging still works, so that is fine. */
  capture() {
    if (this.touch || !this.view.requestPointerLock) return;
    try { this.view.requestPointerLock()?.catch?.(() => {}); } catch { /* dragging still works */ }
  }

  start() {
    this.active = true;
    $("touch").hidden = !this.touch;
    this.capture();
    this.view.focus({ preventScroll: true });
  }

  stop() {
    this.active = false;
    $("touch").hidden = true;
    this.release();
    if (document.pointerLockElement) document.exitPointerLock();
  }

  release() {
    this.keys.clear();
    this.looker = null;
    this.centre();
  }

  centre() {
    this.stick.id = null;
    this.stick.x = this.stick.y = 0;
    $("knob").style.transform = "";
  }

  press(e) {
    if (!this.active) return;
    if (e.pointerType !== "touch") {
      if (!document.pointerLockElement) this.capture();
      this.looker = { id: e.pointerId, x: e.clientX, y: e.clientY };
      return;
    }
    try { this.view.setPointerCapture(e.pointerId); } catch { /* finger already lifted */ }
    if (e.clientX < innerWidth * .45 && this.stick.id === null) {
      this.stick.id = e.pointerId;
      this.tilt(e);
    } else if (!this.looker) this.looker = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }

  drag(e) {
    if (!this.active) return;
    if (e.pointerId === this.stick.id) { this.tilt(e); return; }
    if (document.pointerLockElement) { this.look(e.movementX, e.movementY, .0024); return; }
    if (this.looker?.id !== e.pointerId) return;
    this.look(e.clientX - this.looker.x, e.clientY - this.looker.y, .0055);
    this.looker.x = e.clientX;
    this.looker.y = e.clientY;
  }

  lift(e) {
    if (e.pointerId === this.stick.id) this.centre();
    if (this.looker?.id === e.pointerId) this.looker = null;
  }

  look(dx, dy, rate) {
    const cap = v => Math.max(-150, Math.min(150, v));
    this.lookX += cap(dx) * rate;
    this.lookY += cap(dy) * rate;
    this.sinceLook = 0;
  }

  tilt(e) {
    const r = $("stick").getBoundingClientRect(), max = r.width / 2;
    let x = (e.clientX - r.left - max) / max, y = (e.clientY - r.top - max) / max;
    const d = Math.hypot(x, y);
    if (d > 1) { x /= d; y /= d; }
    $("knob").style.transform = `translate(${x * max * .6}px, ${y * max * .6}px)`;
    this.stick.x = d < .18 ? 0 : x;
    this.stick.y = d < .18 ? 0 : y;
  }

  /* x is right, y is towards the camera. The length is never more than 1. */
  walk() {
    let { x, y } = this.stick;
    for (const k of this.keys) if (MOVES[k]) { x += MOVES[k][0]; y += MOVES[k][1]; }
    const d = Math.hypot(x, y);
    return d > 1 ? { x: x / d, y: y / d } : { x, y };
  }

  takeLook(dt) {
    this.sinceLook += dt;
    const out = { x: this.lookX, y: this.lookY, zoom: this.zoom };
    this.lookX = this.lookY = this.zoom = 0;
    return out;
  }
}
