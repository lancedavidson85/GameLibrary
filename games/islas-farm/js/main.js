/* Isla's Farm: camera, game loop, prompts and mini-map. */
import { THREE, angleDiff, clamp } from "./kit.js";
import { START, PLACES } from "./layout.js";
import { buildWorld } from "./world.js";
import { Isla } from "./isla.js";
import { Input, tap } from "./input.js";
import { Helper } from "./helper.js";
import { Chores } from "./chores.js";
import { Herd } from "./animals.js";
import { dailyJobs } from "./jobs.js";

const $ = id => document.getElementById(id), view = $("view");
const renderer = new THREE.WebGLRenderer({ canvas: view, antialias: true, powerPreference: "high-performance" });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, .1, 480);
const world = buildWorld(scene), isla = new Isla(START.x, START.z);
scene.add(isla.root);
const chores = new Chores(scene, world, isla), herd = new Herd(scene, world, chores);
world.tick.push((dt, isla) => herd.tick(dt, isla));
const helper = new Helper(scene, dailyJobs(herd, chores), { finished: "Everyone's fed and watered! Day and night come next." });
world.say = (text, kind) => helper.cheer(text, kind);

const cam = { yaw: 0, pitch: .32, want: 7, dist: 7 }, focus = new THREE.Vector3(START.x, 1.35, START.z);
let playing = false, started = false, near = null, shown = "", place = "", placeTime = 0, last = 0, mapTime = 0;

/* ---------- Picture quality steps down by itself on slower computers. ---------- */
const quality = { ratio: Math.min(devicePixelRatio || 1, 1.75), time: 0, frames: 0, warm: 0 };
function resize() {
  renderer.setPixelRatio(quality.ratio);
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 68 : 55;
  camera.updateProjectionMatrix();
  if (!playing) draw();
}
function watchSpeed(dt) {
  quality.warm += dt;
  if (quality.warm < 2) return;
  quality.time += dt;
  quality.frames++;
  if (quality.time < 3) return;
  const fps = quality.frames / quality.time;
  quality.time = quality.frames = 0;
  if (fps > 42) return;
  if (quality.ratio > .8) {
    quality.ratio = Math.max(.75, quality.ratio * .8);
    resize();
  } else if (fps < 30) world.sun.castShadow = false;
}

/* ---------- Camera ---------- */
function moveCamera(dt) {
  const look = input.takeLook(dt);
  cam.yaw -= look.x;
  cam.pitch = clamp(cam.pitch + look.y, .06, 1.15);
  cam.want = clamp(cam.want + look.zoom * .8, 4, 12);
  /* Swing gently round behind Isla when nobody is steering the camera. */
  if (input.sinceLook > 1.5 && isla.speed > 1) cam.yaw += Math.sin(angleDiff(cam.yaw, isla.turn + Math.PI)) * dt * 1.1;
  const ease = 1 - Math.exp(-dt * 14);
  focus.x += (isla.x - focus.x) * ease;
  focus.z += (isla.z - focus.z) * ease;
  const flat = Math.cos(cam.pitch), ux = Math.sin(cam.yaw) * flat, uy = Math.sin(cam.pitch), uz = Math.cos(cam.yaw) * flat;
  const clearTo = world.solids.sight(focus.x, focus.y, focus.z, focus.x + ux * cam.want, focus.y + uy * cam.want, focus.z + uz * cam.want);
  const to = clearTo < 1 ? Math.max(1.6, clearTo * cam.want - .4) : cam.want;
  cam.dist += (to - cam.dist) * (1 - Math.exp(-dt * (to < cam.dist ? 18 : 4)));
  camera.position.set(focus.x + ux * cam.dist, focus.y + uy * cam.dist, focus.z + uz * cam.dist);
  camera.lookAt(focus.x, focus.y + .15, focus.z);
}

/* ---------- Things Isla can use ---------- */
function use() {
  if (!playing || !near) return;
  isla.reach = 1;
  near.use();
  near = null;
  findNear();
  showPrompt();
}
function findNear() {
  let best = null, close = Infinity;
  for (const t of world.things) {
    const d = Math.hypot(t.x - isla.x, t.z - isla.z), score = d - (t.keen?.() ? 3 : 0);
    if (d < t.r && score < close && t.label()) { best = t; close = score; }
  }
  /* Labels change as things happen, such as "feed Daisy" turning into "pat Daisy". */
  const text = best?.label();
  if (best === near && text === shown) return;
  near = best;
  showPrompt();
}
function showPrompt() {
  const el = $("prompt");
  el.hidden = !near;
  $("useBtn").disabled = !near;
  shown = near?.label();
  if (!near) return;
  const text = shown;
  if (input.touch) el.textContent = text[0].toUpperCase() + text.slice(1);
  else {
    const key = document.createElement("kbd");
    key.textContent = "E";
    el.replaceChildren("Press ", key, " to " + text);
  }
}
function findPlace(dt) {
  const here = PLACES.find(p => isla.x > p.x0 && isla.x < p.x1 && isla.z > p.z0 && isla.z < p.z1)?.name || "";
  placeTime -= dt;
  if (here !== place) {
    place = here;
    if (here) { $("place").textContent = here; placeTime = 2.6; }
  }
  $("place").classList.toggle("show", placeTime > 0);
}

/* ---------- Mini-map, with north at the top ---------- */
const mapCtx = $("map").getContext("2d"), MAP = 176, small = document.createElement("canvas");
small.width = small.height = MAP * 2;
{
  const c = small.getContext("2d"), k = small.width / world.groundArt.span, at = v => (v + world.groundArt.span / 2) * k;
  c.imageSmoothingQuality = "high";
  c.drawImage(world.groundArt.canvas, 0, 0, small.width, small.width);
  c.fillStyle = "#7f5434";
  for (const b of world.solids.boxes) if (!world.gates.some(g => g.solid === b)) c.fillRect(at(b.x0), at(b.z0), Math.max(2, (b.x1 - b.x0) * k), Math.max(2, (b.z1 - b.z0) * k));
  for (const b of world.solids.tall) {
    const home = world.homes.find(h => h.area.x0 === b.x0 && h.area.z0 === b.z0);
    c.fillStyle = home ? home.wall : b.x0 < -40 ? "#5aa0c8" : "#e2604a";
    c.fillRect(at(b.x0), at(b.z0), (b.x1 - b.x0) * k, (b.z1 - b.z0) * k);
  }
}
function drawMap() {
  const span = world.groundArt.span, k = MAP * 1.35 / span, at = v => (v + span / 2) * k;
  /* Slide the map with Isla, but stop at its edges. */
  const slide = v => clamp(MAP / 2 - at(v), MAP - span * k - 14, 14), ox = slide(isla.x), oz = slide(isla.z);
  mapCtx.fillStyle = "#6fbf4d";
  mapCtx.fillRect(0, 0, MAP, MAP);
  mapCtx.save();
  mapCtx.translate(ox, oz);
  mapCtx.drawImage(small, 0, 0, span * k, span * k);
  for (const g of world.gates) {
    mapCtx.fillStyle = g.open ? "#ffd23f" : "#ffffff";
    mapCtx.beginPath();
    mapCtx.arc(at(g.x), at(g.z), 3, 0, 7);
    mapCtx.fill();
  }
  for (const a of herd.animals) {
    mapCtx.fillStyle = a.K.dot;
    mapCtx.beginPath();
    mapCtx.arc(at(a.x), at(a.z), a.kind === "chicken" || a.kind === "duck" ? 1.8 : 2.6, 0, 7);
    mapCtx.fill();
  }
  const goal = helper.target(helper.current);
  if (goal) {
    /* A ring round the place to go, held at the map's edge when it is further away. */
    const half = MAP / 2 - 12, gx = clamp(at(goal.x) + ox, MAP / 2 - half, MAP / 2 + half), gz = clamp(at(goal.z) + oz, MAP / 2 - half, MAP / 2 + half);
    mapCtx.save();
    mapCtx.translate(-ox, -oz);
    mapCtx.beginPath();
    mapCtx.arc(gx, gz, 6 + Math.sin(performance.now() / 160) * 2, 0, 7);
    mapCtx.lineWidth = 4;
    mapCtx.strokeStyle = "#ffd23f";
    mapCtx.stroke();
    mapCtx.restore();
  }
  mapCtx.translate(at(isla.x), at(isla.z));
  mapCtx.rotate(-isla.turn);
  mapCtx.beginPath();
  mapCtx.moveTo(0, 10);
  mapCtx.lineTo(7, -7);
  mapCtx.lineTo(0, -3);
  mapCtx.lineTo(-7, -7);
  mapCtx.closePath();
  mapCtx.fillStyle = "#e8483f";
  mapCtx.strokeStyle = "#ffffff";
  mapCtx.lineWidth = 3;
  mapCtx.stroke();
  mapCtx.fill();
  mapCtx.restore();
}

/* ---------- Loop ---------- */
function step(dt) {
  const w = input.walk(), sin = Math.sin(cam.yaw), cos = Math.cos(cam.yaw);
  isla.update(dt, { x: w.x * cos + w.y * sin, z: w.y * cos - w.x * sin }, world.solids);
  for (const t of world.tick) t(dt, isla);
  moveCamera(dt);
  findNear();
  findPlace(dt);
  helper.tick(dt, isla, place, cam.yaw);
  mapTime -= dt;
  if (mapTime <= 0) { drawMap(); mapTime = .1; }
}
function draw() { renderer.render(scene, camera); }
function frame(now) {
  if (!playing) return;
  requestAnimationFrame(frame);
  const gap = (now - last) / 1000;
  last = now;
  step(clamp(gap, 0, .05));
  draw();
  if (gap < .5) watchSpeed(gap);
}

function play() {
  if (playing) return;
  playing = started = true;
  $("start").hidden = $("paused").hidden = true;
  $("hud").hidden = false;
  input.start();
  showPrompt();
  last = performance.now();
  requestAnimationFrame(frame);
}
function pause() {
  if (!playing) return;
  playing = false;
  input.stop();
  $("paused").hidden = false;
  $("resumeBtn").focus();
}

const input = new Input(view, { onUse: use, onJump: () => isla.jump(), onHelp: () => helper.toggle(), onPause: pause });
$("playBtn").addEventListener("click", play);
$("resumeBtn").addEventListener("click", play);
tap($("pauseBtn"), pause);
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
addEventListener("resize", resize);

step(0);
$("place").classList.remove("show");
resize();
$("playBtn").disabled = false;
$("playBtn").textContent = "Play";
$("playBtn").focus();

/* A handle for testing from the browser console. */
window.farm = { isla, world, herd, chores, cam, input, helper, step, draw, renderer, get state() { return { playing, started, near: near?.label(), place }; } };
