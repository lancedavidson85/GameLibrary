/* Seasons and weather. Each season lasts a few days; each day has its own weather, worked out from the day number
   so a day always has the same weather however often it is replayed. Rain, snow, falling leaves, lightning and
   rainbows are drawn here, and the shared SEASON numbers tint every outdoor material. */
import { THREE, SEASON, seeded, clamp } from "./kit.js";
import { WATER } from "./water.js";

export const SEASON_DAYS = 4;
export const SEASONS = [
  { id: "spring", name: "Spring", icon: "🌷" },
  { id: "summer", name: "Summer", icon: "🌻" },
  { id: "autumn", name: "Autumn", icon: "🍂" },
  { id: "winter", name: "Winter", icon: "❄️" }
];
export const WEATHER = {
  sunny: { name: "Sunny", icon: "☀️", cover: .04 },
  cloudy: { name: "Cloudy", icon: "☁️", cover: .7 },
  showers: { name: "Showers", icon: "🌦️", cover: .55 },
  rain: { name: "Rain", icon: "🌧️", cover: .9 },
  storm: { name: "Thunderstorm", icon: "⛈️", cover: 1 },
  snow: { name: "Snow", icon: "🌨️", cover: .78 },
  mist: { name: "Misty", icon: "🌫️", cover: .45 }
};
const CHANCES = {
  spring: [["sunny", .35], ["cloudy", .2], ["showers", .3], ["rain", .15]],
  summer: [["sunny", .55], ["cloudy", .15], ["showers", .15], ["storm", .15]],
  autumn: [["sunny", .2], ["cloudy", .2], ["mist", .2], ["rain", .25], ["storm", .15]],
  winter: [["sunny", .3], ["cloudy", .2], ["snow", .4], ["mist", .1]]
};

/* ?season=winter&weather=storm shows a season or weather straight away, for trying things out. */
const ASK = new URLSearchParams(location.search);
const askSeason = SEASONS.find(s => s.id === ASK.get("season")), askWeather = WEATHER[ASK.get("weather")] ? ASK.get("weather") : null;

export const seasonOf = day => askSeason || SEASONS[Math.floor((Math.max(1, day) - 1) / SEASON_DAYS) % 4];
export function weatherOf(day) {
  if (askWeather) return askWeather;
  if (day === 1) return "sunny";
  const r = seeded(day * 7919 + 13)(), list = CHANCES[seasonOf(day).id];
  let sum = 0;
  for (const [id, p] of list) if (r < (sum += p)) return id;
  return list[0][0];
}

/* How hard it is raining, and how misty it is, at time t of a day with weather type. */
function rainAt(type, t) {
  if (type === "rain") return .75 + Math.sin(t * 40) * .25;
  if (type === "storm") return 1;
  if (type === "showers") return clamp(Math.min((t - .06) / .04, (.36 - t) / .04), 0, 1);
  return 0;
}
const mistAt = (type, t) => type === "mist" ? 1 - .7 * clamp((t - .15) / .3, 0, 1) : 0;

/* Rain streaks, snowflakes and drifting leaves all fall inside a box that follows the camera. */
const fallVertex = `
  attribute vec4 seed;
  uniform vec3 centre, box;
  uniform float time, speed, sway, amount, size, streak;
  varying float vKeep;
  varying vec3 vTint;
  attribute vec3 tint;
  void main() {
    vKeep = step(seed.w, amount);
    vTint = tint;
    vec3 p = seed.xyz * box;
    p.y = mod(p.y - time * speed * (0.8 + seed.w * 0.4), box.y);
    p.x += sin(time * 1.3 + seed.w * 40.0) * sway + time * speed * 0.12;
    p.xz = mod(p.xz - centre.xz + box.xz * 0.5, box.xz) - box.xz * 0.5 + centre.xz;
    p.y += centre.y - box.y * 0.3;
    p.y -= streak * float(gl_VertexID % 2);
    p.x -= streak * 0.12 * float(gl_VertexID % 2);
    vec4 mv = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = min(size * (300.0 / max(1.0, -mv.z)), 9.0);
  }`;
const fallFragment = (round) => `
  uniform float opacity;
  varying float vKeep;
  varying vec3 vTint;
  void main() {
    if (vKeep < 0.5) discard;
    ${round ? "vec2 d = gl_PointCoord - 0.5; if (dot(d, d) > 0.25) discard;" : ""}
    gl_FragColor = vec4(vTint, opacity);
  }`;

function faller(count, { lines = false, palette = ["#ffffff"] } = {}) {
  const seed = [], tint = [], c = new THREE.Color(), rand = seeded(count + palette.length);
  for (let i = 0; i < count; i++) {
    const s = [rand(), rand(), rand(), rand()];
    c.set(palette[Math.floor(rand() * palette.length)]);
    for (let k = 0; k < (lines ? 2 : 1); k++) { seed.push(...s); tint.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("seed", new THREE.Float32BufferAttribute(seed, 4));
  g.setAttribute("tint", new THREE.Float32BufferAttribute(tint, 3));
  g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(seed.length / 4 * 3), 3));
  const uniforms = {
    centre: { value: new THREE.Vector3() }, box: { value: new THREE.Vector3(56, 28, 56) }, time: { value: 0 }, speed: { value: 1 },
    sway: { value: 0 }, amount: { value: 0 }, size: { value: 1 }, streak: { value: 0 }, opacity: { value: 1 }
  };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: fallVertex, fragmentShader: fallFragment(!lines), transparent: true, depthWrite: false });
  const mesh = lines ? new THREE.LineSegments(g, material) : new THREE.Points(g, material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  return { mesh, u: uniforms };
}

function rainbow() {
  const cv = document.createElement("canvas"), c = cv.getContext("2d");
  cv.width = 4; cv.height = 64;
  const g = c.createLinearGradient(0, 0, 0, 64);
  ["#ff000000", "#ff3b30", "#ff9500", "#ffd60a", "#34c759", "#0a84ff", "#5e5ce6", "#af52de00"].forEach((col, i, a) => g.addColorStop(i / (a.length - 1), col));
  c.fillStyle = g;
  c.fillRect(0, 0, 4, 64);
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(130, 6, 2, 64, Math.PI), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  mesh.visible = false;
  return mesh;
}

export class Weather {
  constructor(scene, world, sound) {
    Object.assign(this, { scene, world, sound, day: 0, rain: 0, snow: 0, mist: 0, flash: 0, bolt: 6, thunder: [], wetGround: 0, bow: 0, time: 0 });
    this.rainFx = faller(2400, { lines: true, palette: ["#c8d8ec", "#dfe9f6"] });
    Object.assign(this.rainFx.u.size, { value: 1 });
    this.rainFx.u.speed.value = 24;
    this.rainFx.u.streak.value = .9;
    this.rainFx.u.opacity.value = .5;
    this.snowFx = faller(2600, { palette: ["#ffffff", "#f2f6ff"] });
    Object.assign(this.snowFx.u, { speed: { value: 1.6 }, sway: { value: .8 }, size: { value: .55 } });
    this.driftFx = faller(380, { palette: ["#e8892e", "#c9452f", "#f1b33c", "#b8602a"] });
    Object.assign(this.driftFx.u, { speed: { value: 1.1 }, sway: { value: 2.2 }, size: { value: .7 } });
    this.petals = ["#ffc6d9", "#ffe3ee", "#ffffff", "#ffb0c8"].map(h => new THREE.Color(h));
    this.leaves = ["#e8892e", "#c9452f", "#f1b33c", "#b8602a"].map(h => new THREE.Color(h));
    this.bowMesh = rainbow();
    scene.add(this.rainFx.mesh, this.snowFx.mesh, this.driftFx.mesh, this.bowMesh);
    world.weather = { cover: 0, flash: 0, winter: 0, shelter: false, raining: false, type: "sunny", season: "spring" };
    this.baseFog = { near: scene.fog.near, far: scene.fog.far };
  }

  get season() { return seasonOf(this.day); }
  get type() { return weatherOf(this.day); }
  get label() { const s = this.season, w = WEATHER[this.type]; return { text: `${s.name} · ${w.name}`, icon: `${s.icon}${w.icon}` }; }

  /* A new day. snap jumps straight to the new look, as after loading a save. */
  morning(day, snap = true) {
    this.day = day;
    const s = this.season.id, type = this.type;
    /* Dry leaves recolour the drifting particles: petals in spring, leaves in autumn. */
    const colours = s === "spring" ? this.petals : this.leaves, tint = this.driftFx.mesh.geometry.attributes.tint;
    for (let i = 0; i < tint.count; i++) { const c = colours[i % colours.length]; tint.setXYZ(i, c.r, c.g, c.b); }
    tint.needsUpdate = true;
    this.target = {
      snow: s === "winter" ? (type === "snow" ? 1 : .82) : 0,
      autumn: s === "autumn" ? 1 : s === "winter" ? .35 : 0,
      spring: s === "spring" ? .7 : 0,
      freeze: s === "winter" ? .85 : 0
    };
    if (snap) {
      SEASON.snow.value = this.target.snow;
      SEASON.autumn.value = this.target.autumn;
      SEASON.spring.value = this.target.spring;
      WATER.freeze.value = this.target.freeze;
      this.wetGround = 0;
    }
    Object.assign(this.world.weather, { type, season: s, winter: s === "winter" ? 1 : 0, cover: WEATHER[type].cover });
    this.world.light(this.world.clock?.t || 0, true);
  }

  tick(dt, clock, centre, inside) {
    this.time += dt;
    const t = clock.t, type = this.type, w = this.world.weather, ease = 1 - Math.exp(-dt * .6);
    /* Rain and snow fade in and out rather than switching on. */
    const rainWant = rainAt(type, t), snowWant = type === "snow" ? .7 + Math.sin(t * 25) * .3 : 0;
    this.rain += (rainWant - this.rain) * (1 - Math.exp(-dt * 1.5));
    this.snow += (snowWant - this.snow) * (1 - Math.exp(-dt * 1.5));
    this.mist = mistAt(type, t);
    this.wetGround = clamp(this.wetGround + (this.rain > .2 ? dt * .08 : -dt * .006), 0, 1);
    for (const k of ["snow", "autumn", "spring"]) SEASON[k].value += (this.target[k] - SEASON[k].value) * ease;
    WATER.freeze.value += (this.target.freeze - WATER.freeze.value) * ease;
    SEASON.wet.value = this.wetGround;
    WATER.rain.value = this.rain;
    WATER.time.value = this.time;

    /* Cloud cover lifts after the showers, when the rainbow shows. */
    const cover = type === "showers" ? (t < .4 ? .75 : .25) : WEATHER[type].cover;
    if (Math.abs(cover - w.cover) > .01) { w.cover += (cover - w.cover) * (1 - Math.exp(-dt * .5)); this.world.light(t, true); }
    w.raining = this.rain > .5;
    w.shelter = this.rain > .3 || this.snow > .4;

    /* Lightning in a storm, with thunder a moment later. */
    if (type === "storm" && this.rain > .6 && !clock.dark && (this.bolt -= dt) <= 0) {
      this.bolt = 5 + Math.random() * 9;
      this.flash = 1;
      this.thunder.push(.4 + Math.random() * 1.4);
    }
    this.thunder = this.thunder.filter(d => (d - dt > 0) || (this.sound.play("thunder", inside ? .5 : 1), false)).map(d => d - dt);
    this.flash = Math.max(0, this.flash - dt * 3.2);
    const flicker = this.flash > .5 ? 1 : this.flash > .35 ? .2 : this.flash;
    w.flash = flicker;
    if (this.world.hemi) this.world.hemi.intensity = this.world.hemiBase + flicker * 3.2;

    /* Mist and heavy rain pull the fog in. */
    const fog = this.scene.fog, thick = Math.max(this.mist, this.rain * .55, this.snow * .5);
    fog.near = this.baseFog.near * (1 - thick * .85);
    fog.far = this.baseFog.far * (1 - thick * .55);

    const c = { x: centre.x, y: 0, z: centre.z };
    for (const fx of [this.rainFx, this.snowFx, this.driftFx]) { fx.u.time.value = this.time; fx.u.centre.value.set(c.x, c.y + 8, c.z); }
    this.rainFx.u.amount.value = this.rain;
    this.rainFx.mesh.visible = !inside && this.rain > .02;
    this.snowFx.u.amount.value = this.snow;
    this.snowFx.mesh.visible = !inside && this.snow > .02;
    const season = this.season.id, drift = (season === "autumn" || season === "spring") && !clock.dark ? (1 - this.rain) * .7 : 0;
    this.driftFx.u.amount.value = drift;
    this.driftFx.mesh.visible = !inside && drift > .02;
    const night = this.world.now?.night || 0;
    this.rainFx.u.opacity.value = .5 * (1 - night * .6);

    /* A rainbow once the showers pass, across the sky away from the sun. */
    const bow = type === "showers" && t > .37 && t < .62 ? clamp(Math.min((t - .37) / .04, (.62 - t) / .05), 0, 1) * .55 : 0;
    this.bow += (bow - this.bow) * (1 - Math.exp(-dt * 1.5));
    this.bowMesh.visible = !inside && this.bow > .01;
    this.bowMesh.material.opacity = this.bow;
    this.bowMesh.position.set(centre.x + 10, -24, centre.z - 175);

    /* The water reflects the sky and glints in the sun. */
    if (this.world.now) {
      WATER.sky.value.copy(this.world.now.low).lerp(this.world.now.high, .45);
      WATER.night.value = night;
    }
    const sun = this.world.sun;
    if (sun) WATER.sun.value.subVectors(sun.position, sun.target.position).normalize();
    WATER.glow.value = (1 - w.cover) * (1 - night);

    this.sound.loop?.("rain", inside ? this.rain * .25 : this.rain * .6);
  }
}
