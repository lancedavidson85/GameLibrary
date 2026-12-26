/* Neon Knockout: fighters, moves, poses and drawing. */
window.NK = window.NK || {};
(() => {
  "use strict";
  const NK = window.NK;
  NK.W = 960; NK.H = 540; NK.FLOOR = 468;

  const melee = o => Object.assign({ a: 3, r: 10, dmg: 50, hs: 15, bs: 10, lvl: "mid", push: 4 }, o);
  /* Boxes are [forward, top, width, height] from the fighter's feet, facing right. */
  NK.MOVES = {
    jab: melee({ s: 4, a: 3, r: 8, dmg: 40, hs: 13, bs: 8, box: [28, -172, 80, 42], pose: "jab" }),
    kick: melee({ s: 8, a: 4, r: 15, dmg: 75, hs: 18, bs: 12, box: [40, -124, 94, 48], push: 6, pose: "kick" }),
    cpunch: melee({ s: 4, a: 3, r: 8, dmg: 35, hs: 12, bs: 8, box: [40, -126, 74, 38], pose: "cpunch", crouch: 1 }),
    sweep: melee({ s: 9, a: 4, r: 21, dmg: 70, bs: 12, box: [30, -40, 100, 40], lvl: "low", push: 5, kd: 1, pose: "sweep", crouch: 1 }),
    jpunch: melee({ s: 4, a: 12, r: 0, dmg: 60, hs: 16, bs: 10, box: [24, -152, 78, 64], lvl: "over", push: 3, air: 1, pose: "jpunch" }),
    jkick: melee({ s: 6, a: 12, r: 0, dmg: 80, hs: 19, bs: 12, box: [28, -86, 86, 76], lvl: "over", push: 4, air: 1, pose: "jkick" })
  };

  NK.FIGHTERS = {
    blaze: {
      name: "Blaze", about: "All-rounder. Fireballs keep rivals honest.", hp: 1000, walk: 3.4, back: 2.6, jumpX: 4.4, power: 1, scale: 1,
      skin: "#e2a678", gi: "#d8352a", pants: "#d8352a", sleeve: "#d8352a", glove: "#f3efe6", trim: "#231511", hair: "#231511", band: "#ffd23f", glow: "#ff8a2a", style: "band",
      special: { name: "Ember Orb", s: 12, a: 0, r: 28, pose: "palm", proj: { kind: "orb", at: 12, vx: 7.5, y: -120, w: 44, h: 40, dmg: 90, hs: 18, bs: 14, lvl: "mid", hits: 1 } },
      super: { name: "Inferno Burst", s: 14, a: 0, r: 34, pose: "palm", proj: { kind: "inferno", at: 14, vx: 8.5, y: -122, w: 92, h: 90, dmg: 62, hs: 14, bs: 10, lvl: "mid", hits: 4, gap: 5, kdLast: 1 } }
    },
    volt: {
      name: "Volt", about: "Fast. Dashes across the stage in a flash.", hp: 950, walk: 4.1, back: 3.2, jumpX: 5, power: .95, scale: .97,
      skin: "#f1c9a5", gi: "#1f2538", pants: "#1f2538", sleeve: "#ffd400", glove: "#ffd400", trim: "#ffd400", hair: "#3ad7ff", band: "#ffd400", glow: "#7df9ff", style: "spikes",
      special: { name: "Static Rush", s: 8, a: 16, r: 18, pose: "rush", dash: 11, dmg: 100, hs: 20, bs: 16, box: [10, -160, 74, 120], push: 6, stopOnHit: 1 },
      super: { name: "Storm Rush", s: 10, a: 26, r: 18, pose: "rush", dash: 12.5, dmg: 50, hs: 12, bs: 8, box: [0, -170, 92, 140], hits: 5, gap: 5, kdLast: 1, push: 2 }
    },
    granite: {
      name: "Granite", about: "Heavy. Ground waves must be blocked low.", hp: 1100, walk: 2.6, back: 2, jumpX: 3.6, power: 1.05, scale: 1.1,
      skin: "#8a5a3c", gi: "#4d5b46", pants: "#3a4535", sleeve: "#8a5a3c", glove: "#c9b38a", trim: "#c9b38a", hair: "#1c1410", band: "#c9b38a", glow: "#ffb35c", style: "bald",
      special: { name: "Quake Fist", s: 16, a: 0, r: 24, pose: "quake", proj: { kind: "wave", at: 16, vx: 6, y: -20, w: 58, h: 38, dmg: 95, hs: 22, bs: 14, lvl: "low", hits: 1 } },
      super: { name: "Landslide", s: 16, a: 0, r: 30, pose: "quake", proj: { kind: "slide", at: 16, vx: 6.5, y: -52, w: 96, h: 100, dmg: 85, hs: 16, bs: 10, lvl: "mid", hits: 3, gap: 7, kdLast: 1 } }
    },
    zephyr: {
      name: "Zephyr", about: "Agile. A rising spin swats jumpers away.", hp: 920, walk: 3.8, back: 3, jumpX: 4.8, power: .95, scale: .96,
      skin: "#f5d6c2", gi: "#139a8f", pants: "#0f6f68", sleeve: "#139a8f", glove: "#e9fff9", trim: "#e9fff9", hair: "#f2f2f2", band: "#9ffff0", glow: "#9ffff0", style: "pony",
      special: { name: "Gale Rise", s: 3, a: 16, r: 18, pose: "gale", inv: 10, rise: [2.5, -13], dmg: 110, hs: 30, bs: 14, box: [0, -205, 74, 150], kd: 1 },
      super: { name: "Cyclone", s: 6, a: 30, r: 20, pose: "gale", inv: 22, rise: [3, -15], dmg: 45, hs: 12, bs: 8, box: [-24, -225, 116, 210], hits: 5, gap: 5, kdLast: 1 }
    }
  };
  for (const f of Object.values(NK.FIGHTERS)) for (const m of [f.special, f.super]) { m.chip = 1; if (m.proj) m.proj.chip = 1; }

  /* Angles: 0 points down, PI/2 points forward, PI points up. Legs are [footX] on the floor or [thigh, shin] angles. */
  const P = (h, tor, fa, ba, fl, bl, hx = 0) => ({ h, tor, fa, ba, fl, bl, hx });
  const POSES = {
    idle: P(90, .12, [.75, 2.55], [.45, 2.3], [26], [-24]),
    idle2: P(87, .15, [.8, 2.6], [.5, 2.35], [26], [-24]),
    walkA: P(89, .14, [.75, 2.55], [.45, 2.3], [40], [-12]),
    walkB: P(89, .14, [.75, 2.55], [.45, 2.3], [12], [-36]),
    crouch: P(56, .45, [1.0, 2.45], [.7, 2.25], [34], [-30]),
    jump: P(82, .1, [.9, 2.6], [.5, 2.4], [1.9, .25], [1.2, -.2]),
    block: P(88, -.05, [1.35, 2.95], [1.15, 2.85], [22], [-28]),
    cblock: P(56, .3, [1.3, 2.85], [1.1, 2.75], [30], [-32]),
    hit: P(86, -.42, [-.3, .35], [-.6, 0], [30], [-28], -6),
    air: P(84, -.6, [-1.2, -.8], [-1.5, -1.0], [1.2, .6], [.8, .3]),
    down: P(16, -1.52, [-1.75, -1.75], [-1.45, -1.6], [1.5, 1.56], [1.45, 1.62], 18),
    win: P(92, -.05, [2.95, 3.1], [.4, 2.0], [20], [-20]),
    jab: P(88, .24, [1.55, 1.57], [.5, 2.4], [32], [-30]),
    kick: P(92, -.28, [.9, 2.4], [-.6, 1.5], [1.62, 1.52], [-8]),
    cpunch: P(54, .5, [1.6, 1.6], [.8, 2.3], [34], [-30]),
    sweep: P(28, .9, [1.2, 1.6], [.3, 1.0], [1.4, 1.5], [-30]),
    jpunch: P(80, .35, [1.2, 1.2], [.4, 2.3], [1.7, .4], [.9, .2]),
    jkick: P(80, -.15, [.6, 2.2], [-.5, 1.0], [1.05, 1.0], [2.0, .3]),
    palm: P(82, .25, [1.6, 1.6], [1.5, 1.62], [36], [-34]),
    rush: P(80, .55, [1.6, 1.6], [-.6, -.2], [44], [-40]),
    quake: P(50, .9, [.75, .6], [.2, 1.8], [38], [-34]),
    gale: P(86, -.1, [2.9, 3.05], [.4, 1.6], [.25, -.3], [-.25, .1])
  };

  const L = { th: 46, sh: 46, tor: 58, ua: 32, fa: 30 };
  const at = (o, a, l) => [o[0] + Math.sin(a) * l, o[1] + Math.cos(a) * l];
  function leg(hip, spec) {
    if (spec.length === 2) { const k = at(hip, spec[0], L.th); return [k, at(k, spec[1], L.sh)]; }
    let fx = spec[0], fy = 0, dx = fx - hip[0], dy = -hip[1], d = Math.hypot(dx, dy);
    const max = L.th + L.sh - .5;
    if (d > max) { fx = hip[0] + dx / d * max; fy = hip[1] + dy / d * max; d = max; }
    const base = Math.atan2(dx, dy), off = Math.acos(Math.min(1, d / (2 * L.th)));
    const a = Math.sin(base + off) > Math.sin(base - off) ? base + off : base - off;
    return [at(hip, a, L.th), [fx, fy]];
  }
  function skeleton(p) {
    const hip = [p.hx, -p.h], up = [Math.sin(p.tor), -Math.cos(p.tor)];
    const neck = [hip[0] + up[0] * L.tor, hip[1] + up[1] * L.tor], head = [neck[0] + up[0] * 20, neck[1] + up[1] * 20];
    const fe = at(neck, p.fa[0], L.ua), be = at(neck, p.ba[0], L.ua);
    const [fk, ff] = leg(hip, p.fl), [bk, bf] = leg(hip, p.bl);
    return { tor: p.tor, hip, neck, head, fe, fh: at(fe, p.fa[1], L.fa), be, bh: at(be, p.ba[1], L.fa), fk, ff, bk, bf };
  }
  NK.SK = {};
  for (const k in POSES) NK.SK[k] = skeleton(POSES[k]);
  NK.mix = (a, b, t) => {
    const o = {};
    for (const k in a) o[k] = k === "tor" ? a[k] + (b[k] - a[k]) * t : [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t];
    return o;
  };

  const OUT = "#0d0812";
  NK.OUT = OUT;
  function limb(c, pts, w, col) {
    c.lineCap = c.lineJoin = "round";
    for (const [lw, sc] of [[w + 6, OUT], [w, col]]) {
      c.lineWidth = lw; c.strokeStyle = sc; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
      c.stroke();
    }
  }
  const shade = (hex, k) => {
    const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k)));
    return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
  };
  NK.shade = shade;
  function fist(c, p, col) { c.fillStyle = col; c.strokeStyle = OUT; c.lineWidth = 4; c.beginPath(); c.arc(p[0], p[1], 9.5, 0, 7); c.fill(); c.stroke(); }
  function foot(c, k, f, col) {
    const dx = f[0] - k[0], dy = f[1] - k[1], l = Math.hypot(dx, dy) || 1;
    limb(c, [f, [f[0] + dy / l * 13, f[1] - dx / l * 13]], 11, col);
  }
  function head(c, s, f, t) {
    const [hx, hy] = s.head, w = Math.sin(t * .18);
    c.save(); c.translate(hx, hy); c.rotate(s.tor);
    if (f.style === "band") { limb(c, [[-14, -6], [-30, -4 + w * 4], [-42, w * 7]], 4, f.band); limb(c, [[-14, -4], [-28, 5 + w * 3], [-38, 10 + w * 6]], 4, f.band); }
    if (f.style === "pony") limb(c, [[-12, -12], [-30, -8 + w * 3], [-44, 8 + w * 6]], 9, f.hair);
    c.fillStyle = f.skin; c.strokeStyle = OUT; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill();
    c.save(); c.clip();
    if (f.style !== "bald") { c.fillStyle = f.hair; c.fillRect(-20, -20, 40, f.style === "pony" ? 13 : 11); }
    if (f.style === "band") { c.fillStyle = f.band; c.fillRect(-20, -10, 40, 6); }
    if (f.style === "bald") { c.fillStyle = f.hair; c.fillRect(-2, 7, 22, 14); c.fillRect(-6, 2, 8, 14); }
    c.restore();
    c.beginPath(); c.arc(0, 0, 17, 0, 7); c.stroke();
    if (f.style === "spikes") {
      c.fillStyle = f.hair; c.beginPath();
      [[-17, -4], [-30, -20], [-12, -16], [-14, -36], [0, -19], [8, -36], [10, -16], [24, -24], [17, -4]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
      c.closePath(); c.fill(); c.stroke();
    }
    c.fillStyle = OUT; c.fillRect(7, -4, 5, 3.5);
    c.restore();
  }

  /* Draws a skeleton facing right with its feet at 0,0. */
  NK.drawBody = (c, s, f, t = 0, glow = false) => {
    if (glow) { c.shadowColor = f.glow; c.shadowBlur = 22; }
    const dk = .62;
    limb(c, [s.hip, s.bk, s.bf], 19, shade(f.pants, dk)); foot(c, s.bk, s.bf, shade(f.trim, dk * .8));
    limb(c, [s.neck, s.be], 15, shade(f.sleeve, dk)); limb(c, [s.be, s.bh], 13, shade(f.skin, dk)); fist(c, s.bh, shade(f.glove, dk));
    limb(c, [s.hip, s.neck], 34, f.gi);
    const a = s.tor, bx = s.hip[0] + Math.sin(a) * 8, by = s.hip[1] - Math.cos(a) * 8, px = Math.cos(a) * 17, py = Math.sin(a) * 17;
    limb(c, [[bx - px, by - py], [bx + px, by + py]], 6, f.trim);
    head(c, s, f, t);
    limb(c, [s.hip, s.fk, s.ff], 20, f.pants); foot(c, s.fk, s.ff, shade(f.trim, .8));
    limb(c, [s.neck, s.fe], 15, f.sleeve); limb(c, [s.fe, s.fh], 13, f.skin); fist(c, s.fh, f.glove);
    c.shadowBlur = 0;
  };

  NK.drawProj = (c, p, t) => {
    c.save(); c.translate(p.x, p.y); c.scale(Math.sign(p.vx) || 1, 1);
    if (p.kind === "orb" || p.kind === "inferno") {
      const r = p.kind === "orb" ? 22 : 44;
      for (let i = 5; i > 0; i--) {
        c.globalAlpha = .1 + (5 - i) * .06; c.fillStyle = i % 2 ? "#ff5a1f" : "#ffb02e";
        c.beginPath(); c.arc(-i * r * .42, Math.sin(t * .5 + i) * r * .15, r * (1 - i * .12), 0, 7); c.fill();
      }
      c.globalAlpha = 1;
      const g = c.createRadialGradient(0, 0, 2, 0, 0, r * 1.2);
      g.addColorStop(0, "#fffbe6"); g.addColorStop(.45, "#ffc23a"); g.addColorStop(1, "rgba(255,74,28,0)");
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.2, 0, 7); c.fill();
    } else if (p.kind === "wave") {
      c.fillStyle = "#c9b38a"; c.strokeStyle = OUT; c.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        const x = 14 - i * 16, h = (38 - i * 8) * (.8 + .2 * Math.sin(t * .6 + i));
        c.beginPath(); c.moveTo(x - 9, 20); c.lineTo(x - 2, 20 - h); c.lineTo(x + 8, 20); c.closePath(); c.fill(); c.stroke();
      }
      c.fillStyle = "rgba(232,217,184,.45)"; c.beginPath(); c.arc(-40, 12, 14 + Math.sin(t) * 3, 0, 7); c.fill();
    } else {
      c.fillStyle = "rgba(232,217,184,.4)"; c.beginPath(); c.arc(-52, 30, 26, 0, 7); c.fill();
      c.rotate(t * .22); c.fillStyle = "#7d6a55"; c.strokeStyle = OUT; c.lineWidth = 4; c.beginPath();
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 44 + (i % 3) * 6; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = "#4a3c2e"; c.lineWidth = 3; c.beginPath(); c.moveTo(-20, -10); c.lineTo(5, 4); c.lineTo(22, -14); c.moveTo(5, 4); c.lineTo(0, 26); c.stroke();
    }
    c.restore();
  };

  NK.portrait = (cv, id, flip) => {
    const c = cv.getContext("2d"), f = NK.FIGHTERS[id], k = cv.height / 240;
    c.setTransform(1, 0, 0, 1, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, cv.height);
    g.addColorStop(0, shade(f.glow, .35)); g.addColorStop(1, "#0b0610");
    c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
    c.save(); c.translate(cv.width / 2, cv.height - 14 * k); c.scale(k * 1.05 * (flip ? -1 : 1), k * 1.05);
    NK.drawBody(c, NK.SK.idle, f, 0);
    c.restore();
  };
})();
