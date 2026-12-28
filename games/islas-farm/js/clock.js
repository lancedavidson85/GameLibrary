/* The day clock. t runs from 0 at sunrise to 1 at bedtime, over about eight minutes. */
export const DAY_SECONDS = 480, DUSK = .62, SLEEPY = .64, NIGHT = .85;
const RUSH = 8;

export class Clock {
  constructor() {
    this.day = 1;
    this.t = 0;
    /* Once the daytime jobs are done, evening comes sooner rather than leaving Isla waiting. */
    this.rush = false;
  }

  get dusk() { return this.t >= DUSK; }
  get dark() { return this.t >= NIGHT; }
  get sleepy() { return this.t >= SLEEPY; }
  get phase() { return this.t < .14 ? "Morning" : this.t < .42 ? "Daytime" : this.t < DUSK ? "Afternoon" : this.t < NIGHT ? "Evening" : "Night"; }

  /* Real seconds left until dark, at the normal pace. */
  get untilDark() { return Math.max(0, (NIGHT - this.t) * DAY_SECONDS); }

  tick(dt) {
    const pace = this.rush && this.t < DUSK ? RUSH : 1;
    this.t = Math.min(1, this.t + dt * pace / DAY_SECONDS);
  }

  morning(day) {
    this.day = day;
    this.t = 0;
    this.rush = false;
  }
}
