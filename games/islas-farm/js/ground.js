/* The ground, painted from above. The mini-map reuses the same picture. */
import { THREE, seasonal } from "./kit.js";
import { FIELDS, HOMES, POND, STORE, VEG, MUD, PATHS, GROUND, FIELD, SHOP, SHED, GREENHOUSE, riverZ, RIVER_HALF, EDGE, SOUTH } from "./layout.js";

const GRASS = "#86cf5c", K = 11.6;

export function ground(scene, rand) {
  const canvas = document.createElement("canvas"), W = canvas.width = Math.round(GROUND.w * K), H = canvas.height = Math.round(GROUND.d * K);
  const c = canvas.getContext("2d"), X = v => (v - GROUND.x0) * K, Z = v => (v - GROUND.z0) * K;
  const patch = (x, z, rx, rz, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(X(x), Z(z), rx * K, rz * K, 0, 0, 7);
    c.fill();
  };

  c.fillStyle = GRASS;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 520; i++) {
    patch(-EDGE + rand() * EDGE * 2, -EDGE + rand() * (SOUTH + EDGE), 1 + rand() * 3, .8 + rand() * 2, i % 2 ? "rgba(255,255,160,.09)" : "rgba(40,120,50,.08)");
  }
  const tints = ["rgba(60,150,60,.2)", "rgba(235,215,110,.25)", "rgba(150,235,120,.35)", "rgba(240,205,120,.45)", "rgba(190,140,90,.4)"];
  FIELDS.forEach((f, i) => {
    c.fillStyle = tints[i];
    c.fillRect(X(f.x0), Z(f.z0), (f.x1 - f.x0) * K, (f.z1 - f.z0) * K);
  });

  /* The long field: pale stubble with the plot lines faintly showing, so it is clear where the tractor can work. */
  c.fillStyle = "#b9c86a";
  c.fillRect(X(FIELD.x0), Z(FIELD.z0), (FIELD.x1 - FIELD.x0) * K, (FIELD.z1 - FIELD.z0) * K);
  c.strokeStyle = "rgba(120,110,50,.35)";
  c.lineWidth = 2;
  for (let x = FIELD.x0; x <= FIELD.x1; x += FIELD.plot) { c.beginPath(); c.moveTo(X(x), Z(FIELD.z0)); c.lineTo(X(x), Z(FIELD.z1)); c.stroke(); }
  for (let z = FIELD.z0; z <= FIELD.z1; z += FIELD.plot) { c.beginPath(); c.moveTo(X(FIELD.x0), Z(z)); c.lineTo(X(FIELD.x1), Z(z)); c.stroke(); }
  /* Orchard grass is a little longer and darker. */
  c.fillStyle = "rgba(40,110,40,.14)";
  c.fillRect(X(-EDGE), Z(134), EDGE * 2 * K, (SOUTH - 134) * K);

  c.lineCap = c.lineJoin = "round";
  for (const [w, color] of [[4.6, "#cfa868"], [3.9, "#ecd09a"]]) {
    c.strokeStyle = color;
    c.lineWidth = w * K;
    for (const path of PATHS) {
      c.beginPath();
      path.forEach(([x, z], i) => i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z)));
      c.stroke();
    }
    patch(0, 2, 10 + w * .2, 8.5 + w * .2, color);
    patch(STORE.x + 9, STORE.z, 4 + w * .2, 7 + w * .2, color);
    /* Gravel in front of the shop and the machinery shed */
    patch(SHOP.x, SHOP.z - SHOP.d / 2 - 2, 6 + w * .2, 2.5 + w * .2, color);
    patch(SHED.x + 6, SHED.z, 3 + w * .2, 5 + w * .2, color);
  }
  for (let i = 0; i < 90; i++) {
    const a = rand() * 7, r = Math.sqrt(rand());
    patch(Math.cos(a) * r * 9.5, 2 + Math.sin(a) * r * 8, .12 + rand() * .15, .1 + rand() * .1, "rgba(150,110,60,.35)");
  }

  patch(MUD.x, MUD.z, MUD.rx + .6, MUD.rz + .6, "#a9774c");
  patch(MUD.x, MUD.z, MUD.rx, MUD.rz, "#8a5b39");
  patch(MUD.x - 1.5, MUD.z - .6, 2.4, 1.2, "#9b6a45");
  patch(POND.x, POND.z, POND.rx + 1.6, POND.rz + 1.6, "#e6d39a");
  patch(POND.x, POND.z, POND.rx + .4, POND.rz + .4, "#3f8fb4");
  c.fillStyle = "#8a5b39";
  c.fillRect(X(VEG.x - VEG.w / 2), Z(VEG.z - VEG.d / 2), VEG.w * K, VEG.d * K);
  /* Floors of the greenhouse and the machinery shed */
  c.fillStyle = "#c9c2b0";
  c.fillRect(X(GREENHOUSE.x - GREENHOUSE.w / 2), Z(GREENHOUSE.z - GREENHOUSE.d / 2), GREENHOUSE.w * K, GREENHOUSE.d * K);
  c.fillStyle = "#a8a092";
  c.fillRect(X(SHED.x - SHED.w / 2), Z(SHED.z - SHED.d / 2), SHED.w * K, SHED.d * K);

  /* The river and its sandy banks */
  for (const [extra, color] of [[1.8, "#d8c690"], [.3, "#2f7fa6"]]) {
    c.fillStyle = color;
    c.beginPath();
    for (let x = GROUND.x0; x <= GROUND.x0 + GROUND.w; x += 2) c.lineTo(X(x), Z(riverZ(x) - RIVER_HALF - extra));
    for (let x = GROUND.x0 + GROUND.w; x >= GROUND.x0; x -= 2) c.lineTo(X(x), Z(riverZ(x) + RIVER_HALF + extra));
    c.fill();
  }

  /* Straw floors */
  for (const h of HOMES) {
    const [w, d] = h.turn % 2 ? [h.d, h.w] : [h.w, h.d];
    c.fillStyle = "#e8c96f";
    c.fillRect(X(h.x - w / 2), Z(h.z - d / 2), w * K, d * K);
    c.strokeStyle = "rgba(160,115,40,.45)";
    c.lineWidth = 1.5;
    for (let i = 0; i < w * d * 3; i++) {
      const x = X(h.x + (rand() - .5) * w), z = Z(h.z + (rand() - .5) * d), a = rand() * 7;
      c.beginPath();
      c.moveTo(x, z);
      c.lineTo(x + Math.cos(a) * 6, z + Math.sin(a) * 6);
      c.stroke();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const paint = seasonal(new THREE.MeshLambertMaterial({ map }), "ground");
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(GROUND.w, GROUND.d), paint);
  inner.rotation.x = -Math.PI / 2;
  inner.position.set(GROUND.x0 + GROUND.w / 2, 0, GROUND.z0 + GROUND.d / 2);
  inner.receiveShadow = true;
  const outer = new THREE.Mesh(new THREE.CircleGeometry(300, 48), seasonal(new THREE.MeshLambertMaterial({ color: GRASS }), "ground"));
  outer.rotation.x = -Math.PI / 2;
  outer.position.set(0, -.06, 44);
  scene.add(inner, outer);
  return { canvas, ...GROUND };
}
