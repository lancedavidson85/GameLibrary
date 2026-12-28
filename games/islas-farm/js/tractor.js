/* Grandpa's tractor, which Isla can drive. It pulls one tool at a time: a plough to turn the soil, a seed drill,
   a sprayer to water crops and a harvester. The tool works on whatever plot of the long field passes under it. */
import { THREE, Builder, angleDiff, clamp } from "./kit.js";
import { TRACTOR_HOME } from "./layout.js";

const GREEN = "#4caf50", GREEN_DARK = "#3a8f3f", YELLOW = "#ffd23f", TYRE = "#3a3f4a", WHITE = "#fffaf0", STEEL = "#8d97a6";
export const TOOLS = [
  { id: "none", name: "No tool", icon: "🚜" },
  { id: "plough", name: "Plough", icon: "⛏️" },
  { id: "seeder", name: "Seed drill", icon: "🌱" },
  { id: "sprayer", name: "Sprayer", icon: "💧" },
  { id: "harvester", name: "Harvester", icon: "🌾" }
];
const TOP = 11, BACK = -4, BASE = 2.4;

function wheel(r, w, hub) {
  const b = new Builder(), o = { rz: Math.PI / 2 };
  b.rod(TYRE, r, r, w, 0, 0, 0, o, 18).rod(YELLOW, r * .5, r * .5, w + .04, 0, 0, 0, o, 12).rod(hub, r * .18, r * .18, w + .1, 0, 0, 0, o, 8);
  /* Chunky treads, so the wheels can be seen turning */
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.box("#2a2e36", w * .95, .12, .16, 0, Math.cos(a) * r, Math.sin(a) * r, { rx: a }); }
  return b.mesh();
}

function tools() {
  const plough = new Builder(), seeder = new Builder(), sprayer = new Builder(), harvester = new Builder();
  plough.round("#c8402f", 2.6, .18, .25, 0, .7, 0, .05).box(STEEL, .12, .5, 1.2, 0, .7, .6);
  for (const x of [-1, 0, 1]) plough.round("#c8402f", .14, .8, .14, x, .4, -.1, .04).round(STEEL, .5, .12, .5, x + .1, .06, -.25, .05, { ry: .5, rz: .3 });
  seeder.round(GREEN_DARK, 2.8, .9, 1, 0, 1, -.1, .12).round(YELLOW, 2.9, .12, 1.1, 0, 1.5, -.1, .04).box(STEEL, .12, .3, 1.2, 0, .7, .6);
  for (let i = 0; i < 6; i++) seeder.rod(STEEL, .22, .22, .05, -1.2 + i * .48, .25, -.2, { rz: Math.PI / 2 }, 12).rod("#5a6470", .04, .04, .5, -1.2 + i * .48, .5, -.2);
  sprayer.rod(WHITE, .6, .6, 1.6, 0, 1.1, -.1, { rz: Math.PI / 2 }, 14).rod(STEEL, .62, .62, .1, -.5, 1.1, -.1, { rz: Math.PI / 2 }, 14).rod(STEEL, .62, .62, .1, .5, 1.1, -.1, { rz: Math.PI / 2 }, 14);
  sprayer.box(STEEL, 4.2, .08, .08, 0, .55, -.6).box(STEEL, .12, .5, 1.2, 0, .7, .6);
  for (let i = 0; i < 8; i++) sprayer.cone("#4b84c4", .06, .14, -1.9 + i * .54, .45, -.6, { rx: Math.PI }, 6);
  harvester.round("#c8402f", 3, 1, 1.2, 0, .9, .1, .12).round("#ffd23f", 3.1, .14, 1.3, 0, 1.45, .1, .04).box(STEEL, .12, .3, 1.2, 0, .7, .9);
  for (const s of [-1, 1]) harvester.round("#c8402f", .14, .9, 1.2, s * 1.5, .5, -.5, .04);
  const reel = new Builder();
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; reel.box(YELLOW, 2.8, .08, .08, 0, Math.cos(a) * .35, Math.sin(a) * .35); }
  reel.rod(STEEL, .06, .06, 2.9, 0, 0, 0, { rz: Math.PI / 2 }, 6);
  const out = {};
  for (const [id, b] of Object.entries({ plough, seeder, sprayer, harvester })) {
    const g = new THREE.Group();
    g.add(b.mesh());
    g.position.z = BACK + .6;
    g.visible = false;
    out[id] = g;
  }
  const spin = reel.mesh();
  spin.position.set(0, .5, -.6);
  out.harvester.add(spin);
  out.reel = spin;
  return out;
}

export class Tractor {
  constructor(scene, world, crops, sound) {
    Object.assign(this, { world, crops, sound, x: TRACTOR_HOME.x, z: TRACTOR_HOME.z, heading: TRACTOR_HOME.turn, speed: 0, steer: 0, roll: 0, driving: false, reverse: false, tool: 0, noiseTime: 0, said: 0, tally: {} });
    this.root = new THREE.Group();
    const b = new Builder();
    b.round(GREEN, 1.2, .8, 2, 0, 1.05, .9, .15).round(GREEN, 1.5, .5, 1.5, 0, .95, -.7, .15).round(GREEN_DARK, 1.24, .1, 1.9, 0, 1.47, .9, .04);
    for (let i = 0; i < 5; i++) b.box("#2f2f2f", 1.22, .04, .08, 0, .9 + i * .1, 1.91);
    for (const [x, z] of [[-.7, -1.3], [.7, -1.3], [-.7, 0], [.7, 0]]) b.rod(WHITE, .05, .05, 1.4, x, 1.85, z, undefined, 6);
    b.round(YELLOW, 1.75, .16, 1.7, 0, 2.6, -.65, .07).round("#5a4634", .7, .25, .6, 0, 1.4, -.9, .1).round("#5a4634", .7, .6, .14, 0, 1.75, -1.2, .06);
    b.rod("#444a55", .07, .07, .9, .35, 1.8, 1.5, undefined, 6).ball("#fff6c0", .13, -.35, 1.15, 1.95).ball("#fff6c0", .13, .35, 1.15, 1.95);
    b.rod("#2f2f2f", .05, .05, .6, 0, 1.6, .05, { rx: -.6 }, 6).add(new THREE.TorusGeometry(.22, .035, 6, 18), "#2f2f2f", 0, 1.85, -.1, { rx: -1 });
    for (const s of [-1, 1]) b.round(GREEN_DARK, .5, .14, 1.4, s * .95, 1.75, -.7, .05).round(GREEN_DARK, .4, .12, .8, s * .8, 1.05, 1.4, .05);
    b.box(STEEL, .5, .12, .9, 0, .6, BACK + 1.6);
    this.root.add(b.mesh());
    this.rear = [-1, 1].map(s => { const w = wheel(.85, .45, STEEL); w.position.set(s * .97, .85, -.7); this.root.add(w); return w; });
    this.front = [-1, 1].map(s => {
      const pivot = new THREE.Group(), w = wheel(.48, .3, STEEL);
      pivot.position.set(s * .82, .48, 1.4);
      pivot.add(w);
      this.root.add(pivot);
      return { pivot, w };
    });
    this.tools = tools();
    for (const id of ["plough", "seeder", "sprayer", "harvester"]) this.root.add(this.tools[id]);
    /* Puffs from the exhaust, and spray from the sprayer */
    const puff = new THREE.SphereGeometry(.16, 8, 6);
    this.puffs = Array.from({ length: 8 }, (_, i) => {
      const m = new THREE.Mesh(puff, new THREE.MeshBasicMaterial({ color: "#d8d8d8", transparent: true, opacity: 0, depthWrite: false }));
      scene.add(m);
      return { m, t: i / 8 };
    });
    const drop = new THREE.SphereGeometry(.06, 5, 4), blue = new THREE.MeshBasicMaterial({ color: "#9fdcff", transparent: true, opacity: .8 });
    this.drops = Array.from({ length: 24 }, (_, i) => { const m = new THREE.Mesh(drop, blue); m.visible = false; this.tools.sprayer.add(m); return { m, t: i / 24, x: -1.9 + (i % 8) * .54 }; });
    this.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    scene.add(this.root);
    world.tractor = this;
    this.place();
  }

  get toolInfo() { return TOOLS[this.tool]; }
  nextTool() {
    this.tool = (this.tool + 1) % TOOLS.length;
    for (const t of TOOLS.slice(1)) this.tools[t.id].visible = TOOLS[this.tool].id === t.id;
    this.sound.play("gate");
    return this.toolInfo;
  }
  setTool(i) { this.tool = (i + TOOLS.length - 1) % TOOLS.length; this.nextTool(); }

  /* Where Isla sits, in farm coordinates. */
  get seat() {
    const s = Math.sin(this.heading), c = Math.cos(this.heading);
    return { x: this.x - s * .85, z: this.z - c * .85 };
  }

  place() {
    this.root.position.set(this.x, 0, this.z);
    this.root.rotation.set(0, this.heading, this.roll);
  }

  /* wish is the wanted direction on the farm, as for Isla. */
  update(dt, wish, solids, animals) {
    const mag = Math.min(1, Math.hypot(wish.x, wish.z));
    let want = 0, steer = 0;
    if (this.driving && mag > .15) {
      const to = Math.atan2(wish.x, wish.z), diff = angleDiff(this.heading, to);
      if (Math.abs(diff) > 2.3 && this.speed < 2) this.reverse = true;
      else if (Math.abs(diff) < 1.3) this.reverse = false;
      const aim = this.reverse ? angleDiff(this.heading, to + Math.PI) : diff;
      steer = clamp(aim, -.6, .6);
      want = this.reverse ? -4.5 * mag : TOP * mag * Math.max(.3, Math.cos(Math.min(Math.PI / 2, Math.abs(diff))));
      this.heading += clamp(aim, -1, 1) * Math.min(1, Math.abs(this.speed) / 2.5) * dt * 1.9;
    }
    this.steer += (steer - this.steer) * (1 - Math.exp(-dt * 8));
    this.speed += (want - this.speed) * (1 - Math.exp(-dt * (want ? 1.3 : 2.6)));
    if (Math.abs(this.speed) < .02 && !want) this.speed = 0;

    const s = Math.sin(this.heading), c = Math.cos(this.heading);
    let x = this.x + s * this.speed * dt, z = this.z + c * this.speed * dt;
    /* Two circles, front and back, keep the tractor out of fences and buildings. */
    const fx = x + s * 1.1, fz = z + c * 1.1, bx = x - s * .7, bz = z - c * .7;
    const f = solids.resolve(fx, fz, 1.1), b = solids.resolve(bx, bz, 1.35);
    const px = ((f.x - fx) + (b.x - bx)) / 2, pz = ((f.z - fz) + (b.z - bz)) / 2;
    if (Math.hypot(px, pz) > .01) { x += px; z += pz; this.speed *= Math.exp(-dt * 6); }
    this.x = x;
    this.z = z;
    /* Animals get nudged out of the way. */
    for (const a of animals) {
      const dx = a.x - this.x, dz = a.z - this.z, d = Math.hypot(dx, dz), need = 1.9 + a.K.r;
      if (d < need && d > 1e-3) { a.x = this.x + dx / d * need; a.z = this.z + dz / d * need; }
    }
    const turn = Math.abs(this.speed) * dt;
    for (const w of this.rear) w.rotation.x += turn / .85;
    for (const { pivot, w } of this.front) { w.rotation.x += turn / .48; pivot.rotation.y = this.steer * .9; }
    this.roll = Math.sin(performance.now() / 90) * .006 * Math.min(1, Math.abs(this.speed));
    this.place();
    this.effects(dt);
    if (this.driving && this.tool && Math.abs(this.speed) > .3) this.work(dt);
    this.sound.loop("engine", this.driving ? .45 + Math.abs(this.speed) / TOP * .55 : 0, 1 + Math.abs(this.speed) / TOP * .9);
  }

  work(dt) {
    const tool = this.toolInfo.id, s = Math.sin(this.heading), c = Math.cos(this.heading);
    let changed = 0;
    for (const side of [-1.4, 0, 1.4]) {
      const wx = this.x + s * (BACK + .4) + c * side, wz = this.z + c * (BACK + .4) - s * side;
      const before = { ...this.crops.stock };
      if (this.crops.work(tool, wx, wz)) {
        changed++;
        if (tool === "harvester") for (const k in before) if (this.crops.stock[k] > before[k]) this.tally[k] = (this.tally[k] || 0) + this.crops.stock[k] - before[k];
      }
    }
    if (tool === "seeder" && !this.crops.seeds[this.crops.crop.id] && (this.said -= dt) <= 0) {
      this.said = 4;
      this.world.say(`The seed drill has run out of ${this.crops.crop.name} seeds. Press Q to choose others.`, "hint");
    }
    this.noiseTime -= dt;
    if (changed && this.noiseTime <= 0) {
      this.noiseTime = .3;
      this.sound.play({ plough: "dig", seeder: "plant", sprayer: "water", harvester: "harvest" }[tool], .6);
    }
    const got = Object.entries(this.tally);
    if (got.length && this.noiseTime <= 0 && !changed) {
      this.world.say(got.map(([k, n]) => `+${n} ${k}`).join(", "), "cheer");
      this.tally = {};
    }
  }

  effects(dt) {
    const s = Math.sin(this.heading), c = Math.cos(this.heading), run = this.driving ? 1 : 0;
    const ex = this.x + s * 1.5 + c * .35, ez = this.z + c * 1.5 - s * .35;
    for (const p of this.puffs) {
      p.t += dt * (.8 + Math.abs(this.speed) * .08);
      if (p.t >= 1) { p.t -= 1; p.x = ex; p.z = ez; }
      p.m.position.set((p.x ?? ex) - s * p.t * this.speed * .3, 2.3 + p.t * 1.6, (p.z ?? ez) - c * p.t * this.speed * .3);
      p.m.scale.setScalar(.6 + p.t * 2.2);
      p.m.material.opacity = run * (1 - p.t) * .35;
    }
    const spraying = this.driving && this.toolInfo.id === "sprayer" && Math.abs(this.speed) > .3;
    for (const d of this.drops) {
      d.t = (d.t + dt * 2.2) % 1;
      d.m.visible = spraying;
      d.m.position.set(d.x + Math.sin(d.t * 9 + d.x) * .05, .4 - d.t * .4, -.6 - d.t * .15);
    }
    this.tools.reel.rotation.x -= dt * (this.driving && this.toolInfo.id === "harvester" ? 6 : 0);
  }

  save() { return { x: +this.x.toFixed(2), z: +this.z.toFixed(2), h: +this.heading.toFixed(2), tool: this.tool }; }
  load(s) {
    if (!s) return;
    Object.assign(this, { x: +s.x || TRACTOR_HOME.x, z: +s.z || TRACTOR_HOME.z, heading: +s.h || 0, speed: 0, driving: false });
    this.setTool(+s.tool || 0);
    this.place();
  }
}
