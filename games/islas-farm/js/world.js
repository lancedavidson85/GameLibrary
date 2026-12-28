/* Puts the whole farm together. */
import { Builder, seeded } from "./kit.js";
import { Solids } from "./solids.js";
import { HOMES } from "./layout.js";
import { ground } from "./ground.js";
import { sky } from "./sky.js";
import { fences } from "./fences.js";
import { farmhouse, home, store } from "./buildings.js";
import { pump, yard } from "./yard.js";
import { pond, trees, tufts } from "./nature.js";
import { lowerFarm } from "./lowerfarm.js";
import { life } from "./life.js";

export function buildWorld(scene) {
  /* things are what Isla can use, and tick holds everything that moves. */
  const world = { solids: new Solids(), gates: [], homes: [], things: [], tick: [], say: () => {} }, rand = seeded(12), props = new Builder();
  world.groundArt = ground(scene, rand);
  sky(scene, world, rand);
  fences(scene, world);
  for (const h of HOMES) home(scene, world, h);
  farmhouse(props, world.solids);
  store(props, world.solids);
  yard(props, world.solids);
  scene.add(props.mesh());
  pump(scene, world);
  pond(scene, world, rand);
  trees(scene, world.solids, rand);
  tufts(scene, rand);
  lowerFarm(scene, world);
  life(scene, world);
  return world;
}
