/* Optional glTF models. models/models.json says which files replace which built-in models.
   Anything missing, broken or switched off falls back to the hand-built models, so the farm always works.
   Add ?models=off to the address to compare with the built-in look. */
import { THREE } from "./kit.js";
import { GLTFAsset } from "./gltf.js";

const BASE = "models/", TIMEOUT = 20000;

/* Which clip to use when a model doesn't have the one asked for. */
const FALLBACK = { run: "walk", carry: "walk", carryIdle: "idle", jump: "idle", eat: "idle", sleep: "idle", happy: "idle", swim: "walk", walk: "idle" };

/* Plays a model's animations by simple names (idle, walk, run...) and cross-fades between them. */
export class Rig {
  constructor(object, clips, names = {}) {
    this.mixer = clips.length ? new THREE.AnimationMixer(object) : null;
    this.actions = {};
    const byName = new Map(clips.map(c => [c.name.toLowerCase(), c]));
    const find = want => {
      const mapped = names[want];
      if (mapped) return byName.get(String(mapped).toLowerCase()) || null;
      return byName.get(want.toLowerCase()) || clips.find(c => c.name.toLowerCase().includes(want.toLowerCase())) || null;
    };
    for (const want of ["idle", "walk", "run", "jump", "carry", "carryIdle", "eat", "sleep", "happy", "swim"]) {
      const clip = find(want);
      if (clip && this.mixer) this.actions[want] = this.mixer.clipAction(clip);
    }
    if (this.actions.jump) { this.actions.jump.setLoop(THREE.LoopOnce); this.actions.jump.clampWhenFinished = true; }
    this.current = null;
  }

  has(name) { return !!this.actions[name]; }

  resolve(name) {
    for (let n = name, hops = 0; n && hops < 4; n = FALLBACK[n], hops++) if (this.actions[n]) return n;
    return Object.keys(this.actions)[0] || null;
  }

  play(name, timeScale = 1, fade = .25) {
    const use = this.resolve(name);
    if (!use) return;
    const next = this.actions[use];
    next.setEffectiveTimeScale(timeScale);
    if (this.current === use) return;
    const prev = this.actions[this.current];
    next.reset().setEffectiveWeight(1).play();
    if (prev) prev.crossFadeTo(next, fade, false);
    this.current = use;
  }

  update(dt) { this.mixer?.update(dt); }
}

/* Wraps the glTF scene so it stands on the ground, faces +z, and is the size asked for. */
function fit(scene, cfg) {
  const holder = new THREE.Group(), inner = new THREE.Group();
  inner.add(scene);
  holder.add(inner);
  inner.rotation.y = cfg.turn || 0;
  holder.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner), size = box.getSize(new THREE.Vector3());
  let s = cfg.scale || 1;
  if (cfg.height && size.y > 0) s = cfg.height / size.y;
  inner.scale.setScalar(s);
  const centre = box.getCenter(new THREE.Vector3());
  /* Feet on the ground and centred, unless the manifest says otherwise. */
  inner.position.set(cfg.centre === false ? 0 : -centre.x * s, -box.min.y * s, cfg.centre === false ? 0 : -centre.z * s);
  if (cfg.offset) inner.position.add(new THREE.Vector3(...cfg.offset));
  holder.traverse(o => { if (o.isMesh) { o.castShadow = cfg.shadows !== false; o.receiveShadow = true; } });
  return holder;
}

class Model {
  constructor(asset, cfg) { this.asset = asset; this.cfg = cfg; }
  /* A new copy, its animation rig, and a named bone to hold things with (if asked for). */
  create() {
    const { scene, animations } = this.asset.create(), object = fit(scene, this.cfg);
    const rig = new Rig(scene, animations, this.cfg.clips);
    const hand = this.cfg.hand ? scene.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(this.cfg.hand)) : null;
    return { object, rig, hand };
  }
}

const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(`${what} took too long`)), ms))]);

export class Models {
  constructor() { this.isla = null; this.animals = {}; this.props = []; this.report = []; }

  /* A named animal's own model first (such as "Star"), then the model for its kind. */
  animal(kind, name) { return this.animals[name] || this.animals[kind] || null; }

  /* Static props such as a tractor or a hay cart, with an optional round collider. */
  placeProps(scene, solids) {
    for (const p of this.props) {
      const { object } = p.model.create();
      object.position.set(p.x || 0, p.y || 0, p.z || 0);
      object.rotation.y = p.rotate || 0;
      scene.add(object);
      if (p.solid) solids.round(p.x || 0, p.z || 0, p.solid);
    }
  }
}

export async function loadModels() {
  const models = new Models();
  if (new URLSearchParams(location.search).get("models") === "off") return models;
  let manifest;
  try {
    const res = await fetch(BASE + "models.json", { cache: "no-cache" });
    if (!res.ok) return models;
    manifest = await res.json();
  } catch { return models; }

  /* Each file is downloaded once, however many animals use it. */
  const files = new Map();
  const get = cfg => {
    if (!cfg || cfg.enabled === false || !cfg.file) return null;
    if (!files.has(cfg.file)) files.set(cfg.file, withTimeout(GLTFAsset.load(BASE + cfg.file), TIMEOUT, cfg.file));
    return files.get(cfg.file).then(asset => new Model(asset, cfg)).catch(e => {
      console.warn(`Isla's Farm models: ${cfg.file} not used, keeping the built-in model.`, e);
      models.report.push(`${cfg.file}: ${e.message}`);
      return null;
    });
  };

  const jobs = [];
  if (manifest.isla) jobs.push(get(manifest.isla).then(m => { models.isla = m; }));
  for (const [key, cfg] of Object.entries(manifest.animals || {})) jobs.push(get(cfg).then(m => { if (m) models.animals[key] = m; }));
  for (const p of manifest.props || []) jobs.push(get(p).then(m => { if (m) models.props.push({ ...p, model: m }); }));
  await Promise.all(jobs);
  const used = [models.isla && "Isla", ...Object.keys(models.animals), models.props.length && `${models.props.length} props`].filter(Boolean);
  if (used.length) console.info(`Isla's Farm models: using glTF for ${used.join(", ")}.`);
  return models;
}
