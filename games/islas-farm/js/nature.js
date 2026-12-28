/* The pond, trees, hills, grass and flowers. */
import { THREE, Builder, PAINT, FOLIAGE } from "./kit.js";
import { HOMES, MUD, PATHS, POND, TREES, VEG, LOW_TREES, EDGE, SOUTH, FIELD, SHOP, SHED, GREENHOUSE, WINDMILL, SILOS, riverZ, RIVER_HALF, ORCHARD, KENNEL } from "./layout.js";
import { sign } from "./fences.js";
import { waterMaterial, shareWater, pondGeometry } from "./water.js";

export function pond(scene, world, rand) {
  const water = new THREE.Mesh(pondGeometry(), shareWater(waterMaterial()));
  water.rotation.x = -Math.PI / 2;
  water.scale.set(POND.rx + .4, POND.rz + .4, 1);
  water.position.set(POND.x, .05, POND.z);
  scene.add(water);

  const ring = new THREE.RingGeometry(.9, 1, 28);
  const rings = Array.from({ length: 5 }, (_, i) => {
    const m = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(POND.x + (rand() - .5) * 11, .08, POND.z + (rand() - .5) * 9);
    scene.add(m);
    return { m, t: i / 5 };
  });
  world.tick.push(dt => {
    for (const r of rings) {
      r.t = (r.t + dt * .22) % 1;
      r.m.scale.setScalar(.3 + r.t * 1.8);
      r.m.material.opacity = (1 - r.t) * .5;
    }
  });

  const b = new Builder();
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2 + rand() * .15, x = POND.x + Math.cos(a) * (POND.rx + .5), z = POND.z + Math.sin(a) * (POND.rz + .5);
    /* The west and east banks stay clear for ducks. */
    if (Math.abs(Math.sin(a)) < .4) continue;
    if (i % 2) b.blob("#b9bcc4", .3 + rand() * .3, x, .12, z, { sy: .7, ry: rand() * 3 });
    else for (let k = 0; k < 4; k++) {
      const rx = x + (rand() - .5) * .7, rz = z + (rand() - .5) * .7, h = 1 + rand() * .7;
      b.rod("#5aa844", .03, .04, 1, rx, h / 2, rz, { sy: h }, 5).rod("#8a5a34", .075, .075, .32, rx, h, rz, undefined, 6);
    }
  }
  for (const [x, z, flower] of [[-4, -4, 1], [-2.6, -5, 0], [4.5, 4, 1], [5.6, 3, 0], [-5, 3.6, 1]]) {
    b.rod("#4fb05a", .55, .55, .04, POND.x + x, .09, POND.z + z, undefined, 12);
    if (flower) b.blob("#ff9ec0", .2, POND.x + x, .22, POND.z + z).blob("#fff3b0", .09, POND.x + x, .38, POND.z + z);
  }
  scene.add(b.mesh());
  world.pond = world.solids.round(POND.x, POND.z, POND.rx - .1, POND.rz - .1);
  sign(scene, world.solids, "Duck pond", 26, 7.5, -1.3);
}

/* Many copies of one shape, drawn in one go. */
export function scatter(scene, geometry, spots, cast, material = FOLIAGE) {
  const mesh = new THREE.InstancedMesh(geometry, material, spots.length), o = new THREE.Object3D();
  spots.forEach((s, i) => {
    o.position.set(s.x, 0, s.z);
    o.rotation.y = s.turn;
    o.scale.setScalar(s.size);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  });
  mesh.castShadow = cast;
  mesh.computeBoundingSphere();
  scene.add(mesh);
  return mesh;
}

export function treeShapes() {
  const oak = new Builder().rod("#8a5a3a", .28, .42, 2.2, 0, 1.1, 0).blob("#5fb548", 1.5, 0, 3.1, 0, { sy: .9 })
    .blob("#6fc655", 1.1, .9, 2.8, .4).blob("#55a83f", 1.1, -.85, 2.7, -.3).blob("#7bd060", 1, .1, 4.1, .1);
  const apple = new Builder().rod("#8a5a3a", .24, .36, 1.9, 0, .95, 0).blob("#4fa84a", 1.5, 0, 2.8, 0).blob("#62bb58", 1, .5, 3.6, .2);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4, y = 2.1 + i * .16, r = Math.sqrt(Math.max(0, 2.2 - (y - 2.8) ** 2));
    apple.ball("#ef4a3f", .15, Math.cos(a) * r, y, Math.sin(a) * r);
  }
  const pine = new Builder().rod("#7a5034", .22, .32, 1.2, 0, .6, 0).cone("#3f8f58", 1.7, 2.2, 0, 2, 0, undefined, 9)
    .cone("#4aa066", 1.35, 1.9, 0, 3.2, 0, undefined, 9).cone("#58b076", .95, 1.6, 0, 4.3, 0, undefined, 9);
  /* An apple tree without its apples, for the orchard, where the fruit comes and goes with the seasons. */
  const bare = new Builder().rod("#8a5a3a", .24, .36, 1.9, 0, .95, 0).blob("#4fa84a", 1.5, 0, 2.8, 0).blob("#62bb58", 1, .5, 3.6, .2);
  const fruit = new Builder();
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, y = 2.0 + i * .13, r = Math.sqrt(Math.max(0, 2.3 - (y - 2.8) ** 2));
    fruit.ball("#ef4a3f", .16, Math.cos(a) * r, y, Math.sin(a) * r);
  }
  return { oak, apple, pine, bare, fruit };
}

export function trees(scene, solids, rand) {
  const { oak, apple, pine } = treeShapes();
  const near = [[], []], far = [[], []];
  [...TREES, ...LOW_TREES].forEach(([x, z, size], i) => {
    near[i % 3 === 1 ? 1 : 0].push({ x, z, size, turn: rand() * 6 });
    solids.round(x, z, .5 * size);
  });
  /* A ring of woodland outside the fence, all the way round the bigger farm */
  for (let i = 0; i < 340; i++) {
    const x = -110 + rand() * 220, z = -110 + rand() * 310;
    if (x > -EDGE - 5 && x < EDGE + 5 && z > -EDGE - 5 && z < SOUTH + 5) continue;
    if (Math.abs(z - riverZ(x)) < RIVER_HALF + 2.5) continue;
    far[i % 3 ? 1 : 0].push({ x, z, size: 1 + rand() * .9, turn: rand() * 6 });
  }
  const oakShape = oak.geometry();
  scatter(scene, oakShape, near[0], true);
  scatter(scene, apple.geometry(), near[1], true);
  scatter(scene, oakShape, far[0], false);
  scatter(scene, pine.geometry(), far[1], false);

  const hills = new Builder();
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2, r = 185 + rand() * 25, size = 28 + rand() * 20;
    hills.ball(i % 2 ? "#7cc35c" : "#93d470", size, Math.cos(a) * r * .9, -size * .25, 44 + Math.sin(a) * r * 1.15, { sy: .55 + rand() * .2 });
  }
  scene.add(hills.mesh(false, false, FOLIAGE));
}

/* True where nothing is built, so grass, flowers and little creatures can go there. */
export function clear(x, z) {
  const oval = (o, extra) => Math.hypot((x - o.x) / (o.rx + extra), (z - o.z) / (o.rz + extra)) < 1;
  const inBox = (o, m = 1) => Math.abs(x - o.x) < o.w / 2 + m && Math.abs(z - o.z) < o.d / 2 + m;
  if (oval({ x: 0, z: 2, rx: 10, rz: 8.5 }, 1.5) || oval(POND, 2) || oval(MUD, 1)) return false;
  if (x > FIELD.x0 - 1 && x < FIELD.x1 + 1 && z > FIELD.z0 - 1 && z < FIELD.z1 + 1) return false;
  if (inBox(SHOP, 2.5) || inBox(SHED, 2) || inBox(GREENHOUSE, 1.5) || Math.hypot(x - WINDMILL.x, z - WINDMILL.z) < 4.5) return false;
  if (SILOS.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 3) || Math.abs(z - riverZ(x)) < RIVER_HALF + 1.6) return false;
  if (ORCHARD.some(t => Math.hypot(x - t.x, z - t.z) < 1.2) || Math.hypot(x - KENNEL.x, z - KENNEL.z) < 1.6) return false;
  if (HOMES.some(h => Math.abs(x - h.x) < 7.6 && Math.abs(z - h.z) < 6.6)) return false;
  if ((Math.abs(x) < 8 && z > 36) || (Math.abs(x - VEG.x) < 4.4 && Math.abs(z - VEG.z) < 7) || (x < -38 && Math.abs(z - 2) < 9)) return false;
  return !PATHS.some(path => path.some(([bx, bz], i) => {
    if (!i) return false;
    const [ax, az] = path[i - 1], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - ax - dx * t, z - az - dz * t) < 2.6;
  }));
}

export function tufts(scene, rand) {
  /* Grass tufts are thick on the ground; flowers and daisies are dotted between them. */
  const grass = new Builder(), flower = new Builder(), daisy = new Builder(), LEAF = "#4ea63c";
  for (const [x, a] of [[-.1, .35], [0, 0], [.1, -.35]]) grass.cone("#5cae42", .05, .42, x, .2, 0, { rz: a }, 4);
  flower.rod(LEAF, .02, .02, .3, 0, .15, 0, undefined, 4).blob("#ff7f9f", .1, 0, .33, 0);
  daisy.rod(LEAF, .02, .02, .26, 0, .13, 0, undefined, 4).rod("#ffffff", .12, .1, .03, 0, .27, 0, undefined, 8).ball("#ffd23f", .05, 0, .29, 0);
  const lists = [[], [], []];
  for (let i = 0; i < 2600; i++) {
    const x = (rand() - .5) * 121, z = -60.5 + rand() * (SOUTH + 59);
    if (clear(x, z)) lists[Math.max(0, i % 5 - 2)].push({ x, z, turn: rand() * 6, size: .8 + rand() * .7 });
  }
  return [grass, flower, daisy].map((b, i) => scatter(scene, b.geometry(), lists[i], false));
}
