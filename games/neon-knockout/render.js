/* Neon Knockout: stage, fighters, effects and HUD drawing. */
window.NK = window.NK || {};
(() => {
  "use strict";
  const NK = window.NK, W = NK.W, H = NK.H, FLOOR = NK.FLOOR, S = NK.SK;
  const FONT = '"Arial Black", "Segoe UI Black", Impact, system-ui, sans-serif';
  const clamp = v => Math.max(0, Math.min(1, v));

  function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

  function background() {
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d"), r = rng(7);
    let g = c.createLinearGradient(0, 0, 0, 430);
    g.addColorStop(0, "#090417"); g.addColorStop(.55, "#2a0d3d"); g.addColorStop(.85, "#6b1748"); g.addColorStop(1, "#ff5a6e");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 140; i++) { c.globalAlpha = .3 + r() * .7; c.fillStyle = "#fff"; c.fillRect(r() * W, r() * 260, r() < .1 ? 2 : 1, r() < .1 ? 2 : 1); }
    c.globalAlpha = 1;
    g = c.createRadialGradient(790, 104, 30, 790, 104, 140); g.addColorStop(0, "rgba(255,220,240,.35)"); g.addColorStop(1, "rgba(255,220,240,0)");
    c.fillStyle = g; c.fillRect(600, 0, 360, 260);
    c.fillStyle = "#ffe8f0"; c.beginPath(); c.arc(790, 104, 44, 0, 7); c.fill();
    c.fillStyle = "rgba(170,120,160,.3)";
    for (const [x, y, r] of [[774, 94, 9], [806, 120, 6], [800, 84, 4]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    const city = (base, min, max, col, win, wr) => {
      for (let x = -10; x < W + 10;) {
        const w = 34 + r() * 60, h = min + r() * (max - min), y = base - h;
        c.fillStyle = col; c.fillRect(x, y, w, h + 200);
        if (r() < .3) { c.fillRect(x + w * .4, y - 26, 3, 26); }
        for (let wy = y + 10; wy < base - 8; wy += 13) for (let wx = x + 6; wx < x + w - 8; wx += 11) {
          if (r() < wr) { c.fillStyle = win[(r() * win.length) | 0]; c.fillRect(wx, wy, 5, 6); }
        }
        x += w + 3 + r() * 10;
      }
    };
    city(430, 140, 300, "#22103a", ["#ffcf6e", "#5be7ff", "#ff7ad9"], .18);
    city(430, 50, 170, "#140a24", ["#ffcf6e", "#ffe7a8"], .12);
    /* Billboard frame for the neon sign. */
    c.fillStyle = "#0e0818"; c.fillRect(300, 152, 360, 96); c.fillRect(350, 248, 8, 120); c.fillRect(602, 248, 8, 120);
    c.strokeStyle = "#2c1d40"; c.lineWidth = 4; c.strokeRect(300, 152, 360, 96);
    /* Water tower and vents. */
    c.fillStyle = "#1b1128";
    c.fillRect(70, 300, 92, 80); c.beginPath(); c.moveTo(62, 300); c.lineTo(116, 266); c.lineTo(170, 300); c.fill();
    c.fillRect(82, 380, 8, 50); c.fillRect(142, 380, 8, 50);
    c.fillRect(800, 372, 110, 58); c.fillRect(812, 352, 30, 20);
    c.strokeStyle = "#2e2142"; c.lineWidth = 2;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(808 + i * 17, 380); c.lineTo(808 + i * 17, 420); c.stroke(); }
    /* Rooftop floor. */
    g = c.createLinearGradient(0, 418, 0, H); g.addColorStop(0, "#3a2850"); g.addColorStop(.2, "#24182f"); g.addColorStop(1, "#0d0812");
    c.fillStyle = g; c.fillRect(0, 418, W, H - 418);
    c.fillStyle = "#ff4fa3"; c.globalAlpha = .7; c.fillRect(0, 418, W, 3); c.globalAlpha = 1;
    c.strokeStyle = "rgba(255,255,255,.06)"; c.lineWidth = 1;
    for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(W / 2 + i * 30, 421); c.lineTo(W / 2 + i * 120, H); c.stroke(); }
    for (const y of [440, 468, 502]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    return cv;
  }

  NK.Render = class {
    constructor(ctx) { this.c = ctx; this.bg = background(); }

    stage(t) {
      const c = this.c;
      c.drawImage(this.bg, 0, 0);
      /* Searchlights. */
      c.save(); c.globalCompositeOperation = "lighter";
      for (const [x, ph] of [[220, 0], [740, 2]]) {
        const a = Math.sin(t * .008 + ph) * .45;
        c.save(); c.translate(x, 430); c.rotate(a);
        const g = c.createLinearGradient(0, 0, 0, -430); g.addColorStop(0, "rgba(120,200,255,.18)"); g.addColorStop(1, "rgba(120,200,255,0)");
        c.fillStyle = g; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-70, -440); c.lineTo(70, -440); c.lineTo(6, 0); c.fill();
        c.restore();
      }
      c.restore();
      /* Flickering neon sign. */
      const flick = (t % 240 > 228 && t % 4 < 2) ? .25 : 1;
      c.save(); c.textAlign = "center"; c.textBaseline = "middle";
      c.font = `italic 900 50px ${FONT}`;
      c.shadowColor = "#ff3fa4"; c.shadowBlur = 24 * flick; c.globalAlpha = flick;
      c.strokeStyle = "#ff3fa4"; c.lineWidth = 3; c.strokeText("NEON", 410, 200);
      c.fillStyle = "#ffd6ec"; c.fillText("NEON", 410, 200);
      c.shadowColor = "#38e8ff"; c.globalAlpha = 1;
      c.strokeStyle = "#38e8ff"; c.strokeText("K.O.", 566, 200); c.fillStyle = "#d9fbff"; c.fillText("K.O.", 566, 200);
      c.restore();
      /* Neon reflection on the floor. */
      c.save(); c.globalAlpha = .08 * flick; c.fillStyle = "#ff3fa4"; c.fillRect(330, 430, 300, 38); c.restore();
    }

    pose(f) {
      const t = f.t;
      switch (f.state) {
        case "idle": return f.guard ? S.block : NK.mix(S.idle, S.idle2, (Math.sin(t * .09) + 1) / 2);
        case "walk": return f.guard ? S.block : NK.mix(S.walkA, S.walkB, (Math.sin(t * .2) + 1) / 2);
        case "crouch": return f.guard ? S.cblock : S.crouch;
        case "block": return f.blockLow ? S.cblock : S.block;
        case "jump": return f.vy < -6 ? NK.mix(S.idle, S.jump, .6) : S.jump;
        case "land": return NK.mix(S.crouch, S.idle, clamp(t / (f.lag + 1)));
        case "hit": return S.hit;
        case "air": return S.air;
        case "down": return S.down;
        case "win": return NK.mix(S.idle, S.win, clamp(t / 12));
        case "lose": return NK.mix(S.idle, S.hit, .8);
        case "attack": {
          const m = f.move, base = m.air ? S.jump : m.crouch ? S.crouch : S.idle;
          const k = t < m.s ? t / m.s : t < m.s + m.a || m.air || m.rise ? 1 : 1 - (t - m.s - m.a) / Math.max(1, m.r);
          return NK.mix(base, S[m.pose], clamp(k * 1.4));
        }
      }
      return S.idle;
    }

    fighter(f, t, solo) {
      const c = this.c, sk = this.pose(f), fy = FLOOR + f.y;
      if (!solo) {
        c.fillStyle = "rgba(0,0,0,.4)";
        const w = 46 * f.s * Math.max(.4, 1 + f.y / 300);
        c.beginPath(); c.ellipse(f.x, FLOOR + 2, w, 9, 0, 0, 7); c.fill();
      }
      for (const tr of f.trail) {
        c.save(); c.globalAlpha = tr.t / 22; c.translate(tr.x, FLOOR + tr.y); c.scale(f.face * f.s, f.s);
        NK.drawBody(c, sk, f.def, t, true); c.restore();
      }
      c.save(); c.translate(f.x, fy); c.scale(f.face * f.s, f.s);
      if (f.state === "attack" && f.move.rise && f.t >= f.move.s) this.swirl(f, t);
      if (f.inv > 0 && f.state === "idle" && t % 6 < 3) c.globalAlpha = .55;
      NK.drawBody(c, sk, f.def, t, f.flash > 0 || (f.state === "attack" && (f.super || f.move === f.def.special)));
      c.restore();
    }

    swirl(f, t) {
      const c = this.c;
      c.save(); c.strokeStyle = f.def.glow; c.lineWidth = 4; c.globalAlpha = .7;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(10, -100 - i * 40, 54 - i * 6, 14, 0, t * .5 + i, t * .5 + i + 4); c.stroke(); }
      c.restore();
    }

    effects(g) {
      const c = this.c;
      for (const p of g.proj) NK.drawProj(c, p, g.t);
      c.save(); c.globalCompositeOperation = "lighter";
      for (const p of g.fx) {
        const a = p.life / p.max;
        if (p.ring) { c.strokeStyle = p.col; c.globalAlpha = a; c.lineWidth = 4 * a + 1; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.stroke(); }
        else if (!p.dust) { c.globalAlpha = a; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.size * a + .5, 0, 7); c.fill(); }
      }
      c.restore();
      for (const p of g.fx) if (p.dust) { c.globalAlpha = p.life / p.max * .5; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.size, 0, 7); c.fill(); }
      c.globalAlpha = 1;
    }

    frame(g, calm) {
      const c = this.c, sh = calm ? 0 : g.shake;
      c.save();
      if (sh > .5) c.translate((Math.random() - .5) * sh, (Math.random() - .5) * sh);
      this.stage(g.t);
      const order = g.f.slice().sort((a, b) => (a.state === "attack") - (b.state === "attack"));
      for (const f of order) this.fighter(f, g.t);
      this.effects(g);
      c.restore();
      if (g.freeze > 0) this.superFlash(g);
      this.hud(g);
    }

    superFlash(g) {
      const c = this.c, f = g.superBy, k = 1 - g.freeze / 48;
      c.fillStyle = `rgba(6,2,14,${.72 * Math.min(1, k * 4)})`; c.fillRect(0, 0, W, H);
      c.save(); c.translate(f.x, FLOOR + f.y - 100 * f.s); c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * Math.PI * 2 + g.t * .02;
        c.strokeStyle = f.def.glow; c.globalAlpha = .35; c.lineWidth = 3;
        c.beginPath(); c.moveTo(Math.cos(a) * 60, Math.sin(a) * 60); c.lineTo(Math.cos(a) * (240 + k * 400), Math.sin(a) * (240 + k * 400)); c.stroke();
      }
      c.restore();
      this.fighter(f, g.t, true);
      const x = f.side ? W - 40 - (1 - Math.min(1, k * 3)) * -300 : 40 + (1 - Math.min(1, k * 3)) * -300;
      c.save(); c.font = `italic 900 46px ${FONT}`; c.textAlign = f.side ? "right" : "left"; c.textBaseline = "middle";
      c.shadowColor = f.def.glow; c.shadowBlur = 20; c.fillStyle = "#fff";
      c.fillText(f.def.super.name.toUpperCase(), x, 150);
      c.font = `900 16px ${FONT}`; c.fillStyle = f.def.glow; c.fillText("SUPER", x, 112);
      c.restore();
    }

    bar(x, y, w, h, frac, ghost, col, flip) {
      const c = this.c;
      c.fillStyle = "#1a1024"; c.fillRect(x - 3, y - 3, w + 6, h + 6);
      c.fillStyle = "#3b0d1c"; c.fillRect(x, y, w, h);
      const fill = (f, color) => { const fw = w * clamp(f); c.fillStyle = color; c.fillRect(flip ? x + w - fw : x, y, fw, h); };
      fill(ghost, "#ff4a5a"); fill(frac, col);
      c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(x, y, w, h * .35);
    }

    hud(g) {
      const c = this.c, [a, b] = g.f;
      c.save(); c.textBaseline = "middle";
      const hp = f => f.hp / f.def.hp, col = f => hp(f) < .25 && g.t % 30 < 15 ? "#ffde59" : "#ffd23f";
      this.bar(40, 24, 370, 24, hp(a), a.shown / a.def.hp, col(a), true);
      this.bar(550, 24, 370, 24, hp(b), b.shown / b.def.hp, col(b), false);
      c.font = `italic 900 18px ${FONT}`; c.fillStyle = "#fff"; c.shadowColor = "#000"; c.shadowBlur = 4;
      c.textAlign = "left"; c.fillText(a.def.name.toUpperCase() + (g.ai[0] && !g.ai[1] ? "" : g.ai[0] ? "  CPU" : "  P1"), 42, 64);
      c.textAlign = "right"; c.fillText((g.ai[1] ? "CPU  " : "P2  ") + b.def.name.toUpperCase(), 918, 64);
      for (let i = 0; i < 2; i++) {
        for (const [f, x] of [[a, 396 - i * 22], [b, 564 + i * 22]]) {
          c.fillStyle = f.wins > i ? "#ffd23f" : "rgba(255,255,255,.18)";
          c.beginPath(); c.arc(x, 64, 7, 0, 7); c.fill();
        }
      }
      c.shadowBlur = 0;
      c.fillStyle = "#120a1c"; c.fillRect(436, 10, 88, 56); c.strokeStyle = "#ff4fa3"; c.lineWidth = 3; c.strokeRect(436, 10, 88, 56);
      c.textAlign = "center"; c.font = `900 36px ${FONT}`; c.fillStyle = g.timer < 600 && g.t % 30 < 15 ? "#ff6b6b" : "#fff";
      c.fillText(String(Math.max(0, Math.ceil(g.timer / 60))), 480, 40);
      for (const [f, x, flip] of [[a, 40, false], [b, 700, true]]) {
        const full = f.meter >= 100;
        this.bar(x, 506, 220, 14, f.meter / 100, 0, full ? (g.t % 20 < 10 ? "#7df9ff" : "#fff") : "#38c8ff", flip);
        c.font = `italic 900 14px ${FONT}`; c.fillStyle = full ? "#7df9ff" : "rgba(255,255,255,.6)";
        c.textAlign = flip ? "right" : "left"; c.fillText(full ? "SUPER READY" : "SUPER", flip ? x + 220 : x, 492);
      }
      if (g.combo) {
        const left = g.combo.side === 0, k = clamp((80 - g.combo.t) / 6);
        c.save(); c.globalAlpha = clamp(g.combo.t / 20); c.translate(left ? 60 : 900, 150); c.scale(.6 + k * .4, .6 + k * .4);
        c.textAlign = left ? "left" : "right"; c.font = `italic 900 44px ${FONT}`; c.fillStyle = "#ffd23f"; c.shadowColor = "#ff3f6e"; c.shadowBlur = 16;
        c.fillText(g.combo.n + " HITS", 0, 0); c.font = `italic 900 18px ${FONT}`; c.fillStyle = "#fff"; c.fillText("COMBO", 0, 32);
        c.restore();
      }
      this.announce(g);
      c.restore();
    }

    announce(g) {
      let text = null, size = 84, col = "#fff";
      if (g.phase === "intro") {
        if (g.pt < 60) { const last = g.f[0].wins === 1 && g.f[1].wins === 1; text = last ? "FINAL ROUND" : "ROUND " + g.round; size = 64; }
        else { text = "FIGHT!"; col = "#ffd23f"; size = 104; }
      } else if (g.phase === "ko" || g.phase === "over") { text = g.text; if (text === "K.O.") { size = 140; col = "#ff4a5a"; } else if (text !== "TIME") size = 60; }
      if (!text || g.phase === "over") return;
      const c = this.c, k = g.phase === "intro" ? clamp((g.pt % 60) / 8) : clamp(g.pt / 10);
      c.save(); c.translate(W / 2, H / 2 - 30); c.scale(2 - k, 2 - k); c.globalAlpha = k;
      c.textAlign = "center"; c.textBaseline = "middle"; c.font = `italic 900 ${size}px ${FONT}`;
      c.lineWidth = 10; c.strokeStyle = "#12071c"; c.strokeText(text, 0, 0);
      c.shadowColor = col === "#fff" ? "#ff3fa4" : col; c.shadowBlur = 30; c.fillStyle = col; c.fillText(text, 0, 0);
      c.restore();
    }
  };
})();
