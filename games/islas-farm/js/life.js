/* Little touches of life: chimney smoke, butterflies on warm days, birds overhead and fireflies on summer nights. */
import { THREE, seeded } from "./kit.js";
import { clear } from "./nature.js";

export function life(scene, world) {
  const rand = seeded(404);

  /* Smoke from the farmhouse chimney, thicker when it is cold. */
  const puff = new THREE.SphereGeometry(.35, 8, 6);
  const smoke = Array.from({ length: 12 }, (_, i) => {
    const m = new THREE.Mesh(puff, new THREE.MeshBasicMaterial({ color: "#e6e6e6", transparent: true, depthWrite: false }));
    scene.add(m);
    return { m, t: i / 12, sway: rand() * 6 };
  });

  /* Butterflies: two wings each, flapping as they wander between flowers. */
  const wing = new THREE.PlaneGeometry(.22, .16);
  wing.translate(.11, 0, 0);
  const colours = ["#ffd23f", "#ff9ec0", "#ffffff", "#8fd0ff", "#ffb04a"];
  const flies = [];
  for (let i = 0; i < 16; i++) {
    let x = 0, z = 0;
    for (let k = 0; k < 20; k++) { x = (rand() - .5) * 110; z = -55 + rand() * 190; if (clear(x, z)) break; }
    const g = new THREE.Group(), paint = new THREE.MeshLambertMaterial({ color: colours[i % colours.length], side: THREE.DoubleSide });
    const l = new THREE.Mesh(wing, paint), r = new THREE.Mesh(wing, paint);
    r.scale.x = -1;
    g.add(l, r);
    scene.add(g);
    flies.push({ g, l, r, home: { x, z }, a: rand() * 6, speed: .6 + rand() * .6, t: rand() * 9 });
  }

  /* Birds circling high over the farm. */
  const birdWing = new THREE.BoxGeometry(.9, .04, .22);
  birdWing.translate(.45, 0, 0);
  const dark = new THREE.MeshBasicMaterial({ color: "#3b3a44" });
  const birds = Array.from({ length: 7 }, (_, i) => {
    const g = new THREE.Group(), l = new THREE.Mesh(birdWing, dark), r = new THREE.Mesh(birdWing, dark);
    r.scale.x = -1;
    g.add(l, r, new THREE.Mesh(new THREE.SphereGeometry(.14, 6, 4), dark));
    scene.add(g);
    return { g, l, r, a: i * .9, r0: 30 + rand() * 40, y: 26 + rand() * 12, cx: (rand() - .5) * 60, cz: 20 + (rand() - .5) * 120, speed: .12 + rand() * .08 };
  });

  /* Fireflies drift near the pond, the river and the hedges. */
  const N = 90, pos = new Float32Array(N * 3), seeds = [];
  for (let i = 0; i < N; i++) {
    const near = [[39, 4], [8, 128], [-30, 128], [30, 132], [-20, 30], [20, 60], [-40, 70]][i % 7];
    seeds.push({ x: near[0] + (rand() - .5) * 24, z: near[1] + (rand() - .5) * 14, y: .6 + rand() * 1.8, p: rand() * 9 });
  }
  const glowGeo = new THREE.BufferGeometry();
  glowGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const glow = new THREE.Points(glowGeo, new THREE.PointsMaterial({ color: "#fff27a", size: .32, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  glow.frustumCulled = false;
  scene.add(glow);

  let time = 0;
  world.tick.push(dt => {
    time += dt;
    const w = world.weather || {}, night = world.now?.night || 0, season = w.season || "summer", wet = w.raining;

    const cold = season === "winter" ? 1 : season === "autumn" ? .6 : .3;
    for (const s of smoke) {
      s.t += dt * .12;
      if (s.t > 1) s.t -= 1;
      s.m.position.set(3.6 + Math.sin(s.t * 4 + s.sway) * .4 + s.t * 2.2, 8.9 + s.t * 7, 45.5 + Math.cos(s.t * 3 + s.sway) * .3);
      s.m.scale.setScalar(.6 + s.t * 3.2);
      s.m.material.opacity = (1 - s.t) * .32 * cold;
      s.m.material.color.setScalar(.9 - night * .55);
    }

    const flutter = (season === "spring" || season === "summer") && night < .3 && !wet;
    for (const f of flies) {
      f.g.visible = flutter;
      if (!flutter) continue;
      f.t += dt;
      f.a += (Math.sin(f.t * .7) * .9 + Math.sin(f.t * 2.3) * .4) * dt;
      f.g.position.set(f.home.x + Math.cos(f.a) * 3 + Math.sin(f.t * 1.1) * 1.2, .5 + Math.abs(Math.sin(f.t * 1.7)) * .7, f.home.z + Math.sin(f.a) * 3);
      f.g.rotation.y = -f.a;
      const flap = Math.sin(f.t * 22) * 1.1;
      f.l.rotation.y = flap;
      f.r.rotation.y = -flap;
    }

    const flying = night < .6 && w.type !== "storm";
    for (const b of birds) {
      b.g.visible = flying;
      if (!flying) continue;
      b.a += dt * b.speed;
      b.g.position.set(b.cx + Math.cos(b.a) * b.r0, b.y + Math.sin(b.a * 3) * 1.5, b.cz + Math.sin(b.a) * b.r0);
      b.g.rotation.y = -b.a;
      const flap = Math.sin(time * 9 + b.r0) * .5;
      b.l.rotation.z = flap;
      b.r.rotation.z = -flap;
    }

    const flies2 = (season === "summer" || season === "spring") && !wet ? Math.max(0, night - .35) / .65 : 0;
    glow.visible = flies2 > .02;
    if (glow.visible) {
      seeds.forEach((s, i) => {
        pos[i * 3] = s.x + Math.sin(time * .5 + s.p) * 1.5;
        pos[i * 3 + 1] = s.y + Math.sin(time * .8 + s.p * 2) * .4;
        pos[i * 3 + 2] = s.z + Math.cos(time * .4 + s.p) * 1.5;
      });
      glowGeo.attributes.position.needsUpdate = true;
      glow.material.opacity = flies2 * (.6 + Math.sin(time * 3) * .3);
    }
  });
}
