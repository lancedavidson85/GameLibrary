/* The helper: a checklist of jobs, a "Next" strip that points the way, and a bobbing marker over the place to go. */
import { THREE } from "./kit.js";
import { tap } from "./input.js";

const $ = id => document.getElementById(id);
const say = t => typeof t === "function" ? t() : t;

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
  /* jobs: { text, where, icon?, done(state), aim(state) or x/z/high }. text can be a function, for counts. */
  constructor(scene, jobs, { finished }) {
    this.state = { isla: null, place: "" };
    this.finished = finished;
    this.jobs = jobs.map(j => ({ ...j, ticked: false }));
    this.sign = "";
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

  get left() { return this.jobs.filter(j => !j.ticked).length; }

  /* The job being pointed at: the one picked from the list, then one already under way, otherwise the first one not done. */
  get current() {
    if (this.chosen && !this.chosen.ticked) return this.chosen;
    return this.jobs.find(j => !j.ticked && j.busy?.()) || this.jobs.find(j => !j.ticked) || null;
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
      if (j.icon) {
        const img = document.createElement("img");
        img.className = "job-icon";
        img.alt = "";
        img.src = j.icon;
        b.firstElementChild.after(img);
      }
      b.querySelector(".job-where").textContent = j.where;
      b.addEventListener("click", () => { if (!j.ticked) { this.chosen = j; this.paint(); } });
      j.button = b;
      li.append(b);
      return li;
    }));
    this.paint();
  }

  paint() {
    const now = this.shown = this.current;
    for (const j of this.jobs) {
      j.button.classList.toggle("ticked", j.ticked);
      j.button.classList.toggle("now", j === now);
      j.button.setAttribute("aria-current", String(j === now));
      j.button.disabled = j.ticked;
      j.button.querySelector(".job-text").textContent = say(j.text);
    }
    const left = this.left;
    $("helpCount").textContent = left;
    $("helpCount").hidden = left === 0;
    $("helpBtn").setAttribute("aria-label", left ? `Helper: ${left} jobs to do` : "Helper: all done");
    $("helpSummary").textContent = left ? `${this.jobs.length - left} of ${this.jobs.length} done` : this.finished;
    $("goalText").textContent = now ? say(now.text) : this.finished;
  }

  /* kind "hint" is a gentle tip rather than a well done. */
  cheer(text, kind = "cheer") {
    $("cheer").textContent = text;
    $("cheer").classList.toggle("hint", kind === "hint");
    $("cheer").classList.add("show");
    this.cheerTime = kind === "hint" ? 3 : 2.4;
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
      this.cheer(j.well || `✓ ${say(j.text)}`);
    }
    /* Counts in the job texts change as animals are fed. */
    const sign = this.jobs.map(j => say(j.text)).join("|");
    if (changed || sign !== this.sign || this.current !== this.shown) { this.sign = sign; this.paint(); }
    if (this.cheerTime > 0 && (this.cheerTime -= dt) <= 0) $("cheer").classList.remove("show");

    const to = this.target(this.current), arrow = $("goalArrow"), dist = $("goalDist");
    this.mark.visible = !!to;
    if (!to) { arrow.hidden = true; dist.textContent = ""; return; }
    this.mark.position.set(to.x, to.high + Math.sin(this.time * 3) * .25, to.z);
    this.mark.rotation.y = this.time * 1.6;
    const dx = to.x - isla.x, dz = to.z - isla.z, d = Math.hypot(dx, dz);
    /* Out of the way once Isla is there. */
    this.mark.visible = d > 5;
    const right = dx * Math.cos(yaw) - dz * Math.sin(yaw), ahead = -(dx * Math.sin(yaw) + dz * Math.cos(yaw));
    arrow.hidden = d < 3;
    arrow.style.transform = `rotate(${Math.atan2(right, ahead)}rad)`;
    dist.textContent = d < 3 ? "Here!" : `${Math.round(d)} m`;
  }
}
