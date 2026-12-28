/* The lower farm, south of the farmhouse: the long field, the farm shop, the machinery shed, the greenhouse,
   silos, a windmill, the river with its bridge, and the orchard beyond. */
import { THREE, Builder, PAINT } from "./kit.js";
import { FIELD, SHOP, SHED, GREENHOUSE, WINDMILL, SILOS, LANE_X, BRIDGE, riverZ, RIVER_HALF, EDGE, KENNEL } from "./layout.js";
import { fenceRun, sign } from "./fences.js";
import { roof, pane } from "./buildings.js";
import { waterMaterial, shareWater, riverGeometry } from "./water.js";

const WOOD = "#a9744a", WOOD_DARK = "#7f5434", WHITE = "#fffaf0", STONE = "#b9bcc4", STEEL = "#8d97a6", RED = "#c8402f";

function field(b, world) {
  const { x0, x1, z0, z1 } = FIELD, m = 1;
  /* A gap on the east side lets the tractor in from the lane. */
  fenceRun(b, world.solids, x0 - m, z0 - m, x1 + m, z0 - m, WOOD, 1.1, 2);
  fenceRun(b, world.solids, x0 - m, z1 + m, x1 + m, z1 + m, WOOD, 1.1, 2);
  fenceRun(b, world.solids, x0 - m, z0 - m, x0 - m, z1 + m, WOOD, 1.1, 2);
  fenceRun(b, world.solids, x1 + m, z0 - m, x1 + m, 85.5, WOOD, 1.1, 2);
  fenceRun(b, world.solids, x1 + m, 94.5, x1 + m, z1 + m, WOOD, 1.1, 2);
}

function shop(b, world) {
  const { x, z, w, d } = SHOP, h = 3.6, CREAM = "#fff1cf", GREEN = "#3f8f58";
  b.at(x, 0, z, Math.PI);
  b.round("#d9c7a6", w + .4, .4, d + .4, 0, .2, 0, .1).round(CREAM, w, h, d, 0, h / 2, 0, .12);
  for (const s of [-1, 1]) b.gable(CREAM, w - .1, 2.4, .3, 0, h - .05, s * (d / 2 - .15));
  roof(b, GREEN, w, d, h, 2.4, .6);
  /* Door, big shop window and a striped awning */
  b.round(WHITE, 1.8, 2.7, .16, 0, 1.5, d / 2).round("#e8b04a", 1.4, 2.4, .24, 0, 1.4, d / 2, .06).ball("#7f5434", .08, .45, 1.35, d / 2 + .16);
  pane(b, 3, 1.9, d / 2, 2.6, 1.4);
  pane(b, -3, 1.9, d / 2, 2.6, 1.4);
  for (let i = 0; i < 9; i++) b.box(i % 2 ? WHITE : GREEN, 1.12, .12, 1.6, -4.5 + i * 1.12, 2.95, d / 2 + .75, { rx: .32 });
  /* Crates of produce out front */
  const fruit = ["#ff8f3f", "#7bbf4a", "#ffd23f", "#e8483f", "#ff9a2e"];
  [-4.2, -3.15, -2.1, 2.1, 3.15].forEach((cx, i) => {
    b.round(WOOD, .9, .5, .7, cx, .25, d / 2 + 1.1, .05);
    for (let k = 0; k < 4; k++) b.ball(fruit[i], .16, cx - .15 + (k % 2) * .3, .58, d / 2 + .95 + Math.floor(k / 2) * .3);
  });
  b.at();
  world.solids.box(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
  world.solids.box(x + 1.6, x + 4.7, z - d / 2 - 1.5, z - d / 2);
  world.solids.box(x - 3.7, x - 1.6, z - d / 2 - 1.5, z - d / 2);
  world.solids.block(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h + 2);
}

/* An open-fronted shed facing the lane, with a trailer and spare tools inside. */
function shed(b, world) {
  const { x, z, w, d } = SHED, h = 4.2;
  b.at(x, 0, z, Math.PI / 2);
  for (const s of [-1, 1]) b.round("#7a8c9c", .25, h, d, s * w / 2, h / 2, 0, .04);
  b.round("#7a8c9c", w, h, .25, 0, h / 2, -d / 2, .04);
  b.round("#5b6b7a", w + 1, .25, d + 1.2, 0, h + .1, .3, .06, { rx: -.08 });
  for (const s of [-1, 1]) b.round(WHITE, .3, h, .3, s * (w / 2 - .1), h / 2, d / 2 - .1, .05);
  /* A trailer */
  b.round(RED, 3.4, .5, 2, -2.6, .9, -1, .08).round(WOOD, 3.2, .5, 1.8, -2.6, 1.35, -1, .05);
  for (const s of [-1, 1]) b.rod("#3a3f4a", .45, .45, .3, -2.6 + s * .2, .45, -1 + s * 1.1, { rx: Math.PI / 2 }, 14);
  b.rod(WOOD_DARK, .05, .05, 1.6, -.4, .7, -1, { rz: Math.PI / 2 - .2 });
  /* A workbench, tools on the wall and a stack of tyres */
  b.round(WOOD, 2.6, .9, .8, 3, .45, -d / 2 + .6, .05);
  for (let i = 0; i < 4; i++) b.rod(STEEL, .03, .03, .9, 2 + i * .6, 2.2, -d / 2 + .2, { rz: (i - 1.5) * .1 });
  for (let i = 0; i < 3; i++) b.add(new THREE.TorusGeometry(.45, .17, 8, 16), "#3a3f4a", 4.6, .18 + i * .34, 1.6, { rx: Math.PI / 2 });
  b.at();
  /* Back and side walls are solid; the front is open for the tractor. */
  world.solids.box(x - d / 2 - .2, x - d / 2 + .2, z - w / 2, z + w / 2);
  world.solids.box(x - d / 2, x + d / 2, z - w / 2 - .2, z - w / 2 + .2);
  world.solids.box(x - d / 2, x + d / 2, z + w / 2 - .2, z + w / 2 + .2);
  world.solids.box(x - 2.1, x + .1, z + .9, z + 4.3);
  world.solids.box(x - 3.8, x - 3, z - 4.3, z - 1.7);
  world.solids.round(x + 1.6, z - 4.6, .7);
}

/* A glasshouse Isla can walk into, with tomato plants on benches. */
function greenhouse(scene, world) {
  const { x, z, w, d } = GREENHOUSE, h = 2.6, rise = 1.4, b = new Builder();
  b.at(x, 0, z);
  b.round("#d9d3c4", w + .3, .35, d + .3, 0, .17, 0, .05);
  for (let i = 0; i <= 6; i++) {
    const px = -w / 2 + i * w / 6;
    for (const s of [-1, 1]) {
      b.box(WHITE, .1, h, .1, px, h / 2, s * d / 2);
      b.box(WHITE, .1, Math.hypot(d / 2, rise), .1, px, h + rise / 2, s * d / 4, { rx: Math.atan2(-s * d / 2, rise) });
    }
  }
  b.box(WHITE, w, .1, .1, 0, h + rise, 0);
  for (const s of [-1, 1]) b.box(WHITE, w, .1, .1, 0, h, s * d / 2);
  /* Benches with tomato plants */
  for (const s of [-1, 1]) {
    b.round(WOOD, w - 2, .12, 1.2, 0, .8, s * (d / 2 - 1), .03);
    for (const lx of [-w / 2 + 1.2, w / 2 - 1.2]) b.box(WOOD_DARK, .1, .8, 1, lx, .4, s * (d / 2 - 1));
    for (let i = 0; i < 7; i++) {
      const px = -w / 2 + 1.6 + i * (w - 3.2) / 6, pz = s * (d / 2 - 1);
      b.rod("#c56a50", .2, .15, .3, px, 1.01, pz, undefined, 10).rod("#3f8a3a", .03, .03, .9, px, 1.5, pz, undefined, 5);
      for (let k = 0; k < 4; k++) b.blob("#4ea63c", .2, px + Math.cos(k * 1.7) * .15, 1.35 + k * .17, pz + Math.sin(k * 1.7) * .15);
    }
  }
  b.at();
  scene.add(b.mesh());
  const glass = new THREE.MeshLambertMaterial({ color: "#d8f2ff", transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide });
  const panes = new THREE.Group();
  for (const s of [-1, 1]) {
    /* The north wall has a doorway in the middle. */
    const half = (w / 2 - .9), wall = new THREE.Group();
    for (const k of s > 0 ? [0] : [-1, 1]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(s > 0 ? w : half, h), glass);
      p.position.set(x + k * (half / 2 + .9), h / 2, z + s * d / 2);
      wall.add(p);
    }
    const top = new THREE.Mesh(new THREE.PlaneGeometry(w, Math.hypot(d / 2, rise)), glass);
    top.position.set(x, h + rise / 2, z + s * d / 4);
    top.rotation.x = Math.atan2(-s * d / 2, rise);
    const end = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(d / 2, h), new THREE.Vector2(0, h + rise), new THREE.Vector2(-d / 2, h)])), glass);
    end.position.set(x + s * w / 2, 0, z);
    end.rotation.y = Math.PI / 2;
    panes.add(wall, top, end);
  }
  panes.traverse(m => { m.renderOrder = 2; });
  scene.add(panes);
  /* Glass walls, with a doorway in the middle of the north side */
  const S = world.solids;
  S.box(x - w / 2 - .1, x + w / 2 + .1, z + d / 2 - .1, z + d / 2 + .1);
  S.box(x - w / 2 - .1, x - .9, z - d / 2 - .1, z - d / 2 + .1);
  S.box(x + .9, x + w / 2 + .1, z - d / 2 - .1, z - d / 2 + .1);
  for (const s of [-1, 1]) {
    S.box(x + s * w / 2 - .1, x + s * w / 2 + .1, z - d / 2, z + d / 2);
    S.box(x - w / 2 + .9, x + w / 2 - .9, z + s * (d / 2 - 1) - .6, z + s * (d / 2 - 1) + .6);
  }
}

function windmill(scene, world) {
  const { x, z } = WINDMILL, b = new Builder(), sails = new THREE.Group(), s = new Builder();
  b.rod("#f3ead8", 2.2, 3, 9, 0, 4.5, 0, undefined, 10).rod(WOOD_DARK, 2.5, 2.5, .3, 0, 3.2, 0, undefined, 10);
  b.cone(RED, 2.6, 2.8, 0, 10.3, 0, undefined, 10);
  b.round(WOOD, 1.2, 2, .2, 0, 1, 3, .05);
  for (const y of [5, 7]) pane(b, 0, y, 2.62, .7, .7);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    s.box(WOOD_DARK, .25, 6.5, .12, Math.sin(a) * 3.3, Math.cos(a) * 3.3, 0, { rz: -a });
    s.box("#fff8ea", 1.3, 5, .06, Math.sin(a) * 3.6 + Math.cos(a) * .7, Math.cos(a) * 3.6 - Math.sin(a) * .7, .05, { rz: -a });
  }
  s.ball(WOOD_DARK, .45, 0, 0, 0);
  sails.add(s.mesh());
  sails.position.set(x, 9.2, z + 2.9);
  const tower = b.mesh();
  tower.position.set(x, 0, z);
  scene.add(tower, sails);
  world.solids.round(x, z, 3);
  world.solids.block(x - 2.6, x + 2.6, z - 2.6, z + 2.6, 11);
  world.tick.push(dt => { sails.rotation.z -= dt * (.35 + (world.weather?.cover || 0) * 1.4); });
}

function silos(b, world) {
  for (const [x, z] of SILOS) {
    b.rod(STEEL, 2.1, 2.1, 8, x, 4, z, undefined, 16).cone("#6f7a88", 2.3, 1.6, x, 8.8, z, undefined, 16);
    for (let y = 1; y < 8; y += 1.4) b.rod("#7d8796", 2.14, 2.14, .1, x, y, z, undefined, 16);
    b.box("#5b6370", .1, 7.4, .4, x + 2.1, 3.9, z);
    world.solids.round(x, z, 2.2);
    world.solids.block(x - 2, x + 2, z - 2, z + 2, 9);
  }
}

/* The river, which only the bridge crosses. */
function river(scene, world) {
  const water = new THREE.Mesh(riverGeometry(-140, 140, riverZ, RIVER_HALF + .3), shareWater(waterMaterial({ deep: "#1a5f80", shallow: "#4fb3d9", flow: 1.1 })));
  water.position.y = .06;
  scene.add(water);
  const gapA = BRIDGE.x - BRIDGE.w / 2, gapB = BRIDGE.x + BRIDGE.w / 2, r = RIVER_HALF + .2;
  for (let x = -EDGE; x <= EDGE; x += 1.5) {
    if (x + r > gapA && x - r < gapB) continue;
    world.solids.round(x, riverZ(x), r, r);
  }
  /* Fill the little wedges each side of the bridge. */
  for (const x of [gapA - .4, gapB + .4]) world.solids.round(x, riverZ(x), .5, RIVER_HALF + .2);

  const b = new Builder(), z = riverZ(BRIDGE.x), len = RIVER_HALF * 2 + 4, hw = BRIDGE.w / 2;
  b.at(BRIDGE.x, 0, z);
  b.round(WOOD, BRIDGE.w, .16, len, 0, .1, 0, .04);
  for (let i = 0; i < len / .6; i++) b.box(WOOD_DARK, BRIDGE.w + .05, .02, .06, 0, .19, -len / 2 + .3 + i * .6);
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 5; i++) b.rod(WOOD_DARK, .09, .1, 1.1, s * hw, .6, -len / 2 + i * len / 5, undefined, 6);
    b.round(WOOD, .14, .12, len, s * hw, 1.1, 0, .04).round(WOOD, .1, .1, len, s * hw, .7, 0, .03);
    world.solids.box(BRIDGE.x + s * hw - .15, BRIDGE.x + s * hw + .15, z - len / 2, z + len / 2);
  }
  /* Stones and reeds along the banks */
  for (let x = -EDGE + 2; x < EDGE; x += 3.3) {
    if (Math.abs(x - BRIDGE.x) < 4) continue;
    const zz = riverZ(x), side = (Math.floor(x) % 2) ? 1 : -1;
    b.at();
    b.blob(STONE, .35 + (x * 7 % 3) * .1, x, .1, zz + side * (RIVER_HALF + .5), { sy: .6 });
    for (let k = 0; k < 3; k++) b.rod("#5aa844", .03, .04, 1.2, x + k * .25, .6, zz - side * (RIVER_HALF + .4), undefined, 5).rod("#8a5a34", .07, .07, .3, x + k * .25, 1.2, zz - side * (RIVER_HALF + .4), undefined, 6);
  }
  b.at();
  scene.add(b.mesh());
}

/* Scout's kennel, beside the farmhouse. */
function kennel(b, world) {
  const { x, z } = KENNEL;
  b.at(x, 0, z, Math.PI / 2);
  b.round("#d9822a", 1.4, 1, 1.5, 0, .5, 0, .06).gable("#d9822a", 1.4, .7, 1.5, 0, 1, 0, { ry: Math.PI / 2 });
  roof(b, "#3f7fd0", 1.4, 1.5, 1, .7, .15);
  b.round("#3b2a1c", .6, .7, .1, 0, .4, .76, .2).rod("#e8483f", .3, .3, .1, .9, .05, .4, undefined, 12);
  b.at();
  world.solids.box(x - .8, x + .8, z - .8, z + .8);
}

export function lowerFarm(scene, world) {
  const b = new Builder();
  field(b, world);
  shop(b, world);
  shed(b, world);
  silos(b, world);
  kennel(b, world);
  scene.add(b.mesh());
  greenhouse(scene, world);
  windmill(scene, world);
  river(scene, world);
  sign(scene, world.solids, "Lower farm", LANE_X - 3.6, 64, 0);
  sign(scene, world.solids, "Long field", FIELD.x1 + 2.6, 84, Math.PI / 2);
  sign(scene, world.solids, "Farm shop", SHOP.x - 5.5, SHOP.z - SHOP.d / 2 - 1.8, Math.PI);
  sign(scene, world.solids, "Greenhouse", GREENHOUSE.x - 3.5, GREENHOUSE.z - GREENHOUSE.d / 2 - 1.5, Math.PI);
  sign(scene, world.solids, "Orchard", LANE_X - 3.4, 137, 0);
}
