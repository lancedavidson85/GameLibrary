/* The animals: how they look, how they wander, how they come running when Isla brings their food,
   and how they go out in the morning and home to bed at dusk. */
import { THREE, Builder, PLAIN, angleDiff, seeded, unseason, clamp } from "./kit.js";
import { FIELDS, POND, TREES } from "./layout.js";
import { foodFor, bubble } from "./food.js";
import { DUSK } from "./clock.js";

const EYE = "#2b1d18", HOOF = "#5a4634", PINK = "#f29aa8", BEAK = "#ffb03b";

function eyes(b, x, y, z, r = .045, white = false) {
  for (const s of [-1, 1]) {
    if (white) b.ball("#ffffff", r * 1.35, s * x, y, z - r * .3);
    b.ball(EYE, r, s * x, y, z).ball("#ffffff", r * .35, s * x + r * .3, y + r * .35, z + r * .65);
  }
  return b;
}

/* Each model faces +z. head is built around its pivot, which nods it down to eat. legs hang from their hips. */
const MODELS = {
  horse: {
    body: (b, L) => b.round(L.coat, .78, .78, 1.85, 0, 1.38, 0, .3).ball(L.coat, .42, 0, 1.4, .55, { sz: 1.1 }).ball(L.coat, .4, 0, 1.42, -.55),
    tail: [[0, 1.5, -.9], (b, L) => { b.rod(L.mane, .07, .16, .95, 0, -.42, -.2, { rx: .45 }, 7); for (let i = 0; i < 3; i++) b.blob(L.mane, .1, 0, -.2 - i * .25, -.12 - i * .1); }],
    neck: [0, 1.55, .72],
    head: (b, L) => {
      b.round(L.coat, .42, .95, .5, 0, .42, .22, .18, { rx: .55 }).round(L.coat, .4, .4, .85, 0, .85, .72, .16, { rx: .5 });
      b.round(L.nose, .38, .3, .3, 0, .66, 1.02, .12).ball(EYE, .035, -.08, .66, 1.17).ball(EYE, .035, .08, .66, 1.17);
      eyes(b, .19, .92, .8).cone(L.coat, .08, .24, -.11, 1.12, .55, undefined, 6).cone(L.coat, .08, .24, .11, 1.12, .55, undefined, 6);
      for (let t = 0; t < 5; t++) b.blob(L.mane, .13, 0, .22 + t * .17, .02 + t * .12);
      b.blob(L.mane, .1, 0, 1.06, .7);
      if (L.blaze) b.round("#fff8ee", .12, .04, .55, 0, 1.03, .84, .02, { rx: .5 });
    },
    hips: [[-.24, 1.05, .66], [.24, 1.05, .66], [-.24, 1.05, -.66], [.24, 1.05, -.66]],
    leg: (b, L) => b.round(L.coat, .19, .92, .2, 0, -.46, 0, .08).round(L.socks ? "#fff8ee" : L.coat, .21, .22, .22, 0, -.84, 0, .06).round(HOOF, .22, .14, .24, 0, -.98, 0, .05)
  },
  cow: {
    body: (b, L) => {
      b.round(L.coat, 1, .9, 1.95, 0, 1.2, 0, .28);
      if (L.patch) for (const [x, y, z, o] of [[-.46, 1.3, .3, { sx: .3 }], [.47, 1.12, -.45, { sx: .3, sz: 1.4 }], [.15, 1.63, -.2, { sy: .3, sx: 1.4 }], [-.47, 1.05, -.6, { sx: .3 }]]) b.blob(L.patch, .32, x, y, z, o);
      b.ball(PINK, .2, 0, .74, -.5);
    },
    tail: [[0, 1.55, -1], (b, L) => b.rod(L.coat, .035, .04, .85, 0, -.42, -.03, { rx: .15 }, 5).blob(L.patch || "#6d4a3a", .1, 0, -.85, -.08)],
    neck: [0, 1.45, .95],
    head: (b, L) => {
      b.round(L.coat, .56, .56, .62, 0, 0, .28, .2).round(PINK, .5, .3, .28, 0, -.17, .58, .12).ball(EYE, .04, -.1, -.15, .72).ball(EYE, .04, .1, -.15, .72);
      eyes(b, .24, .08, .44);
      for (const s of [-1, 1]) b.round(L.coat, .3, .1, .16, s * .38, .12, .15, .05, { rz: s * .3 }).cone("#f3e6c8", .06, .24, s * .18, .34, .12, { rz: -s * .5 }, 6);
      if (L.patch) b.blob(L.patch, .14, .14, .14, .46, { sz: .4 });
    },
    hips: [[-.32, .82, .68], [.32, .82, .68], [-.32, .82, -.68], [.32, .82, -.68]],
    leg: (b, L) => b.round(L.coat, .24, .8, .26, 0, -.4, 0, .08).round(HOOF, .27, .12, .29, 0, -.76, 0, .04)
  },
  sheep: {
    body: (b, L) => {
      b.blob(L.wool, .55, 0, .85, 0, { sx: .95, sy: .8, sz: 1.2 });
      for (const [x, y, z] of [[.3, 1.05, .3], [-.3, 1.05, .3], [.3, 1.05, -.3], [-.3, 1.05, -.3], [0, 1.16, 0], [0, .95, -.6], [.38, .82, 0], [-.38, .82, 0]]) b.blob(L.wool, .3, x, y, z);
    },
    tail: [[0, .9, -.72], (b, L) => b.blob(L.wool, .14, 0, -.04, -.04)],
    neck: [0, .95, .62],
    head: (b, L) => {
      b.round(L.face, .3, .36, .42, 0, -.02, .18, .13, { rx: .3 }).blob(L.wool, .19, 0, .17, .06).ball(PINK, .04, 0, -.12, .4);
      for (const s of [-1, 1]) b.round(L.face, .2, .07, .1, s * .22, .04, .08, .03, { rz: s * .4 });
      eyes(b, .13, .06, .28, .035, true);
    },
    hips: [[-.2, .5, .32], [.2, .5, .32], [-.2, .5, -.32], [.2, .5, -.32]],
    leg: (b, L) => b.round(L.face, .1, .5, .1, 0, -.25, 0, .04)
  },
  pig: {
    body: (b, L) => {
      b.round(L.skin, .78, .72, 1.25, 0, .7, 0, .33);
      if (L.spot) for (const [x, y, z] of [[.36, .78, .2], [-.33, .66, -.3], [.1, 1.04, -.25]]) b.blob(L.spot, .2, x, y, z, { sx: x ? .35 : 1, sy: x ? 1 : .3 });
    },
    tail: [[0, .88, -.66], (b, L) => b.add(new THREE.TorusGeometry(.08, .025, 5, 10, 5), L.skin, 0, 0, -.02, { ry: Math.PI / 2 })],
    neck: [0, .75, .55],
    head: (b, L) => {
      b.round(L.skin, .6, .52, .45, 0, 0, .15, .2).rod(L.snout, .15, .15, .14, 0, -.06, .42, { rx: Math.PI / 2 }, 10);
      b.ball(EYE, .03, -.05, -.06, .5).ball(EYE, .03, .05, -.06, .5);
      for (const s of [-1, 1]) b.cone(L.skin, .11, .24, s * .18, .27, .14, { rx: .9, rz: -s * .3 }, 6);
      eyes(b, .16, .08, .35, .04);
    },
    hips: [[-.22, .38, .38], [.22, .38, .38], [-.22, .38, -.38], [.22, .38, -.38]],
    leg: (b, L) => b.round(L.skin, .15, .38, .15, 0, -.19, 0, .05).round(HOOF, .16, .07, .16, 0, -.35, 0, .02)
  },
  chicken: {
    body: () => {},
    neck: [0, .22, 0],
    head: (b, L) => {
      b.ball(L.coat, .24, 0, .18, 0, { sz: 1.25 }).cone(L.tail || L.coat, .15, .32, 0, .32, -.28, { rx: -.6 }, 7);
      for (const s of [-1, 1]) b.blob(L.wing || L.coat, .13, s * .2, .2, -.02, { sx: .4, sz: 1.5 });
      if (L.spot) for (const [x, y, z] of [[.18, .25, .1], [-.2, .12, -.08], [.05, .38, -.12], [-.1, .3, .15]]) b.ball(L.spot, .04, x, y, z);
      b.ball(L.coat, .13, 0, .45, .18);
      for (const z of [.1, .18, .26]) b.ball("#e8483f", .055, 0, .59, z);
      b.cone(BEAK, .05, .13, 0, .44, .34, { rx: Math.PI / 2 }, 6).ball("#e8483f", .04, 0, .35, .27);
      eyes(b, .09, .48, .25, .025);
    },
    hips: [[-.07, .2, 0], [.07, .2, 0]],
    leg: () => new Builder().rod(BEAK, .02, .02, .2, 0, -.1, 0, undefined, 5).box(BEAK, .1, .02, .14, 0, -.2, .04)
  },
  duck: {
    body: () => {},
    neck: [0, .15, 0],
    head: (b, L) => {
      b.ball(L.coat, .26, 0, .2, 0, { sz: 1.4, sy: .75 }).ball(L.chest || L.coat, .18, 0, .22, .24).cone(L.coat, .12, .26, 0, .3, -.38, { rx: -1.1 }, 6);
      for (const s of [-1, 1]) b.blob(L.wing || L.coat, .14, s * .2, .24, -.05, { sx: .35, sz: 1.6 });
      if (L.chest) b.rod("#ffffff", .1, .1, .03, 0, .37, .27, undefined, 10);
      b.ball(L.head || L.coat, .15, 0, .48, .28).round("#ff9a2e", .14, .05, .2, 0, .44, .46, .03);
      eyes(b, .08, .52, .34, .022);
    },
    hips: [[-.08, .15, -.02], [.08, .15, -.02]],
    leg: () => new Builder().rod("#ff9a2e", .02, .02, .15, 0, -.07, 0, undefined, 5).box("#ff9a2e", .12, .02, .14, 0, -.15, .05)
  }
};

/* r is how much room each needs. walk and come are speeds. high is where the thought bubble floats. */
/* Which home each kind sleeps in. */
export const HOME_OF = { horse: "stables", cow: "barn", sheep: "fold", pig: "sty", chicken: "coop", duck: "duckhouse" };

export const KINDS = {
  horse: { field: "paddock", many: "horses", r: .85, walk: 1.5, come: 3.4, high: 2.95, graze: 1.35, step: 2.4, dot: "#8b4a2b" },
  cow: { field: "pasture", many: "cows", r: .95, walk: 1.1, come: 2.8, high: 2.4, graze: .85, step: 2.6, dot: "#ffffff" },
  sheep: { field: "sheepfield", many: "sheep", r: .6, walk: 1, come: 2.6, high: 1.75, graze: .95, step: 4, dot: "#fff3c4", flock: true },
  pig: { field: "pigyard", many: "pigs", r: .62, walk: 1, come: 2.6, high: 1.55, graze: .5, step: 4.4, dot: "#ff9eb5" },
  chicken: { field: "chickenyard", many: "chickens", r: .28, walk: .9, come: 2.4, high: 1.05, graze: .75, step: 9, dot: "#ffd23f", peck: true, flock: true },
  duck: { field: null, many: "ducks", r: .3, walk: .7, come: 2.2, high: .95, graze: .6, step: 8, dot: "#9be7ff", peck: true, flock: true }
};

const MALLARD = { coat: "#a39b8f", chest: "#7a4a32", head: "#2f7d4f", wing: "#8d867a" };
export const ANIMALS = [
  ["horse", "Star", { coat: "#8b4a2b", mane: "#2e1f18", nose: "#6d3a22", blaze: true, socks: true }],
  ["horse", "Biscuit", { coat: "#e0b36a", mane: "#fff3d6", nose: "#c99a58" }],
  ["cow", "Daisy", { coat: "#fbf8f0", patch: "#2f2a2a" }],
  ["cow", "Buttercup", { coat: "#fbf8f0", patch: "#a0522d" }],
  ["cow", "Clover", { coat: "#c98d55" }],
  ["sheep", "Woolly", { wool: "#fbf6e8", face: "#3b3030" }],
  ["sheep", "Cotton", { wool: "#fffdf6", face: "#f1d9c4" }],
  ["sheep", "Snowy", { wool: "#fbf6e8", face: "#3b3030" }],
  ["sheep", "Pebble", { wool: "#9b958c", face: "#2a2424" }],
  ["sheep", "Muffin", { wool: "#f3e6cf", face: "#5a4634" }],
  ["pig", "Rosie", { skin: "#f6a5b4", snout: "#ee8a9c" }],
  ["pig", "Truffle", { skin: "#f3b0bb", snout: "#e8909f", spot: "#6d4a3a" }],
  ["pig", "Peanut", { skin: "#f6c2a8", snout: "#eaa486", spot: "#d9824a" }],
  ["chicken", "Henrietta", { coat: "#fbf8f0" }],
  ["chicken", "Nugget", { coat: "#b5651d", tail: "#3b2a1c" }],
  ["chicken", "Goldie", { coat: "#e8b04a", wing: "#d18f2a" }],
  ["chicken", "Speckle", { coat: "#6f6a66", spot: "#ffffff" }],
  ["chicken", "Ruby", { coat: "#a8382c", tail: "#2f2a2a" }],
  ["chicken", "Pip", { coat: "#f3e6c8", wing: "#e3cfa3" }],
  ["duck", "Puddle", { coat: "#fbfaf5" }],
  ["duck", "Waddles", { coat: "#fbfaf5" }],
  ["duck", "Dot", MALLARD],
  ["duck", "Splash", MALLARD],
  /* The young ones stay close to their mums. */
  ["horse", "Pebbles", { coat: "#e0b36a", mane: "#fff3d6", nose: "#c99a58", mum: "Biscuit" }],
  ["cow", "Bramble", { coat: "#c98d55", mum: "Clover" }],
  ["sheep", "Skippy", { wool: "#fffdf6", face: "#3b3030", mum: "Woolly" }],
  ["sheep", "Hops", { wool: "#fffdf6", face: "#f1d9c4", mum: "Cotton" }],
  ["pig", "Wiggles", { skin: "#f6b5c0", snout: "#ee8a9c", mum: "Rosie" }],
  ["chicken", "Peep", { coat: "#ffe27a", mum: "Henrietta" }],
  ["chicken", "Cheep", { coat: "#ffe9a0", mum: "Henrietta" }],
  ["duck", "Paddle", { coat: "#ffe27a", mum: "Puddle" }]
];
const YOUNG = .55;

/* Ducks keep to the pond and its banks. */
const SWIM = { rx: POND.rx - 1.2, rz: POND.rz - 1.2 }, BANK = { rx: POND.rx + 3.4, rz: POND.rz + 3.2 };
const inPond = (x, z, e) => ((x - POND.x) / e.rx) ** 2 + ((z - POND.z) / e.rz) ** 2 < 1;
const inside = (p, r) => p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1;

class Animal {
  constructor(kind, name, look, x, z, rand) {
    const M = MODELS[kind], young = !!look.mum, base = KINDS[kind];
    /* Young animals are smaller and quicker on their feet. */
    const K = young ? { ...base, r: base.r * .6, high: base.high * YOUNG + .25, walk: base.walk * 1.15, come: base.come * 1.1, step: base.step * 1.5 } : base;
    this.young = young;
    this.mumName = look.mum;
    this.s = young ? YOUNG : 1;
    Object.assign(this, { thirst: rand() * .8, look: 0, kind, name, K, x, z, rand, turn: rand() * 6.3, speed: 0, phase: rand() * 6, time: rand() * 9, hungry: true, heart: 0, state: "idle", wait: rand() * 3, nod: 0 });
    /* where is "home" or "out". path is a list of spots to walk through, such as in through the door. */
    Object.assign(this, { where: "home", path: null, going: null, asleep: false, follow: false, sleepy: false, leave: 0, rest: 0 });
    this.food = foodFor(kind);
    this.root = new THREE.Group();
    const body = new Builder();
    M.body(body, look);
    if (body.p.length) { this.bodyMesh = body.mesh(); this.root.add(this.bodyMesh); }
    if (M.tail) {
      const t = new Builder();
      M.tail[1](t, look);
      this.tail = new THREE.Group();
      this.tail.position.set(...M.tail[0]);
      this.tail.add(t.mesh());
      this.root.add(this.tail);
    }
    const head = new Builder();
    M.head(head, look);
    this.head = new THREE.Group();
    this.head.position.set(...M.neck);
    this.head.add(head.mesh());
    this.root.add(this.head);
    const legShape = (M.leg(new Builder(), look) || new Builder()).geometry();
    this.legs = M.hips.map(([hx, hy, hz]) => {
      const pivot = new THREE.Group(), leg = new THREE.Mesh(legShape, PLAIN);
      pivot.position.set(hx, hy, hz);
      leg.receiveShadow = true;
      pivot.add(leg);
      this.root.add(pivot);
      return pivot;
    });
    /* How far the body sinks when lying down to sleep. */
    this.rest = (K.peck ? .1 : M.hips[0][1] * .62) * this.s;
    this.sprite = new THREE.Sprite(bubble(this.food.id));
    const size = (kind === "chicken" || kind === "duck" ? .62 : .85) * (young ? .8 : 1) / this.s;
    this.sprite.scale.set(size, size, 1);
    this.root.add(this.sprite);
    this.root.scale.setScalar(this.s);
    unseason(this.root);
  }

  get swimming() { return this.kind === "duck" && inPond(this.x, this.z, SWIM); }

  /* A spot to wander to, away from walls and buildings. */
  pick(herd) {
    const weather = herd.world.weather;
    for (let tries = 0; tries < 10; tries++) {
      let x, z;
      const mum = this.mum, near = mum && mum.where === this.where && !mum.path;
      if (near) {
        /* Stay close to mum. */
        const a = this.rand() * Math.PI * 2, r = 1 + this.rand() * 1.6 + mum.K.r;
        ({ x, z } = herd.clampIn(this, mum.x + Math.cos(a) * r, mum.z + Math.sin(a) * r));
      } else if (this.where === "home") {
        const f = herd.range(this);
        x = f.x0 + this.rand() * (f.x1 - f.x0);
        z = f.z0 + this.rand() * (f.z1 - f.z0);
      } else if (this.sleepy && (this.kind === "duck" || this.rand() < .5)) {
        /* Sleepy animals drift towards their home, which makes them easier to round up. Ducks leave the water. */
        const f = this.home.front;
        ({ x, z } = herd.clampIn(this, f.x + (this.rand() - .5) * 10, f.z + (this.rand() - .5) * 10));
      } else if (this.kind === "duck") {
        const a = this.rand() * Math.PI * 2, wet = this.rand() < .65, k = wet ? Math.sqrt(this.rand()) * .9 : 1.05 + this.rand() * .25;
        x = POND.x + Math.cos(a) * (wet ? SWIM.rx : POND.rx) * k;
        z = POND.z + Math.sin(a) * (wet ? SWIM.rz : POND.rz) * k;
      } else if (weather?.shelter && tries < 6) {
        /* In rain or snow, huddle under a tree or by the home's door. */
        const spot = herd.shelter(this);
        ({ x, z } = herd.clampIn(this, spot.x + (this.rand() - .5) * 4, spot.z + (this.rand() - .5) * 4));
      } else if (this.thirst > 1 && tries < 3 && herd.trough(this)) {
        const t = herd.trough(this);
        if (herd.free(this, t.x, t.z)) return t;
        continue;
      } else {
        const f = herd.range(this);
        x = f.x0 + this.rand() * (f.x1 - f.x0);
        z = f.z0 + this.rand() * (f.z1 - f.z0);
        /* Stay near the last spot most of the time, so grazing looks unhurried. Herd animals drift back towards the others. */
        if (this.rand() < .7) {
          x = this.x + (x - this.x) * .35;
          z = this.z + (z - this.z) * .35;
        }
        if ((this.K.flock || this.kind === "cow") && this.rand() < .55) {
          const c = herd.centre(this);
          if (c) { x += (c.x - x) * .6; z += (c.z - z) * .6; }
        }
      }
      if (herd.free(this, x, z)) return { x, z };
    }
    return { x: this.x, z: this.z };
  }

  update(dt, herd, isla) {
    const K = this.K;
    this.time += dt;
    this.heart = Math.max(0, this.heart - dt);
    const toIsla = Math.hypot(isla.x - this.x, isla.z - this.z), clock = herd.clock;
    const wanted = this.hungry && herd.carry() === this.food.id && toIsla < 22 && !this.path && !this.asleep;
    this.sleepy = this.where === "out" && clock.sleepy;
    let goal = null, pace = K.walk;
    this.thirst += dt * (herd.clock.t > .1 && herd.clock.t < .6 ? .012 : .004);
    const tractor = herd.world.tractor, scary = tractor && tractor.driving && Math.abs(tractor.speed) > 1.2 && this.where === "out" && !this.follow && !this.path
      ? Math.hypot(tractor.x - this.x, tractor.z - this.z) : Infinity;

    if (this.path) {
      /* Walking in or out through the door, one spot at a time. */
      goal = this.path[0];
      pace = Math.max(K.walk * 1.3, K.come * .7);
      this.stuck += dt;
      const d = Math.hypot(goal.x - this.x, goal.z - this.z);
      if (d < this.best - .2) { this.best = d; this.stuck = 0; }
      if (d < (this.path.length > 1 ? .7 : .35) || this.stuck > 3) {
        this.path.shift();
        this.best = Infinity;
        this.stuck = 0;
        if (!this.path.length) { this.path = null; herd.arrive(this); goal = null; }
      }
    } else if (this.asleep) {
      this.state = "idle";
    } else if (scary < 8) {
      /* Trot away from a moving tractor. */
      const d = scary || 1;
      goal = herd.clampIn(this, this.x + (this.x - tractor.x) / d * 6, this.z + (this.z - tractor.z) / d * 6);
      Object.assign(this, { state: "walk", target: goal, stuck: 0, best: Infinity });
      pace = K.come * 1.2;
      if (!this.scared) { this.scared = true; herd.startled(this); }
    } else if (this.where === "home" && !clock.dusk && this.home.gate.open && (this.leave -= dt) <= 0 && this.state !== "eat" && !wanted) {
      herd.goOut(this);
      goal = this.path[0];
    } else if (this.follow) {
      /* Trot along just behind Isla, as near as the fence allows. */
      this.state = "follow";
      const dx = this.x - isla.x, dz = this.z - isla.z, d = Math.hypot(dx, dz) || 1, gap = K.r + 1.3 + this.gap;
      goal = herd.clampIn(this, isla.x + dx / d * gap, isla.z + dz / d * gap);
      pace = K.come;
      if (Math.hypot(goal.x - this.x, goal.z - this.z) < .4) goal = null;
    } else if (this.state === "follow") {
      this.state = "idle";
      this.wait = 1;
    } else if (this.state === "eat" || this.state === "happy") {
      this.wait -= dt;
      if (this.wait <= 0) { this.state = "idle"; this.wait = 1 + this.rand() * 3; }
    } else if (wanted) {
      /* Come over to Isla, or as near as the fence allows. */
      this.state = "come";
      const near = herd.clampIn(this, isla.x, isla.z);
      goal = near;
      pace = K.come;
      if (Math.hypot(near.x - this.x, near.z - this.z) < .6 || toIsla < K.r + 1.5) goal = null;
    } else if (this.state === "come") {
      this.state = "idle";
      this.wait = 1;
    } else if (this.state === "drink" || this.state === "play" || this.state === "rest") {
      this.wait -= dt;
      if (this.state === "rest" && (herd.world.weather?.shelter || clock.sleepy)) this.wait = 0;
      if (this.wait <= 0) { this.state = "idle"; this.wait = .5 + this.rand() * 2; }
    } else if (this.state === "idle") {
      this.wait -= dt;
      if (this.mum && Math.hypot(this.mum.x - this.x, this.mum.z - this.z) > 4.5) this.wait = Math.min(this.wait, .2);
      if (this.wait <= 0) this.choose(herd, isla, toIsla);
    }
    if (scary >= 8) this.scared = false;
    if (this.state === "walk" && !this.path && !this.target) { this.state = "idle"; this.wait = 1; }
    if (this.state === "walk" && !this.path) {
      goal = this.target;
      const d = Math.hypot(goal.x - this.x, goal.z - this.z);
      this.stuck += dt;
      if (d < this.best - .3) { this.best = d; this.stuck = 0; }
      if (d < .4 || this.stuck > 2.5) {
        this.state = "idle";
        this.wait = (this.young ? 1 : 2) + this.rand() * (this.young ? 3 : 6);
        this.grazing = this.rand() < .75;
        if (goal.drink && d < 1.2) Object.assign(this, { state: "drink", wait: 3.5 + this.rand() * 2, thirst: 0 });
        else if (goal.curious) Object.assign(this, { state: "happy", wait: 1.4 });
        goal = null;
      }
    }

    let want = 0;
    if (goal) {
      const dx = goal.x - this.x, dz = goal.z - this.z;
      this.turn += angleDiff(this.turn, Math.atan2(dx, dz)) * (1 - Math.exp(-dt * 4));
      /* Slow down for tight turns and near the end, so they don't skid. */
      const facing = Math.max(0, Math.cos(angleDiff(this.turn, Math.atan2(dx, dz))));
      want = pace * facing * Math.min(1, Math.hypot(dx, dz) / 1.2 + .3);
    } else if (!this.asleep && (this.state === "come" || this.state === "eat" || (this.state === "happy" && toIsla < 6))) {
      this.turn += angleDiff(this.turn, Math.atan2(isla.x - this.x, isla.z - this.z)) * (1 - Math.exp(-dt * 5));
    }
    this.speed += (want - this.speed) * (1 - Math.exp(-dt * 5));
    const nx = this.x + Math.sin(this.turn) * this.speed * dt, nz = this.z + Math.cos(this.turn) * this.speed * dt;
    const spot = this.path ? herd.slide(this, nx, nz) : herd.keep(this, nx, nz);
    this.x = spot.x;
    this.z = spot.z;
    this.pose(dt);
  }

  /* Deciding what to do next while standing about: wander, come and see Isla, have a lie in the sun, or play. */
  choose(herd, isla, toIsla) {
    const w = herd.world.weather, t = herd.clock.t, out = this.where === "out" && !this.path;
    const roll = this.rand();
    if (out && !this.young && toIsla < 10 && herd.islaStill > 1.5 && roll < .3) {
      const dx = this.x - isla.x, dz = this.z - isla.z, d = toIsla || 1, gap = this.K.r + 1.4;
      const spot = herd.clampIn(this, isla.x + dx / d * gap, isla.z + dz / d * gap);
      Object.assign(this, { target: { ...spot, curious: true }, state: "walk", stuck: 0, best: Infinity });
      return;
    }
    if (out && this.young && !this.K.peck && roll < .3) { Object.assign(this, { state: "play", wait: 1.6 + this.rand() * 1.5 }); return; }
    if (out && !this.K.peck && !w?.shelter && w?.type !== "snow" && t > .18 && t < .55 && roll > .88) { Object.assign(this, { state: "rest", wait: 10 + this.rand() * 10, grazing: false }); return; }
    this.target = this.pick(herd);
    Object.assign(this, { state: "walk", stuck: 0, best: Infinity });
  }

  pose(dt) {
    const K = this.K, moving = Math.min(1, this.speed / K.walk), swim = this.swimming, sleep = this.asleep, rest = this.state === "rest";
    this.phase += dt * this.speed * K.step;
    const s = Math.sin(this.phase), swing = .5 * Math.min(1, moving);
    this.legs.forEach((leg, i) => {
      leg.visible = !swim && !sleep && !rest;
      leg.rotation.x = (i === 0 || i === 3 ? s : -s) * swing;
    });
    let nod = Math.sin(this.phase) * .06 * moving;
    const munch = this.state === "eat" || this.state === "drink" || (this.state === "idle" && this.grazing);
    if (munch) nod = K.peck ? K.graze * Math.max(0, Math.sin(this.time * 6)) ** 4 : K.graze + Math.sin(this.time * 5) * .06;
    if (this.state === "happy" || this.state === "come" || this.state === "follow") nod = -.15;
    if (sleep) nod = K.peck ? .25 : .55;
    if (rest) nod = .2 + Math.sin(this.time * .7) * .05;
    this.nod += (nod - this.nod) * (1 - Math.exp(-dt * (K.peck ? 18 : 5)));
    this.head.rotation.x = this.nod;
    /* Turn the head to watch Isla when she is close by. */
    const isla = this.herdIsla;
    let look = 0;
    if (isla && !sleep && !munch && this.state !== "walk") {
      const d = Math.hypot(isla.x - this.x, isla.z - this.z);
      if (d < 7) look = clamp(angleDiff(this.turn, Math.atan2(isla.x - this.x, isla.z - this.z)), -.8, .8);
    }
    this.look += (look - this.look) * (1 - Math.exp(-dt * 4));
    this.head.rotation.y = this.look;
    /* Tails swish, faster when walking or happy; everyone breathes. */
    if (this.tail) {
      const fast = this.state === "happy" || this.state === "eat" ? 9 : 2.2 + moving * 3;
      this.tail.rotation.z = Math.sin(this.time * fast + this.phase) * (this.kind === "pig" ? .5 : .28) * (sleep ? .15 : 1);
      this.tail.rotation.x = .12 * moving + (this.kind === "horse" ? .1 : 0);
    }
    if (this.bodyMesh) {
      const b = 1 + Math.sin(this.time * (sleep || rest ? 1.1 : 1.9)) * (sleep || rest ? .022 : .012);
      this.bodyMesh.scale.set(b, b, 1);
    }
    /* Birds waddle; ducks bob on the water. */
    let y = 0;
    if (K.peck && !swim) this.root.rotation.z = Math.sin(this.phase) * .12 * moving;
    else this.root.rotation.z = 0;
    if (swim) y = -.12 + Math.sin(this.time * 2.2) * .025;
    else if (!K.peck) y = Math.abs(Math.cos(this.phase)) * .04 * moving;
    if (this.state === "happy" && this.wait > .8) y += Math.abs(Math.sin(this.time * 9)) * .18;
    if (this.state === "play") { y += Math.abs(Math.sin(this.time * 8)) * .3 * this.s; this.turn += dt * Math.sin(this.time * 2) * 2.5; }
    if ((sleep || rest) && !swim) y = -this.rest + Math.sin(this.time * 1.4) * .015;
    this.root.position.set(this.x, y, this.z);
    this.root.rotation.y = this.turn;
    /* A thought bubble shows what a hungry animal wants; a heart shows a happy one. */
    /* Over its head: a heart when happy, a moon when asleep, its food when hungry, and a little house when sleepy. */
    const icon = this.heart > 0 ? "heart" : sleep ? "moon" : this.hungry ? this.food.id : this.sleepy && !this.follow && !this.path ? "house" : null;
    this.sprite.visible = !!icon;
    if (icon) this.sprite.material = bubble(icon);
    this.sprite.position.set(0, (K.high + Math.sin(this.time * 2.4) * .08 - y) / this.s, 0);
  }
}

export class Herd {
  constructor(scene, world, chores, clock) {
    this.world = world;
    this.chores = chores;
    this.clock = clock;
    /* Homes that at least one animal has walked out of today. */
    this.left = new Set();
    this.hintTime = 0;
    const rand = seeded(77);
    this.fields = Object.fromEntries(FIELDS.map(f => [f.id, f]));
    this.animals = [];
    const count = {};
    for (const [kind, name, look] of ANIMALS) {
      const i = count[kind] = (count[kind] || 0) + 1, K = KINDS[kind];
      let x, z;
      if (kind === "duck") {
        const a = i * 1.6;
        x = POND.x + Math.cos(a) * SWIM.rx * .6;
        z = POND.z + Math.sin(a) * SWIM.rz * .6;
      } else {
        const f = this.fields[K.field];
        x = f.x0 + 6 + (i * 0.37 % 1) * (f.x1 - f.x0 - 12);
        z = f.z1 - 6 - (i * 0.61 % 1) * Math.min(14, f.z1 - f.z0 - 12);
        if (K.field === "chickenyard" || K.field === "pigyard") z = f.z0 + 6 + (i * 0.61 % 1) * 12;
      }
      const a = new Animal(kind, name, look, x, z, rand);
      a.home = world.homes.find(h => h.id === HOME_OF[kind]);
      /* A sleeping spot of its own, in rows across the floor. */
      const n = ANIMALS.filter(x => x[0] === kind).length, cols = Math.ceil(Math.sqrt(n * 1.6)), rows = Math.ceil(n / cols);
      a.bed = a.home.slot(((i - 1) % cols + .5) / cols, (Math.floor((i - 1) / cols) + .5) / rows);
      a.gap = (i - 1) * (K.flock ? .35 : .9);
      a.where = "out";
      const p = this.keep(a, x, z);
      a.x = p.x;
      a.z = p.z;
      scene.add(a.root);
      this.animals.push(a);
      world.things.push({
        get x() { return a.x; },
        get z() { return a.z; },
        r: K.r + 2.2,
        animal: a,
        /* Feeding or leading beats a nearby gate, since that's what Isla came for. */
        keen: () => !a.path && !a.asleep && ((a.hungry && this.carry() === a.food.id) || (a.sleepy && !a.follow)),
        label: () => {
          if (a.path || a.asleep) return "";
          if (a.hungry && this.carry() === a.food.id) return `feed ${a.name}`;
          if (a.sleepy && !a.follow) return `lead ${a.name} home`;
          return a.hungry ? `say hello to ${a.name}` : `pat ${a.name}`;
        },
        use: () => this.use(a)
      });
    }
    for (const a of this.animals) a.mum = this.animals.find(b => b.name === a.mumName) || null;
    world.animals = this.animals;
    this.islaStill = 0;
    this.shelters = {};
    this.morning();
  }

  /* A new day: everyone wakes up hungry in their own home, with the gates shut. */
  morning() {
    this.left.clear();
    for (const g of this.world.gates) g.set(false);
    for (const a of this.animals) {
      Object.assign(a, { where: "home", path: null, going: null, asleep: false, follow: false, hungry: true, heart: 0, state: "idle", speed: 0, wait: a.rand() * 3 });
      this.settle(a);
    }
  }

  /* Pops an animal straight onto its sleeping spot. */
  settle(a, sleep = false) {
    Object.assign(a, { where: "home", path: null, going: null, follow: false, asleep: sleep, x: a.bed.x, z: a.bed.z, turn: a.home.turn * Math.PI / 2 + Math.PI + (a.rand() - .5) * .8 });
    a.leave = .3 + a.rand() * 2.6;
    a.pose(0);
  }

  out(kind) { return this.animals.filter(a => a.kind === kind && a.where !== "home"); }
  homeCount(kind) { return this.animals.filter(a => a.kind === kind && a.where === "home" && !a.path).length; }
  tucked(kind) { return this.homeCount(kind) === this.of(kind).length && !this.homeOf(kind).gate.open; }
  homeOf(kind) { return this.world.homes.find(h => h.id === HOME_OF[kind]); }

  /* Out through the doorway and a little way into the field. */
  goOut(a) {
    const h = a.home, f = h.front, dx = f.x - h.door.x, dz = f.z - h.door.z, d = Math.hypot(dx, dz), side = (a.rand() - .5) * 6, far = 2 + a.rand() * 4;
    const end = this.clampIn({ ...a, where: "out" }, f.x + dx / d * far - dz / d * side, f.z + dz / d * far + dx / d * side);
    Object.assign(a, { path: [h.hall, h.door, f, end], going: "out", state: "walk", best: Infinity, stuck: 0, asleep: false });
  }

  goIn(a) {
    const h = a.home;
    Object.assign(a, { path: [h.front, h.door, h.hall, a.bed], going: "in", follow: false, state: "walk", best: Infinity, stuck: 0 });
  }

  arrive(a) {
    if (a.going === "out") {
      a.where = "out";
      this.left.add(a.home.id);
    } else {
      a.where = "home";
      a.asleep = this.clock.dusk;
      a.turn = a.home.turn * Math.PI / 2 + Math.PI;
    }
    Object.assign(a, { going: null, state: "idle", wait: 1 + a.rand() * 3 });
  }

  /* At bedtime anyone still out is tucked in by Grandpa. Returns their names. */
  tuckAll() {
    const late = [];
    for (const a of this.animals) {
      if (a.where !== "home" || a.path) late.push(a.name);
      this.settle(a, true);
    }
    for (const h of this.world.homes) h.gate.set(false);
    return late;
  }

  lead(a) {
    const flock = this.animals.filter(b => b.kind === a.kind && b.where === "out" && !b.path && !b.follow && Math.hypot(b.x - a.x, b.z - a.z) < 14);
    flock.forEach((b, i) => Object.assign(b, { follow: true, gap: i * (b.K.flock ? .45 : 1.1), heart: b === a ? 1.2 : 0 }));
    const names = flock.length > 2 ? `${flock[0].name}, ${flock[1].name} and friends are` : flock.length === 2 ? `${flock[0].name} and ${flock[1].name} are` : `${a.name} is`;
    this.world.say(`${names} following you to the ${a.home.name.toLowerCase()}!`, "hint");
  }

  save() { return this.animals.map(a => ({ h: a.hungry, w: a.path ? (a.going === "out" ? "out" : "home") : a.where, x: +a.x.toFixed(2), z: +a.z.toFixed(2), s: a.asleep })); }

  load(list, left = []) {
    this.left = new Set(left);
    list?.forEach((d, i) => {
      const a = this.animals[i];
      if (!a || !d) return;
      Object.assign(a, { hungry: !!d.h, where: d.w === "out" ? "out" : "home", path: null, going: null, follow: false, asleep: !!d.s, state: "idle", heart: 0 });
      if (a.where === "home") { this.settle(a, !!d.s); a.hungry = !!d.h; }
      else { const p = this.keep(a, d.x, d.z); a.x = p.x; a.z = p.z; }
      a.pose(0);
    });
  }

  carry() { return this.chores.carry; }

  of(kind) { return this.animals.filter(a => a.kind === kind); }
  hungry(kind) { return this.animals.filter(a => a.kind === kind && a.hungry).length; }

  use(a) {
    if (a.hungry && this.carry() === a.food.id) {
      /* A scatter of food feeds a whole flock crowding round; bigger animals get their own. */
      const fed = a.K.flock ? this.animals.filter(b => b.kind === a.kind && b.hungry && Math.hypot(b.x - a.x, b.z - a.z) < 3.5) : [a];
      /* Feeding a mum feeds her young one too. */
      for (const b of this.animals) if (b.hungry && b.mum && fed.includes(b.mum) && !fed.includes(b)) fed.push(b);
      for (const b of fed) Object.assign(b, { hungry: false, state: "eat", wait: 4 + b.rand() * 2, heart: 2.6, speed: 0 });
      const left = this.hungry(a.kind);
      const names = fed.length > 1 ? `${fed.slice(0, -1).map(b => b.name).join(", ")} and ${fed.at(-1).name}` : a.name;
      if (!left) {
        this.chores.set(null);
        this.world.say(`All the ${a.K.many} are fed!`, "cheer");
      } else this.world.say(`${names} ${fed.length > 1 ? "are" : "is"} munching happily!`, "cheer");
      return;
    }
    if (a.sleepy && !a.follow) { this.lead(a); return; }
    Object.assign(a, { state: "happy", wait: 1.6, heart: 1.6, speed: 0 });
    if (a.hungry) this.world.say(`${a.name} would like some ${a.food.name}.`, "hint");
  }

  /* The field an animal may roam, kept clear of its fence. */
  range(a) {
    if (a.where === "home") {
      const f = a.home.floor, m = a.K.r * .8;
      return { x0: f.x0 + m, x1: Math.max(f.x0 + m, f.x1 - m), z0: f.z0 + m, z1: Math.max(f.z0 + m, f.z1 - m) };
    }
    const f = this.fields[a.K.field], m = a.K.r + .7;
    return { x0: f.x0 + m, x1: f.x1 - m, z0: f.z0 + m, z1: f.z1 - m };
  }

  clampIn(a, x, z) {
    if (a.kind === "duck" && a.where !== "home") {
      const k = Math.hypot((x - POND.x) / BANK.rx, (z - POND.z) / BANK.rz);
      return k <= 1 ? { x, z } : { x: POND.x + (x - POND.x) / k, z: POND.z + (z - POND.z) / k };
    }
    const r = this.range(a);
    return { x: Math.max(r.x0, Math.min(r.x1, x)), z: Math.max(r.z0, Math.min(r.z1, z)) };
  }

  /* True when an animal could stand here. */
  free(a, x, z) {
    if (a.where !== "home") for (const h of this.world.homes) if (x > h.area.x0 - 1.5 && x < h.area.x1 + 1.5 && z > h.area.z0 - 1.5 && z < h.area.z1 + 1.5) return false;
    const p = this.world.solids.resolve(x, z, a.K.r + .3, a.kind === "duck" ? this.world.pond : undefined);
    return Math.hypot(p.x - x, p.z - z) < .01;
  }

  /* Walking a path: only walls and shut gates are in the way. */
  slide(a, x, z) { return this.world.solids.resolve(x, z, a.K.r * .8, a.kind === "duck" ? this.world.pond : undefined); }

  keep(a, x, z) {
    const c = this.clampIn(a, x, z);
    return this.world.solids.resolve(c.x, c.z, a.K.r, a.kind === "duck" ? this.world.pond : undefined);
  }

  /* Somewhere dry: the door of its own home or a tree in its field. Worked out once per field. */
  shelter(a) {
    const key = a.K.field;
    if (!this.shelters[key]) {
      const r = this.range(a), list = [a.home.front];
      for (const [x, z] of TREES) if (x > r.x0 - 1 && x < r.x1 + 1 && z > r.z0 - 1 && z < r.z1 + 1) list.push({ x, z });
      this.shelters[key] = list;
    }
    let best = null, close = Infinity;
    for (const s of this.shelters[key]) { const d = Math.hypot(s.x - a.x, s.z - a.z); if (d < close) { close = d; best = s; } }
    return best;
  }

  /* A spot beside a full trough in this animal's field, or null. */
  trough(a) {
    const t = this.chores.troughs.find(t => t.field === a.K.field && t.full);
    if (!t) return null;
    const f = this.fields[t.field], side = Math.sign((f.z0 + f.z1) / 2 - t.z) || 1;
    return { x: t.x + (this.rand() - .5) * 1.6, z: t.z + side * (.9 + a.K.r), drink: true };
  }
  rand() { return Math.random(); }

  /* The middle of this kind's group out in the field. */
  centre(a) {
    let x = 0, z = 0, n = 0;
    for (const b of this.animals) if (b !== a && b.kind === a.kind && b.where === "out" && !b.path) { x += b.x; z += b.z; n++; }
    return n ? { x: x / n, z: z / n } : null;
  }

  startled(a) {
    if ((this.startleTime || 0) > 0) return;
    this.startleTime = 3;
    this.onStartle?.(a);
  }

  tick(dt, isla) {
    this.hintTime -= dt;
    this.startleTime = (this.startleTime || 0) - dt;
    const moved = this.lastIsla ? Math.hypot(isla.x - this.lastIsla.x, isla.z - this.lastIsla.z) : 0;
    this.islaStill = moved < dt * .5 ? this.islaStill + dt : 0;
    this.lastIsla = { x: isla.x, z: isla.z };
    for (const a of this.animals) {
      a.herdIsla = isla;
      a.update(dt, this, isla);
      const h = a.home;
      if (a.path && !h.gate.open) {
        /* The gate shut while it was in the doorway: it stays on whichever side it is. */
        if (inside(a, h.area)) Object.assign(a, { where: "home", path: [a.bed], going: "in" });
        else Object.assign(a, { where: "out", path: null, going: null, state: "idle", wait: 1 });
      }
      /* Anyone already home at dusk settles down to sleep. */
      if (a.where === "home" && !a.path && !a.asleep && this.clock.dusk && a.state !== "eat") Object.assign(a, { asleep: true, state: "idle", speed: 0 });
      if (a.follow) {
        const d = Math.hypot(a.x - h.front.x, a.z - h.front.z);
        if (d < 7 && h.gate.open) this.goIn(a);
        else if (d < 9 && this.hintTime <= 0) {
          this.hintTime = 5;
          this.world.say(`Open the ${h.name.toLowerCase()} gate so ${a.name} can go in.`, "hint");
        } else if (Math.hypot(a.x - isla.x, a.z - isla.z) > 26) {
          a.follow = false;
          if (this.hintTime <= 0) { this.hintTime = 4; this.world.say(`${a.name} lost sight of you.`, "hint"); }
        }
      } else if (a.sleepy && !a.path && h.gate.open && Math.hypot(a.x - h.front.x, a.z - h.front.z) < 3.5 && Math.hypot(a.x - isla.x, a.z - isla.z) < 12) {
        /* A sleepy animal by its open door pops in when Isla comes to see. */
        this.goIn(a);
      }
    }
    /* Animals nudge apart, and Isla can't walk through them. */
    const list = this.animals;
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j], dx = b.x - a.x, dz = b.z - a.z, need = a.K.r + b.K.r, d = Math.hypot(dx, dz);
        if (d >= need || d < 1e-4) continue;
        const push = (need - d) / 2 / d;
        a.x -= dx * push; a.z -= dz * push;
        b.x += dx * push; b.z += dz * push;
      }
      const dx = isla.x - a.x, dz = isla.z - a.z, need = a.K.r + .38, d = Math.hypot(dx, dz);
      if (d < need && d > 1e-4) {
        const p = this.world.solids.resolve(a.x + dx / d * need, a.z + dz / d * need, .38);
        isla.x = p.x;
        isla.z = p.z;
      }
    }
  }
}
