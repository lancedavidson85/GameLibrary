/* Bits and pieces around the yard: hay, the vegetable patch fence, flower beds and the water pump. */
import { THREE, Builder, PAINT } from "./kit.js";
import { HOUSE, PUMP, VEG } from "./layout.js";
import { fenceRun } from "./fences.js";

const WOOD = "#a9744a", WHITE = "#fffaf0", STONE = "#b9bcc4", HAY = "#f0cd62", STEEL = "#4b84c4", LEAF = "#4ea63c";

function bale(b, solids, x, z, turn = 0, y = 0) {
  b.round(HAY, 1.5, .8, .9, x, .4 + y, z, .1, { ry: turn });
  for (const s of [-.4, .4]) b.box("#c98f3a", .07, .83, .93, x + Math.cos(turn) * s, .4 + y, z - Math.sin(turn) * s, { ry: turn });
  if (!y) solids.round(x, z, .75);
}

/* The vegetable patch: its fence and scarecrow. The crops themselves live in crops.js. A gap in the north fence lets Isla in. */
function vegetables(b, solids) {
  for (const s of [-1, 1]) {
    fenceRun(b, solids, VEG.x + s * 3.9, VEG.z - 6.4, VEG.x + s * 3.9, VEG.z + 6.4, WHITE, .7, 2);
  }
  fenceRun(b, solids, VEG.x - 3.9, VEG.z + 6.4, VEG.x + 3.9, VEG.z + 6.4, WHITE, .7, 2);
  fenceRun(b, solids, VEG.x - 3.9, VEG.z - 6.4, VEG.x - 1, VEG.z - 6.4, WHITE, .7, 2);
  fenceRun(b, solids, VEG.x + 1, VEG.z - 6.4, VEG.x + 3.9, VEG.z - 6.4, WHITE, .7, 2);
  /* Scarecrow */
  b.at(VEG.x, 0, VEG.z, Math.PI);
  b.rod(WOOD, .06, .07, 1.9, 0, .95, 0, undefined, 6).box(WOOD, 1.5, .09, .09, 0, 1.35, 0)
    .round(STEEL, .6, .7, .3, 0, 1.2, 0, .12).round(STEEL, 1.3, .2, .24, 0, 1.38, 0, .09)
    .ball("#f3dfa8", .25, 0, 1.85, 0).ball("#4a3320", .035, -.09, 1.9, .23).ball("#4a3320", .035, .09, 1.9, .23)
    .rod(HAY, .4, .42, .05, 0, 2.02, 0, undefined, 12).cone("#e8483f", .22, .35, 0, 2.2, 0);
  b.at();
}

export function yard(b, solids) {
  for (const [x, z, turn, y] of [[-20, -13.4, .1, 0], [-18.2, -13.3, -.1, 0], [-19.1, -13.3, 0, .82], [-48, -22, .8, 0], [35, -30, 1.2, 0], [8, -40, .4, 0]]) bale(b, solids, x, z, turn, y);
  vegetables(b, solids);
  /* Flower beds on both sides of the porch, and a post box */
  const petals = ["#ff6f91", "#ffd23f", "#b58cff", "#ffffff", "#ff9a4a"];
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    const x = s * (2.9 + i * .42), z = HOUSE.z - HOUSE.d / 2 - .8 - (i % 2) * .4;
    b.rod(LEAF, .03, .03, .45, x, .22, z, undefined, 5).blob(petals[i % 5], .17, x, .52, z).ball("#fff3b0", .07, x, .54, z - .13);
  }
  b.rod(WOOD, .07, .08, 1.1, 3.4, .55, 33, undefined, 6).round("#e8483f", .45, .4, .7, 3.4, 1.25, 33, .14).box("#ffd23f", .05, .3, .08, 3.66, 1.45, 33);
  solids.round(3.4, 33, .3);
  /* Water trough */
  b.round(STONE, 2.6, .7, 1.1, PUMP.x + 2.2, .35, PUMP.z, .12).round("#6cc6ea", 2.2, .1, .75, PUMP.x + 2.2, .68, PUMP.z, .04);
  solids.box(PUMP.x + .9, PUMP.x + 3.5, PUMP.z - .55, PUMP.z + .55);
}

export function pump(scene, world) {
  const b = new Builder(), g = new THREE.Group(), handle = new THREE.Group(), h = new Builder();
  b.round(STONE, 1.5, .25, 1.5, 0, .12, 0, .08).rod(STEEL, .17, .22, 1.5, 0, .95, 0, undefined, 10).ball(STEEL, .24, 0, 1.75, 0)
    .rod(STEEL, .09, .1, .6, .3, 1.35, 0, { rz: Math.PI / 2 }).rod(STEEL, .1, .09, .22, .58, 1.26, 0);
  h.rod("#e8483f", .05, .05, 1.1, -.5, -.12, 0, { rz: Math.PI / 2 + .24 }, 6).ball("#e8483f", .1, -1.03, -.25, 0);
  handle.position.set(0, 1.72, 0);
  handle.add(h.mesh());
  const drop = new Builder().ball("#8fdcf7", .09, 0, 0, 0, { sy: 1.5 }).geometry();
  const drops = Array.from({ length: 7 }, () => new THREE.Mesh(drop, PAINT));
  g.add(b.mesh(), handle, ...drops);
  g.position.set(PUMP.x, 0, PUMP.z);
  scene.add(g);
  world.solids.round(PUMP.x, PUMP.z, .6);

  let left = 0;
  world.things.push({ id: "pump", x: PUMP.x, z: PUMP.z, r: 2.1, label: () => "pump some water", use: () => { left = 2; } });
  world.tick.push(dt => {
    left = Math.max(0, left - dt);
    handle.rotation.z = left ? Math.sin(left * 9) * .4 : 0;
    drops.forEach((d, i) => {
      const t = ((2 - left) * 1.8 + i / drops.length) % 1;
      d.visible = left > 0;
      d.position.set(.6 + t * .5, 1.15 - t * t * .45, 0);
    });
  });
}
