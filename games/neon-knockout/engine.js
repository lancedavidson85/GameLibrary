/* Neon Knockout: match rules, physics, hits and the computer opponent. */
window.NK = window.NK || {};
(() => {
  "use strict";
  const NK = window.NK, FLOOR = NK.FLOOR, LEFT = 46, RIGHT = 914, G = .82, ROUND = 60 * 60;
  NK.LEFT = LEFT; NK.RIGHT = RIGHT;
  const NEUTRAL = ["idle", "walk", "crouch"];
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  class Fighter {
    constructor(id, side) { this.id = id; this.def = NK.FIGHTERS[id]; this.side = side; this.wins = 0; this.meter = 0; this.reset(); }
    reset() {
      this.x = this.side ? 640 : 320; this.y = 0; this.vx = this.vy = 0; this.face = this.side ? -1 : 1;
      this.hp = this.shown = this.def.hp; this.state = "idle"; this.t = 0; this.move = null; this.stun = 0; this.combo = 0;
      this.inv = 0; this.flash = 0; this.buf = []; this.prev = {}; this.hold = {}; this.airUsed = false; this.trail = [];
    }
    get s() { return this.def.scale; }
    get grounded() { return this.y >= 0 && this.vy >= 0; }
    get low() { return this.state === "crouch" || (this.state === "block" && this.blockLow) || (this.state === "attack" && this.move.crouch); }
    set(state) { this.state = state; this.t = 0; }
    hurt() {
      const s = this.s, h = this.state === "down" ? 40 : this.state === "attack" && this.move.pose === "sweep" ? 70 : this.low ? 122 : 182;
      return { x: this.x - 28 * s, y: FLOOR + this.y - h * s, w: 56 * s, h: h * s };
    }
    box(b) {
      const s = this.s, w = b[2] * s;
      return { x: this.face > 0 ? this.x + b[0] * s : this.x - b[0] * s - w, y: FLOOR + this.y + b[1] * s, w, h: b[3] * s };
    }
  }

  const LEVELS = {
    easy: { react: 18, block: .2, aa: .15, punish: .15, super: .3, aggr: .35 },
    normal: { react: 10, block: .55, aa: .5, punish: .5, super: .6, aggr: .5 },
    hard: { react: 5, block: .85, aa: .85, punish: .85, super: .9, aggr: .65 }
  };

  class AI {
    constructor(f, lv) { this.f = f; this.lv = lv; this.plan = null; }
    think(g) {
      const f = this.f, d = f.foe, lv = this.lv, R = Math.random, dist = Math.abs(d.x - f.x);
      const to = d.x > f.x ? "r" : "l", away = to === "r" ? "l" : "r";
      if (f.state === "block") return { [away]: 1, d: f.blockLow ? 1 : 0 };
      if (f.state === "jump" && !f.airUsed && f.vy > 0 && dist < 160) return { k: 1 };
      if (!NEUTRAL.includes(f.state)) { this.plan = null; return {}; }
      if (this.plan && this.plan.n-- > 0) {
        const o = Object.assign({}, this.plan.hold);
        if (this.plan.first) { Object.assign(o, this.plan.first); this.plan.first = null; }
        return o;
      }
      const hold = {}; let first = null, n = lv.react + (R() * lv.react | 0);
      const shot = g.proj.find(p => p.owner === d && Math.abs(p.x - f.x) < 280 && Math.sign(f.x - p.x) === Math.sign(p.vx));
      const swing = d.state === "attack" && d.t < d.move.s + d.move.a && dist < 240;
      const zoner = f.id === "blaze" || f.id === "granite";
      if ((shot || swing) && R() < lv.block) {
        hold[away] = 1;
        if ((shot ? shot.def.lvl : d.move.lvl) === "low") hold.d = 1;
        n = 14;
      } else if (!d.grounded && d.state === "jump" && dist < 230 && R() < lv.aa) {
        first = f.id === "zephyr" ? { sp: 1 } : { k: 1 }; n = 6;
      } else if (d.state === "attack" && d.t >= d.move.s + d.move.a && dist < 175 && R() < lv.punish) {
        first = { k: 1 }; if (R() < .5) hold.d = 1; n = 6;
      } else if (f.meter >= 100 && dist < (zoner ? 620 : 250) && R() < lv.super * .4) {
        first = { su: 1 }; n = 6;
      } else if (dist > 320) {
        const r = R();
        if (zoner && r < .35 && !g.proj.some(p => p.owner === f)) { first = { sp: 1 }; n = 20; }
        else if (f.id === "volt" && dist < 480 && r < .2) { first = { sp: 1 }; n = 10; }
        else if (r < .2 * lv.aggr) { hold.u = 1; hold[to] = 1; n = 4; }
        else { hold[to] = 1; n = 20; }
      } else if (dist > 150) {
        const r = R();
        if (r < .5 * lv.aggr) { hold[to] = 1; n = 12; }
        else if (r < .5 * lv.aggr + .12) { hold.u = 1; hold[to] = 1; n = 4; }
        else if (r < .75) { hold[away] = 1; n = 10; }
      } else {
        const r = R();
        first = r < .3 ? { p: 1 } : r < .55 ? { k: 1 } : r < .68 ? { p: 1 } : r < .8 ? { k: 1 } : null;
        if (r >= .55 && r < .8) hold.d = 1;
        if (!first) { hold[away] = 1; n = 10; } else n = Math.max(n, 8);
      }
      this.plan = { hold, first, n: Math.max(2, n) };
      return this.think(g);
    }
  }

  class Game {
    constructor(o) {
      this.o = o; this.sfx = o.sfx || (() => {});
      this.f = [new Fighter(o.p1, 0), new Fighter(o.p2, 1)];
      this.f[0].foe = this.f[1]; this.f[1].foe = this.f[0];
      this.ai = [0, 1].map(i => o.cpu[i] ? new AI(this.f[i], LEVELS[o.diff] || LEVELS.normal) : null);
      this.round = 0; this.fx = []; this.proj = []; this.t = 0; this.shake = 0; this.stop = 0; this.freeze = 0; this.result = null; this.combo = null;
      this.newRound();
    }
    newRound() {
      this.round++;
      for (const f of this.f) f.reset();
      this.proj = []; this.timer = ROUND; this.phase = "intro"; this.pt = 0; this.text = null; this.combo = null;
    }
    step(raw) {
      this.t++;
      if (this.freeze > 0) { this.freeze--; return; }
      if (this.stop > 0) { this.stop--; this.shake *= .9; return; }
      if (this.phase === "over") { for (const f of this.f) f.t++; this.particles(); return; }
      if (this.phase === "ko" && this.pt < 70 && this.t % 2) return;
      this.pt++;
      if (this.phase === "intro") {
        if (this.pt === 2) this.sfx("round");
        if (this.pt === 62) this.sfx("fight");
        if (this.pt >= 92) { this.phase = "fight"; this.pt = 0; }
      }
      const live = this.phase === "fight";
      const input = [0, 1].map(i => !live ? {} : this.ai[i] ? this.ai[i].think(this) : raw[i] || {});
      for (const i of [0, 1]) this.control(this.f[i], input[i]);
      for (const f of this.f) this.physics(f);
      this.separate();
      this.melee();
      this.projectiles();
      this.particles();
      for (const f of this.f) { if (f.flash > 0) f.flash--; f.shown += (f.hp - f.shown) * (f.shown > f.hp && this.t % 60 > 30 ? .08 : .02); }
      if (this.combo && --this.combo.t <= 0) this.combo = null;
      this.shake *= .85;
      if (live) {
        this.timer--;
        const ko = this.f.some(f => f.hp <= 0);
        if (ko || this.timer <= 0) { this.phase = "ko"; this.pt = 0; this.text = ko ? "K.O." : "TIME"; this.sfx(ko ? "ko" : "time"); }
      } else if (this.phase === "ko") this.settle();
    }
    settle() {
      const [a, b] = this.f;
      if (this.pt === 110) {
        const ra = a.hp / a.def.hp, rb = b.hp / b.def.hp;
        const w = Math.abs(ra - rb) < .001 ? -1 : ra > rb ? 0 : 1;
        if (w < 0) { a.wins++; b.wins++; this.text = "DRAW"; }
        else { const f = this.f[w]; f.wins++; f.set("win"); f.vx = 0; if (f.foe.hp > 0) f.foe.set("lose"); this.text = f.def.name.toUpperCase() + " WINS"; }
        this.sfx("win");
      }
      if (this.pt === 230) {
        if (a.wins >= 2 || b.wins >= 2) {
          this.phase = "over";
          this.result = { winner: a.wins >= 2 && b.wins >= 2 ? -1 : a.wins >= 2 ? 0 : 1 };
        } else this.newRound();
      }
    }
    control(f, inp) {
      f.t++;
      if (f.inv > 0) f.inv--;
      const neutral = NEUTRAL.includes(f.state) && f.grounded;
      if (neutral && this.phase !== "ko") f.face = f.foe.x >= f.x ? 1 : -1;
      const back = f.face > 0 ? inp.l : inp.r, fwd = f.face > 0 ? inp.r : inp.l;
      f.buf.push(inp.d ? (fwd ? 3 : back ? 1 : 2) : fwd ? 6 : back ? 4 : 5);
      if (f.buf.length > 20) f.buf.shift();
      const pr = k => inp[k] && !f.prev[k];
      const press = { p: pr("p"), k: pr("k"), sp: pr("sp"), su: pr("su") || (inp.p && inp.k && (pr("p") || pr("k"))) };
      f.prev = Object.assign({}, inp);
      f.hold = { back: !!back, fwd: !!fwd, down: !!inp.d };
      f.guard = !!back && Math.abs(f.foe.x - f.x) < 340 && (f.foe.state === "attack" || this.proj.some(p => p.owner === f.foe));
      switch (f.state) {
        case "hit": case "block":
          if (--f.stun <= 0) { f.set(inp.d ? "crouch" : "idle"); f.combo = 0; }
          return;
        case "down":
          if (f.hp > 0 && f.t > 44) { f.set("idle"); f.inv = 12; f.combo = 0; }
          return;
        case "land": if (f.t > f.lag) f.set("idle"); return;
        case "attack": return this.runMove(f);
        case "jump":
          if (!f.airUsed && (press.p || press.k)) this.start(f, NK.MOVES[press.k ? "jkick" : "jpunch"]);
          return;
        case "idle": case "walk": case "crouch": break;
        default: return;
      }
      if (!f.grounded) return;
      if (press.su && f.meter >= 100) return this.start(f, f.def.super, true);
      if (press.sp || (press.p && this.motion(f.buf))) return this.start(f, f.def.special);
      if (press.p) return this.start(f, NK.MOVES[inp.d ? "cpunch" : "jab"]);
      if (press.k) return this.start(f, NK.MOVES[inp.d ? "sweep" : "kick"]);
      if (inp.u) {
        f.set("jump"); f.vy = -16.5; f.airUsed = false;
        f.vx = fwd ? f.def.jumpX * f.face : back ? -f.def.jumpX * f.face : 0;
        return this.sfx("jump");
      }
      const st = inp.d ? "crouch" : fwd || back ? "walk" : "idle";
      if (f.state !== st) f.set(st);
      f.vx = st === "walk" ? (fwd ? f.def.walk : -f.def.back) * f.face : 0;
    }
    motion(buf) {
      let st = 0;
      for (const d of buf.slice(-16)) {
        if (st === 0 && d === 2) st = 1;
        else if (st === 1 && d === 3) st = 2;
        else if (st === 2 && d === 6) return true;
      }
      return false;
    }
    start(f, m, sup) {
      if (m.proj && !sup && this.proj.some(p => p.owner === f)) m = NK.MOVES.jab;
      const air = !!m.air;
      f.set("attack"); f.move = m; f.hits = 0; f.lastHit = -99; f.super = !!sup; f.buf.length = 0; f.dashStop = false;
      if (air) f.airUsed = true; else f.vx = 0;
      if (m.inv) f.inv = Math.max(f.inv, m.inv);
      if (sup) { f.meter = 0; f.inv = Math.max(f.inv, m.s + 8); this.freeze = 48; this.superBy = f; this.superAt = this.t; this.sfx("super"); }
      else this.sfx(m === f.def.special ? "special" : "swing");
    }
    runMove(f) {
      const m = f.move, t = f.t;
      if (m.proj && t === m.proj.at) {
        const p = m.proj;
        this.proj.push({ owner: f, def: p, kind: p.kind, x: f.x + f.face * 62 * f.s, y: FLOOR + p.y * f.s, vx: p.vx * f.face, w: p.w, h: p.h, hits: p.hits || 1, done: 0, cd: 0 });
        this.sfx(p.kind === "wave" || p.kind === "slide" ? "quake" : "orb");
        if (p.kind === "wave" || p.kind === "slide") this.shake = 6;
      }
      if (m.dash) {
        const on = t >= m.s && t < m.s + m.a && !f.dashStop;
        f.vx = on ? m.dash * f.face : f.vx * .7;
        if (on && t % 2) { f.trail.push({ x: f.x, y: f.y, t: 10 }); }
      }
      if (m.rise && t === m.s) { f.vy = m.rise[1]; f.vx = m.rise[0] * f.face; this.sfx("gale"); }
      if (m.air || m.rise) return;
      if (!m.dash) f.vx *= .7;
      if (t >= m.s + m.a + m.r) f.set(f.hold.down ? "crouch" : "idle");
    }
    physics(f) {
      for (const tr of f.trail) tr.t--;
      f.trail = f.trail.filter(tr => tr.t > 0);
      if (f.y < 0 || f.vy < 0) {
        f.vy += G; f.y += f.vy; f.x += f.vx;
        if (f.y >= 0) {
          f.y = 0; f.vy = 0;
          if (f.state === "air") { f.set("down"); f.vx = 0; this.sfx("thud"); this.shake = Math.max(this.shake, 7); this.dust(f.x); }
          else if (f.state === "attack" || f.state === "jump") { f.lag = f.state === "attack" && f.move.rise ? 14 : 3; f.set("land"); f.vx = 0; }
          else if (f.state === "hit") f.vx *= .5;
        }
      } else {
        f.x += f.vx;
        if (["hit", "block", "down", "land", "win", "lose"].includes(f.state)) f.vx *= .82;
      }
      const m = 28 * f.s;
      f.x = Math.max(LEFT + m, Math.min(RIGHT - m, f.x));
    }
    separate() {
      const [a, b] = this.f, min = 28 * a.s + 28 * b.s - 4, dx = b.x - a.x;
      if (Math.abs(dx) >= min || Math.abs(a.y - b.y) > 150 || a.state === "down" || b.state === "down") return;
      const dir = dx === 0 ? (a.face > 0 ? 1 : -1) : Math.sign(dx), push = (min - Math.abs(dx)) / 2;
      a.x -= dir * push; b.x += dir * push;
      for (const f of this.f) { const m = 28 * f.s; f.x = Math.max(LEFT + m, Math.min(RIGHT - m, f.x)); }
      if (Math.abs(b.x - a.x) < min - 1) { if (a.x < LEFT + 80) b.x = a.x + dir * min; else a.x = b.x - dir * min; }
    }
    canHit(d, m, prior) {
      if (d.inv > 0 || d.state === "down") return false;
      return d.state !== "air" || ((m.hits || 1) > 1 && prior > 0);
    }
    melee() {
      for (const a of this.f) {
        if (a.state !== "attack") continue;
        const m = a.move, t = a.t, hits = m.hits || 1;
        if (!m.box || t < m.s || t >= m.s + m.a || a.hits >= hits || (a.hits && t - a.lastHit < (m.gap || 0))) continue;
        const d = a.foe, hb = a.box(m.box), hu = d.hurt();
        if (!this.canHit(d, m, a.hits) || !hit(hb, hu)) continue;
        a.hits++; a.lastHit = t;
        const x = (Math.max(hb.x, hu.x) + Math.min(hb.x + hb.w, hu.x + hu.w)) / 2, y = (Math.max(hb.y, hu.y) + Math.min(hb.y + hb.h, hu.y + hu.h)) / 2;
        this.resolve(a, d, m, a.hits === hits, a.face, x, y);
        if (m.stopOnHit) { a.dashStop = true; a.t = m.s + m.a; a.vx = -a.face * 3; }
      }
    }
    resolve(a, d, m, last, dir, x, y) {
      const lvl = m.lvl || "mid";
      const blocks = (NEUTRAL.includes(d.state) || d.state === "block") && d.grounded && d.hold.back &&
        (lvl === "low" ? d.hold.down : lvl === "over" ? !d.hold.down : true);
      const p = a.def.power;
      if (blocks) {
        d.blockLow = d.hold.down; d.set("block"); d.stun = m.bs; d.vx = dir * (m.push || 4) * 1.2;
        if (m.chip) d.hp = Math.max(0, d.hp - Math.round(m.dmg * p * .18));
        a.meter = Math.min(100, a.meter + (a.super ? 0 : 4)); d.meter = Math.min(100, d.meter + 3);
        if (Math.abs(d.x - (dir > 0 ? RIGHT : LEFT)) < 70 && !m.kind) a.vx = -dir * (m.push || 4);
        this.stop = 5; this.burst(x, y, "#9ad8ff", 8, true); this.sfx("block");
        if (d.hp <= 0) { d.set("air"); d.vy = -9; d.vx = dir * 5; d.y = Math.min(d.y, -1); }
        return;
      }
      const dmg = Math.round(m.dmg * p * Math.max(.3, Math.pow(.86, d.combo)));
      d.hp = Math.max(0, d.hp - dmg); d.combo++; d.flash = 7;
      if (d.combo >= 2) this.combo = { side: a.side, n: d.combo, t: 80 };
      a.meter = Math.min(100, a.meter + (a.super ? 0 : dmg * .14)); d.meter = Math.min(100, d.meter + dmg * .08);
      if (d.hp <= 0 || m.kd || (m.kdLast && last) || !d.grounded) {
        const final = d.hp <= 0 || m.kd || (m.kdLast && last);
        d.set("air"); d.vy = final ? -10 : -6; d.vx = dir * (final ? 5 : 2); d.y = Math.min(d.y, -1);
      } else { d.set("hit"); d.stun = m.hs; d.vx = dir * (m.push || 4); }
      if (Math.abs(d.x - (dir > 0 ? RIGHT : LEFT)) < 70 && !m.kind && a.grounded) a.vx = -dir * (m.push || 4);
      this.stop = dmg > 80 ? 10 : 7; this.shake = Math.max(this.shake, Math.min(14, dmg / 8));
      this.burst(x, y, a.def.glow, dmg > 80 ? 22 : 14, false);
      this.sfx(dmg > 80 ? "heavy" : "hit");
    }
    projectiles() {
      for (const p of this.proj) { p.x += p.vx; if (p.cd > 0) p.cd--; }
      const box = p => ({ x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h });
      for (const p of this.proj) for (const q of this.proj) {
        if (p.owner === q.owner || p.hits <= 0 || q.hits <= 0 || !hit(box(p), box(q))) continue;
        p.hits--; q.hits--; this.burst((p.x + q.x) / 2, (p.y + q.y) / 2, "#ffd98a", 16, false); this.sfx("block");
      }
      for (const p of this.proj) {
        const d = p.owner.foe;
        if (p.hits <= 0 || p.cd > 0 || !this.canHit(d, p.def, p.done)) continue;
        const hu = d.hurt();
        if (!hit(box(p), hu)) continue;
        p.hits--; p.done++; p.cd = p.def.gap || 0;
        this.resolve(p.owner, d, Object.assign({ kind: 1 }, p.def), p.hits === 0, Math.sign(p.vx), p.x + Math.sign(p.vx) * p.w * .3, Math.max(hu.y + 20, p.y));
      }
      this.proj = this.proj.filter(p => p.hits > 0 && p.x > -120 && p.x < NK.W + 120);
    }
    burst(x, y, col, n, soft) {
      this.fx.push({ ring: 1, x, y, r: 6, life: 14, max: 14, col });
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = (soft ? 2 : 4) + Math.random() * (soft ? 3 : 7);
        this.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 16 + Math.random() * 12, max: 28, col: i % 3 ? col : "#fff8e0", size: 2 + Math.random() * 4 });
      }
    }
    dust(x) {
      for (let i = 0; i < 14; i++) this.fx.push({ x: x + (Math.random() - .5) * 90, y: FLOOR - 4, vx: (Math.random() - .5) * 4, vy: -Math.random() * 2, life: 24, max: 24, col: "#b9a7c9", size: 4 + Math.random() * 6, dust: 1 });
    }
    particles() {
      for (const p of this.fx) { p.life--; if (p.ring) p.r += 5; else { p.x += p.vx; p.y += p.vy; p.vx *= .9; p.vy = p.vy * .9 + (p.dust ? 0 : .25); } }
      this.fx = this.fx.filter(p => p.life > 0);
    }
  }
  NK.Game = Game;
})();
