/* The ground, painted from above. The mini-map reuses the same picture. */
import { THREE } from "./kit.js";
import { FIELDS, HOMES, POND, STORE, VEG, MUD, PATHS } from "./layout.js";

const GRASS = "#86cf5c", SPAN = 132;

export function ground(scene, rand) {
  const canvas = document.createElement("canvas"), size = canvas.width = canvas.height = 2048;
  const c = canvas.getContext("2d"), k = size / SPAN, X = v => (v + SPAN / 2) * k;
  const patch = (x, z, rx, rz, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(X(x), X(z), rx * k, rz * k, 0, 0, 7);
    c.fill();
  };

  c.fillStyle = GRASS;
  c.fillRect(0, 0, size, size);
  for (let i = 0; i < 260; i++) {
    patch((rand() - .5) * 122, (rand() - .5) * 122, 1 + rand() * 3, .8 + rand() * 2, i % 2 ? "rgba(255,255,160,.09)" : "rgba(40,120,50,.08)");
  }
  const tints = ["rgba(60,150,60,.2)", "rgba(235,215,110,.25)", "rgba(150,235,120,.35)", "rgba(240,205,120,.45)", "rgba(190,140,90,.4)"];
  FIELDS.forEach((f, i) => {
    c.fillStyle = tints[i];
    c.fillRect(X(f.x0), X(f.z0), (f.x1 - f.x0) * k, (f.z1 - f.z0) * k);
  });

  c.lineCap = c.lineJoin = "round";
  for (const [w, color] of [[4.6, "#cfa868"], [3.9, "#ecd09a"]]) {
    c.strokeStyle = color;
    c.lineWidth = w * k;
    for (const path of PATHS) {
      c.beginPath();
      path.forEach(([x, z], i) => i ? c.lineTo(X(x), X(z)) : c.moveTo(X(x), X(z)));
      c.stroke();
    }
    patch(0, 2, 10 + w * .2, 8.5 + w * .2, color);
    patch(STORE.x + 9, STORE.z, 4 + w * .2, 7 + w * .2, color);
  }
  for (let i = 0; i < 90; i++) {
    const a = rand() * 7, r = Math.sqrt(rand());
    patch(Math.cos(a) * r * 9.5, 2 + Math.sin(a) * r * 8, .12 + rand() * .15, .1 + rand() * .1, "rgba(150,110,60,.35)");
  }

  patch(MUD.x, MUD.z, MUD.rx + .6, MUD.rz + .6, "#a9774c");
  patch(MUD.x, MUD.z, MUD.rx, MUD.rz, "#8a5b39");
  patch(MUD.x - 1.5, MUD.z - .6, 2.4, 1.2, "#9b6a45");
  patch(POND.x, POND.z, POND.rx + 1.6, POND.rz + 1.6, "#e6d39a");
  patch(POND.x, POND.z, POND.rx + .4, POND.rz + .4, "#58b5dc");
  c.fillStyle = "#8a5b39";
  c.fillRect(X(VEG.x - VEG.w / 2), X(VEG.z - VEG.d / 2), VEG.w * k, VEG.d * k);

  /* Straw floors */
  for (const h of HOMES) {
    const [w, d] = h.turn % 2 ? [h.d, h.w] : [h.w, h.d];
    c.fillStyle = "#e8c96f";
    c.fillRect(X(h.x - w / 2), X(h.z - d / 2), w * k, d * k);
    c.strokeStyle = "rgba(160,115,40,.45)";
    c.lineWidth = 1.5;
    for (let i = 0; i < w * d * 3; i++) {
      const x = X(h.x + (rand() - .5) * w), z = X(h.z + (rand() - .5) * d), a = rand() * 7;
      c.beginPath();
      c.moveTo(x, z);
      c.lineTo(x + Math.cos(a) * 8, z + Math.sin(a) * 8);
      c.stroke();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(SPAN, SPAN), new THREE.MeshLambertMaterial({ map }));
  inner.rotation.x = -Math.PI / 2;
  inner.receiveShadow = true;
  const outer = new THREE.Mesh(new THREE.CircleGeometry(230, 40), new THREE.MeshLambertMaterial({ color: GRASS }));
  outer.rotation.x = -Math.PI / 2;
  outer.position.y = -.06;
  scene.add(inner, outer);
  return { canvas, span: SPAN };
}
