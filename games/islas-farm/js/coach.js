/* Short tips for the first day. Each one waits until Isla has done it, then the next one shows. */
import { tap } from "./input.js";

const $ = id => document.getElementById(id);

export class Coach {
  /* steps: [{ text: { keys, touch }, done(), wait?() }]. wait() holds a tip back until it is the right time. */
  constructor(steps, onFinish) {
    this.steps = steps;
    this.at = 0;
    this.time = 0;
    this.onFinish = onFinish;
    this.off = false;
    tap($("coachSkip"), () => this.finish());
  }

  finish() {
    this.off = true;
    $("coach").hidden = true;
    this.onFinish?.();
  }

  /* Picks up from a saved step. */
  resume(at, off) {
    this.at = at || 0;
    this.off = !!off || this.at >= this.steps.length;
    $("coach").hidden = true;
  }

  tick(dt, touch) {
    if (this.off) return;
    const step = this.steps[this.at];
    if (!step) { this.finish(); return; }
    this.time += dt;
    if (step.done()) {
      this.at++;
      this.time = 0;
      $("coach").hidden = true;
      return;
    }
    /* A short pause between tips, and some wait for the evening. */
    const show = this.time > .8 && !step.wait?.();
    $("coach").hidden = !show;
    if (!show) return;
    const text = touch ? step.text.touch || step.text.keys : step.text.keys;
    if (this.shown !== text) { this.shown = text; $("coachText").innerHTML = text; }
    $("coachStep").textContent = `Tip ${this.at + 1} of ${this.steps.length}`;
  }
}
