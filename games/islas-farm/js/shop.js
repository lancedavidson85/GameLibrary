/* Inside the farm shop: Grandma Rose sells seeds and buys Isla's harvest. Seen like a dollhouse, as at home. */
import { THREE, Builder, unseason } from "./kit.js";
import { Solids } from "./solids.js";
import { roomView } from "./house.js";
import { CROPS } from "./crops.js";

const WOOD = "#a9744a", WOOD_DARK = "#7f5434", WHITE = "#fffaf0", WALL = "#e6f2d8", GREEN = "#3f8f58";
const W = 5, BACK = -3, FRONT = 2.9, H = 3.2;
const TIPS = [
  "Seeds only grow on days they are watered. Rain does the watering for you!",
  "Drive the tractor and press T, or the Tool button, to change its tool. The plough opens up the long field.",
  "Pumpkins take four days to grow, but they sell for the most.",
  "Nothing grows outside in winter, but the greenhouse tomatoes keep coming.",
  "Apples are ready in summer and autumn. Pick them in the orchard over the river.",
  "Animals like a drink from a full trough, and they huddle up when it rains.",
  "Press Q, or tap the seed button, to choose which seeds to plant."
];

/* Seed packets with a picture and a price, drawn on one canvas. */
function packets() {
  const cv = document.createElement("canvas"), c = cv.getContext("2d"), S = 128;
  cv.width = S * CROPS.length; cv.height = S * 1.5;
  CROPS.forEach((k, i) => {
    const x = i * S;
    c.fillStyle = ["#ffe0c2", "#dff5cf", "#fff3b8", "#ffd9b8", "#f6e7c0"][i];
    c.fillRect(x + 4, 4, S - 8, S * 1.5 - 8);
    c.font = "72px serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(k.icon, x + S / 2, 62);
    c.fillStyle = "#5a3820"; c.font = "800 26px ui-rounded, 'Trebuchet MS', sans-serif";
    c.fillText(k.one, x + S / 2, 128, S - 12);
    c.fillText(`🪙 ${k.pack}`, x + S / 2, 164);
  });
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export class Shop {
  constructor(crops, sound) {
    const scene = this.scene = new THREE.Scene(), b = new Builder(), solids = this.solids = new Solids();
    Object.assign(this, { crops, sound, things: [], tick: [], tip: 0, cam: { x: 0 } });
    this.day = new THREE.Color("#eef6e4");
    this.nightSky = new THREE.Color("#1f2547");
    scene.background = this.day.clone();

    /* Floor tiles, walls and a cut edge along the open front */
    for (let x = -W; x < W; x += 1) for (let z = BACK; z < FRONT + .4; z += 1) b.box((Math.round(x + z) % 2) ? "#f3e6c8" : "#d9c7a6", 1, .2, 1, x + .5, -.1, z + .5);
    b.round(WALL, 2 * W + .6, H, .3, 0, H / 2, BACK - .15, .04).round(GREEN, 2 * W, .9, .06, 0, .45, BACK + .03, .02);
    for (const s of [-1, 1]) b.round(WALL, .3, H, FRONT - BACK + .6, s * (W + .15), H / 2, (FRONT + BACK) / 2 + .2, .04).round(GREEN, .06, .9, FRONT - BACK, s * (W - .03), .45, (FRONT + BACK) / 2 + .2, .02);
    solids.box(-W - 1, W + 1, BACK - 1, BACK);
    solids.box(-W - 1, -W, BACK - 1, FRONT + 1);
    solids.box(W, W + 1, BACK - 1, FRONT + 1);
    solids.box(-W - 1, W + 1, FRONT, FRONT + 1);

    /* The door, in the left-hand wall */
    const dz = .6;
    b.round(WHITE, .14, 2.6, 1.5, -W + .03, 1.3, dz, .05).round("#e8b04a", .16, 2.35, 1.2, -W + .05, 1.2, dz, .06).ball("#7f5434", .08, -W + .18, 1.15, dz + .4);
    this.exit = { x: -W + .9, z: dz, high: 2.8, inside: true };
    this.door = { x: -W + 1.1, z: dz };

    /* The seed shelf along the back wall, with a packet for each crop */
    const sx0 = -4.2, step = .95;
    b.round(WOOD, CROPS.length * step + .3, 2, .45, sx0 + (CROPS.length - 1) * step / 2, 1, BACK + .25, .05);
    for (const y of [.55, 1.25]) b.box(WOOD_DARK, CROPS.length * step + .2, .05, .4, sx0 + (CROPS.length - 1) * step / 2, y, BACK + .3);
    solids.box(sx0 - .6, sx0 + CROPS.length * step - .3, BACK, BACK + .55);
    const tex = packets(), g = new THREE.BufferGeometry(), p = [], uv = [], n = [], ix = [];
    CROPS.forEach((k, i) => {
      const x = sx0 + i * step, z = BACK + .52, w = .34, y0 = 1.3, y1 = 2.0, u0 = i / CROPS.length, u1 = (i + 1) / CROPS.length, base = p.length / 3;
      p.push(x - w, y0, z, x + w, y0, z, x + w, y1, z, x - w, y1, z);
      uv.push(u0, 0, u1, 0, u1, 1, u0, 1);
      n.push(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1);
      ix.push(base, base + 1, base + 2, base, base + 2, base + 3);
      /* A little sack of seed on the lower shelf */
      b.ball(["#ff8f3f", "#7bbf4a", "#ffd23f", "#ff9a2e", "#e8c45a"][i], .2, x, .8, BACK + .32, { sy: 1.1 });
      this.things.push({
        x, z: BACK + 1.1, r: .75,
        label: () => `buy ${k.name} seeds ×5 (${k.pack} coins)`,
        use: () => {
          if (crops.buy(k.id)) { sound.play("coin"); crops.sel = CROPS.indexOf(k); crops.paint(); this.say(`5 ${k.name} seeds. Happy planting!`, "cheer"); }
          else this.say(`You need ${k.pack} coins. Sell some of your harvest first!`, "hint");
        }
      });
    });
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
    g.setIndex(ix);
    scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex })));

    /* The counter, the till and Grandma Rose */
    const cx = 2.6, cz = -1.3;
    b.round(WOOD, 3.4, 1.05, .8, cx, .52, cz, .06).round("#f3e6c8", 3.6, .1, .95, cx, 1.08, cz, .04);
    b.round("#e8483f", .6, .4, .45, cx + .9, 1.33, cz, .06).round("#2f2f2f", .45, .18, .05, cx + .9, 1.5, cz + .2, .02, { rx: -.5 });
    b.round(WOOD_DARK, .9, .3, .5, cx - .7, 1.28, cz, .04);
    for (let i = 0; i < 6; i++) b.ball(["#e8483f", "#ff8f3f", "#ffd23f"][i % 3], .1, cx - 1 + (i % 3) * .3, 1.48, cz - .1 + Math.floor(i / 3) * .2);
    solids.box(cx - 1.8, cx + 1.8, BACK, cz + .45);
    const gran = new Builder(), SKIN = "#f2c09a";
    gran.round("#8a5ab8", .6, .8, .4, 0, 1.2, 0, .16).round("#ffffff", .5, .5, .05, 0, 1.15, .2, .05)
      .ball(SKIN, .24, 0, 1.85, 0).ball("#d8d8e0", .27, 0, 1.95, -.06, { sy: .9 }).ball("#d8d8e0", .14, 0, 2.18, -.12)
      .ball("#2b1d18", .03, -.08, 1.88, .21).ball("#2b1d18", .03, .08, 1.88, .21)
      .add(new THREE.TorusGeometry(.07, .012, 5, 12, 2), "#a8453a", 0, 1.79, .22, { rz: -Math.PI / 2 - 1 })
      .add(new THREE.TorusGeometry(.06, .01, 5, 12), "#c9cdd6", -.08, 1.88, .23).add(new THREE.TorusGeometry(.06, .01, 5, 12), "#c9cdd6", .08, 1.88, .23);
    for (const s of [-1, 1]) gran.round("#8a5ab8", .14, .5, .14, s * .36, 1.25, .05, .05).ball(SKIN, .07, s * .38, 1.0, .1);
    this.gran = gran.mesh();
    this.gran.position.set(cx, 0, BACK + .55);
    scene.add(this.gran);
    this.tick.push(() => { this.gran.position.y = Math.sin(performance.now() / 700) * .02; this.gran.rotation.y = Math.sin(performance.now() / 2300) * .25; });
    this.things.push({
      x: cx, z: cz + 1.1, r: 1.7,
      label: () => crops.basket ? `sell your harvest (${crops.basket} for ${crops.value} coins)` : "chat with Grandma Rose",
      use: () => {
        if (crops.basket) {
          const got = crops.sell();
          sound.play("coin");
          this.say(`Grandma Rose pays you ${got} coins. Thank you, Isla!`, "cheer");
        } else {
          this.say(`Grandma Rose: "${TIPS[this.tip++ % TIPS.length]}"`, "hint");
        }
      }
    });

    /* Crates of fruit and vegetables along the right-hand wall, and a chalkboard */
    const fruit = ["#ff8f3f", "#7bbf4a", "#ffd23f", "#ff9a2e", "#e8483f", "#e8c45a"];
    for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) {
      const x = W - .55, z = -.2 + i * 1, y = .3 + k * .6;
      b.round(WOOD, .8, .5, .85, x, y, z, .05);
      for (let j = 0; j < 4; j++) b.ball(fruit[(i * 2 + k) % 6], .14, x - .15 + (j % 2) * .3, y + .32, z - .2 + Math.floor(j / 2) * .4);
    }
    solids.box(W - 1, W, -.7, 2.4);
    b.round(WOOD_DARK, 1.6, 1, .06, -1.2, 2.4, BACK + .05, .04).round("#2f4a3a", 1.45, .85, .08, -1.2, 2.4, BACK + .06, .03);
    for (let i = 0; i < 3; i++) b.box("#f3f3f3", .9 - i * .2, .04, .1, -1.3, 2.65 - i * .22, BACK + .1);
    scene.add(b.mesh());

    this.soft = new THREE.HemisphereLight("#fff8e8", "#7a6a4a", 1.8);
    this.sun = new THREE.DirectionalLight("#fff0d0", 1.5);
    this.sun.position.set(-3, 9, 7);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.normalBias = .03;
    Object.assign(this.sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
    this.lamp = new THREE.PointLight("#ffd08a", 6, 12, 1.2);
    this.lamp.position.set(0, 2.9, .5);
    scene.add(this.soft, this.sun, this.lamp);
    scene.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
    unseason(scene);
    this.say = () => {};
  }

  bind({ leave, say }) {
    this.say = say;
    this.things.push({ ...this.door, r: 1.6, label: () => "go outside", use: leave });
  }

  light(low, high, night) {
    this.scene.background.copy(this.day).lerp(this.nightSky, night);
    this.soft.intensity = 1.8 - night * .7;
    this.sun.intensity = 1.5 * (1 - night) + .25;
    this.lamp.intensity = 6 + night * 14;
  }

  view(camera, isla, dt) { roomView(camera, isla, dt, this.cam, 11.5, 2.5); }
}
