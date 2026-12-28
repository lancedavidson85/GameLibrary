/* Every sound is made here in code with WebAudio, so there are no sound files to download. */
const MUTE_KEY = "islas-farm-muted";

export class Sound {
  constructor() {
    this.ctx = null;
    try { this.muted = localStorage.getItem(MUTE_KEY) === "1"; } catch { this.muted = false; }
  }

  /* Browsers only allow sound after a click or tap, so this runs from the Play button. */
  start() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : .7;
    this.master.connect(ctx.destination);
    const len = ctx.sampleRate;
    this.hiss = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.hiss.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  setMuted(m) {
    this.muted = m;
    try { localStorage.setItem(MUTE_KEY, m ? "1" : "0"); } catch { /* private browsing */ }
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : .7, this.ctx.currentTime, .05);
  }

  get on() { return this.ctx && !this.muted && this.ctx.state === "running"; }

  /* A note that slides from f to to, through an optional filter, with an optional wobble. */
  tone(f, dur, { type = "sine", vol = .25, to = f, at = 0, attack = .015, filter, q = 1, wobble = 0, rate = 6, out } = {}) {
    const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    if (wobble) {
      const lfo = c.createOscillator(), depth = c.createGain();
      lfo.frequency.value = rate;
      depth.gain.value = wobble;
      lfo.connect(depth).connect(o.frequency);
      lfo.start(t);
      lfo.stop(t + dur + .05);
    }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    let node = o;
    if (filter) {
      const fl = c.createBiquadFilter();
      fl.type = filter[0];
      fl.frequency.value = filter[1];
      fl.Q.value = q;
      node = node.connect(fl);
    }
    node.connect(g).connect(out || this.master);
    o.start(t);
    o.stop(t + dur + .05);
  }

  noise(dur, { vol = .2, at = 0, filter = ["lowpass", 1200], q = 1, attack = .005, out } = {}) {
    const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.hiss;
    fl.type = filter[0];
    fl.frequency.value = filter[1];
    fl.Q.value = q;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(fl).connect(g).connect(out || this.master);
    s.start(t, Math.random() * .5);
    s.stop(t + dur + .05);
  }

  /* vol scales the whole sound, for animals further away. */
  play(name, vol = 1) {
    if (!this.on || vol < .03) return;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    g.connect(this.master);
    const o = { out: g }, T = (f, d, x = {}) => this.tone(f, d, { ...o, ...x }), N = (d, x = {}) => this.noise(d, { ...o, ...x });
    switch (name) {
      case "cow": T(150, 1.2, { type: "sawtooth", to: 112, vol: .22, attack: .12, filter: ["lowpass", 520], wobble: 3, rate: 5 }); break;
      case "horse":
        T(620, .75, { type: "sawtooth", to: 430, vol: .12, attack: .04, filter: ["bandpass", 1300], q: 2, wobble: 70, rate: 16 });
        N(.3, { vol: .08, at: .7, filter: ["lowpass", 500] });
        break;
      case "sheep": T(370, .7, { type: "sawtooth", to: 340, vol: .14, attack: .05, filter: ["bandpass", 1000], q: 2, wobble: 28, rate: 8 }); break;
      case "pig":
        for (let i = 0; i < 2; i++) T(190, .16, { type: "square", to: 120, vol: .1, at: i * .22, filter: ["lowpass", 480] });
        break;
      case "chicken":
        for (let i = 0; i < 3; i++) T(760, .08, { type: "triangle", to: 520, vol: .14, at: i * .12 + (i === 2 ? .1 : 0) });
        break;
      case "duck":
        for (let i = 0; i < 2; i++) T(430, .17, { type: "sawtooth", to: 330, vol: .12, at: i * .24, filter: ["bandpass", 1150], q: 4 });
        break;
      case "cat": N(1.4, { vol: .18, filter: ["lowpass", 180], attack: .2 }); T(30, 1.3, { type: "square", vol: .05, filter: ["lowpass", 160] }); break;
      case "pick": T(480, .1, { to: 900, vol: .2 }); break;
      case "drop": T(700, .1, { to: 380, vol: .16 }); break;
      case "munch": for (let i = 0; i < 4; i++) N(.07, { vol: .22, at: i * .14, filter: ["bandpass", 1500], q: 1.5 }); break;
      case "pump": for (let i = 0; i < 2; i++) T(140, .25, { type: "triangle", to: 90, vol: .16, at: i * .32 }); N(.6, { vol: .12, at: .5, filter: ["highpass", 1600] }); break;
      case "splash": N(.5, { vol: .22, filter: ["highpass", 900], attack: .01 }); T(600, .2, { to: 250, vol: .05 }); break;
      case "gate": T(95, .38, { type: "sawtooth", to: 150, vol: .07, filter: ["bandpass", 700], q: 6 }); T(240, .1, { type: "square", to: 110, vol: .07, at: .34, filter: ["lowpass", 500] }); break;
      case "jump": T(260, .2, { to: 520, vol: .12 }); break;
      case "door": T(110, .15, { type: "triangle", to: 60, vol: .25 }); T(110, .15, { type: "triangle", to: 60, vol: .2, at: .2 }); break;
      case "chime": [784, 988, 1319].forEach((f, i) => T(f, .5, { type: "triangle", vol: .12, at: i * .09 })); break;
      case "star": [1047, 1568].forEach((f, i) => T(f, .7, { type: "triangle", vol: .13, at: i * .1 })); break;
      case "lullaby": [523, 659, 784, 659, 587, 523, 392, 523].forEach((f, i) => T(f, .7, { vol: .1, at: i * .38, attack: .06 })); break;
      case "bird": for (let i = 0, n = 2 + Math.floor(Math.random() * 3); i < n; i++) T(2600 + Math.random() * 900, .09, { to: 3600 + Math.random() * 600, vol: .045, at: i * .13 }); break;
      case "cricket": for (let i = 0; i < 4; i++) T(4300, .05, { vol: .025, at: i * .07 }); break;
    }
  }
}
