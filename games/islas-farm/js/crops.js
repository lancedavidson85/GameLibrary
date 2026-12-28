/* Crops: digging, planting, watering and harvesting in the vegetable patch and the long field, plus apples in the
   orchard and tomatoes in the greenhouse. Also Isla's seeds, watering can, harvest basket and coins. */
import { THREE, Builder, PAINT, seasonal, clamp } from "./kit.js";
import { VEG, FIELD, TAPS, ORCHARD, GREENHOUSE } from "./layout.js";
import { treeShapes, scatter } from "./nature.js";

const $ = id => document.getElementById(id);
const LEAF = "#4ea63c", LEAF_LIGHT = "#7bc95a";

/* days is how many watered days a crop needs. pack is the price of 5 seeds; sell is the price of one. */
export const CROPS = [
  { id: "carrot", name: "carrots", one: "Carrot", icon: "🥕", days: 2, pack: 4, sell: 2 },
  { id: "cabbage", name: "cabbages", one: "Cabbage", icon: "🥬", days: 3, pack: 6, sell: 4 },
  { id: "corn", name: "sweetcorn", one: "Sweetcorn", icon: "🌽", days: 3, pack: 6, sell: 3 },
  { id: "pumpkin", name: "pumpkins", one: "Pumpkin", icon: "🎃", days: 4, pack: 10, sell: 8 },
  { id: "wheat", name: "wheat", one: "Wheat", icon: "🌾", days: 3, pack: 3, sell: 1 }
];
export const PRODUCE = [...CROPS, { id: "apple", name: "apples", icon: "🍎", sell: 1 }, { id: "tomato", name: "tomatoes", icon: "🍅", sell: 2 }];
export const CAN_MAX = 12;

/* Three looks for each crop: a sprout, a growing plant and the ripe crop. Each is centred on 0, 0 at ground level. */
function looks(id) {
  const s = new Builder(), g = new Builder(), r = new Builder();
  const leaves = (b, n, h, w, color = LEAF) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; b.cone(color, w, h, Math.cos(a) * w * .8, h / 2, Math.sin(a) * w * .8, { rx: Math.sin(a) * .35, rz: -Math.cos(a) * .35 }, 5); } };
  if (id === "carrot") {
    leaves(s, 3, .18, .03); leaves(g, 5, .38, .05); leaves(r, 6, .5, .06, LEAF_LIGHT);
    r.cone("#ff8f3f", .11, .26, 0, .04, 0, { rx: Math.PI }, 8).rod("#ff9a4a", .11, .11, .04, 0, .03, 0, undefined, 8);
  } else if (id === "cabbage") {
    s.blob(LEAF, .07, 0, .06, 0).blob(LEAF_LIGHT, .05, .06, .05, .03);
    g.blob("#5aa83a", .2, 0, .14, 0, { sy: .7 });
    for (let i = 0; i < 5; i++) r.blob("#4f9a34", .2, Math.cos(i * 1.26) * .2, .1, Math.sin(i * 1.26) * .2, { sy: .4 });
    r.blob("#6cc04a", .3, 0, .24, 0, { sy: .85 }).blob("#a5e07a", .19, 0, .34, 0);
  } else if (id === "corn") {
    leaves(s, 2, .2, .03);
    g.rod("#5aa83a", .03, .04, .8, 0, .4, 0, undefined, 5); leaves(g, 4, .6, .05);
    r.rod("#6fae3a", .035, .05, 1.8, 0, .9, 0, undefined, 5);
    for (let i = 0; i < 4; i++) r.cone("#5aa83a", .06, .7, Math.cos(i * 1.6) * .18, .5 + i * .3, Math.sin(i * 1.6) * .18, { rz: -Math.cos(i * 1.6) * .9, rx: Math.sin(i * 1.6) * .9 }, 4);
    for (const a of [0, 2.6]) r.ball("#ffd23f", .07, Math.cos(a) * .1, 1.05, Math.sin(a) * .1, { sy: 2.6, rz: Math.cos(a) * .3 }).cone("#8fd35a", .07, .26, Math.cos(a) * .1, 1.05, Math.sin(a) * .1 + .02, undefined, 5);
    r.cone("#e8c45a", .08, .3, 0, 1.92, 0, undefined, 5);
  } else if (id === "pumpkin") {
    s.blob(LEAF, .08, 0, .06, 0, { sy: .5 }).blob(LEAF, .07, .1, .05, .04, { sy: .5 });
    for (let i = 0; i < 4; i++) g.blob(LEAF, .16, Math.cos(i * 1.6) * .25, .12, Math.sin(i * 1.6) * .25, { sy: .4 });
    g.ball("#8fbf4a", .14, 0, .14, 0, { sy: .8 });
    for (let i = 0; i < 5; i++) r.blob(LEAF, .2, Math.cos(i * 1.26) * .5, .1, Math.sin(i * 1.26) * .5, { sy: .35 });
    for (let i = 0; i < 6; i++) r.ball(i % 2 ? "#f08a24" : "#ff9a2e", .3, Math.cos(i * 1.05) * .12, .3, Math.sin(i * 1.05) * .12, { sx: .7, sy: .9 });
    r.rod("#6d7a2a", .04, .05, .2, 0, .6, 0, undefined, 5);
  } else {
    for (let i = 0; i < 6; i++) s.cone(LEAF, .02, .2, Math.cos(i) * .12, .1, Math.sin(i) * .12, undefined, 4);
    for (let i = 0; i < 9; i++) g.cone("#5fb548", .025, .6, Math.cos(i * 2.1) * .22 * (i % 3) / 2, .3, Math.sin(i * 2.1) * .22 * (i % 3) / 2, { rz: (i % 3 - 1) * .12 }, 4);
    for (let i = 0; i < 11; i++) {
      const x = Math.cos(i * 2.1) * .28 * (i % 4) / 3, z = Math.sin(i * 2.1) * .28 * (i % 4) / 3;
      r.rod("#d9b14a", .012, .015, 1, x, .5, z, { rz: (i % 3 - 1) * .1 }, 4).ball("#e8c45a", .045, x + (i % 3 - 1) * .05, 1.05, z, { sy: 2.4 });
    }
  }
  return [s, g, r].map(b => b.geometry());
}

export class Crops {
  constructor(scene, world, sound) {
    Object.assign(this, { scene, world, sound, active: true, sel: 0, coins: 25, can: CAN_MAX, day: 1, dirty: true, redraw: 0 });
    this.seeds = { carrot: 10, cabbage: 4, corn: 0, pumpkin: 0, wheat: 9 };
    this.stock = Object.fromEntries(PRODUCE.map(p => [p.id, 0]));
    this.today = { picked: 0, earned: 0 };
    /* Every plot, with its middle, size, and where each plant stands. */
    this.plots = [];
    for (let r = 0; r < 6; r++) for (let i = 0; i < 5; i++) {
      const x = VEG.x - 2.4 + i * 1.2, z = VEG.z - 5 + r * 2;
      this.plots.push({ x, z, w: 1.1, d: 1.8, area: "veg", spots: [[0, -.45], [0, .45]], soil: true, crop: ["cabbage", "carrot", "pumpkin"][r % 3], grow: 1, wet: false });
    }
    const P = FIELD.plot, cols = (FIELD.x1 - FIELD.x0) / P, rows = (FIELD.z1 - FIELD.z0) / P, grid = [];
    for (const a of [-1.25, 0, 1.25]) for (const b of [-1.25, 0, 1.25]) grid.push([a, b]);
    this.fieldStart = this.plots.length;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      this.plots.push({ x: FIELD.x0 + (c + .5) * P, z: FIELD.z0 + (r + .5) * P, w: P - .3, d: P - .3, area: "field", spots: grid, soil: false, crop: null, grow: 0, wet: false });
    }
    this.cols = cols;

    /* Soil patches: one instanced shape, tinted dry or wet per plot. */
    const soil = new Builder().box("#ffffff", 1, .05, 1, 0, .03, 0);
    for (const x of [-.3, 0, .3]) soil.round("#e8ddd2", .16, .07, .96, x, .06, 0, .03);
    const soilPaint = seasonal(new THREE.MeshLambertMaterial({ vertexColors: true }), "paint");
    this.soil = new THREE.InstancedMesh(soil.geometry(), soilPaint, this.plots.length);
    this.soil.receiveShadow = true;
    this.soil.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.plots.length * 3), 3);
    scene.add(this.soil);
    /* Every crop has three looks, each drawn as one instanced mesh. */
    const most = this.plots.reduce((n, p) => n + p.spots.length, 0);
    this.meshes = CROPS.map(c => looks(c.id).map(g => {
      const m = new THREE.InstancedMesh(g, PAINT, most);
      m.castShadow = true;
      m.count = 0;
      m.frustumCulled = false;
      scene.add(m);
      return m;
    }));

    this.thing = {
      get x() { return thingSpot.x; }, get z() { return thingSpot.z; }, r: 2.4,
      keen: () => this.target?.area === "veg",
      label: () => this.label(), use: () => this.useTarget()
    };
    const thingSpot = this.spot = { x: 1e4, z: 1e4 };
    world.things.push(this.thing);
    for (const t of TAPS) {
      world.things.push({ x: t.x, z: t.z, r: 2, label: () => this.can < CAN_MAX ? "fill the watering can" : "", use: () => { this.can = CAN_MAX; sound.play("pump"); world.say("The watering can is full.", "hint"); this.paint(); } });
    }
    this.taps(scene);
    this.orchard(scene, world);
    this.greenhouse(scene, world);
    this.season = "spring";
    this.paint();
  }

  /* A little standpipe by the vegetable patch, the field and the greenhouse. */
  taps(scene) {
    const b = new Builder();
    for (const t of TAPS) {
      b.round("#b9bcc4", .7, .2, .7, t.x, .1, t.z, .05).rod("#4b84c4", .07, .08, 1, t.x, .6, t.z, undefined, 8).rod("#4b84c4", .05, .05, .35, t.x + .15, 1.02, t.z, { rz: Math.PI / 2 }, 6);
      b.rod("#e8483f", .12, .12, .04, t.x, 1.14, t.z, undefined, 10).rod("#c9cdd6", .18, .14, .3, t.x + .45, .15, t.z, undefined, 10);
      this.world.solids.round(t.x, t.z, .35);
    }
    scene.add(b.mesh());
  }

  orchard(scene, world) {
    const { bare, fruit } = treeShapes();
    scatter(scene, bare.geometry(), ORCHARD.map(t => ({ x: t.x, z: t.z, size: 1.05, turn: t.i * 1.7 })), true);
    for (const t of ORCHARD) world.solids.round(t.x, t.z, .55);
    this.apples = new THREE.InstancedMesh(fruit.geometry(), PAINT, ORCHARD.length);
    this.apples.castShadow = true;
    scene.add(this.apples);
    this.picked = ORCHARD.map(() => -9);
    for (const t of ORCHARD) {
      world.things.push({
        x: t.x, z: t.z, r: 2.6,
        label: () => this.hasApples(t.i) ? "pick apples" : "",
        use: () => {
          this.picked[t.i] = this.day;
          this.add("apple", 6);
          this.sound.play("harvest");
          this.world.say("6 shiny apples for the basket!", "cheer");
          this.showApples();
        }
      });
    }
  }

  hasApples(i) { return (this.season === "summer" || this.season === "autumn") && this.day - this.picked[i] >= 2; }
  showApples() {
    const o = new THREE.Object3D();
    ORCHARD.forEach(t => {
      o.position.set(t.x, 0, t.z);
      o.rotation.y = t.i * 1.7;
      o.scale.setScalar(this.hasApples(t.i) ? 1.05 : 0);
      o.updateMatrix();
      this.apples.setMatrixAt(t.i, o.matrix);
    });
    this.apples.instanceMatrix.needsUpdate = true;
  }

  /* Ripe tomatoes on the greenhouse plants, picked once a day. They grow in every season. */
  greenhouse(scene, world) {
    const { x, z, w, d } = GREENHOUSE, b = new Builder();
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
      const px = x - w / 2 + 1.6 + i * (w - 3.2) / 6, pz = z + s * (d / 2 - 1);
      for (let k = 0; k < 3; k++) b.ball("#e8483f", .08, px + Math.cos(k * 2.1 + i) * .2, 1.4 + k * .15, pz + Math.sin(k * 2.1 + i) * .2);
    }
    this.tomatoes = b.mesh();
    scene.add(this.tomatoes);
    this.tomatoDay = 0;
    world.things.push({ x, z, r: 3.2, label: () => this.tomatoDay !== this.day ? "pick tomatoes" : "", use: () => {
      this.tomatoDay = this.day;
      this.tomatoes.visible = false;
      this.add("tomato", 8);
      this.sound.play("harvest");
      this.world.say("8 juicy tomatoes from the greenhouse!", "cheer");
    } });
  }

  get crop() { return CROPS[this.sel]; }
  get basket() { return Object.values(this.stock).reduce((a, b) => a + b, 0); }
  get value() { return PRODUCE.reduce((n, p) => n + this.stock[p.id] * p.sell, 0); }

  add(id, n) {
    this.stock[id] += n;
    this.today.picked += n;
    this.paint();
  }

  /* The plot at a spot, or null. */
  plotAt(x, z) {
    if (x > FIELD.x0 && x < FIELD.x1 && z > FIELD.z0 && z < FIELD.z1) {
      const c = Math.floor((x - FIELD.x0) / FIELD.plot), r = Math.floor((z - FIELD.z0) / FIELD.plot);
      return this.plots[this.fieldStart + r * this.cols + c];
    }
    for (let i = 0; i < this.fieldStart; i++) {
      const p = this.plots[i];
      if (Math.abs(x - p.x) < .6 && Math.abs(z - p.z) < 1) return p;
    }
    return null;
  }

  ripe(p) { return p.crop && p.grow >= 1; }
  /* How grown a plot looks right now: watered crops grow a little through the day. */
  shown(p, t) {
    if (this.ripe(p)) return 1;
    const step = 1 / CROPS.find(c => c.id === p.crop).days, live = p.wet && this.season !== "winter";
    return Math.min(.97, p.grow + (live ? step * clamp(t / .8, 0, 1) : 0));
  }

  label() {
    const p = this.target;
    if (!p) return "";
    const c = p.crop && CROPS.find(k => k.id === p.crop);
    if (!p.soil) return "dig the soil";
    if (!p.crop) return `plant ${this.crop.name} seeds`;
    if (this.ripe(p)) return `harvest the ${c.name}`;
    if (!p.wet) return this.can ? `water the ${c.name}` : "fill your watering can";
    return "";
  }

  useTarget() {
    const p = this.target;
    if (!p) return;
    if (!p.soil) { this.dig(p); return; }
    if (!p.crop) {
      if (!this.plant(p)) this.world.say(`No ${this.crop.name} seeds left. Buy more at the farm shop, or press Q to choose other seeds.`, "hint");
      else if (this.season === "winter") this.world.say("It's too cold for seeds to grow until spring.", "hint");
      return;
    }
    if (this.ripe(p)) { this.harvest(p); return; }
    if (!p.wet) {
      if (!this.can) { this.world.say("The watering can is empty. Fill it at a blue tap.", "hint"); return; }
      this.can--;
      this.water(p);
    }
  }

  dig(p) { if (p.soil) return false; p.soil = true; this.dirty = true; this.sound.play("dig", .8); return true; }
  plant(p, quiet) {
    if (!p.soil || p.crop || !this.seeds[this.crop.id]) return false;
    this.seeds[this.crop.id]--;
    Object.assign(p, { crop: this.crop.id, grow: 0, wet: this.world.weather?.raining || false });
    this.dirty = true;
    if (!quiet) this.sound.play("plant");
    this.paint();
    return true;
  }
  water(p, quiet) {
    if (!p.crop || p.wet || this.ripe(p)) return false;
    p.wet = true;
    this.dirty = true;
    if (!quiet) this.sound.play("water", .8);
    this.paint();
    return true;
  }
  harvest(p, quiet) {
    if (!this.ripe(p)) return false;
    const c = CROPS.find(k => k.id === p.crop), n = p.spots.length;
    Object.assign(p, { crop: null, grow: 0, wet: false });
    this.add(c.id, n);
    this.dirty = true;
    if (!quiet) { this.sound.play("harvest"); this.world.say(`+${n} ${c.name}`, "cheer"); }
    return c;
  }

  /* The tractor's tools work on whichever plot is under them. Returns true if anything changed. */
  work(tool, x, z) {
    const p = this.plotAt(x, z);
    if (!p) return false;
    if (tool === "plough") return p.soil ? false : this.dig(p);
    if (tool === "seeder") return this.plant(p, true);
    if (tool === "sprayer") return this.water(p, true);
    if (tool === "harvester") return !!this.harvest(p, true);
    return false;
  }

  /* A new morning: watered crops grow one step, unless it is winter. */
  morning(day, season, raining) {
    this.day = day;
    this.season = season;
    let ripened = 0;
    for (const p of this.plots) {
      if (p.crop && p.wet && season !== "winter" && !this.ripe(p)) {
        p.grow = Math.min(1, p.grow + 1 / CROPS.find(c => c.id === p.crop).days + 1e-6);
        if (p.grow >= 1) ripened++;
      }
      p.wet = !!(p.crop && raining && !this.ripe(p));
    }
    this.today = { picked: 0, earned: 0 };
    this.tomatoes.visible = this.tomatoDay !== day;
    this.showApples();
    this.dirty = true;
    this.paint();
    return ripened;
  }

  dry() { return this.plots.filter(p => p.crop && !p.wet && !this.ripe(p)); }
  ripeList() { return this.plots.filter(p => this.ripe(p)); }
  growing() { return this.plots.some(p => p.crop); }

  sell() {
    const earned = this.value, n = this.basket;
    if (!n) return 0;
    for (const k in this.stock) this.stock[k] = 0;
    this.coins += earned;
    this.today.earned += earned;
    this.paint();
    return earned;
  }
  buy(id) {
    const c = CROPS.find(k => k.id === id);
    if (this.coins < c.pack) return false;
    this.coins -= c.pack;
    this.seeds[id] += 5;
    this.paint();
    return true;
  }
  nextSeed() { this.sel = (this.sel + 1) % CROPS.length; this.paint(); }

  /* The bar under the clock: coins, the basket, the seeds in hand and the watering can. */
  paint() {
    if (!$("coins")) return;
    $("coins").textContent = this.coins;
    $("basketCount").textContent = this.basket;
    $("seedBtn").textContent = `${this.crop.icon} ${this.crop.one} ×${this.seeds[this.crop.id]}`;
    $("seedBtn").title = "Change seeds (Q)";
    $("canLevel").textContent = `${this.can}/${CAN_MAX}`;
  }

  tick(dt, isla, clock) {
    /* Rain waters everything. */
    if (this.world.weather?.raining) for (const p of this.plots) if (p.crop && !p.wet && !this.ripe(p)) { p.wet = true; this.dirty = true; }
    if (this.active) {
      const ax = isla.x + Math.sin(isla.turn) * .9, az = isla.z + Math.cos(isla.turn) * .9;
      this.target = this.plotAt(ax, az) || this.plotAt(isla.x, isla.z);
    } else this.target = null;
    this.spot.x = this.target ? this.target.x : 1e4;
    this.spot.z = this.target ? this.target.z : 1e4;
    if (this.target?.area === "field") { this.spot.x = isla.x; this.spot.z = isla.z; }
    if ((this.redraw -= dt) <= 0 || this.dirty) { this.draw(clock.t); this.redraw = .5; this.dirty = false; }
  }

  draw(t) {
    const o = new THREE.Object3D(), dry = new THREE.Color("#9a6a42"), wet = new THREE.Color("#5c3a22"), counts = this.meshes.map(m => m.map(() => 0));
    let n = 0;
    for (const p of this.plots) {
      if (!p.soil) continue;
      o.position.set(p.x, 0, p.z);
      o.rotation.set(0, 0, 0);
      o.scale.set(p.w, 1, p.d);
      o.updateMatrix();
      this.soil.setMatrixAt(n, o.matrix);
      this.soil.setColorAt(n, p.wet ? wet : dry);
      n++;
      if (!p.crop) continue;
      const ci = CROPS.findIndex(c => c.id === p.crop), g = this.shown(p, t), look = g >= 1 ? 2 : g < .3 ? 0 : 1;
      const size = look === 2 ? 1 : look === 0 ? .55 + g * 1.5 : .55 + g * .5, m = this.meshes[ci][look];
      p.spots.forEach(([sx, sz], k) => {
        o.position.set(p.x + sx, 0, p.z + sz);
        o.rotation.set(0, (k * 2.3 + p.x) % 6.28, 0);
        o.scale.setScalar(size * (p.area === "field" ? 1.15 : 1));
        o.updateMatrix();
        m.setMatrixAt(counts[ci][look]++, o.matrix);
      });
    }
    this.soil.count = n;
    this.soil.instanceMatrix.needsUpdate = true;
    this.soil.instanceColor.needsUpdate = true;
    this.meshes.forEach((list, ci) => list.forEach((m, k) => { m.count = counts[ci][k]; m.instanceMatrix.needsUpdate = true; }));
  }

  save() {
    return {
      plots: this.plots.map(p => [p.soil ? 1 : 0, CROPS.findIndex(c => c.id === p.crop), +p.grow.toFixed(3), p.wet ? 1 : 0]),
      seeds: { ...this.seeds }, stock: { ...this.stock }, coins: this.coins, can: this.can, sel: this.sel, picked: [...this.picked], tomatoDay: this.tomatoDay
    };
  }
  load(s, day, season) {
    this.day = day;
    this.season = season;
    if (s) {
      s.plots?.forEach(([soil, ci, grow, wet], i) => {
        const p = this.plots[i];
        if (p) Object.assign(p, { soil: !!soil, crop: CROPS[ci]?.id || null, grow: +grow || 0, wet: !!wet });
      });
      for (const k in this.seeds) this.seeds[k] = Math.max(0, s.seeds?.[k] ?? this.seeds[k]);
      for (const k in this.stock) this.stock[k] = Math.max(0, s.stock?.[k] ?? 0);
      this.coins = s.coins ?? this.coins;
      this.can = clamp(s.can ?? CAN_MAX, 0, CAN_MAX);
      this.sel = clamp(s.sel || 0, 0, CROPS.length - 1);
      s.picked?.forEach((d, i) => { this.picked[i] = d; });
      this.tomatoDay = s.tomatoDay || 0;
    }
    this.tomatoes.visible = this.tomatoDay !== day;
    this.showApples();
    this.dirty = true;
    this.paint();
  }
}
