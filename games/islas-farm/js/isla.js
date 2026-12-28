/* Isla: her model, walk cycle and movement. She faces +z when her turn is 0. */
import { THREE, Builder, angleDiff } from "./kit.js";

const SKIN = "#f2c09a", HAIR = "#7a4424", SHIRT = "#ffd23f", DENIM = "#3f7fd0", DENIM_DARK = "#3268b0", BOOT = "#e8483f", STRAW = "#f0cf7a", RIBBON = "#ff6f91";
const SPEED = 7.8, LEAP = 6.6, GRAVITY = 20;

function limb(parent, x, y, z, draw) {
  const pivot = new THREE.Group(), b = new Builder();
  pivot.position.set(x, y, z); draw(b); pivot.add(b.mesh()); parent.add(pivot);
  return pivot;
}

export class Isla {
  /* model is an optional glTF model from models.js. Without it, Isla is built from simple shapes. */
  constructor(x, z, model = null) {
    this.x = x; this.z = z; this.vx = this.vz = 0; this.turn = Math.PI; this.speed = 0; this.stride = 0; this.time = 0; this.reach = 0; this.y = this.vy = 0;
    this.root = new THREE.Group();
    const body = this.body = new THREE.Group(); this.root.add(body);

    const leg = side => limb(body, side * .12, .6, 0, b => b
      .round(DENIM, .2, .42, .22, 0, -.2, 0, .08)
      .round(BOOT, .22, .26, .24, 0, -.44, 0, .08).round(BOOT, .22, .13, .36, 0, -.53, .06, .06));
    this.legs = [leg(-1), leg(1)];

    limb(body, 0, 0, 0, b => b
      .round(DENIM, .46, .3, .3, 0, .7, 0, .12)
      .round(SHIRT, .44, .36, .28, 0, .93, 0, .12)
      .round(DENIM, .3, .26, .06, 0, .9, .13, .03)
      .round(DENIM_DARK, .16, .1, .03, 0, .87, .165, .015)
      .round(DENIM, .06, .3, .3, -.13, 1.0, 0, .03).round(DENIM, .06, .3, .3, .13, 1.0, 0, .03)
      .ball("#fff3c4", .025, -.13, 1.0, .165).ball("#fff3c4", .025, .13, 1.0, .165)
      .rod(SKIN, .07, .08, .12, 0, 1.13, 0));

    const arm = side => limb(body, side * .25, 1.05, 0, b => b
      .round(SHIRT, .15, .2, .16, side * .02, -.07, 0, .07)
      .round(SKIN, .11, .28, .12, side * .03, -.27, 0, .05).ball(SKIN, .075, side * .03, -.42, 0));
    this.arms = [arm(-1), arm(1)];

    const head = this.head = limb(body, 0, 1.2, 0, b => {
      b.ball(HAIR, .27, 0, .2, -.045, { sy: 1.02 }).ball(SKIN, .25, 0, .18, .03);
      b.ball(SKIN, .05, -.25, .16, .01).ball(SKIN, .05, .25, .16, .01);
      b.ball(HAIR, .1, -.12, .33, .19, { sy: .6 }).ball(HAIR, .1, .02, .35, .2, { sy: .6 }).ball(HAIR, .09, .14, .32, .18, { sy: .6 });
      b.ball("#f3a48c", .05, -.15, .1, .225, { sz: .4 }).ball("#f3a48c", .05, .15, .1, .225, { sz: .4 });
      b.ball(SKIN, .03, 0, .15, .28);
      b.add(new THREE.TorusGeometry(.075, .012, 5, 12, 2), "#a8453a", 0, .14, .257, { rz: -Math.PI / 2 - 1 });
      b.rod(STRAW, .42, .44, .035, 0, .37, -.02, { rx: -.1 }, 18).rod(STRAW, .2, .25, .17, 0, .45, -.03, { rx: -.1 }, 14);
      b.ball(STRAW, .2, 0, .53, -.04, { sy: .3 }).rod(RIBBON, .252, .26, .055, 0, .405, -.025, { rx: -.1 }, 14);
    });
    this.eyes = limb(head, 0, .19, .255, b => {
      for (const s of [-1, 1]) b.ball("#2b1d18", .035, s * .09, 0, 0, { sy: 1.35, sz: .5 }).ball("#ffffff", .012, s * .09 + .012, .018, .017);
    });
    const plait = side => limb(head, side * .23, .1, -.06, b => b
      .ball(HAIR, .075, side * .02, -.04, 0).ball(HAIR, .068, side * .03, -.13, 0).ball(HAIR, .06, side * .035, -.21, 0)
      .ball(RIBBON, .045, side * .035, -.265, 0).ball(HAIR, .045, side * .035, -.31, 0, { sy: 1.3 }));
    this.plaits = [plait(-1), plait(1)];
    this.hand = new THREE.Group();
    this.hand.position.set(0, .8, .46);
    body.add(this.hand);
    if (model) this.useModel(model);
    this.place();
  }

  /* Swap the built-in shapes for a glTF model. Carried things go in the model's hand bone if it has one. */
  useModel(model) {
    const { object, rig, hand } = model.create();
    for (const part of this.body.children) if (part !== this.hand) part.visible = false;
    this.root.add(object);
    this.model = object; this.rig = rig; this.walkSpeed = model.cfg.walkSpeed || 2.2; this.runSpeed = model.cfg.runSpeed || 5.5;
    if (hand) {
      hand.add(this.hand);
      this.hand.position.set(...(model.cfg.handOffset || [0, 0, 0]));
      /* Undo the model's scale so carried things stay their normal size. */
      this.root.updateMatrixWorld(true);
      const s = hand.getWorldScale(new THREE.Vector3()).x || 1;
      this.hand.scale.setScalar(1 / s);
    }
  }

  /* Pick the animation that matches what Isla is doing, and play walks at the speed she moves. */
  animate(dt) {
    const r = this.rig, moving = this.speed > .4;
    if (this.airborne) r.play("jump", 1, .12);
    else if (this.holding) r.play(moving ? "carry" : "carryIdle", moving ? this.speed / this.walkSpeed : 1);
    else if (this.speed > SPEED * .62 && r.has("run")) r.play("run", this.speed / this.runSpeed);
    else if (moving) r.play("walk", Math.min(2.2, this.speed / this.walkSpeed));
    else r.play("idle");
    r.update(dt);
  }

  place() { this.root.position.set(this.x, this.y, this.z); this.root.rotation.y = this.turn; }

  /* wish is the wanted direction in world space, at most 1 long. */
  /* Something carried in both hands, or nothing. */
  hold(mesh) {
    this.hand.clear();
    if (mesh) this.hand.add(mesh);
    this.holding = !!mesh;
  }

  get airborne() { return this.y > 0 || this.vy > 0; }

  jump() { if (!this.airborne) this.vy = LEAP; }

  update(dt, wish, solids) {
    this.time += dt;
    /* Less grip in the air, so a jump carries her forward. */
    const grip = 1 - Math.exp(-dt * (this.airborne ? 3 : 10));
    this.vx += (wish.x * SPEED - this.vx) * grip; this.vz += (wish.z * SPEED - this.vz) * grip;
    if (this.airborne) {
      this.vy -= GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y <= 0) this.y = this.vy = 0;
    }
    const ox = this.x, oz = this.z;
    const spot = solids.resolve(this.x + this.vx * dt, this.z + this.vz * dt, .38);
    this.x = spot.x; this.z = spot.z;
    const moved = Math.hypot(this.x - ox, this.z - oz) / Math.max(dt, .001);
    this.speed += (Math.min(moved, SPEED) - this.speed) * (1 - Math.exp(-dt * 12));
    if (Math.hypot(wish.x, wish.z) > .1) this.turn += angleDiff(this.turn, Math.atan2(wish.x, wish.z)) * (1 - Math.exp(-dt * 12));
    this.pose(dt);
    this.place();
  }
  pose(dt) {
    if (this.rig) { this.animate(dt); return; }
    const k = Math.min(1, this.speed / SPEED * 1.8), fast = Math.min(1, this.speed / SPEED);
    if (!this.airborne) this.stride += dt * this.speed * (2.5 - fast * .7);
    const s = Math.sin(this.stride), swing = k * (.6 + fast * .45), idle = Math.sin(this.time * 2) * (1 - k);
    this.legs[0].rotation.x = s * swing; this.legs[1].rotation.x = -s * swing;
    if (this.airborne) { this.legs[0].rotation.x = .55; this.legs[1].rotation.x = -.35; }
    this.reach = Math.max(0, this.reach - dt * 2.5);
    const reach = Math.sin(Math.min(1, this.reach) * Math.PI) * 1.5;
    this.arms[0].rotation.set(-s * swing * .9, 0, -.12 - fast * .15 - idle * .02);
    this.arms[1].rotation.set(s * swing * .9 - reach, 0, .12 + fast * .15 + idle * .02);
    if (this.airborne) { this.arms[0].rotation.set(-.4, 0, -1.1); this.arms[1].rotation.set(-.4 - reach, 0, 1.1); }
    if (this.holding) {
      const lift = -1.05 - reach * .4 + s * swing * .08;
      this.arms[0].rotation.set(lift, 0, .32);
      this.arms[1].rotation.set(lift, 0, -.32);
    }
    this.body.position.y = this.airborne ? 0 : Math.abs(Math.cos(this.stride)) * k * (.04 + fast * .05);
    this.body.rotation.x = fast * .16;
    this.head.rotation.set(-fast * .1 + idle * .02, 0, s * k * .03);
    const flap = .1 + k * .12 + fast * .5 + Math.abs(s) * k * .1;
    this.plaits[0].rotation.set(flap, 0, -.12 - Math.abs(s) * k * .1); this.plaits[1].rotation.set(flap, 0, .12 + Math.abs(s) * k * .1);
    this.eyes.scale.y = this.time % 3.7 < .12 ? .1 : 1;
  }
}
