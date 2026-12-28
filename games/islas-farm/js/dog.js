/* Scout, the farm dog. He trots along with Isla, sits when she stops, sniffs about, rounds up animals that are
   following her home, runs beside the tractor and sleeps in his kennel at night. */
import { THREE, Builder, angleDiff, unseason } from "./kit.js";
import { KENNEL } from "./layout.js";
import { bubble } from "./food.js";

const COAT = "#3b2a22", WHITE = "#fbf6ea", TAN = "#c98d55", EYE = "#2b1d18";

function part(parent, x, y, z, draw) {
  const g = new THREE.Group(), b = new Builder();
  g.position.set(x, y, z);
  draw(b);
  g.add(b.mesh());
  parent.add(g);
  return g;
}

export class Dog {
  constructor(scene, world, sound) {
    Object.assign(this, { world, sound, name: "Scout", x: KENNEL.x + 1.5, z: KENNEL.z - 1, turn: 0, speed: 0, phase: 0, time: 0, state: "follow", wait: 0, heart: 0, stuck: 0, barkTime: 6, sitTime: 0 });
    this.root = new THREE.Group();
    this.body = part(this.root, 0, 0, 0, b => b
      .round(COAT, .42, .42, .95, 0, .62, 0, .18).round(WHITE, .34, .3, .5, 0, .55, .28, .14)
      .ball(WHITE, .2, 0, .7, .42, { sy: 1.1 }).ball(COAT, .22, 0, .72, -.35));
    this.head = part(this.root, 0, .86, .5, b => {
      b.round(COAT, .34, .32, .34, 0, .1, .05, .14).round(WHITE, .16, .16, .3, 0, .02, .28, .07).ball(EYE, .045, 0, .06, .44);
      b.round(WHITE, .08, .2, .06, 0, .2, .2, .03);
      for (const s of [-1, 1]) b.ball(EYE, .035, s * .09, .16, .21).ball("#ffffff", .012, s * .09 + .012, .175, .24).cone(COAT, .08, .2, s * .12, .32, -.02, { rz: -s * .25, rx: -.15 }, 5).ball(TAN, .03, s * .09, .23, .18);
    });
    this.tongue = part(this.head, 0, -.04, .36, b => b.round("#ff7f9f", .07, .02, .1, 0, 0, .03, .01, { rx: .4 }));
    this.tail = part(this.root, 0, .74, -.46, b => b.rod(COAT, .04, .07, .5, 0, .22, -.08, { rx: -.5 }, 6).ball(WHITE, .06, 0, .45, -.2));
    this.legs = [[-.13, .32], [.13, .32], [-.13, -.3], [.13, -.3]].map(([x, z]) => part(this.root, x, .45, z, b => b.round(COAT, .1, .42, .11, 0, -.2, 0, .04).round(WHITE, .11, .08, .14, 0, -.42, .02, .03)));
    this.sprite = new THREE.Sprite(bubble("heart"));
    this.sprite.scale.set(.55, .55, 1);
    this.sprite.position.y = 1.5;
    this.root.add(this.sprite);
    this.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    unseason(this.root);
    scene.add(this.root);
    const dog = this;
    world.things.push({
      get x() { return dog.x; }, get z() { return dog.z; }, r: 1.8,
      label: () => dog.state === "sleep" ? "" : "pat Scout",
      use: () => { dog.heart = 1.8; dog.state = "sit"; dog.wait = 2; sound.play("bark", .8); world.say("Scout wags his tail. Good boy!", "hint"); }
    });
  }

  tick(dt, isla, { clock, herd, tractor, inside }) {
    this.time += dt;
    this.heart = Math.max(0, this.heart - dt);
    const driving = tractor?.driving, dist = Math.hypot(isla.x - this.x, isla.z - this.z);
    let goal = null, pace = 8.2;

    /* Bedtime in the kennel once it is dark and Isla has gone in. */
    if (clock.dark && inside) {
      this.state = "sleep";
      goal = { x: KENNEL.x + 1.2, z: KENNEL.z };
      if (Math.hypot(goal.x - this.x, goal.z - this.z) < .5) goal = null;
    } else {
      if (this.state === "sleep") this.state = "follow";
      if (dist > 34 || (this.stuck > 4 && dist > 10)) {
        /* Lost behind a shut gate: he finds his own way round. */
        const back = Math.atan2(isla.x - this.x, isla.z - this.z);
        Object.assign(this, { x: isla.x - Math.sin(back) * 3, z: isla.z - Math.cos(back) * 3, stuck: 0 });
      }
      const followers = herd.animals.filter(a => a.follow);
      if (followers.length && !driving) {
        /* Herding: keep behind the animals following Isla, so none dawdle. */
        let cx = 0, cz = 0;
        for (const a of followers) { cx += a.x; cz += a.z; }
        cx /= followers.length; cz /= followers.length;
        const dx = cx - isla.x, dz = cz - isla.z, d = Math.hypot(dx, dz) || 1;
        goal = { x: cx + dx / d * 2.6 + Math.sin(this.time * 1.3) * 1.5, z: cz + dz / d * 2.6 + Math.cos(this.time * 1.3) * 1.5 };
        this.state = "herd";
        if ((this.barkTime -= dt) <= 0) { this.barkTime = 4 + Math.random() * 4; this.sound.play("bark", .5); }
      } else if (this.state === "sit") {
        this.wait -= dt;
        if (dist > 5 || this.wait <= 0 && isla.speed > 1) this.state = "follow";
      } else if (this.state === "sniff") {
        goal = this.target;
        this.wait -= dt;
        if (this.wait <= 0 || dist > 9 || !goal) this.state = "follow";
      } else {
        this.state = "follow";
        const side = driving ? 3.2 : 1.6, a = isla.turn + Math.PI + (driving ? 1.1 : .6);
        goal = { x: isla.x + Math.sin(a) * side, z: isla.z + Math.cos(a) * side };
        pace = driving ? Math.max(8, Math.abs(tractor.speed) + 2) : Math.min(8.2, 2 + dist * 1.4);
        if (Math.hypot(goal.x - this.x, goal.z - this.z) < .6) {
          goal = null;
          if (isla.speed < .3 && (this.sitTime += dt) > 1.2) {
            this.sitTime = 0;
            if (Math.random() < .5) { this.state = "sit"; this.wait = 3; }
            else {
              const r = Math.random() * 6.28;
              this.target = { x: isla.x + Math.cos(r) * 4, z: isla.z + Math.sin(r) * 4 };
              this.state = "sniff";
              this.wait = 3;
            }
          }
        }
      }
    }

    let want = 0;
    if (goal) {
      const dx = goal.x - this.x, dz = goal.z - this.z, d = Math.hypot(dx, dz);
      this.turn += angleDiff(this.turn, Math.atan2(dx, dz)) * (1 - Math.exp(-dt * 8));
      want = d < .3 ? 0 : Math.min(pace, d * 3) * Math.max(0, Math.cos(angleDiff(this.turn, Math.atan2(dx, dz))));
      if (this.state === "sniff") want = Math.min(want, 1.6);
    } else if (this.state !== "sleep") this.turn += angleDiff(this.turn, Math.atan2(isla.x - this.x, isla.z - this.z)) * (1 - Math.exp(-dt * 3));
    this.speed += (want - this.speed) * (1 - Math.exp(-dt * 6));
    const ox = this.x, oz = this.z, nx = this.x + Math.sin(this.turn) * this.speed * dt, nz = this.z + Math.cos(this.turn) * this.speed * dt;
    const p = this.world.solids.resolve(nx, nz, .35);
    this.x = p.x; this.z = p.z;
    const moved = Math.hypot(this.x - ox, this.z - oz);
    this.stuck = want > 1 && moved < want * dt * .3 ? this.stuck + dt : 0;
    this.pose(dt);
  }

  pose(dt) {
    const run = Math.min(1, this.speed / 6), sit = this.state === "sit", sleep = this.state === "sleep" && this.speed < .3;
    this.phase += dt * (4 + this.speed * 2.2);
    const s = Math.sin(this.phase);
    this.legs.forEach((l, i) => { l.rotation.x = (i === 0 || i === 3 ? s : -s) * .7 * Math.min(1, this.speed / 2); l.visible = !sleep; });
    if (sit) { this.legs[2].rotation.x = this.legs[3].rotation.x = -1.2; this.legs[0].rotation.x = this.legs[1].rotation.x = .1; }
    this.body.rotation.x = sit ? -.45 : 0;
    this.body.position.y = sit ? -.12 : sleep ? -.34 : Math.abs(Math.cos(this.phase)) * .05 * run;
    this.head.position.y = sit ? .98 : sleep ? .42 : .86 + Math.abs(Math.cos(this.phase)) * .04 * run;
    this.head.rotation.x = this.state === "sniff" ? .6 + Math.sin(this.time * 9) * .08 : sleep ? .3 : -.1 * run;
    this.tail.rotation.z = Math.sin(this.time * (this.heart > 0 ? 22 : 9)) * (sleep ? .1 : .5);
    this.tail.position.y = sit ? .4 : sleep ? .3 : .74;
    this.tongue.visible = run > .4 || this.heart > 0;
    this.sprite.visible = this.heart > 0;
    this.root.position.set(this.x, 0, this.z);
    this.root.rotation.y = this.turn;
  }
}
