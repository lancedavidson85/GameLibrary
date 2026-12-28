/* Extra life and detail: swaying grass that parts round Isla, butterflies, birds, chimney smoke,
   sparkles on the pond and fireflies at night. Everything here is decoration; none of it affects play.
   Phones and small screens get fewer grass blades. */
import { THREE } from "./kit.js";
import { HOUSE, POND, FIELDS } from "./layout.js";
import { clear } from "./nature.js";

const LITE = matchMedia?.("(pointer: coarse)").matches || Math.min(innerWidth, innerHeight) < 600;
const wind = { value: 0 }, player = { value: new THREE.Vector3(0, 0, 999) };

/* Bends anything above the ground in the wind, and pushes it away from Isla. Height comes from local y. */
function sway(material, strength = 1) {
  material.onBeforeCompile = shader => {
    shader.uniforms.uWind = wind;
    shader.uniforms.uPlayer = player;
    shader.vertexShader = "uniform float uWind;\nuniform vec3 uPlayer;\n" + shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      {
        vec3 root = vec3(0.0);
        #ifdef USE_INSTANCING
          root = instanceMatrix[3].xyz;
        #endif
        root = (modelMatrix * vec4(root, 1.0)).xyz;
        float h = max(position.y, 0.0) * 3.0;
        float gust = sin(uWind * 1.7 + root.x * .21 + root.z * .13) * .6 + sin(uWind * 3.1 + root.x * .7) * .25;
        vec3 off = vec3(gust * ${(.16 * strength).toFixed(3)}, 0.0, cos(uWind * 1.3 + root.z * .19) * ${(.08 * strength).toFixed(3)}) * h;
        vec2 away = root.xz - uPlayer.xz;
        float d = length(away);
        if (d < 1.3 && d > .001) {
          off.xz += normalize(away) * (1.3 - d) * h * 1.1;
          off.y -= (1.3 - d) * h * .35;
        }
        #ifdef USE_INSTANCING
          /* Turn the world-space bend into the blade's own space (blades only spin about y). */
          mat3 spin = mat3(instanceMatrix);
          float sc = max(length(spin[0]), .0001);
          transformed += transpose(spin) * off / (sc * sc);
        #else
          transformed += off;
        #endif
      }`);
  };
  material.customProgramCacheKey = () => `sway${strength}`;
  return material;
}

/* One tuft: four tapered blades, dark at the root and bright at the tip. */
function tuftGeometry() {
  const p = [], c = [], base = new THREE.Color("#5ea844"), tip = new THREE.Color("#b2e070");
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + (i % 2) * .4, ca = Math.cos(a), sa = Math.sin(a), lean = ((i * 37) % 7 - 3) * .018;
    const w = .028, h = .28 + ((i * 5) % 4) * .04, ox = Math.cos(a * 3) * .05;
    const v = [[-w, 0], [w, 0], [lean, h]];
    /* Each blade twice, once per side, so both sides face the light the same way. */
    for (const order of [[0, 1, 2], [1, 0, 2]]) for (const k of order) {
      const [x, y] = v[k];
      p.push(ox + x * ca + (y ? lean * sa : 0), y, x * sa + (y ? lean * ca : 0));
      const col = y ? tip : base;
      c.push(col.r, col.g, col.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
  /* Normals point mostly up, so blades are lit like the ground they grow from. */
  const n = [];
  for (let i = 0; i < p.length; i += 3) n.push(p[i] * 1.5, 1, p[i + 2] * 1.5);
  g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  g.normalizeNormals?.();
  return g;
}

function meadow(scene, rand) {
  const meshes = [];
  const geometry = tuftGeometry();
  const material = sway(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const CELLS = 6, SPAN = 124, cell = SPAN / CELLS, count = LITE ? 14000 : 38000;
  const bins = Array.from({ length: CELLS * CELLS }, () => []);
  const inField = (x, z) => FIELDS.some(f => x > f.x0 && x < f.x1 && z > f.z0 && z < f.z1);
  for (let i = 0; i < count * 1.6 && bins.reduce((s, b) => s + b.length, 0) < count; i++) {
    const x = (rand() - .5) * SPAN, z = (rand() - .5) * SPAN;
    if (!clear(x, z)) continue;
    /* Longer grass in the fields, shorter by the yard. */
    const tall = inField(x, z) ? 1 + rand() * .55 : .6 + rand() * .35;
    const cx = Math.min(CELLS - 1, Math.floor((x + SPAN / 2) / cell)), cz = Math.min(CELLS - 1, Math.floor((z + SPAN / 2) / cell));
    bins[cz * CELLS + cx].push({ x, z, tall, turn: rand() * 6.3, tint: rand() });
  }
  const o = new THREE.Object3D(), col = new THREE.Color(), dry = new THREE.Color("#e3d27a"), lush = new THREE.Color("#ffffff");
  /* One mesh per patch of ground, so patches behind the camera are skipped. */
  for (const spots of bins) {
    if (!spots.length) continue;
    const mesh = new THREE.InstancedMesh(geometry, material, spots.length);
    spots.forEach((s, i) => {
      o.position.set(s.x, 0, s.z);
      o.rotation.set(0, s.turn, 0);
      o.scale.setScalar(s.tall);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, col.copy(lush).lerp(dry, s.tint * s.tint * .55).multiplyScalar(.9 + s.tint * .15));
    });
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    scene.add(mesh);
    meshes.push(mesh);
  }
  /* On a struggling device, draw only half of each patch. */
  return () => meshes.forEach(m => { m.count = Math.floor(m.count / 2); });
}

/* A soft round dot, used for smoke, sparkles, fireflies and the sun's glow. */
function softDot(inner = "rgba(255,255,255,1)", outer = "rgba(255,255,255,0)") {
  const c = document.createElement("canvas"), s = c.width = c.height = 64, g = c.getContext("2d");
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, inner); r.addColorStop(1, outer);
  g.fillStyle = r; g.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function butterflies(scene, world, rand) {
  const wing = new THREE.PlaneGeometry(.16, .13).translate(.08, 0, 0);
  const COLORS = ["#ffd23f", "#ff8fb1", "#ffffff", "#9be7ff", "#ff9a3c", "#c8a2ff"];
  const list = Array.from({ length: LITE ? 10 : 18 }, (_, i) => {
    const paint = new THREE.MeshLambertMaterial({ color: COLORS[i % COLORS.length], side: THREE.DoubleSide, emissive: COLORS[i % COLORS.length], emissiveIntensity: .25 });
    const g = new THREE.Group(), l = new THREE.Mesh(wing, paint), r = new THREE.Mesh(wing, paint);
    r.scale.x = -1;
    const bodyMesh = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .12, 4), new THREE.MeshLambertMaterial({ color: "#3a2a20" }));
    bodyMesh.rotation.x = Math.PI / 2;
    g.add(l, r, bodyMesh);
    let x, z;
    do { x = (rand() - .5) * 110; z = (rand() - .5) * 110; } while (!clear(x, z));
    g.position.set(x, 1, z);
    scene.add(g);
    return { g, l, r, home: { x, z }, t: rand() * 9, speed: .8 + rand() * .6, a: rand() * 6.3 };
  });
  world.tick.push(dt => {
    const show = world.now.night < .35;
    for (const b of list) {
      b.g.visible = show;
      if (!show) continue;
      b.t += dt;
      b.a += Math.sin(b.t * .7) * dt * 1.6;
      let { x, z } = b.g.position;
      x += Math.sin(b.a) * b.speed * dt; z += Math.cos(b.a) * b.speed * dt;
      /* Drift back towards home if they wander off. */
      const dx = b.home.x - x, dz = b.home.z - z;
      if (dx * dx + dz * dz > 64) b.a += Math.sin(Math.atan2(dx, dz) - b.a) * dt * 2;
      b.g.position.set(x, .7 + Math.sin(b.t * 2.3) * .35 + Math.sin(b.t * 7) * .05, z);
      b.g.rotation.y = b.a - Math.PI / 2;
      const flap = Math.sin(b.t * 22) * 1.1;
      b.l.rotation.y = -flap; b.r.rotation.y = flap;
      b.l.rotation.x = b.r.rotation.x = -Math.PI / 2;
    }
  });
}

function birds(scene, world, rand) {
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, .25, -.9, .15, -.1, 0, 0, -.1, 0, 0, .25, 0, 0, -.1, .9, .15, -.1], 3));
  shape.computeVertexNormals();
  const ink = new THREE.MeshBasicMaterial({ color: "#3a3f55", side: THREE.DoubleSide, fog: false });
  const flocks = Array.from({ length: 3 }, (_, f) => {
    const g = new THREE.Group(), members = [];
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(shape, ink), side = i % 2 ? 1 : -1, row = Math.ceil(i / 2);
      m.position.set(side * row * 1.6, rand() * .4, -row * 1.4);
      g.add(m); members.push({ m, t: rand() * 6 });
    }
    scene.add(g);
    return { g, members, r: 50 + f * 22, y: 30 + f * 6, a: rand() * 6.3, speed: (.05 + rand() * .03) * (f % 2 ? 1 : -1) };
  });
  world.tick.push(dt => {
    const show = world.now.night < .5;
    for (const fl of flocks) {
      fl.g.visible = show;
      if (!show) continue;
      fl.a += fl.speed * dt;
      fl.g.position.set(Math.cos(fl.a) * fl.r, fl.y + Math.sin(fl.a * 3) * 2, Math.sin(fl.a) * fl.r);
      fl.g.rotation.y = -fl.a + (fl.speed > 0 ? 0 : Math.PI);
      for (const b of fl.members) { b.t += dt * 9; b.m.scale.y = Math.sin(b.t) * 1.4; }
    }
  });
}

function smoke(scene, world) {
  /* The farmhouse chimney: see farmhouse() in buildings.js. */
  const top = new THREE.Vector3(HOUSE.x + 3.6, 9, HOUSE.z + 1.5);
  const paint = new THREE.SpriteMaterial({ map: softDot("rgba(255,255,255,.9)", "rgba(255,255,255,0)"), transparent: true, depthWrite: false });
  const puffs = Array.from({ length: 12 }, (_, i) => {
    const s = new THREE.Sprite(paint.clone());
    scene.add(s);
    return { s, t: i / 12 };
  });
  world.tick.push(dt => {
    for (const p of puffs) {
      p.t = (p.t + dt * .12) % 1;
      const k = p.t;
      p.s.position.set(top.x + k * 2.4 + Math.sin(k * 9 + p.t) * .3, top.y + k * 6, top.z + k * .8);
      p.s.scale.setScalar(.7 + k * 2.6);
      p.s.material.opacity = Math.sin(k * Math.PI) * .55;
    }
  });
}

function pondLife(scene, world, rand) {
  /* Sparkles of sunlight on the water by day; fireflies over the grass at night. */
  const n = 46, pos = new Float32Array(n * 3), seeds = [];
  for (let i = 0; i < n; i++) {
    const a = rand() * 6.3, r = Math.sqrt(rand()) * .85;
    pos.set([POND.x + Math.cos(a) * POND.rx * r, .12, POND.z + Math.sin(a) * POND.rz * r], i * 3);
    seeds.push(rand() * 6.3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const glint = new THREE.PointsMaterial({ map: softDot(), size: .28, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#fffbe8" });
  const sparkles = new THREE.Points(geo, glint);
  scene.add(sparkles);

  const fn = LITE ? 60 : 130, fpos = new Float32Array(fn * 3), flies = [];
  for (let i = 0; i < fn; i++) {
    let x, z;
    do { x = (rand() - .5) * 116; z = (rand() - .5) * 116; } while (!clear(x, z) && rand() < .8);
    flies.push({ x, z, y: .4 + rand() * 1.6, t: rand() * 9, s: .3 + rand() * .5 });
  }
  const fgeo = new THREE.BufferGeometry();
  fgeo.setAttribute("position", new THREE.BufferAttribute(fpos, 3));
  const glow = new THREE.PointsMaterial({ map: softDot("rgba(255,255,190,1)", "rgba(200,255,80,0)"), size: .55, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#e8ff8a", fog: false });
  const fireflies = new THREE.Points(fgeo, glow);
  fireflies.frustumCulled = false;
  scene.add(fireflies);

  let time = 0;
  world.tick.push(dt => {
    time += dt;
    const night = world.now.night;
    glint.opacity = (1 - night) * .9;
    sparkles.visible = night < .8;
    const sz = geo.attributes.position;
    /* Each glint shows for a moment, then hides under the water. */
    for (let i = 0; i < n; i++) sz.setY(i, Math.sin(time * (1.3 + (i % 5) * .35) + seeds[i] * 3) > .82 ? .11 : -1);
    sz.needsUpdate = true;
    fireflies.visible = night > .3;
    if (!fireflies.visible) return;
    glow.opacity = Math.min(1, (night - .3) * 2) * (.7 + Math.sin(time * 5) * .3);
    flies.forEach((f, i) => {
      f.t += dt * f.s;
      fpos[i * 3] = f.x + Math.sin(f.t * 1.3) * 1.5;
      fpos[i * 3 + 1] = f.y + Math.sin(f.t * 2.1) * .4;
      fpos[i * 3 + 2] = f.z + Math.cos(f.t * 1.1) * 1.5;
    });
    fgeo.attributes.position.needsUpdate = true;
  });
}

export function details(scene, world, rand) {
  world.thinGrass = meadow(scene, rand);
  butterflies(scene, world, rand);
  birds(scene, world, rand);
  smoke(scene, world);
  pondLife(scene, world, rand);
  world.tick.push((dt, isla) => {
    wind.value += dt;
    player.value.set(isla.x, 0, isla.z);
  });
}
