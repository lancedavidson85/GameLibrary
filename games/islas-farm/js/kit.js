/* Model kit: simple shapes baked into single vertex-coloured meshes, so a whole building is one draw call. */
import * as THREE from "../vendor/three.module.min.js";

export { THREE };
export const PAINT = new THREE.MeshLambertMaterial({ vertexColors: true });

const cache = new Map();
const cached = (key, make) => cache.get(key) || (cache.set(key, make()), cache.get(key));

/* A box with bevelled edges and smooth corner normals. */
function roundBox(w, h, d, r) {
  r = Math.min(r, w / 2, h / 2, d / 2);
  const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal;
  const half = [w / 2, h / 2, d / 2], v = [0, 0, 0], dir = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const raw = [p.getX(i), p.getY(i), p.getZ(i)];
    for (let a = 0; a < 3; a++) {
      const inner = Math.sign(raw[a]) * (half[a] - r), edge = Math.abs(raw[a]) > .4;
      v[a] = inner; dir.setComponent(a, edge ? Math.sign(raw[a]) : 0);
    }
    dir.normalize();
    p.setXYZ(i, v[0] + dir.x * r, v[1] + dir.y * r, v[2] + dir.z * r);
    n.setXYZ(i, dir.x, dir.y, dir.z);
  }
  return g;
}

/* A triangular prism: the pointed end wall under a pitched roof. */
function gable(w, h, d) {
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), POS = new THREE.Vector3(), SCL = new THREE.Vector3();
const N = new THREE.Matrix3(), V = new THREE.Vector3(), C = new THREE.Color();

export class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.base = new THREE.Matrix4(); }

  /* Everything added afterwards is placed relative to this spot. */
  at(x = 0, y = 0, z = 0, turn = 0, size = 1) {
    this.base.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)), new THREE.Vector3(size, size, size));
    return this;
  }
  add(geo, color, x, y, z, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
    M.compose(POS.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), SCL.set(sx, sy, sz)).premultiply(this.base);
    N.getNormalMatrix(M); C.set(color);
    const p = geo.attributes.position, n = geo.attributes.normal, start = this.p.length / 3;
    for (let k = 0; k < p.count; k++) {
      V.fromBufferAttribute(p, k).applyMatrix4(M); this.p.push(V.x, V.y, V.z);
      V.fromBufferAttribute(n, k).applyMatrix3(N).normalize(); this.n.push(V.x, V.y, V.z);
      this.c.push(C.r, C.g, C.b);
    }
    if (geo.index) for (let k = 0; k < geo.index.count; k++) this.i.push(start + geo.index.getX(k));
    else for (let k = 0; k < p.count; k++) this.i.push(start + k);
    return this;
  }
  box(color, w, h, d, x, y, z, o) { return this.add(cached(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), color, x, y, z, o); }
  round(color, w, h, d, x, y, z, r = .12, o) { return this.add(cached(`r${w},${h},${d},${r}`, () => roundBox(w, h, d, r)), color, x, y, z, o); }
  ball(color, r, x, y, z, o) { return this.add(cached("s", () => new THREE.SphereGeometry(1, 18, 13)), color, x, y, z, scaled(r, o)); }
  blob(color, r, x, y, z, o) { return this.add(cached("i", () => new THREE.IcosahedronGeometry(1, 1)), color, x, y, z, scaled(r, o)); }
  rod(color, r1, r2, h, x, y, z, o, sides = 8) { return this.add(cached(`c${r1},${r2},${h},${sides}`, () => new THREE.CylinderGeometry(r1, r2, h, sides)), color, x, y, z, o); }
  cone(color, r, h, x, y, z, o, sides = 8) { return this.rod(color, 0, r, h, x, y, z, o, sides); }
  gable(color, w, h, d, x, y, z, o) { return this.add(cached(`g${w},${h},${d}`, () => gable(w, h, d)), color, x, y, z, o); }

  /* Darken colours close to the ground, like soft shadow where walls and trunks meet the grass. */
  grounded(depth = 1.1, dark = .68) { this.ao = { depth, dark }; return this; }

  geometry() {
    if (this.ao) {
      const { depth, dark } = this.ao;
      for (let i = 0; i < this.c.length; i += 3) {
        const y = this.p[i + 1], k = y >= depth ? 1 : dark + (1 - dark) * Math.sqrt(Math.max(0, y) / depth);
        this.c[i] *= k; this.c[i + 1] *= k; this.c[i + 2] *= k;
      }
      this.ao = null;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    return g;
  }
  mesh(cast = true, receive = true) {
    const m = new THREE.Mesh(this.geometry(), PAINT);
    m.castShadow = cast; m.receiveShadow = receive;
    return m;
  }
}
function scaled(r, o = {}) { return { ...o, sx: r * (o.sx || 1), sy: r * (o.sy || 1), sz: r * (o.sz || 1) }; }

/* Repeatable random numbers, so the farm looks the same every visit. */
export function seeded(seed) {
  return () => {
    seed = seed + 0x6d2b79f5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const angleDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
