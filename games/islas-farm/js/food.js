/* Every kind of food, who eats it, and how it looks: as a picture, in a crate and in Isla's basket. */
import { THREE, Builder } from "./kit.js";

export const FOODS = [
  { id: "carrots", name: "carrots", eater: "horse", color: "#ff8f3f" },
  { id: "hay", name: "hay", eater: "cow", color: "#f0cd62" },
  { id: "cabbages", name: "cabbages", eater: "sheep", color: "#7bbf4a" },
  { id: "apples", name: "apples", eater: "pig", color: "#e8483f" },
  { id: "corn", name: "corn", eater: "chicken", color: "#ffd23f" },
  { id: "peas", name: "peas", eater: "duck", color: "#8fd35a" }
];
export const WATER = { id: "water", name: "water", color: "#5cc3ee" };
export const foodFor = kind => FOODS.find(f => f.eater === kind);
export const carried = id => FOODS.find(f => f.id === id) || (id === "water" ? WATER : null);

/* Little pictures drawn in code, centred in a 128 × 128 square. */
const DRAW = {
  carrots(c) {
    c.fillStyle = "#4ea63c";
    for (const a of [-.5, 0, .5]) { c.save(); c.translate(64, 34); c.rotate(a); c.beginPath(); c.ellipse(0, -14, 8, 20, 0, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = "#ff8f3f";
    c.beginPath(); c.moveTo(42, 38); c.quadraticCurveTo(64, 26, 86, 38); c.lineTo(66, 118); c.closePath(); c.fill();
    c.strokeStyle = "#d96a1e"; c.lineWidth = 4;
    for (const y of [56, 74, 92]) { c.beginPath(); c.moveTo(52 + (y - 56) * .2, y); c.lineTo(66, y + 3); c.stroke(); }
  },
  hay(c) {
    c.fillStyle = "#f0cd62"; round(c, 18, 34, 92, 64, 14); c.fill();
    c.strokeStyle = "#c99a2e"; c.lineWidth = 3;
    for (let y = 44; y < 94; y += 10) { c.beginPath(); c.moveTo(24, y); c.lineTo(104, y + 2); c.stroke(); }
    c.fillStyle = "#b5652e"; c.fillRect(40, 32, 9, 68); c.fillRect(79, 32, 9, 68);
  },
  cabbages(c) {
    c.fillStyle = "#5aa83a"; c.beginPath(); c.arc(64, 68, 44, 0, 7); c.fill();
    c.fillStyle = "#a5e07a"; c.beginPath(); c.arc(64, 72, 28, 0, 7); c.fill();
    c.strokeStyle = "#5aa83a"; c.lineWidth = 5;
    for (const a of [-1, 0, 1]) { c.beginPath(); c.arc(64 + a * 14, 72, 24, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  },
  apples(c) {
    c.fillStyle = "#e8483f"; c.beginPath(); c.arc(50, 74, 34, 0, 7); c.arc(78, 74, 34, 0, 7); c.fill();
    c.fillStyle = "#ff8a7a"; c.beginPath(); c.ellipse(46, 62, 8, 12, -.4, 0, 7); c.fill();
    c.strokeStyle = "#6d4a3a"; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 46); c.lineTo(68, 22); c.stroke();
    c.fillStyle = "#4ea63c"; c.beginPath(); c.ellipse(82, 28, 16, 8, -.5, 0, 7); c.fill();
  },
  corn(c) {
    c.fillStyle = "#6cc04a";
    c.beginPath(); c.moveTo(64, 120); c.quadraticCurveTo(22, 90, 40, 30); c.quadraticCurveTo(46, 86, 64, 104); c.fill();
    c.beginPath(); c.moveTo(64, 120); c.quadraticCurveTo(106, 90, 88, 30); c.quadraticCurveTo(82, 86, 64, 104); c.fill();
    c.fillStyle = "#ffd23f"; c.beginPath(); c.ellipse(64, 62, 22, 50, 0, 0, 7); c.fill();
    c.fillStyle = "#f0b020";
    for (let y = 24; y < 108; y += 12) for (const x of [54, 64, 74]) { c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill(); }
  },
  peas(c) {
    c.fillStyle = "#4ea63c"; c.beginPath(); c.ellipse(64, 66, 54, 26, -.35, 0, 7); c.fill();
    c.fillStyle = "#a5e07a";
    for (const t of [-1, 0, 1]) { c.beginPath(); c.arc(64 + t * 28, 66 - t * 10, 14, 0, 7); c.fill(); }
  },
  water(c) {
    c.fillStyle = "#5cc3ee";
    c.beginPath(); c.moveTo(64, 14); c.bezierCurveTo(98, 60, 104, 78, 98, 90); c.arc(64, 84, 36, .2, Math.PI - .2); c.bezierCurveTo(24, 78, 30, 60, 64, 14); c.fill();
    c.fillStyle = "#c9f0ff"; c.beginPath(); c.ellipse(50, 80, 8, 14, -.3, 0, 7); c.fill();
  },
  heart(c) {
    c.fillStyle = "#ff5f8a";
    c.beginPath(); c.moveTo(64, 112); c.bezierCurveTo(10, 72, 18, 20, 64, 42); c.bezierCurveTo(110, 20, 118, 72, 64, 112); c.fill();
  },
  sun(c) {
    c.strokeStyle = "#ffb52e"; c.lineWidth = 9; c.lineCap = "round";
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40); c.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); c.stroke(); }
    c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(64, 64, 30, 0, 7); c.fill();
  },
  moon(c) {
    c.fillStyle = "#ffd23f";
    c.beginPath(); c.arc(60, 66, 42, 0, 7); c.fill();
    c.globalCompositeOperation = "destination-out";
    c.beginPath(); c.arc(84, 50, 36, 0, 7); c.fill();
    c.globalCompositeOperation = "source-over";
    c.fillStyle = "#6a7fc8"; c.font = "800 30px sans-serif";
    c.fillText("z", 88, 98); c.font = "800 22px sans-serif"; c.fillText("z", 104, 78);
  },
  house(c) {
    c.fillStyle = "#c8402f"; c.beginPath(); c.moveTo(14, 64); c.lineTo(64, 18); c.lineTo(114, 64); c.closePath(); c.fill();
    c.fillStyle = "#f6d9a0"; c.fillRect(28, 60, 72, 52);
    c.fillStyle = "#7f5434"; round(c, 52, 76, 24, 36, 8); c.fill();
  },
  star(c) {
    c.fillStyle = "#ffd23f"; c.strokeStyle = "#e0a000"; c.lineWidth = 5; c.lineJoin = "round";
    c.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 54, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(64 + Math.cos(a) * r, 68 + Math.sin(a) * r); }
    c.closePath(); c.fill(); c.stroke();
  }
};
function round(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

const pictures = new Map();
export function picture(id) {
  if (pictures.has(id)) return pictures.get(id);
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  DRAW[id](cv.getContext("2d"));
  pictures.set(id, cv);
  return cv;
}

/* A thought bubble with a picture in it, for over an animal's head. */
const bubbles = new Map();
export function bubble(id) {
  if (bubbles.has(id)) return bubbles.get(id);
  const cv = document.createElement("canvas"), c = cv.getContext("2d");
  cv.width = cv.height = 128;
  c.fillStyle = "#ffffff"; c.strokeStyle = "#3b2a1c"; c.lineWidth = 5;
  c.beginPath(); c.arc(64, 56, 50, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.arc(52, 116, 8, 0, 7); c.fill(); c.stroke();
  c.drawImage(picture(id), 24, 16, 80, 80);
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map, depthWrite: false });
  bubbles.set(id, material);
  return material;
}

/* What each kind of food looks like piled up, centred on 0, 0 with its bottom at y. */
export function pile(b, id, x, y, z, spread = 1) {
  const s = spread;
  if (id === "carrots") for (let k = 0; k < 6; k++) b.cone("#ff8f3f", .1, .5, x - .35 * s + (k % 3) * .35 * s, y + .1, z - .2 + (k > 2 ? .4 : 0), { rx: Math.PI / 2, rz: (k - 2.5) * .2 }, 6).blob("#4ea63c", .09, x - .35 * s + (k % 3) * .35 * s, y + .1, z - .45 + (k > 2 ? .4 : 0));
  else if (id === "hay") b.round("#f0cd62", .9 * s, .4, .65, x, y + .2, z, .08).box("#c98f3a", .07, .42, .67, x - .22 * s, y + .2, z).box("#c98f3a", .07, .42, .67, x + .22 * s, y + .2, z);
  else if (id === "cabbages") for (let k = 0; k < 3; k++) b.blob("#5aa83a", .24, x - .32 * s + k * .32 * s, y + .2, z, { sy: .85 }).blob("#a5e07a", .15, x - .32 * s + k * .32 * s, y + .3, z);
  else if (id === "apples") for (let k = 0; k < 6; k++) b.ball("#e8483f", .15, x - .32 * s + (k % 3) * .32 * s, y + .14 + (k > 2 ? .08 : 0), z - .15 + (k > 2 ? .3 : 0));
  else if (id === "corn") for (let k = 0; k < 4; k++) b.ball("#ffd23f", .11, x - .3 * s + k * .2 * s, y + .14, z, { sz: 2.6, ry: (k - 1.5) * .25 }).cone("#6cc04a", .08, .22, x - .3 * s + k * .2 * s, y + .14, z - .32, { rx: -Math.PI / 2 }, 5);
  else if (id === "peas") for (let k = 0; k < 4; k++) b.ball("#4ea63c", .1, x - .3 * s + k * .2 * s, y + .12, z, { sz: 2.4, ry: (k - 1.5) * .4 }).ball("#a5e07a", .06, x - .3 * s + k * .2 * s, y + .19, z);
  return b;
}

/* What Isla carries in front of her: a basket of food or a bucket of water. */
export function basket(id) {
  const b = new Builder();
  if (id === "water") {
    b.rod("#b9bcc4", .22, .17, .38, 0, 0, 0, undefined, 12).rod("#5cc3ee", .2, .2, .02, 0, .17, 0, undefined, 12);
    b.add(new THREE.TorusGeometry(.21, .02, 5, 14, Math.PI), "#6d7480", 0, .19, 0);
  } else {
    b.round("#b5793f", .62, .26, .42, 0, 0, 0, .08).round("#d9a066", .66, .06, .46, 0, .13, 0, .03);
    pile(b, id, 0, .08, 0, .6);
  }
  return b.mesh(true, false);
}
