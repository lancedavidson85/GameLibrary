/* The helper: a checklist of jobs, a "Next" strip that points the way, and a bobbing marker over the place to go. */
import { THREE } from "./kit.js";
import { HOMES, POND, STORE, PUMP } from "./layout.js";
import { tap } from "./input.js";

const $ = id => document.getElementById(id);
const barn = HOMES.find(h => h.id === "barn");

/* Stage 1 is a tour of the farm. Feeding, and putting the animals away before dark, join this list in later stages. */
function tourJobs(world) {
  const gate = world.gates.find(g => g.id === "pasture");
  const inside = (h, isla) => isla.x > h.area.x0 && isla.x < h.area.x1 && isla.z > h.area.z0 && isla.z < h.area.z1;
  const barnHome = world.homes.find(h => h.id === "barn");
  return [
    { id: "gate", text: "Open the cow pasture gate", where: "Top left of the map, where the path meets the fence.", x: gate.x, z: gate.z, high: 2.6, done: s => gate.open },
    { id: "barn", text: "Peek inside the barn", where: "The big red barn at the top of the cow pasture. Open its door to go in.", x: barn.x, z: barn.z, high: barn.h + barn.rise + 1.6, done: s => inside(barnHome, s.isla) },
    { id: "pump", text: "Pump some water", where: "The blue pump in the middle of the farmyard.", x: PUMP.x, z: PUMP.z, high: 3, done: s => s.used.has("pump some water") },
    { id: "pond", text: "Say hello to the duck pond", where: "Right of the farmyard, along the path.", x: POND.x, z: POND.z, high: 2.5, done: s => s.place === "Duck pond" },
    { id: "store", text: "Find the feed store", where: "Left of the farmyard. Food for every animal lives here.", x: STORE.x, z: STORE.z, high: 7, done: s => s.place === "Feed store" },
    { id: "jump", text: "Have a big jump", where: "Press Space, or tap Jump.", done: s => s.jumped },
    { id: "shut", text: "Shut every gate again", where: "Gates that are open show as yellow dots on the map.", done: s => s.jobs.slice(0, -1).every(j => j.ticked) && world.gates.every(g => !g.open),
      /* Point at the nearest open gate, if there is one. */
      aim: s => {
        let best = null, close = Infinity;
        for (const g of world.gates) if (g.open) { const d = Math.hypot(g.x - s.isla.x, g.z - s.isla.z); if (d < close) { best = g; close = d; } }
        return best && { x: best.x, z: best.z, high: 2.6 };
      } }
  ];
}

function marker() {
  const g = new THREE.Group(), gold = new THREE.MeshLambertMaterial({ color: "#ffd23f", emissive: "#a06a00", emissiveIntensity: .45 });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.55, 0), gold);
  gem.scale.y = 1.35;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.32, .6, 4), gold);
  tip.rotation.x = Math.PI;
  tip.position.y = -1.15;
  g.add(gem, tip);
  g.visible = false;
  return g;
}

export class Helper {
  constructor(scene, world) {
    this.state = { isla: null, place: "", used: new Set(), jumped: false, jobs: [] };
    this.jobs = this.state.jobs = tourJobs(world).map(j => ({ ...j, ticked: false }));
    this.chosen = null;
    this.open = false;
    this.time = 0;
    this.cheerTime = 0;
    this.mark = marker();
    scene.add(this.mark);
    this.build();
    tap($("helpBtn"), () => this.toggle());
    tap($("helpClose"), () => this.toggle(false));
    tap($("goal"), () => this.toggle());
  }

  note(what, detail) {
    if (what === "used") this.state.used.add(detail);
    if (what === "jump") this.state.jumped = true;
  }

  get left() { return this.jobs.filter(j => !j.ticked).length; }

  /* The job being pointed at: the one picked from the list, otherwise the first one not done. */
  get current() {
    if (this.chosen && !this.chosen.ticked) return this.chosen;
    return this.jobs.find(j => !j.ticked) || null;
  }

  target(job) {
    if (!job) return null;
    if (job.aim) return job.aim(this.state);
    return job.x === undefined ? null : job;
  }

  toggle(want = !this.open) {
    this.open = want;
    $("helpPanel").hidden = !want;
    $("helpBtn").setAttribute("aria-expanded", String(want));
  }

  build() {
    $("helpList").replaceChildren(...this.jobs.map(j => {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button";
      b.className = "job";
      b.innerHTML = `<span class="tick" aria-hidden="true"></span><span><span class="job-text"></span><span class="job-where"></span></span>`;
      b.querySelector(".job-text").textContent = j.text;
      b.querySelector(".job-where").textContent = j.where;
      b.addEventListener("click", () => { if (!j.ticked) { this.chosen = j; this.paint(); } });
      j.button = b;
      li.append(b);
      return li;
    }));
    this.paint();
  }

  paint() {
    const now = this.current;
    for (const j of this.jobs) {
      j.button.classList.toggle("ticked", j.ticked);
      j.button.classList.toggle("now", j === now);
      j.button.setAttribute("aria-current", String(j === now));
      j.button.disabled = j.ticked;
    }
    const left = this.left;
    $("helpCount").textContent = left;
    $("helpCount").hidden = left === 0;
    $("helpBtn").setAttribute("aria-label", left ? `Helper: ${left} jobs to do` : "Helper: all done");
    $("helpSummary").textContent = left ? `${this.jobs.length - left} of ${this.jobs.length} done` : "All done! The animals arrive next.";
    $("goalText").textContent = now ? now.text : "All done! Well explored!";
  }

  cheer(text) {
    $("cheer").textContent = text;
    $("cheer").classList.add("show");
    this.cheerTime = 2.4;
  }

  /* cam.yaw turns screen directions into farm directions, so the arrow points the way on screen. */
  tick(dt, isla, place, yaw) {
    this.time += dt;
    const s = this.state;
    s.isla = isla;
    s.place = place;
    let changed = false;
    for (const j of this.jobs) if (!j.ticked && j.done(s)) {
      j.ticked = changed = true;
      this.cheer(`✓ ${j.text}`);
    }
    if (changed) this.paint();
    if (this.cheerTime > 0 && (this.cheerTime -= dt) <= 0) $("cheer").classList.remove("show");

    const to = this.target(this.current), arrow = $("goalArrow"), dist = $("goalDist");
    this.mark.visible = !!to;
    if (!to) { arrow.hidden = true; dist.textContent = ""; return; }
    this.mark.position.set(to.x, to.high + Math.sin(this.time * 3) * .25, to.z);
    this.mark.rotation.y = this.time * 1.6;
    const dx = to.x - isla.x, dz = to.z - isla.z, d = Math.hypot(dx, dz);
    const right = dx * Math.cos(yaw) - dz * Math.sin(yaw), ahead = -(dx * Math.sin(yaw) + dz * Math.cos(yaw));
    arrow.hidden = d < 3;
    arrow.style.transform = `rotate(${Math.atan2(right, ahead)}rad)`;
    dist.textContent = d < 3 ? "Here!" : `${Math.round(d)} m`;
  }
}
