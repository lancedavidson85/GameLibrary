/* Fences, gates and name signs. */
import { THREE, Builder } from "./kit.js";
import { EDGE, FIELDS, SOUTH } from "./layout.js";

const WOOD = "#a9744a", WOOD_DARK = "#7f5434", WHITE = "#fffaf0", GATE_W = 4;

export function fenceRun(b, solids, ax, az, bx, bz, color, high, rails) {
  const along = Math.abs(bx - ax) > Math.abs(bz - az), len = Math.hypot(bx - ax, bz - az);
  if (len < .3) return;
  const n = Math.max(1, Math.round(len / 2.6)), mx = (ax + bx) / 2, mz = (az + bz) / 2;
  for (let i = 0; i <= n; i++) {
    const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n;
    b.rod(color, .11, .13, high, x, high / 2, z, undefined, 6).cone(color, .13, .12, x, high + .06, z, undefined, 6);
  }
  for (let r = 0; r < rails; r++) {
    const y = high * (.32 + r * .56 / Math.max(1, rails - 1));
    b.box(color, 1, .13, .07, mx, y, mz, { ry: along ? 0 : Math.PI / 2, sx: len });
  }
  solids.box(Math.min(ax, bx) - .1, Math.max(ax, bx) + .1, Math.min(az, bz) - .1, Math.max(az, bz) + .1);
}

export function fences(scene, world) {
  const outer = new Builder(), E = EDGE, S = SOUTH;
  for (const [ax, az, bx, bz] of [[-E, -E, E, -E], [-E, S, E, S], [-E, -E, -E, S], [E, -E, E, S]]) {
    fenceRun(outer, world.solids, ax, az, bx, bz, WHITE, 1.35, 3);
  }
  scene.add(outer.mesh());

  for (const f of FIELDS) {
    const b = new Builder(), gaps = [...f.gaps, { ...f.gate, w: GATE_W }];
    for (const side of "nsew") {
      const flat = side === "n" || side === "s", line = { n: f.z0, s: f.z1, w: f.x0, e: f.x1 }[side];
      let from = flat ? f.x0 : f.z0;
      const run = to => {
        if (flat) fenceRun(b, world.solids, from, line, to, line, WOOD, 1.2, 3);
        else fenceRun(b, world.solids, line, from, line, to, WOOD, 1.2, 3);
      };
      for (const g of gaps.filter(g => g.side === side).sort((p, q) => p.at - q.at)) {
        run(g.at - g.w / 2);
        from = g.at + g.w / 2;
      }
      run(flat ? f.x1 : f.z1);
    }
    scene.add(b.mesh());
    const north = f.gate.side === "n", z = north ? f.z0 : f.z1, out = north ? -1 : 1;
    gate(scene, world, { id: f.id, name: f.gate.name, x: f.gate.at, z, w: GATE_W, turn: 0, swing: out });
    sign(scene, world.solids, f.name, f.gate.at + 3.6, z + out * .9, north ? Math.PI : 0);
  }
}

/* A double gate. Each leaf turns on its own post, and only blocks the way while shut. */
export function gate(scene, world, g) {
  const root = new THREE.Group(), leaves = [], half = g.w / 2, posts = new Builder();
  root.position.set(g.x, 0, g.z);
  root.rotation.y = g.turn * Math.PI / 2;
  for (const s of [-1, 1]) {
    posts.round(WOOD_DARK, .26, 1.6, .26, s * half, .8, 0, .06).ball(WHITE, .17, s * half, 1.68, 0);
    const b = new Builder(), w = half - .16, m = -s * (w / 2 + .1), leaf = new THREE.Group();
    for (const y of [.35, .72, 1.08]) b.round(WHITE, w, .15, .08, m, y, 0, .03);
    b.round(WHITE, .13, .95, .1, -s * .16, .72, 0, .03).round(WHITE, .13, .95, .1, -s * (w + .04), .72, 0, .03);
    b.box(WHITE, Math.hypot(w, .7), .1, .06, m, .72, 0, { rz: s * Math.atan2(.7, w) });
    leaf.position.x = s * half;
    leaf.add(b.mesh());
    root.add(leaf);
    leaves.push({ leaf, s });
  }
  root.add(posts.mesh());
  scene.add(root);

  const flat = g.turn % 2 === 0, dx = flat ? half : .16, dz = flat ? .16 : half;
  const item = { ...g, open: false, amount: 0, solid: world.solids.box(g.x - dx, g.x + dx, g.z - dz, g.z + dz) };
  item.set = open => { item.open = open; item.solid.on = !open; };
  world.gates.push(item);
  world.things.push({ x: g.x, z: g.z, r: half + 1.3, label: () => `${item.open ? "close" : "open"} the ${g.name}`, use: () => item.set(!item.open) });
  world.tick.push(dt => {
    const to = item.open ? 1 : 0;
    if (Math.abs(to - item.amount) < .001) return;
    item.amount += (to - item.amount) * (1 - Math.exp(-dt * 7));
    for (const { leaf, s } of leaves) leaf.rotation.y = s * g.swing * item.amount * 1.75;
  });
}

export function sign(scene, solids, text, x, z, turn) {
  const b = new Builder(), g = new THREE.Group(), cv = document.createElement("canvas");
  b.rod(WOOD_DARK, .08, .09, 1.7, 0, .85, 0, undefined, 6).round(WOOD, 2.3, .62, .1, 0, 1.75, .04, .05);
  cv.width = 384;
  cv.height = 96;
  const c = cv.getContext("2d");
  c.fillStyle = "#fff3cf";
  c.fillRect(0, 0, 384, 96);
  c.fillStyle = "#5a3820";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "800 46px ui-rounded, 'Arial Rounded MT Bold', 'Trebuchet MS', sans-serif";
  c.fillText(text, 192, 52, 364);
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .5), new THREE.MeshLambertMaterial({ map }));
  face.position.set(0, 1.75, .11);
  g.add(b.mesh(), face);
  g.position.set(x, 0, z);
  g.rotation.y = turn;
  scene.add(g);
  solids.round(x, z, .15);
}
