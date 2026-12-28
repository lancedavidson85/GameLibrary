/* The farmhouse, the feed store and the animals' night-time homes. */
import { Builder } from "./kit.js";
import { HOUSE, STORE } from "./layout.js";
import { gate, sign } from "./fences.js";

const WOOD = "#a9744a", WOOD_DARK = "#7f5434", WHITE = "#fffaf0", HAY = "#f0cd62";

export function roof(b, color, w, d, h, rise, over = .5) {
  const tilt = Math.atan2(rise, w / 2), len = Math.hypot(w / 2, rise) + over, mid = len / 2 - .05;
  for (const s of [-1, 1]) {
    b.round(color, len, .26, d + over * 2, s * Math.cos(tilt) * mid, h + rise + .12 - Math.sin(tilt) * mid, 0, .1, { rz: -s * tilt });
  }
}

export function pane(b, x, y, z, w = 1, h = 1, turn = 0) {
  const o = { ry: turn };
  b.round(WHITE, w + .24, h + .24, .12, x, y, z, .05, o).round("#8fd8f5", w, h, .16, x, y, z, .04, o);
  b.box(WHITE, .07, h, .19, x, y, z, o).box(WHITE, w, .07, .19, x, y, z, o);
}

/* Open-fronted animal homes. The top half hides while Isla is inside, so she can always be seen. */
export function home(scene, world, h) {
  const turn = h.turn * Math.PI / 2, low = new Builder().at(h.x, 0, h.z, turn), top = new Builder().at(h.x, 0, h.z, turn);
  const T = .3, L = 1, { w, d } = h, side = (w - h.doors) / 2, cos = Math.round(Math.cos(turn)), sin = Math.round(Math.sin(turn));
  const upH = h.h - L, upY = L + upH / 2;
  const spot = (x, z) => [h.x + x * cos + z * sin, h.z - x * sin + z * cos];
  const area = (x, z, sx, sz) => {
    const [a, b] = spot(x - sx / 2, z - sz / 2), [c, e] = spot(x + sx / 2, z + sz / 2);
    return { x0: Math.min(a, c), x1: Math.max(a, c), z0: Math.min(b, e), z1: Math.max(b, e) };
  };
  const solid = (...at) => { const a = area(...at); world.solids.box(a.x0, a.x1, a.z0, a.z1); };
  const wall = (x, z, sx, sz) => {
    low.round(h.wall, sx, L, sz, x, L / 2, z, .05);
    top.box(h.wall, sx, upH, sz, x, upY, z);
    solid(x, z, sx, sz);
  };

  wall(0, -d / 2 + T / 2, w, T);
  wall(-w / 2 + T / 2, 0, T, d);
  wall(w / 2 - T / 2, 0, T, d);
  for (const s of [-1, 1]) {
    const post = s * (h.doors / 2 + .08), front = d / 2 - T / 2;
    wall(s * (w / 2 - side / 2), front, side, T);
    low.round(WHITE, .22, L, .42, post, L / 2, front, .04);
    top.round(WHITE, .22, upH, .42, post, upY, front, .04).round(WHITE, .3, upH, .3, s * (w / 2 - .1), upY, d / 2 - .1, .05);
    if (side > 1.8) pane(top, s * (w / 2 - side / 2), h.h * .55, d / 2, .8, .8);
    pane(top, s * w / 2, h.h * .6, 0, .9, .8, Math.PI / 2);
    top.gable(h.wall, w - .1, h.rise, T, 0, h.h, s * front);
  }
  top.box(h.wall, h.doors, .6, T, 0, h.h - .3, d / 2 - T / 2).round(WHITE, h.doors + .4, .24, .44, 0, h.h - .62, d / 2 - T / 2, .05);
  top.round(WHITE, 1.1, 1.1, .16, 0, h.h + h.rise * .38, d / 2, .1).round(h.roof, .8, .8, .2, 0, h.h + h.rise * .38, d / 2, .1);
  roof(top, h.roof, w, d, h.h, h.rise);

  /* A manger along the back wall */
  low.round(WOOD_DARK, w * .55, .45, .7, 0, .32, -d / 2 + .75, .08).round(HAY, w * .5, .2, .5, 0, .56, -d / 2 + .75, .09);
  solid(0, -d / 2 + .6, w * .55, 1);
  const upper = top.mesh(), inside = area(0, 0, w, d);
  scene.add(low.mesh(), upper);
  world.solids.block(inside.x0, inside.x1, inside.z0, inside.z1, h.h + h.rise * .6);

  const [gx, gz] = spot(0, d / 2 + .25), [sx, sz] = spot(h.doors / 2 + 1.7, d / 2 + 1);
  gate(scene, world, { id: h.id, name: h.name.toLowerCase() + " gate", x: gx, z: gz, w: h.doors, turn: h.turn, swing: 1 });
  sign(scene, world.solids, h.name, sx, sz, turn);
  /* Where animals walk in: just outside the gate, in the doorway, and the floor inside clear of the walls and manger. */
  const point = (x, z) => { const [px, pz] = spot(x, z); return { x: px, z: pz }; };
  world.homes.push({
    ...h, area: inside, gate: world.gates.at(-1),
    front: point(0, d / 2 + 2.8), door: point(0, d / 2 - .2), hall: point(0, d / 2 - 1.6),
    floor: area(0, .35, w - 2 * T - .5, d - T - 2.4),
    /* Turns a spot on the floor (0 to 1 across, 0 to 1 back to front) into farm coordinates. */
    slot: (u, v) => point((u - .5) * (w - 2 * T - 1.6), -d / 2 + 1.9 + v * (d - 3.9))
  });
  world.tick.push((dt, isla) => { upper.visible = !(isla.x > inside.x0 && isla.x < inside.x1 && isla.z > inside.z0 && isla.z < inside.z1); });
}

export function farmhouse(b, solids) {
  const { x, z, w, d } = HOUSE, h = 4.6, f = d / 2, CREAM = "#fff1cf", RED = "#e2604a", TEAL = "#3f9a8a";
  b.at(x, 0, z, Math.PI);
  b.round("#d9c7a6", w + .4, .5, d + .4, 0, .25, 0, .1).round(CREAM, w, h, d, 0, h / 2, 0, .12);
  for (const s of [-1, 1]) b.gable(CREAM, w - .1, 3.2, .3, 0, h - .05, s * (f - .15));
  roof(b, RED, w, d, h, 3.2, .7);
  b.round("#c56a50", 1.1, 3, 1.1, -3.6, h + 2.6, -1.5, .08).round("#8d4634", 1.3, .3, 1.3, -3.6, h + 4.1, -1.5, .08);
  b.round(WHITE, 1.9, 2.8, .16, 0, 1.6, f, .06).round(TEAL, 1.5, 2.5, .24, 0, 1.55, f, .08).ball("#ffd23f", .09, .5, 1.5, f + .16);
  for (const wx of [-4.1, 4.1]) {
    pane(b, wx, 2.5, f, 1.7, 1.5);
    for (const s of [-1, 1]) b.round(TEAL, .5, 1.75, .1, wx + s * 1.3, 2.5, f + .02, .04);
    b.round(WOOD, 2, .35, .5, wx, 1.45, f + .22, .08);
    for (let i = -3; i <= 3; i++) b.blob(i % 2 ? "#ff6f91" : "#ffd23f", .16, wx + i * .27, 1.72, f + .26);
  }
  pane(b, 0, h + 1.2, f, 1.1, 1.1);
  for (const s of [-1, 1]) for (const wz of [-2.4, 2.2]) pane(b, s * w / 2, 2.5, wz, 1.4, 1.4, Math.PI / 2);
  /* Porch */
  b.round("#d9c7a6", 4.6, .3, 2, 0, .15, f + 1, .08).round(RED, 5, .22, 2.5, 0, 3.15, f + 1.1, .08, { rx: .14 });
  for (const s of [-1, 1]) b.round(WHITE, .2, 2.9, .2, s * 2.05, 1.6, f + 1.8, .06);
  b.at();
  /* Isla stays off the raised porch, which is solid too. */
  solids.box(x - w / 2, x + w / 2, z - f, z + f);
  solids.box(x - 2.3, x + 2.3, z - f - 2, z - f);
  solids.block(x - w / 2, x + w / 2, z - f, z + f, h + 2.4);
}

export function store(b, solids) {
  const { x, z, w, d } = STORE, h = 3.8, f = d / 2, BLUE = "#5aa0c8";
  b.at(x, 0, z, Math.PI / 2);
  b.round(BLUE, w, h, d, 0, h / 2, 0, .12);
  for (const s of [-1, 1]) {
    b.gable(BLUE, w - .1, 2.4, .3, 0, h - .05, s * (f - .15));
    pane(b, s * 3.9, 2.1, f, 1.6, 1.2);
  }
  roof(b, "#f0b03c", w, d, h, 2.4, .5);
  b.round(WHITE, 2.4, 2.8, .16, 0, 1.5, f, .06).round(WOOD, 2, 2.6, .24, 0, 1.4, f, .06);
  for (let i = 0; i < 10; i++) b.box(i % 2 ? WHITE : "#e8483f", 1.1, .12, 1.7, -4.95 + i * 1.1, 3.05, f + .8, { rx: .3 });
  /* A big sack on the gable, so the store can be spotted from far away */
  b.ball("#f3e2b8", .75, 0, h + .95, f + .1, { sz: .4, sy: 1.05 }).ball("#7bbf4a", .32, 0, h + .9, f + .38, { sz: .3 });
  solids.box(x - f, x + f, z - w / 2, z + w / 2);
  solids.block(x - f, x + f, z - w / 2, z + w / 2, h + 1.6);
  b.at();
}
