/* Sky, clouds, sunlight and the shadow that follows Isla. */
import { THREE, Builder } from "./kit.js";

export function sky(scene, world, rand) {
  const dome = new THREE.SphereGeometry(210, 20, 14), colors = [], c = new THREE.Color();
  const low = new THREE.Color("#dff4ff"), high = new THREE.Color("#4fb0f0"), p = dome.attributes.position;
  for (let i = 0; i < p.count; i++) {
    c.copy(low).lerp(high, Math.min(1, Math.max(0, p.getY(i) / 150)));
    colors.push(c.r, c.g, c.b);
  }
  dome.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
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

  world.tick.push((dt, isla) => {
    for (const m of clouds) {
      m.position.x += dt * 1.1;
      if (m.position.x > 165) m.position.x = -165;
    }
    /* The shadow area follows Isla in whole steps, which stops shadow edges from shimmering. */
    const x = Math.round(isla.x / 4) * 4, z = Math.round(isla.z / 4) * 4;
    sun.target.position.set(x, 0, z);
    sun.position.set(x + 24, 52, z + 26);
  });
}
