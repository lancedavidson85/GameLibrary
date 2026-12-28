/* Inside the farmhouse: Isla's kitchen and bedroom, seen like a dollhouse with the front wall taken away. */
import { THREE, Builder, clamp, unseason } from "./kit.js";
import { Solids } from "./solids.js";

const WOOD = "#a9744a", WOOD_DARK = "#7f5434", WHITE = "#fffaf0", WALL = "#ffe6b8", TEAL = "#3f9a8a";
/* The room runs from x -6 to 6, and z -3.5 at the back wall to 3.5 at the open front. */
const W = 6, BACK = -3.5, FRONT = 3.3, H = 3.4;

export class House {
  constructor() {
    const scene = this.scene = new THREE.Scene(), b = new Builder(), solids = this.solids = new Solids();
    this.things = [];
    this.tick = [];
    this.day = new THREE.Color("#f7e7c8");
    this.nightSky = new THREE.Color("#1f2547");
    scene.background = this.day.clone();

    /* Floor, walls and the cut edges of the walls */
    b.round("#c98d5a", 12.6, .3, 7.4, 0, -.15, .2, .05);
    for (let x = -5.4; x < 6; x += 1.2) b.box("#b47a4a", .05, .02, 7.2, x, .01, .2);
    b.round("#f3dcb0", 12.8, .36, .3, 0, -.14, 3.95, .08);
    b.round(WALL, 12.6, H, .3, 0, H / 2, BACK - .15, .04).round("#f3a66b", 12, 1, .06, 0, .5, BACK + .03, .02);
    for (const s of [-1, 1]) {
      b.round(WALL, .3, H, 7.4, s * (W + .15), H / 2, .2, .04).round("#f3a66b", .06, 1, 7.2, s * (W - .03), .5, .2, .02);
      b.round("#fff6e0", .36, .12, 7.5, s * (W + .15), H + .03, .2, .04);
    }
    b.round("#fff6e0", 12.9, .12, .36, 0, H + .03, BACK - .15, .04);
    solids.box(-W - 1, W + 1, BACK - 1, BACK);
    solids.box(-W - 1, -W, BACK - 1, FRONT + 1);
    solids.box(W, W + 1, BACK - 1, FRONT + 1);
    /* An invisible rail along the open front, so Isla can't walk out of the picture. */
    solids.box(-W - 1, W + 1, FRONT, FRONT + 1);

    /* The window shows the sky outside, and the moon at night. */
    const wx = -2.4, wy = 2.1;
    b.round(WHITE, 1.9, 1.6, .14, wx, wy, BACK + .05, .05).box(WHITE, .08, 1.3, .2, wx, wy, BACK + .1).box(WHITE, 1.6, .08, .2, wx, wy, BACK + .1);
    for (const s of [-1, 1]) b.round("#ff8fa8", .45, 1.9, .1, wx + s * 1.15, wy - .05, BACK + .14, .04);
    b.round(WOOD, 2.1, .12, .3, wx, wy - .85, BACK + .12, .04);
    this.glass = new THREE.MeshBasicMaterial({ color: "#9ad6f5" });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 1.32), this.glass);
    glass.position.set(wx, wy, BACK + .08);
    this.moon = new THREE.Mesh(new THREE.CircleGeometry(.17, 16), new THREE.MeshBasicMaterial({ color: "#fff6d0" }));
    this.moon.position.set(wx + .4, wy + .3, BACK + .09);
    scene.add(glass, this.moon);

    /* The front door, in the left-hand wall */
    const dz = .7;
    b.round(WHITE, .14, 2.7, 1.6, -W + .03, 1.35, dz, .05).round(TEAL, .16, 2.45, 1.3, -W + .05, 1.25, dz, .06).ball("#ffd23f", .08, -W + .18, 1.2, dz + .42);
    b.round("#e2604a", .04, .5, 1.1, -W + .14, .03, dz, .02, { rz: Math.PI / 2 });
    this.exit = { x: -W + .9, z: dz, high: 2.9, inside: true };
    this.door = { x: -W + 1.1, z: dz };

    /* A stove with a cosy fire, and a pot of soup on top */
    const sx = .9;
    b.round("#4a4650", 1.5, 1.1, .9, sx, .55, BACK + .5, .1).round("#2f2c33", 1.6, .1, 1, sx, 1.12, BACK + .5, .04);
    b.rod("#4a4650", .14, .14, H - 1.1, sx + .45, 1.1 + (H - 1.1) / 2, BACK + .25, undefined, 8);
    b.rod("#e2604a", .26, .22, .32, sx - .25, 1.33, BACK + .5, undefined, 12).rod("#c0473a", .28, .28, .05, sx - .25, 1.5, BACK + .5, undefined, 12);
    this.fire = new THREE.MeshBasicMaterial({ color: "#ff9a3c" });
    const fire = new THREE.Mesh(new THREE.PlaneGeometry(.7, .4), this.fire);
    fire.position.set(sx, .45, BACK + .96);
    scene.add(fire);
    solids.box(sx - .8, sx + .8, BACK, BACK + 1);

    /* A bookshelf full of storybooks */
    const bx = 2.6;
    b.round(WOOD, 1.3, 2.3, .5, bx, 1.15, BACK + .25, .05);
    const books = ["#e8483f", "#3f7fd0", "#ffd23f", "#2f7d2f", "#ff8fa8", "#8a5ab8"];
    for (let row = 0; row < 3; row++) {
      b.box(WOOD_DARK, 1.15, .05, .4, bx, .4 + row * .7, BACK + .3);
      for (let k = 0; k < 5; k++) b.box(books[(row * 2 + k) % 6], .14, .42 + (k % 2) * .08, .32, bx - .4 + k * .2, .65 + row * .7 + (k % 2) * .04, BACK + .3);
    }
    solids.box(bx - .7, bx + .7, BACK, BACK + .6);

    /* Isla's bed, with a patchwork quilt */
    const ex = 4.6, ez = -1.75;
    b.round(WOOD, 2.1, .45, 3.3, ex, .3, ez, .08).round(WHITE, 1.9, .3, 3.1, ex, .62, ez, .1);
    for (let i = 0; i < 6; i++) b.round(["#ff8fa8", "#ffd23f", "#8fd0d8", "#a5e07a", "#ffb07a", "#c9a8f0"][i], .97, .16, .72, ex - .49 + (i % 2) * .98, .8, ez + .1 + Math.floor(i / 2) * .72 - .5, .05);
    b.round(WHITE, 1.3, .26, .62, ex, .86, ez - 1.15, .12);
    b.round(WOOD, 2.2, 1.5, .2, ex, .9, BACK + .12, .08).round(WOOD_DARK, 2.2, .14, .26, ex, 1.66, BACK + .12, .06);
    b.ball("#ff6f91", .16, ex - .09, 1.25, BACK + .25, { sz: .4 }).ball("#ff6f91", .16, ex + .09, 1.25, BACK + .25, { sz: .4 }).cone("#ff6f91", .21, .26, ex, 1.08, BACK + .25, { rz: Math.PI, sz: .4 }, 8);
    solids.box(ex - 1.08, ex + 1.08, BACK, ez + 1.65);
    this.bedSpot = { x: ex, z: .4, high: 2.6, inside: true };
    this.pillow = { x: ex, z: ez - 1.15 };
    /* A little table with a night light */
    b.round(WOOD, .6, .6, .6, 2.9, .3, -2.6, .06).rod("#ffd23f", .05, .05, .3, 2.9, .75, -2.6).cone("#ff8fa8", .25, .3, 2.9, 1, -2.6, undefined, 10);
    solids.box(2.6, 3.2, -2.9, -2.3);

    /* The kitchen table and chairs */
    const tx = -2.2, tz = .5;
    b.rod(WOOD, 1.05, 1.05, .12, tx, .86, tz, undefined, 20).rod(WOOD_DARK, .12, .2, .8, tx, .4, tz).rod(WOOD_DARK, .4, .4, .05, tx, .03, tz, undefined, 10);
    b.rod("#fff6e0", 1.08, 1.08, .02, tx, .93, tz, undefined, 20);
    for (const [cx, cz, turn] of [[tx, tz - 1.35, 0], [tx - 1.45, tz, Math.PI / 2]]) {
      b.at(cx, 0, cz, turn);
      b.round(WOOD, .6, .1, .6, 0, .5, 0, .04).round(WOOD, .6, .7, .1, 0, .85, -.27, .04);
      for (const [lx, lz] of [[-.24, -.24], [.24, -.24], [-.24, .24], [.24, .24]]) b.box(WOOD_DARK, .07, .5, .07, lx, .25, lz);
      b.at();
      solids.round(cx, cz, .36);
    }
    solids.round(tx, tz, 1.1);
    this.table = { x: tx + .6, z: tz + .3, high: 2.6, inside: true };

    /* Breakfast and supper, which appear on the table when they are ready. */
    const meal = soup => {
      const m = new Builder();
      m.rod(WHITE, .24, .16, .14, tx + .4, 1, tz + .2, undefined, 12).rod(soup ? "#f08a3c" : "#f6ead0", .21, .21, .02, tx + .4, 1.06, tz + .2, undefined, 12);
      if (soup) m.ball("#7bbf4a", .04, tx + .35, 1.08, tz + .18).ball("#ff8f3f", .04, tx + .46, 1.08, tz + .24);
      else m.ball("#ffb52e", .06, tx + .4, 1.08, tz + .2, { sy: .4 });
      m.rod("#c9cdd6", .02, .02, .34, tx + .7, 1.02, tz + .2, { rz: 1.2 }, 5);
      m.rod(WHITE, .08, .07, .2, tx - .05, 1.04, tz + .45, undefined, 10);
      const mesh = m.mesh();
      mesh.visible = false;
      scene.add(mesh);
      return mesh;
    };
    this.plates = { breakfast: meal(false), supper: meal(true) };

    /* A rug by the fire, and Whiskers the cat curled up on it */
    b.rod("#6fb0d8", 1.7, 1.7, .03, .9, .02, 1.2, { sz: .62 }, 24).rod("#ffd23f", 1.3, 1.3, .035, .9, .02, 1.2, { sz: .62 }, 24).rod("#e8483f", .8, .8, .04, .9, .02, 1.2, { sz: .62 }, 24);
    const cat = new Builder(), cx = 1.5, cz = 1.4, GING = "#f0a04a";
    cat.ball(GING, .34, 0, .2, 0, { sy: .55, sz: 1.15 }).ball(GING, .19, .22, .28, .26);
    cat.cone(GING, .07, .14, .14, .44, .28, { rz: .3 }, 5).cone(GING, .07, .14, .3, .44, .26, { rz: -.3 }, 5);
    cat.ball("#2b1d18", .025, .17, .3, .43).ball("#2b1d18", .025, .29, .3, .41).ball("#ff8fa8", .02, .24, .26, .44);
    cat.add(new THREE.TorusGeometry(.3, .06, 6, 12, Math.PI * 1.1), GING, -.05, .08, .05, { rx: Math.PI / 2, rz: 1.2 });
    for (let i = 0; i < 3; i++) cat.box("#d9822a", .05, .03, .3, -.1 + i * .12, .38, -.05, { ry: .2 });
    const whiskers = cat.mesh();
    whiskers.position.set(cx, 0, cz);
    whiskers.rotation.y = -.6;
    scene.add(whiskers);
    solids.round(cx, cz, .45);
    this.purr = 0;
    this.tick.push(dt => {
      this.purr = Math.max(0, this.purr - dt);
      const breathe = 1 + Math.sin(performance.now() / 600) * .03 + this.purr * .04 * Math.sin(performance.now() / 40);
      whiskers.scale.set(1, breathe, 1);
      this.fire.color.setHSL(.07 + Math.sin(performance.now() / 180) * .012, 1, .58 + Math.sin(performance.now() / 97) * .04);
    });

    /* A picture of the cows, a plant and a coat peg, to make it feel lived in */
    b.round(WOOD, 1.2, .9, .08, -4.7, 2.2, BACK + .05, .04).round("#bfe8a0", 1, .7, .1, -4.7, 2.2, BACK + .06, .03);
    b.ball(WHITE, .18, -4.75, 2.1, BACK + .13, { sz: .3, sx: 1.4 }).ball("#2f2a2a", .07, -4.8, 2.15, BACK + .15, { sz: .3 }).ball("#ffd23f", .1, -4.35, 2.4, BACK + .13, { sz: .3 });
    b.rod("#e2604a", .26, .2, .4, -5.4, .2, -2.9, undefined, 10);
    for (let i = 0; i < 5; i++) b.blob("#4ea63c", .22, -5.4 + Math.cos(i * 1.3) * .14, .6 + i * .12, -2.9 + Math.sin(i * 1.3) * .14);
    solids.round(-5.4, -2.9, .35);
    b.round(WOOD_DARK, .08, .08, .9, -W + .05, 2.3, -1.2, .02).round("#ffd23f", .1, .7, .5, -W + .12, 1.85, -1.2, .05);
    scene.add(b.mesh());

    /* Light from the window by day and the lamp at night */
    this.soft = new THREE.HemisphereLight("#fff3e0", "#8a6a4a", 1.8);
    this.sun = new THREE.DirectionalLight("#fff0d0", 1.6);
    this.sun.position.set(-3, 9, 7);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.normalBias = .03;
    Object.assign(this.sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
    this.lamp = new THREE.PointLight("#ffc77a", 6, 14, 1.2);
    this.lamp.position.set(0, 3, 1);
    scene.add(this.soft, this.sun, this.lamp);
    scene.traverse(o => { if (o.isMesh) o.receiveShadow = true; });

    this.cam = { x: 0 };
    unseason(scene);
  }

  /* hooks: { eat(meal), sleep(), leave(), pat(), mealReady(), bedLabel() } */
  bind(hooks) {
    this.hooks = hooks;
    this.things.push(
      { ...this.door, r: 1.7, label: () => "go outside", use: () => hooks.leave() },
      { x: this.table.x - .6, z: this.table.z - .3, r: 2.2, label: () => { const m = hooks.mealReady(); return m ? `eat ${m}` : ""; }, use: () => hooks.eat(hooks.mealReady()) },
      { x: this.bedSpot.x, z: this.bedSpot.z, r: 2.1, label: () => hooks.bedLabel(), use: () => hooks.sleep() },
      { x: 1.5, z: 1.4, r: 1.5, label: () => "pat Whiskers", use: () => { this.purr = 1.6; hooks.pat(); } }
    );
  }

  showMeal(which) {
    this.plates.breakfast.visible = which === "breakfast";
    this.plates.supper.visible = which === "supper";
  }

  /* low is the sky colour near the ground outside; night runs from 0 to 1. */
  light(low, high, night) {
    this.glass.color.copy(low).lerp(high, .6);
    this.moon.visible = night > .5;
    this.scene.background.copy(this.day).lerp(this.nightSky, night);
    this.soft.intensity = 1.8 - night * .7;
    this.sun.intensity = 1.6 * (1 - night) + .25;
    this.lamp.intensity = 6 + night * 16;
  }

  /* A fixed camera that looks into the room, drifting sideways after Isla on narrow screens. */
  view(camera, isla, dt) { roomView(camera, isla, dt, this.cam, 13.5, 3.5); }
}

/* A fixed camera that looks into a room, drifting sideways after Isla on narrow screens. */
export function roomView(camera, isla, dt, cam, room = 13.5, slide = 3.5) {
  const narrow = camera.aspect < 1, width = narrow ? Math.min(9.5, room) : room, half = Math.tan(camera.fov * Math.PI / 360);
  const dist = clamp(width / (2 * half * camera.aspect), 10, 24), want = narrow ? clamp(isla.x * .6, -slide, slide) : clamp(isla.x * .18, -1, 1);
  cam.x += (want - cam.x) * (1 - Math.exp(-dt * 4));
  camera.position.set(cam.x, 1.2 + dist * .5, .2 + dist * .87);
  camera.lookAt(cam.x, 1.1, .2);
}
