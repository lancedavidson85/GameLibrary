/* Chores: feed crates at the store, water troughs in the fields, and what Isla is carrying. */
import { THREE, Builder } from "./kit.js";
import { CRATES, TROUGHS, PUMP } from "./layout.js";
import { FOODS, carried, picture, pile, basket } from "./food.js";

const $ = id => document.getElementById(id);
const WOOD = "#a9744a", WOOD_DARK = "#7f5434", STONE = "#b9bcc4";

/* One picture with a name tag for every crate, drawn on the front of the crates in one go. */
function tags(scene) {
  const cv = document.createElement("canvas"), c = cv.getContext("2d"), W = 256, H = 96;
  cv.width = W;
  cv.height = H * FOODS.length;
  FOODS.forEach((f, i) => {
    c.fillStyle = "#fff3cf";
    c.fillRect(0, i * H, W, H);
    c.drawImage(picture(f.id), 6, i * H + 6, 84, 84);
    c.fillStyle = "#5a3820";
    c.font = "800 40px ui-rounded, 'Arial Rounded MT Bold', 'Trebuchet MS', sans-serif";
    c.textBaseline = "middle";
    c.fillText(f.name[0].toUpperCase() + f.name.slice(1), 96, i * H + 50, 152);
  });
  const p = [], n = [], uv = [], index = [];
  FOODS.forEach((f, i) => {
    const { x, z } = CRATES[i], fx = x + .62, w = .62, top = 1 - i / FOODS.length, bottom = 1 - (i + 1) / FOODS.length, k = p.length / 3;
    p.push(fx, .2, z + w, fx, .2, z - w, fx, .66, z - w, fx, .66, z + w);
    for (let v = 0; v < 4; v++) n.push(1, 0, 0);
    uv.push(0, bottom, 1, bottom, 1, top, 0, top);
    index.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map })));
}

export class Chores {
  constructor(scene, world, isla) {
    this.world = world;
    this.isla = isla;
    this.carry = null;
    this.held = new Map();
    const b = new Builder();

    FOODS.forEach((f, i) => {
      const { x, z } = CRATES[i];
      b.at(x, 0, z, Math.PI / 2);
      b.round(WOOD, 1.5, .8, 1.2, 0, .4, 0, .06).round(WOOD_DARK, 1.6, .12, 1.3, 0, .78, 0, .05);
      pile(b, f.id, 0, .8, 0);
      b.at();
      world.solids.box(x - .6, x + .6, z - .75, z + .75);
      world.things.push({
        x, z, r: 1.8,
        label: () => this.carry === f.id ? `put the ${f.name} back` : `pick up some ${f.name}`,
        use: () => {
          if (this.carry === f.id) { this.set(null); return; }
          this.set(f.id);
          world.say(`Got the ${f.name}! Off to the ${f.eater === "sheep" ? "sheep" : f.eater + "s"}.`, "hint");
        }
      });
    });
    tags(scene);

    /* Troughs: stone, with water that shows once filled. */
    const water = new THREE.BoxGeometry(2, .08, .62), blue = new THREE.MeshLambertMaterial({ color: "#5cc3ee", emissive: "#12506e", emissiveIntensity: .3 });
    this.troughs = TROUGHS.map(t => {
      b.round(STONE, 2.4, .7, 1, t.x, .35, t.z, .12).round("#8f939c", 2.06, .1, .68, t.x, .66, t.z, .04);
      world.solids.box(t.x - 1.2, t.x + 1.2, t.z - .5, t.z + .5);
      const top = new THREE.Mesh(water, blue);
      top.position.set(t.x, .64, t.z);
      top.visible = false;
      scene.add(top);
      const trough = { ...t, full: false, top };
      world.things.push({
        x: t.x, z: t.z, r: 2,
        label: () => !trough.full && this.carry === "water" ? "fill the trough" : "",
        use: () => {
          trough.full = top.visible = true;
          if (this.troughs.every(x => x.full)) { this.set(null); world.say("Every trough is full!", "cheer"); }
        }
      });
      return trough;
    });
    scene.add(b.mesh());

    /* The pump fills Isla's bucket. */
    const pump = world.things.find(t => t.id === "pump"), work = pump.use;
    pump.label = () => this.troughs.every(t => t.full) ? "pump some water" : "fill your bucket with water";
    pump.use = () => {
      work();
      if (!this.troughs.every(t => t.full)) this.set("water");
    };
  }

  get pumpSpot() { return { x: PUMP.x, z: PUMP.z, high: 3 }; }

  /* A new day: empty troughs and empty hands. */
  reset(full = []) {
    this.troughs.forEach((t, i) => { t.full = t.top.visible = !!full[i]; });
    this.set(null);
  }

  set(id) {
    this.carry = id;
    if (id && !this.held.has(id)) this.held.set(id, basket(id));
    this.isla.hold(id ? this.held.get(id) : null);
    const what = carried(id);
    $("carry").hidden = !what;
    if (!what) return;
    $("carryImg").src = picture(id).toDataURL();
    $("carry").title = `Carrying ${what.name}`;
    $("carry").setAttribute("aria-label", `Carrying ${what.name}`);
  }
}
