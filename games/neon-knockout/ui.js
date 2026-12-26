/* Neon Knockout: menus, input, sound and the main loop. */
(() => {
  "use strict";
  const NK = window.NK, $ = id => document.getElementById(id);
  const canvas = $("game"), ctx = canvas.getContext("2d"), render = new NK.Render(ctx);
  const IDS = Object.keys(NK.FIGHTERS);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const load = (k, d) => { try { return Object.assign(d, JSON.parse(localStorage.getItem(k)) || {}); } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage may be blocked */ } };
  const opts = load("neon-knockout.opts", { mode: "solo", diff: "normal", p1: "blaze", p2: "granite", sound: true });
  const record = load("neon-knockout.wins", { wins: 0, losses: 0 });
  if (!IDS.includes(opts.p1)) opts.p1 = "blaze";
  if (!IDS.includes(opts.p2)) opts.p2 = "granite";

  /* ---------- Sound ---------- */
  let ac = null;
  const audio = () => {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
    if (ac.state === "suspended") ac.resume();
    return ac;
  };
  function tone(f0, f1, dur, type = "square", vol = .15, delay = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, vol = .2, freq = 1200, delay = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, len = Math.max(1, a.sampleRate * dur | 0), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; f.type = "lowpass"; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(a.destination); s.start(t);
  }
  const SFX = {
    swing: () => noise(.08, .08, 3000),
    hit: () => { noise(.12, .3, 1800); tone(180, 60, .12, "square", .12); },
    heavy: () => { noise(.22, .4, 900); tone(120, 40, .25, "sawtooth", .18); },
    block: () => { tone(900, 500, .06, "square", .08); noise(.05, .12, 4000); },
    special: () => tone(300, 700, .18, "sawtooth", .1),
    orb: () => { tone(220, 520, .3, "sawtooth", .1); noise(.25, .1, 1500); },
    quake: () => { noise(.45, .5, 300); tone(70, 35, .45, "sine", .3); },
    gale: () => { noise(.35, .2, 5000); tone(400, 1200, .3, "triangle", .08); },
    super: () => { tone(200, 1600, .6, "sawtooth", .12); noise(.6, .15, 2500); },
    jump: () => tone(260, 420, .08, "triangle", .06),
    thud: () => { noise(.25, .4, 400); tone(90, 40, .2, "sine", .25); },
    round: () => { tone(523, 523, .14, "square", .1); tone(659, 659, .14, "square", .1, .16); },
    fight: () => { tone(784, 1046, .3, "square", .12); noise(.3, .12, 3000); },
    ko: () => { tone(400, 50, .9, "sawtooth", .2); noise(.7, .3, 800); },
    time: () => tone(660, 330, .5, "square", .12),
    win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .18, "square", .09, i * .12)),
    select: () => tone(880, 1200, .05, "square", .06)
  };
  let quiet = false;
  const sfx = name => { if (opts.sound && !quiet && SFX[name]) SFX[name](); };

  /* ---------- Input ---------- */
  const KEYS = [
    { KeyW: "u", KeyA: "l", KeyS: "d", KeyD: "r", KeyF: "p", KeyG: "k", KeyH: "sp", KeyR: "su" },
    { ArrowUp: "u", ArrowLeft: "l", ArrowDown: "d", ArrowRight: "r", Comma: "p", Period: "k", Slash: "sp", Semicolon: "su", Numpad1: "p", Numpad2: "k", Numpad3: "sp", Numpad0: "su" }
  ];
  const SOLO_EXTRA = { ArrowUp: "u", ArrowLeft: "l", ArrowDown: "d", ArrowRight: "r", KeyJ: "p", KeyK: "k", KeyL: "sp", KeyI: "su", Space: "u" };
  const down = new Set(), touch = {};
  const used = new Set(Object.keys(KEYS[0]).concat(Object.keys(KEYS[1]), Object.keys(SOLO_EXTRA)));
  addEventListener("keydown", e => {
    if (e.code === "Escape" || e.code === "KeyP") { if (game && !demo) { e.preventDefault(); togglePause(); } return; }
    if (used.has(e.code) && game && !demo && !paused) e.preventDefault();
    down.add(e.code);
  });
  addEventListener("keyup", e => down.delete(e.code));
  addEventListener("blur", () => down.clear());

  function pad(gp) {
    const o = {}; if (!gp) return o;
    const b = i => gp.buttons[i] && gp.buttons[i].pressed, ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    if (b(14) || ax < -.4) o.l = 1; if (b(15) || ax > .4) o.r = 1; if (b(12) || ay < -.5) o.u = 1; if (b(13) || ay > .5) o.d = 1;
    if (b(2)) o.p = 1; if (b(0)) o.k = 1; if (b(1)) o.sp = 1; if (b(3) || b(5) || b(7)) o.su = 1;
    o.start = b(9);
    return o;
  }
  let startHeld = false;
  function read() {
    const solo = opts.mode === "solo", inp = [{}, {}];
    for (const code of down) {
      if (KEYS[0][code]) inp[0][KEYS[0][code]] = 1;
      if (solo && SOLO_EXTRA[code]) inp[0][SOLO_EXTRA[code]] = 1;
      if (!solo && KEYS[1][code]) inp[1][KEYS[1][code]] = 1;
    }
    Object.assign(inp[0], touch);
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
    let start = false;
    pads.forEach((gp, i) => {
      const o = pad(gp); start = start || o.start; delete o.start;
      Object.assign(inp[solo ? 0 : Math.min(i, 1)], o);
    });
    if (start && !startHeld && game && !demo) togglePause();
    startHeld = start;
    return inp;
  }

  /* Touch stick and buttons. */
  const stick = $("stick"), knob = $("knob");
  let stickId = null;
  function stickMove(e) {
    const r = stick.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const max = r.width / 2 - 20, d = Math.hypot(dx, dy) || 1, k = Math.min(1, max / d);
    knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    const dz = r.width * .18;
    touch.l = dx < -dz ? 1 : 0; touch.r = dx > dz ? 1 : 0; touch.u = dy < -dz * 1.4 ? 1 : 0; touch.d = dy > dz * 1.2 ? 1 : 0;
  }
  function stickEnd() { stickId = null; knob.style.transform = ""; touch.l = touch.r = touch.u = touch.d = 0; }
  stick.addEventListener("pointerdown", e => { e.preventDefault(); stickId = e.pointerId; capture(stick, e.pointerId); stickMove(e); audio(); });
  stick.addEventListener("pointermove", e => { if (e.pointerId === stickId) stickMove(e); });
  stick.addEventListener("pointerup", stickEnd);
  stick.addEventListener("pointercancel", stickEnd);
  for (const b of document.querySelectorAll("[data-btn]")) {
    const k = b.dataset.btn, off = () => { touch[k] = 0; b.classList.remove("on"); };
    b.addEventListener("pointerdown", e => { e.preventDefault(); capture(b, e.pointerId); touch[k] = 1; b.classList.add("on"); audio(); });
    b.addEventListener("pointerup", off); b.addEventListener("pointercancel", off);
    b.addEventListener("contextmenu", e => e.preventDefault());
  }
  const capture = (el, id) => { try { el.setPointerCapture(id); } catch { /* pointer already gone */ } };
  const goTouch = () => document.body.classList.add("touch");
  if (matchMedia("(pointer: coarse)").matches) goTouch();
  addEventListener("touchstart", goTouch, { once: true, passive: true });

  /* ---------- Menus ---------- */
  let game = null, demo = true, paused = false;
  const menu = $("menu"), pauseEl = $("pause"), results = $("results");
  const seg = (el, key) => {
    for (const b of el.querySelectorAll("button")) {
      b.setAttribute("aria-checked", String(b.dataset[key] === opts[key]));
      b.onclick = () => { opts[key] = b.dataset[key]; save("neon-knockout.opts", opts); sfx("select"); syncMenu(); };
    }
  };
  function cards(side) {
    const box = document.querySelector(`.cards[data-side="${side}"]`);
    box.innerHTML = "";
    for (const id of IDS) {
      const b = document.createElement("button"), cv = document.createElement("canvas");
      b.type = "button"; b.className = "card"; b.setAttribute("role", "radio"); b.dataset.id = id;
      b.setAttribute("aria-label", NK.FIGHTERS[id].name);
      cv.width = 120; cv.height = 160; NK.portrait(cv, id, side === "p2");
      const name = document.createElement("span"); name.textContent = NK.FIGHTERS[id].name;
      b.append(cv, name);
      b.onclick = () => { opts[side] = id; save("neon-knockout.opts", opts); sfx("select"); syncMenu(); };
      box.append(b);
    }
  }
  function syncMenu() {
    seg($("modeSeg"), "mode"); seg($("diffSeg"), "diff");
    const solo = opts.mode === "solo";
    $("diffSeg").hidden = !solo;
    $("p2Label").textContent = solo ? "Computer" : "Player 2";
    menu.classList.toggle("duo", !solo);
    for (const side of ["p1", "p2"]) {
      for (const b of document.querySelectorAll(`.cards[data-side="${side}"] .card`)) b.setAttribute("aria-checked", String(b.dataset.id === opts[side]));
      const f = NK.FIGHTERS[opts[side]];
      $(side + "About").textContent = `${f.about} Special: ${f.special.name}. Super: ${f.super.name}.`;
    }
    $("record").textContent = record.wins || record.losses ? `Record against the computer: ${record.wins} won, ${record.losses} lost` : "";
    $("soundBtn").textContent = opts.sound ? "🔊" : "🔇";
    $("soundBtn").setAttribute("aria-label", opts.sound ? "Sound on" : "Sound off");
  }
  cards("p1"); cards("p2"); syncMenu();

  function startDemo() {
    const pick = () => IDS[Math.random() * IDS.length | 0];
    let a = pick(), b = pick(); if (a === b) b = IDS[(IDS.indexOf(a) + 1) % IDS.length];
    game = new NK.Game({ p1: a, p2: b, cpu: [true, true], diff: "normal", sfx });
    demo = true; quiet = true;
  }
  function startMatch() {
    audio();
    game = new NK.Game({ p1: opts.p1, p2: opts.p2, cpu: [false, opts.mode === "solo"], diff: opts.diff, sfx });
    demo = false; quiet = false; paused = false; down.clear();
    menu.hidden = true; pauseEl.hidden = true; results.hidden = true;
    canvas.focus({ preventScroll: true });
  }
  function toMenu() {
    paused = false; pauseEl.hidden = true; results.hidden = true; menu.hidden = false;
    startDemo(); syncMenu(); $("fightBtn").focus({ preventScroll: true });
  }
  function togglePause(force) {
    if (!game || demo || game.phase === "over") return;
    paused = force === undefined ? !paused : force;
    pauseEl.hidden = !paused;
    if (paused) $("resumeBtn").focus({ preventScroll: true }); else canvas.focus({ preventScroll: true });
  }
  function finish() {
    const r = game.result, solo = opts.mode === "solo";
    const f = r.winner >= 0 ? game.f[r.winner].def : null;
    $("resultTitle").textContent = f ? `${f.name.toUpperCase()} WINS` : "DRAW";
    $("resultKicker").textContent = solo ? (r.winner === 0 ? "Victory" : r.winner === 1 ? "Defeat" : "Stalemate") : r.winner >= 0 ? `Player ${r.winner + 1} takes it` : "Stalemate";
    $("resultText").textContent = solo
      ? r.winner === 0 ? `You beat the ${opts.diff} computer. The rooftop is yours.` : r.winner === 1 ? "Shake it off and run it back." : "Nobody blinked."
      : `Final score ${game.f[0].wins} to ${game.f[1].wins}.`;
    if (solo && r.winner >= 0) { record[r.winner === 0 ? "wins" : "losses"]++; save("neon-knockout.wins", record); }
    results.hidden = false; $("rematchBtn").focus({ preventScroll: true });
  }

  $("fightBtn").onclick = startMatch;
  $("rematchBtn").onclick = startMatch;
  $("restartBtn").onclick = startMatch;
  $("changeBtn").onclick = toMenu;
  $("quitBtn").onclick = toMenu;
  $("resumeBtn").onclick = () => togglePause(false);
  $("pauseBtn").onclick = () => togglePause();
  $("soundBtn").onclick = () => { opts.sound = !opts.sound; save("neon-knockout.opts", opts); syncMenu(); if (opts.sound) sfx("select"); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) togglePause(true); });

  /* ---------- Canvas and loop ---------- */
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = canvas.clientWidth || NK.W;
    const scale = Math.max(1, Math.min(2, w * dpr / NK.W));
    canvas.width = Math.round(NK.W * scale); canvas.height = Math.round(NK.H * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  addEventListener("resize", resize); resize();

  startDemo();
  let last = performance.now(), acc = 0;
  function loop(now) {
    acc = Math.min(acc + now - last, 100); last = now;
    while (acc >= 1000 / 60) {
      acc -= 1000 / 60;
      const inp = read();
      if (!paused) {
        game.step(inp);
        if (game.phase === "over") {
          if (demo) { game.idle = (game.idle || 0) + 1; if (game.idle > 150) startDemo(); }
          else if (results.hidden && game.t > (game.overAt || (game.overAt = game.t)) + 40) finish();
        }
      }
    }
    render.frame(game, reduced);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  NK.debug = { get game() { return game; }, startMatch, opts };
})();
