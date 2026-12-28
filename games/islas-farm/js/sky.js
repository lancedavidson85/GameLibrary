/* Sky, clouds, sunlight and the shadow that follows Isla. The colours follow the time of day. */
import { THREE, Builder } from "./kit.js";

/* Key moments of the day. Colours in between are blended. */
const KEYS = [
  { t: 0, low: "#ffd3a8", high: "#86b8e8", sun: "#ffc890", sunI: 1.1, sky: "#ffe6d0", ground: "#d8c8a0", hemi: 1.9, fog: "#f4d8c0", cloud: "#ffd6c0", night: 0 },
  { t: .14, low: "#dff4ff", high: "#4fb0f0", sun: "#fff1cf", sunI: 1.9, sky: "#f2faff", ground: "#dfe0b4", hemi: 2.5, fog: "#d6f0fb", cloud: "#9fb8c8", night: 0 },
  { t: .55, low: "#e8f4ff", high: "#55aef0", sun: "#fff0c8", sunI: 1.85, sky: "#f2faff", ground: "#dfe0b4", hemi: 2.45, fog: "#d8eefa", cloud: "#9fb8c8", night: 0 },
  { t: .7, low: "#ffb98a", high: "#7088cc", sun: "#ffa060", sunI: 1.3, sky: "#ffd8c0", ground: "#c8b090", hemi: 1.9, fog: "#f0bca0", cloud: "#e0907a", night: .15 },
  { t: .8, low: "#c88aa8", high: "#3b4b8e", sun: "#ffb0a0", sunI: .7, sky: "#b8b0e0", ground: "#7a7090", hemi: 1.35, fog: "#9a88b0", cloud: "#6a5a8a", night: .55 },
  { t: .88, low: "#33457a", high: "#101a3d", sun: "#a8bcff", sunI: .5, sky: "#8ea4e0", ground: "#3a4466", hemi: 1.05, fog: "#2c3a66", cloud: "#2a3460", night: 1 },
  { t: 1, low: "#33457a", high: "#101a3d", sun: "#a8bcff", sunI: .5, sky: "#8ea4e0", ground: "#3a4466", hemi: 1.05, fog: "#2c3a66", cloud: "#2a3460", night: 1 }
];
const A = new THREE.Color(), B = new THREE.Color();
function blend(t, name, out) {
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[i + 1], k = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  if (!out) return a[name] + (b[name] - a[name]) * k;
  return out.copy(A.set(a[name])).lerp(B.set(b[name]), k);
}

export function sky(scene, world, rand) {
  const dome = new THREE.SphereGeometry(210, 20, 14), c = new THREE.Color(), p = dome.attributes.position;
  const low = new THREE.Color(), high = new THREE.Color(), colors = new THREE.Float32BufferAttribute(new Float32Array(p.count * 3), 3);
  dome.setAttribute("color", colors);
  const skyMesh = new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  skyMesh.renderOrder = -1;
  scene.add(skyMesh);
  scene.fog = new THREE.Fog("#d6f0fb", 85, 215);

  const soft = new THREE.HemisphereLight("#f2faff", "#dfe0b4", 2.5), sun = new THREE.DirectionalLight("#fff1cf", 1.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = .04;
  sun.shadow.bias = -.0005;
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 5, far: 130 });
  scene.add(soft, sun, sun.target);
  world.sun = sun;

  /* Stars come out at night. */
  const dots = [];
  for (let i = 0; i < 420; i++) {
    const a = rand() * Math.PI * 2, up = .12 + rand() * .88, flat = Math.sqrt(1 - up * up);
    dots.push(Math.cos(a) * flat * 200, up * 200, Math.sin(a) * flat * 200);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(dots, 3));
  const starPaint = new THREE.PointsMaterial({ color: "#fffbe0", size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0, depthWrite: false });
  const stars = new THREE.Points(starGeo, starPaint);
  stars.renderOrder = -1;
  scene.add(stars);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 16, 12), new THREE.MeshBasicMaterial({ color: "#fff6d8", fog: false, transparent: true, opacity: 0 }));
  moon.position.set(-90, 120, -120);
  scene.add(moon);
  /* Isla's lantern glows from dusk. It is always there so the lights never change count, which would stall a frame. */
  const lantern = new THREE.PointLight("#ffc46b", 0, 16, 1.4);
  scene.add(lantern);

  /* A soft glowing sun in the sky, which follows the sunlight round the day. */
  const glowCanvas = document.createElement("canvas"), gs = glowCanvas.width = glowCanvas.height = 128, gc = glowCanvas.getContext("2d");
  const grad = gc.createRadialGradient(gs / 2, gs / 2, 0, gs / 2, gs / 2, gs / 2);
  grad.addColorStop(0, "rgba(255,255,245,1)"); grad.addColorStop(.12, "rgba(255,250,220,1)"); grad.addColorStop(.2, "rgba(255,236,180,.55)");
  grad.addColorStop(.5, "rgba(255,220,150,.15)"); grad.addColorStop(1, "rgba(255,210,140,0)");
  gc.fillStyle = grad; gc.fillRect(0, 0, gs, gs);
  const glowMap = new THREE.CanvasTexture(glowCanvas);
  glowMap.colorSpace = THREE.SRGBColorSpace;
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
  sunGlow.scale.setScalar(70);
  sunGlow.renderOrder = -1;
  scene.add(sunGlow);
  const sunDir = new THREE.Vector3();

  const puff = new Builder().ball("#ffffff", 5, 0, 0, 0, { sy: .6 }).ball("#ffffff", 4, 5, -.4, .5, { sy: .55 })
    .ball("#ffffff", 3.6, -4.8, -.5, -.4, { sy: .55 }).ball("#ffffff", 3.2, 1.5, 1.8, 0, { sy: .7 }).geometry();
  const fluff = new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: "#9fb8c8", emissiveIntensity: .45, fog: false });
  const clouds = Array.from({ length: 12 }, () => {
    const m = new THREE.Mesh(puff, fluff);
    m.position.set((rand() - .5) * 300, 48 + rand() * 24, (rand() - .5) * 300);
    m.scale.setScalar(.8 + rand() * 1.1);
    scene.add(m);
    return m;
  });

  let paintTime = 0, at = -1, sunX = 24, sunY = 52, sunZ = 26;
  world.now = { low, high, night: 0 };
  world.light = t => {
    if (Math.abs(t - at) < .0005) return;
    at = t;
    blend(t, "low", low);
    blend(t, "high", high);
    for (let i = 0; i < p.count; i++) {
      c.copy(low).lerp(high, Math.min(1, Math.max(0, p.getY(i) / 150)));
      colors.setXYZ(i, c.r, c.g, c.b);
    }
    colors.needsUpdate = true;
    blend(t, "fog", scene.fog.color);
    blend(t, "sun", sun.color);
    sun.intensity = blend(t, "sunI");
    blend(t, "sky", soft.color);
    blend(t, "ground", soft.groundColor);
    soft.intensity = blend(t, "hemi");
    blend(t, "cloud", fluff.emissive);
    const night = world.now.night = blend(t, "night");
    starPaint.opacity = Math.max(0, night - .2) / .8;
    moon.material.opacity = night;
    lantern.intensity = night * 26;
    /* The sun climbs in the east, crosses the south and sets in the west. At night the moon lights things from high up. */
    const arc = Math.min(1, t / .82) * Math.PI, moonK = Math.max(0, (night - .5) * 2);
    sunX = -Math.cos(arc) * 44 * (1 - moonK) + -20 * moonK;
    sunY = (14 + Math.sin(arc) * 42) * (1 - moonK) + 50 * moonK;
    sunZ = 26 * (1 - moonK) - 20 * moonK;
  };
  world.light(0);

  world.tick.push((dt, isla) => {
    paintTime -= dt;
    if (paintTime <= 0 && world.clock) { paintTime = .2; world.light(world.clock.t); }
    lantern.position.set(isla.x, 2.4, isla.z);
    sunDir.set(sunX, Math.max(sunY, 6), sunZ).normalize().multiplyScalar(185);
    sunGlow.position.set(isla.x + sunDir.x, sunDir.y, isla.z + sunDir.z);
    sunGlow.material.opacity = Math.max(0, 1 - world.now.night * 1.6);
    sunGlow.material.color.copy(sun.color);
    for (const m of clouds) {
      m.position.x += dt * 1.1;
      if (m.position.x > 165) m.position.x = -165;
    }
    /* The shadow area follows Isla in whole steps, which stops shadow edges from shimmering. */
    const x = Math.round(isla.x / 4) * 4, z = Math.round(isla.z / 4) * 4;
    sun.target.position.set(x, 0, z);
    sun.position.set(x + sunX, sunY, z + sunZ);
  });
}
