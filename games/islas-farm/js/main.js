/* Isla's Farm: camera, game loop, the day from breakfast to bedtime, prompts and mini-map. */
import { THREE, angleDiff, clamp } from "./kit.js";
import { START, PLACES, SHOP_DOOR } from "./layout.js";
import { buildWorld } from "./world.js";
import { Isla } from "./isla.js";
import { Input, tap } from "./input.js";
import { Helper } from "./helper.js";
import { Chores } from "./chores.js";
import { Herd, HOME_OF } from "./animals.js";
import { dailyJobs } from "./jobs.js";
import { FOODS } from "./food.js";
import { Clock } from "./clock.js";
import { House } from "./house.js";
import { Sound } from "./sound.js";
import { Coach } from "./coach.js";
import { loadGame, saveGame, clearGame } from "./save.js";
import { Weather, seasonOf, weatherOf } from "./seasons.js";
import { Crops } from "./crops.js";
import { Tractor } from "./tractor.js";
import { Dog } from "./dog.js";
import { Shop } from "./shop.js";

const $ = id => document.getElementById(id), view = $("view");
const renderer = new THREE.WebGLRenderer({ canvas: view, antialias: true, powerPreference: "high-performance" });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, .1, 480);
const world = buildWorld(scene), isla = new Isla(START.x, START.z), clock = world.clock = new Clock(), sound = new Sound();
scene.add(isla.root);
const chores = new Chores(scene, world, isla), herd = new Herd(scene, world, chores, clock), house = new House();
const weather = new Weather(scene, world, sound), crops = new Crops(scene, world, sound), tractor = new Tractor(scene, world, crops, sound);
const dog = new Dog(scene, world, sound), shop = new Shop(crops, sound), rooms = { house, shop };
world.tick.push((dt, isla) => herd.tick(dt, isla));
world.tick.push((dt, who) => crops.tick(dt, who === isla ? isla : { x: 1e4, z: 1e4, turn: 0 }, clock));
world.tick.push((dt, who) => dog.tick(dt, who, { clock, herd, tractor, inside: mode !== "farm" }));
herd.onStartle = a => { sound.play(a.kind, .7); if (Math.hypot(dog.x - a.x, dog.z - a.z) < 12) sound.play("bark", .5); };

/* The spot outside the farmhouse's front door, and a stand-in for Isla on the farm while she is indoors. */
const FARM_DOOR = { x: 0, z: 36.4, high: 4.4 }, outside = { x: FARM_DOOR.x, z: FARM_DOOR.z, y: 0, speed: 0, turn: 0 };
const DOORS = { house: FARM_DOOR, shop: SHOP_DOOR };
const tips = { lower: false, tractor: false };
const meals = { breakfast: false, supper: false }, flags = { tucked: false, dusk: false, dark: false };
let mode = "farm", total = 0, best = 0, nightOpen = false;
const allTucked = () => Object.keys(HOME_OF).every(k => herd.tucked(k));
const mealReady = () => !meals.breakfast && !clock.dusk ? "breakfast" : clock.dusk && !meals.supper ? "supper" : null;
const jobsToday = () => dailyJobs({ herd, chores, clock, house, meals, world, crops });

/* The helper points at the farmhouse door for jobs indoors, and at the way out for jobs on the farm. */
const helper = new Helper(scene, jobsToday(), {
  finished: "All the day jobs are done! Evening is coming early.",
  place: to => !to ? to : mode === "farm" ? (to.inside ? FARM_DOOR : to) : mode === "house" && to.inside ? to : rooms[mode].exit,
  onTick: () => sound.play("chime")
});
world.say = (text, kind) => helper.cheer(text, kind);

world.things.push({ x: FARM_DOOR.x, z: FARM_DOOR.z, r: 2.4, label: () => clock.dusk ? "go home" : "go inside", use: () => { sound.play("door"); go("house"); } });
world.things.push({ x: SHOP_DOOR.x, z: SHOP_DOOR.z, r: 2.4, label: () => "go into the farm shop", use: () => { sound.play("door"); go("shop"); } });
world.things.push({ get x() { return tractor.x; }, get z() { return tractor.z; }, r: 3.4, vehicle: true, keen: () => true, label: () => tractor.driving ? "get off the tractor" : "drive the tractor", use: () => drive(!tractor.driving) });
shop.bind({ leave: () => { sound.play("door"); go("farm", { x: SHOP_DOOR.x, z: SHOP_DOOR.z - 1.6, turn: Math.PI }); }, say: (t, k) => helper.cheer(t, k) });
house.bind({
  mealReady,
  eat: meal => {
    if (!meal) return;
    meals[meal] = true;
    sound.play("munch");
    helper.cheer(meal === "breakfast" ? "Porridge with honey. Yum!" : "Warm vegetable soup. Lovely!");
  },
  bedLabel: () => clock.dusk ? "go to sleep" : "",
  sleep: () => {
    if (clock.dark || allTucked()) endDay("bed");
    else helper.cheer("Not yet! Some animals still need tucking in.", "hint");
  },
  leave: () => { sound.play("door"); go("farm"); },
  pat: () => { sound.play("cat"); helper.cheer("Whiskers purrs happily.", "hint"); }
});

const cam = { yaw: 0, pitch: .32, want: 7, dist: 7 }, focus = new THREE.Vector3(START.x, 1.35, START.z);
let playing = false, near = null, shown = "", place = "", placeTime = 0, last = 0, mapTime = 0, hudTime = 0, saveTime = 5, lightTime = 0;
const noise = { animal: 4, bird: 2 };

/* ---------- Picture quality steps down by itself on slower computers. ---------- */
const quality = { ratio: Math.min(devicePixelRatio || 1, 1.75), time: 0, frames: 0, warm: 0 };
function resize() {
  renderer.setPixelRatio(quality.ratio);
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 68 : 55;
  camera.updateProjectionMatrix();
  if (!playing) { if (mode !== "farm") rooms[mode].view(camera, isla, 1); draw(); }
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
  } else if (fps < 30) world.sun.castShadow = house.sun.castShadow = shop.sun.castShadow = false;
}

/* ---------- Camera ---------- */
function moveCamera(dt) {
  const look = input.takeLook(dt);
  if (mode !== "farm") { rooms[mode].view(camera, isla, dt); return; }
  cam.yaw -= look.x;
  cam.pitch = clamp(cam.pitch + look.y, .06, 1.15);
  cam.want = clamp(cam.want + look.zoom * .8, 4, 12);
  const want = cam.want + (tractor.driving ? 4 : 0), high = tractor.driving ? 2.4 : 1.35;
  focus.y += (high - focus.y) * (1 - Math.exp(-dt * 4));
  /* Swing gently round behind Isla when nobody is steering the camera. */
  if (input.sinceLook > 1.5 && isla.speed > 1) cam.yaw += Math.sin(angleDiff(cam.yaw, isla.turn + Math.PI)) * dt * 1.1;
  const ease = 1 - Math.exp(-dt * 14);
  focus.x += (isla.x - focus.x) * ease;
  focus.z += (isla.z - focus.z) * ease;
  const flat = Math.cos(cam.pitch), ux = Math.sin(cam.yaw) * flat, uy = Math.sin(cam.pitch), uz = Math.cos(cam.yaw) * flat;
  const clearTo = world.solids.sight(focus.x, focus.y, focus.z, focus.x + ux * want, focus.y + uy * want, focus.z + uz * want);
  const to = clearTo < 1 ? Math.max(1.6, clearTo * want - .4) : want;
  cam.dist += (to - cam.dist) * (1 - Math.exp(-dt * (to < cam.dist ? 18 : 4)));
  camera.position.set(focus.x + ux * cam.dist, focus.y + uy * cam.dist, focus.z + uz * cam.dist);
  camera.lookAt(focus.x, focus.y + .15, focus.z);
}

/* ---------- Indoors and out ---------- */
function go(to, spot) {
  if (tractor.driving) drive(false, true);
  mode = to;
  const room = rooms[to];
  (room ? room.scene : scene).add(isla.root, helper.mark);
  if (room) {
    Object.assign(isla, spot || { x: room.door.x, z: room.door.z, turn: Math.PI / 2 });
    Object.assign(outside, { x: DOORS[to].x, z: DOORS[to].z });
    room.cam.x = clamp(isla.x * .6, -3.5, 3.5);
    room.light(world.now.low, world.now.high, world.now.night);
  } else {
    Object.assign(isla, spot || { x: FARM_DOOR.x, z: FARM_DOOR.z - 2.2, turn: Math.PI });
    /* Stand behind Isla, looking out over the farm, so "forward" walks away from the door. */
    cam.yaw = isla.turn + Math.PI;
    focus.set(isla.x, 1.35, isla.z);
    cam.dist = cam.want;
  }
  isla.vx = isla.vz = isla.speed = 0;
  isla.place();
  near = null;
  if (playing) { findNear(); showPrompt(); }
  mapTime = 0;
}

/* Climbing on and off the tractor. Isla gets off on the left, wherever there is room. */
function drive(on, quiet) {
  if (on === tractor.driving) return;
  tractor.driving = on;
  if (on) {
    chores.set(chores.carry);
    if (!quiet) sound.play("engine");
    cam.yaw = tractor.heading + Math.PI;
    if (!tips.tractor) { tips.tractor = true; helper.cheer(input.touch ? "Steer with your left thumb. Tap Tool to change the tractor's tool!" : "Steer with WASD. Press T to change the tractor's tool, and E to get off.", "hint"); }
  } else {
    const s = Math.sin(tractor.heading), c = Math.cos(tractor.heading), p = world.solids.resolve(tractor.x + c * 2.2, tractor.z - s * 2.2, .5);
    Object.assign(isla, { x: p.x, z: p.z, y: 0, vy: 0, vx: 0, vz: 0, speed: 0 });
    isla.root.rotation.set(0, isla.turn, 0);
    isla.body.position.y = 0;
    isla.place();
  }
  crops.active = !on;
  paintFarmbar();
}

/* ---------- Things Isla can use ---------- */
function use() {
  if (!playing || !near) return;
  const t = near, label = t.label();
  isla.reach = 1;
  t.use();
  noises(t, label);
  near = null;
  findNear();
  showPrompt();
}
function noises(t, label) {
  if (t.animal) {
    if (label.startsWith("feed")) sound.play("munch");
    sound.play(t.animal.kind, .9);
  } else if (label.includes("gate")) sound.play("gate");
  else if (label.startsWith("pick up")) sound.play("pick");
  else if (label.endsWith("back")) sound.play("drop");
  else if (/pump|bucket/.test(label)) sound.play("pump");
  else if (label.includes("trough")) sound.play("splash");
}
function findNear() {
  let best = null, close = Infinity;
  const things = mode === "farm" ? world.things : rooms[mode].things, driving = tractor.driving;
  for (const t of things) {
    if (driving && !t.vehicle && !/gate/.test(t.label())) continue;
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
  const here = mode === "house" ? "Isla's home" : mode === "shop" ? "Farm shop" : PLACES.find(p => isla.x > p.x0 && isla.x < p.x1 && isla.z > p.z0 && isla.z < p.z1)?.name || "";
  placeTime -= dt;
  if (here !== place) {
    place = here;
    if (here) { $("place").textContent = here; placeTime = 2.6; }
    if (!tips.lower && PLACES.findIndex(p => p.name === here) >= PLACES.findIndex(p => p.name === "Long field")) {
      tips.lower = true;
      helper.cheer("Welcome to the lower farm! Grow crops, sell them at the farm shop, and explore down to the river.", "hint");
    }
  }
  $("place").classList.toggle("show", placeTime > 0);
}

/* ---------- Mini-map, with north at the top ---------- */
const mapCtx = $("map").getContext("2d"), MAP = 176, small = document.createElement("canvas"), G = world.groundArt, PX = 2.67;
small.width = Math.round(G.w * PX);
small.height = Math.round(G.d * PX);
{
  const c = small.getContext("2d"), ax = v => (v - G.x0) * PX, az = v => (v - G.z0) * PX;
  c.imageSmoothingQuality = "high";
  c.drawImage(G.canvas, 0, 0, small.width, small.height);
  c.fillStyle = "#7f5434";
  for (const b of world.solids.boxes) if (!world.gates.some(g => g.solid === b)) c.fillRect(ax(b.x0), az(b.z0), Math.max(2, (b.x1 - b.x0) * PX), Math.max(2, (b.z1 - b.z0) * PX));
  for (const b of world.solids.tall) {
    const home = world.homes.find(h => h.area.x0 === b.x0 && h.area.z0 === b.z0), mx = (b.x0 + b.x1) / 2, mz = (b.z0 + b.z1) / 2;
    c.fillStyle = home ? home.wall : mz > 70 ? (mx > 40 ? "#f3ead8" : mx < -2 ? "#8d97a6" : "#3f8f58") : b.x0 < -40 ? "#5aa0c8" : "#e2604a";
    c.fillRect(ax(b.x0), az(b.z0), (b.x1 - b.x0) * PX, (b.z1 - b.z0) * PX);
  }
}
function drawMap() {
  const me = mode !== "farm" ? outside : isla, k = MAP * 1.35 / 132, ax = v => (v - G.x0) * k, az = v => (v - G.z0) * k;
  /* Slide the map with Isla, but stop at its edges. */
  const ox = clamp(MAP / 2 - ax(me.x), MAP - G.w * k - 14, 14), oz = clamp(MAP / 2 - az(me.z), MAP - G.d * k - 14, 14);
  mapCtx.fillStyle = "#6fbf4d";
  mapCtx.fillRect(0, 0, MAP, MAP);
  mapCtx.save();
  mapCtx.translate(ox, oz);
  mapCtx.drawImage(small, 0, 0, G.w * k, G.d * k);
  /* The map follows the seasons and darkens a little at night, like the farm. */
  const season = world.weather.season;
  if (season === "winter") { mapCtx.fillStyle = "rgba(240,246,255,.55)"; mapCtx.fillRect(0, 0, G.w * k, G.d * k); }
  if (season === "autumn") { mapCtx.fillStyle = "rgba(220,140,40,.18)"; mapCtx.fillRect(0, 0, G.w * k, G.d * k); }
  if (world.now.night > .05) {
    mapCtx.fillStyle = `rgba(20, 30, 70, ${world.now.night * .4})`;
    mapCtx.fillRect(0, 0, G.w * k, G.d * k);
  }
  const dot = (x, z, r, color) => { mapCtx.fillStyle = color; mapCtx.beginPath(); mapCtx.arc(ax(x), az(z), r, 0, 7); mapCtx.fill(); };
  for (const g of world.gates) dot(g.x, g.z, 3, g.open ? "#ffd23f" : "#ffffff");
  for (const a of herd.animals) dot(a.x, a.z, a.kind === "chicken" || a.kind === "duck" || a.young ? 1.8 : 2.6, a.K.dot);
  dot(dog.x, dog.z, 2, "#3b2a22");
  if (!tractor.driving) {
    mapCtx.fillStyle = "#2f8f3a";
    mapCtx.fillRect(ax(tractor.x) - 3.5, az(tractor.z) - 3.5, 7, 7);
  }
  const raw = helper.target(helper.current), goal = raw?.inside ? (mode === "farm" ? FARM_DOOR : null) : raw;
  if (goal) {
    /* A ring round the place to go, held at the map's edge when it is further away. */
    const half = MAP / 2 - 12, gx = clamp(ax(goal.x) + ox, MAP / 2 - half, MAP / 2 + half), gz = clamp(az(goal.z) + oz, MAP / 2 - half, MAP / 2 + half);
    mapCtx.save();
    mapCtx.translate(-ox, -oz);
    mapCtx.beginPath();
    mapCtx.arc(gx, gz, 6 + Math.sin(performance.now() / 160) * 2, 0, 7);
    mapCtx.lineWidth = 4;
    mapCtx.strokeStyle = "#ffd23f";
    mapCtx.stroke();
    mapCtx.restore();
  }
  mapCtx.translate(ax(me.x), az(me.z));
  mapCtx.rotate(mode !== "farm" ? Math.PI : -isla.turn);
  mapCtx.beginPath();
  mapCtx.moveTo(0, 10);
  mapCtx.lineTo(7, -7);
  mapCtx.lineTo(0, -3);
  mapCtx.lineTo(-7, -7);
  mapCtx.closePath();
  mapCtx.fillStyle = tractor.driving ? "#2f8f3a" : "#e8483f";
  mapCtx.strokeStyle = "#ffffff";
  mapCtx.lineWidth = 3;
  mapCtx.stroke();
  mapCtx.fill();
  mapCtx.restore();
}

/* ---------- Coins, basket, seeds and watering can ---------- */
function paintFarmbar() {
  crops.paint();
  $("toolChip").hidden = !tractor.driving;
  $("toolChip").textContent = `${tractor.toolInfo.icon} ${tractor.toolInfo.name}`;
  /* On a touchscreen the Jump button becomes the tool switch, showing which tool is on. */
  $("jumpBtn").textContent = tractor.driving ? (tractor.tool ? tractor.toolInfo.name : "Tool") : "Jump";
}

/* ---------- The day ---------- */
const DAY_JOBS = ["breakfast", "out", "water", ...FOODS.map(f => `feed-${f.eater}`)];
const ticked = id => helper.jobs.find(j => j.id === id)?.ticked;

function watchDay(dt) {
  if (!clock.rush && !clock.dusk && DAY_JOBS.every(ticked)) {
    clock.rush = true;
    helper.cheer("All the day jobs are done! Evening is coming early.", "hint");
  }
  if (clock.dusk && !flags.dusk) {
    flags.dusk = true;
    helper.cheer("The sun is setting. Time to tuck the animals in!", "hint");
  }
  if (clock.dusk && !clock.dark && !flags.tucked && allTucked()) flags.tucked = true;
  if (clock.dark && !flags.dark) {
    flags.dark = true;
    if (!flags.tucked) helper.cheer("It's dark! Bring everyone home, then off to bed.", "hint");
  }
  if (clock.t >= 1) endDay("late");
  house.showMeal(mealReady());
  if (mode !== "farm" && (lightTime -= dt) <= 0) { lightTime = .2; rooms[mode].light(world.now.low, world.now.high, world.now.night); }

  hudTime -= dt;
  if (hudTime <= 0) {
    hudTime = .25;
    let text = `Day ${clock.day} · ${clock.phase}`;
    if (clock.dusk && !clock.dark) {
      const s = Math.ceil(clock.untilDark);
      text += ` · dark in ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    }
    $("clockText").textContent = text;
    const wl = weather.label;
    $("weather").textContent = wl.icon;
    $("weather").title = wl.text;
    $("weatherText").textContent = wl.text;
    $("clockIcon").textContent = clock.dark ? "🌙" : clock.dusk ? "🌇" : clock.t < .14 ? "🌅" : "☀️";
    $("clockFill").style.width = `${clock.t * 100}%`;
  }

  /* Birdsong by day, crickets by night, and now and then a call from an animal nearby. */
  const me = mode !== "farm" ? outside : isla, quiet = mode !== "farm" ? .35 : 1;
  if ((noise.bird -= dt) <= 0) {
    noise.bird = 2.5 + Math.random() * 5;
    /* No birdsong in heavy rain, and no crickets in winter. */
    const cold = world.weather.season === "winter";
    if (!world.weather.raining) sound.play(clock.dark ? (cold ? "" : "cricket") : clock.dusk ? (Math.random() < .5 && !cold ? "cricket" : "bird") : "bird", quiet);
  }
  if ((noise.animal -= dt) <= 0) {
    noise.animal = 4 + Math.random() * 5;
    const awake = herd.animals.filter(a => !a.asleep), a = awake[Math.floor(Math.random() * awake.length)];
    if (a) sound.play(a.kind, quiet * Math.max(0, 1 - Math.hypot(a.x - me.x, a.z - me.z) / 32) * .8);
  }
}

function endDay(why) {
  if (nightOpen) return;
  if (tractor.driving) drive(false, true);
  const late = herd.tuckAll(), garden = { ...crops.today };
  const stars = [
    ["Let every animal out", ticked("out")],
    ["Fed every animal", FOODS.every(f => ticked(`feed-${f.eater}`))],
    ["Filled every water trough", ticked("water")],
    ["Tucked everyone in before dark", flags.tucked],
    ["Isla ate breakfast and supper", meals.breakfast && meals.supper]
  ];
  const got = stars.filter(s => s[1]).length, day = clock.day;
  total += got;
  best = Math.max(best, got);
  nightOpen = true;
  playing = false;
  input.stop();
  $("hud").hidden = true;
  $("nightTitle").textContent = `Goodnight, Isla!`;
  $("nightDay").textContent = `Day ${day} is done. You earned ${got} of ${stars.length} stars.`;
  $("nightStars").replaceChildren(...stars.map(([text, ok]) => {
    const li = document.createElement("li");
    li.className = ok ? "got" : "";
    li.innerHTML = `<span class="star" aria-hidden="true">${ok ? "★" : "☆"}</span><span></span>`;
    li.lastChild.textContent = text;
    li.setAttribute("aria-label", `${text}: ${ok ? "star earned" : "no star this time"}`);
    return li;
  }));
  const names = late.length > 2 ? `${late.slice(0, 2).join(", ")} and ${late.length - 2} more` : late.join(" and ");
  let note = late.length ? `Grandpa tucked in ${names}. Try to bring everyone home before dark tomorrow.` : why === "late" ? "It got very late, so Isla went straight to bed." : "Every animal is safe and snug. Sweet dreams!";
  if (garden.picked || garden.earned) note += ` Isla picked ${garden.picked} and earned ${garden.earned} coins today.`;
  $("nightTotal").textContent = `★ ${total} stars so far · best day ${best} of 5`;
  $("nextBtn").textContent = `Start day ${day + 1}`;
  $("night").hidden = false;
  $("nextBtn").focus();
  sound.play("lullaby", .9);
  stars.forEach((s, i) => { if (s[1]) setTimeout(() => sound.play("star"), 600 + i * 260); });
  /* Save as the start of tomorrow, so closing the page now loses nothing. */
  const ripened = newDay(day + 1, false), next = weather.label;
  if (ripened) note += ` Overnight, ${ripened} ${ripened === 1 ? "plot" : "plots"} of crops ripened.`;
  note += ` Tomorrow: ${next.icon} ${next.text}.`;
  $("nightNote").textContent = note;
  save();
  /* Snuggled up in bed behind the summary. */
  isla.root.position.set(house.pillow.x, .78, house.pillow.z + 1.55);
  isla.root.rotation.set(-Math.PI / 2, 0, 0);
  helper.mark.visible = false;
  draw();
}

function newDay(day, greet = true) {
  clock.morning(day);
  weather.morning(day);
  const type = weatherOf(day), ripened = crops.morning(day, seasonOf(day).id, type === "rain" || type === "storm");
  herd.morning();
  chores.reset();
  meals.breakfast = meals.supper = false;
  Object.assign(flags, { tucked: false, dusk: false, dark: false });
  helper.setJobs(jobsToday());
  world.light(0, true);
  go("house", { x: 3, z: .2, turn: 0 });
  if (greet) helper.cheer(`Good morning! Day ${day}`);
  return ripened;
}

/* ---------- Saving ---------- */
function snapshot() {
  return {
    day: clock.day, t: +clock.t.toFixed(4), rush: clock.rush, total, best, mode,
    isla: { x: +isla.x.toFixed(2), z: +isla.z.toFixed(2), turn: +isla.turn.toFixed(2) },
    carry: chores.carry, animals: herd.save(), left: [...herd.left],
    troughs: chores.troughs.map(t => t.full), gates: world.gates.map(g => g.open),
    meals: { ...meals }, flags: { ...flags }, coach: { at: coach.at, off: coach.off },
    crops: crops.save(), tractor: tractor.save(), tips: { ...tips }
  };
}
function save() { saveGame(snapshot()); saveTime = 5; }
function restore(s) {
  clock.morning(s.day || 1);
  clock.t = clamp(+s.t || 0, 0, .999);
  clock.rush = !!s.rush;
  total = s.total || 0;
  best = s.best || 0;
  Object.assign(meals, { breakfast: !!s.meals?.breakfast, supper: !!s.meals?.supper });
  Object.assign(flags, { tucked: !!s.flags?.tucked, dusk: !!s.flags?.dusk, dark: !!s.flags?.dark });
  s.gates?.forEach((open, i) => world.gates[i]?.set(!!open));
  weather.morning(clock.day);
  crops.load(s.crops, clock.day, seasonOf(clock.day).id);
  tractor.load(s.tractor);
  Object.assign(tips, s.tips || {});
  herd.load(s.animals, s.left);
  chores.reset(s.troughs);
  if (s.carry) chores.set(s.carry);
  helper.setJobs(jobsToday(), true);
  world.light(clock.t, true);
  go(rooms[s.mode] ? s.mode : "farm", s.isla && { x: +s.isla.x || 0, z: +s.isla.z || 0, turn: +s.isla.turn || 0 });
  coach.resume(s.coach?.at, s.coach?.off || clock.day > 1);
}

/* ---------- First-day tips ---------- */
const anyGateOpen = () => world.homes.some(h => h.gate.open) || herd.left.size > 0;
const coach = new Coach([
  {
    text: {
      keys: "Walk with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the arrow keys. Go to the kitchen table and press <kbd>E</kbd> to eat breakfast.",
      touch: "Slide your left thumb to walk. Go to the kitchen table and tap <b>Use</b> to eat breakfast."
    },
    done: () => meals.breakfast || clock.dusk
  },
  {
    text: { keys: "The <b>Next</b> strip at the top always says what to do, and its arrow points the way. Press <kbd>H</kbd> or 📋 for the whole list. Now head outside!", touch: "The <b>Next</b> strip at the top always says what to do, and its arrow points the way. Tap 📋 for the whole list. Now head outside!" },
    done: () => mode === "farm" || clock.dusk
  },
  {
    text: { keys: "Drag the mouse to look around. Open the gate of an animal home with <kbd>E</kbd> and the animals walk out.", touch: "Drag your right thumb to look around. Open the gate of an animal home with <b>Use</b> and the animals walk out." },
    done: () => anyGateOpen() || clock.dusk
  },
  {
    text: { keys: "Animals are hungry! Pick up food from the crates by the blue feed store (left).", touch: "Animals are hungry! Pick up food from the crates by the blue feed store (left)." },
    done: () => (chores.carry && chores.carry !== "water") || herd.animals.some(a => !a.hungry) || clock.dusk
  },
  {
    text: { keys: "Walk up to an animal that wants that food and press <kbd>E</kbd> to feed it.", touch: "Walk up to an animal that wants that food and tap <b>Use</b> to feed it." },
    done: () => herd.animals.some(a => !a.hungry) || clock.dusk
  },
  {
    text: { keys: "The sun is setting! Sleepy animals show a little house. Press <kbd>E</kbd> by one and it follows you home.", touch: "The sun is setting! Sleepy animals show a little house. Tap <b>Use</b> by one and it follows you home." },
    wait: () => !clock.dusk,
    done: () => herd.animals.some(a => a.follow || (a.going === "in")) || clock.dark
  },
  {
    text: { keys: "Once they're all inside, shut the gate. Then go home for supper and bed.", touch: "Once they're all inside, shut the gate. Then go home for supper and bed." },
    wait: () => !clock.dusk,
    done: () => Object.keys(HOME_OF).some(k => herd.tucked(k)) || clock.dark
  }
], () => { if (playing) save(); });

/* ---------- Loop ---------- */
function step(dt) {
  const inside = mode !== "farm", room = rooms[mode], w = input.walk(), yaw = inside ? 0 : cam.yaw, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const wish = { x: w.x * cos + w.y * sin, z: w.y * cos - w.x * sin };
  if (tractor.driving) {
    tractor.update(dt, wish, world.solids, herd.animals);
    const seat = tractor.seat;
    Object.assign(isla, { x: seat.x, z: seat.z, turn: tractor.heading, speed: Math.abs(tractor.speed) });
    isla.root.position.set(seat.x, 1.02, seat.z);
    isla.root.rotation.set(0, tractor.heading, tractor.roll);
    isla.seat(dt, Math.abs(Math.sin(performance.now() / 70)) * .015 * Math.min(1, Math.abs(tractor.speed)));
  } else {
    isla.update(dt, wish, inside ? room.solids : world.solids);
    tractor.update(dt, { x: 0, z: 0 }, world.solids, herd.animals);
  }
  clock.tick(dt);
  for (const t of world.tick) t(dt, inside ? outside : isla);
  if (inside) for (const t of room.tick) t(dt, isla);
  weather.tick(dt, clock, inside ? outside : isla, inside);
  moveCamera(dt);
  findNear();
  findPlace(dt);
  helper.tick(dt, isla, place, yaw);
  watchDay(dt);
  coach.tick(dt, input.touch);
  mapTime -= dt;
  if (mapTime <= 0) { drawMap(); mapTime = .1; }
  if (playing && (saveTime -= dt) <= 0) save();
}
function draw() { renderer.render(rooms[mode]?.scene || scene, camera); }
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
  sound.start();
  playing = true;
  $("start").hidden = $("paused").hidden = $("night").hidden = true;
  nightOpen = false;
  $("hud").hidden = false;
  input.start();
  findNear();
  showPrompt();
  last = performance.now();
  requestAnimationFrame(frame);
}
function pause() {
  if (!playing) return;
  playing = false;
  sound.loop("rain", 0);
  sound.loop("engine", 0);
  input.stop();
  save();
  $("paused").hidden = false;
  $("resumeBtn").focus();
}
function toggleSound() {
  sound.setMuted(!sound.muted);
  paintSound();
}
function paintSound() {
  for (const id of ["soundBtn", "pauseSound"]) {
    const b = $(id);
    b.setAttribute("aria-pressed", String(!sound.muted));
    b.title = sound.muted ? "Sound off (M)" : "Sound on (M)";
  }
  $("soundBtn").textContent = sound.muted ? "🔇" : "🔊";
  $("pauseSound").textContent = sound.muted ? "🔇 Sound is off" : "🔊 Sound is on";
}

function nextTool() {
  if (!tractor.driving) return;
  const t = tractor.nextTool();
  helper.cheer(`${t.icon} ${t.name}${t.id === "seeder" ? ` · planting ${crops.crop.name}` : ""}`, "hint");
  paintFarmbar();
}
function nextSeed() {
  crops.nextSeed();
  helper.cheer(`${crops.crop.icon} ${crops.crop.one} seeds: ${crops.seeds[crops.crop.id]} left`, "hint");
  sound.play("pick", .6);
}
const input = new Input(view, {
  onUse: use,
  onJump: () => { if (tractor.driving) { nextTool(); return; } if (!isla.airborne) sound.play("jump", .6); isla.jump(); },
  onTool: nextTool, onSeed: nextSeed,
  onHelp: () => helper.toggle(), onPause: pause, onSound: toggleSound
});
tap($("seedBtn"), nextSeed);
$("playBtn").addEventListener("click", play);
$("resumeBtn").addEventListener("click", play);
$("nextBtn").addEventListener("click", () => { isla.root.rotation.x = 0; isla.place(); helper.cheer(`Good morning! Day ${clock.day}`); play(); });
$("newBtn").addEventListener("click", () => {
  clearGame();
  total = best = 0;
  crops.load({ plots: crops.plots.map((p, i) => i < crops.fieldStart ? [1, [1, 0, 3][Math.floor(i / 5) % 3], 1, 0] : [0, -1, 0, 0]), seeds: { carrot: 10, cabbage: 4, corn: 0, pumpkin: 0, wheat: 9 }, stock: {}, coins: 25, can: 12, sel: 0, picked: crops.picked.map(() => -9), tomatoDay: 0 }, 1, "spring");
  tractor.load({ x: -36, z: -7, h: -.5, tool: 0 });
  Object.assign(tips, { lower: false, tractor: false });
  newDay(1, false);
  coach.resume(0, false);
  play();
});
tap($("pauseBtn"), pause);
tap($("soundBtn"), toggleSound);
$("pauseSound").addEventListener("click", toggleSound);
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
addEventListener("pagehide", () => { if (playing) save(); });
addEventListener("resize", resize);

/* Carry on from last time, or start on the morning of day 1 at home. */
const saved = loadGame();
newDay(1, false);
coach.resume(0, false);
if (saved) {
  restore(saved);
  $("playBtn").dataset.label = `Continue: day ${clock.day}${total ? ` · ★ ${total}` : ""}`;
  $("newBtn").hidden = false;
}
paintSound();
paintFarmbar();
step(0);
$("place").classList.remove("show");
$("coach").hidden = true;
resize();
$("playBtn").disabled = false;
$("playBtn").textContent = $("playBtn").dataset.label || "Play";
$("playBtn").focus();

/* A handle for testing from the browser console. */
window.farm = {
  isla, world, herd, chores, cam, input, helper, clock, house, meals, flags, sound, coach, step, draw, renderer, save, endDay, go,
  weather, crops, tractor, dog, shop, drive, newDay,
  get state() { return { playing, mode, near: near?.label(), place, total, nightOpen }; }
};
