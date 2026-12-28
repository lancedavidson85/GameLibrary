/* A small glTF 2.0 loader for Isla's Farm (.glb and .gltf).
   It reads the file once, then create() builds a fresh copy that shares geometry, materials and textures,
   so twenty chickens cost one download and one set of GPU buffers.
   Supports: meshes, node hierarchy, PBR materials and textures, vertex colours, skins and animations
   (translation, rotation, scale), KHR_materials_unlit, KHR_texture_transform (offset/scale/rotation).
   Not supported (ignored safely): morph targets, Draco/Meshopt compression, KTX2 textures, cameras, lights. */
import { THREE } from "./kit.js";

const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };
const ARRAY = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const WRAP = { 33071: THREE.ClampToEdgeWrapping, 33648: THREE.MirroredRepeatWrapping, 10497: THREE.RepeatWrapping };
const FILTER = {
  9728: THREE.NearestFilter, 9729: THREE.LinearFilter, 9984: THREE.NearestMipmapNearestFilter,
  9985: THREE.LinearMipmapNearestFilter, 9986: THREE.NearestMipmapLinearFilter, 9987: THREE.LinearMipmapLinearFilter
};
const ATTRIBUTE = { POSITION: "position", NORMAL: "normal", TANGENT: "tangent", TEXCOORD_0: "uv", TEXCOORD_1: "uv1", COLOR_0: "color", JOINTS_0: "skinIndex", WEIGHTS_0: "skinWeight" };
const NEEDS_FLOAT = new Set(["position", "normal", "tangent"]);
const SUPPORTED_REQUIRED = new Set(["KHR_materials_unlit", "KHR_texture_transform"]);

/* Integers stored as normalised values are turned back into 0 to 1 (or -1 to 1). */
function denormalise(arr) {
  const out = new Float32Array(arr.length);
  const div = arr instanceof Uint8Array ? 255 : arr instanceof Uint16Array ? 65535 : arr instanceof Int8Array ? 127 : arr instanceof Int16Array ? 32767 : 1;
  for (let i = 0; i < arr.length; i++) out[i] = Math.max(arr[i] / div, -1);
  return out;
}

export class GLTFAsset {
  constructor(json, buffers, base) {
    this.json = json; this.buffers = buffers; this.base = base;
    this.accessorCache = new Map(); this.textureCache = new Map(); this.materialCache = new Map(); this.meshCache = new Map();
    for (const ext of json.extensionsRequired || []) {
      if (!SUPPORTED_REQUIRED.has(ext)) throw new Error(`glTF needs ${ext}, which this loader does not support. Export without compression.`);
    }
  }

  static async load(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    const data = await res.arrayBuffer(), base = url.slice(0, url.lastIndexOf("/") + 1);
    let json, bin = null;
    const head = new DataView(data, 0, Math.min(12, data.byteLength));
    if (data.byteLength >= 12 && head.getUint32(0, true) === 0x46546C67) {
      /* Binary .glb: a 12-byte header, then a JSON chunk and an optional BIN chunk. */
      let at = 12;
      while (at < data.byteLength) {
        const dv = new DataView(data, at, 8), len = dv.getUint32(0, true), type = dv.getUint32(4, true);
        const chunk = data.slice(at + 8, at + 8 + len);
        if (type === 0x4E4F534A) json = JSON.parse(new TextDecoder().decode(chunk));
        else if (type === 0x004E4942) bin = chunk;
        at += 8 + len;
      }
    } else json = JSON.parse(new TextDecoder().decode(data));
    if (!json) throw new Error(`${url}: no glTF JSON found`);
    const buffers = await Promise.all((json.buffers || []).map((b, i) => {
      if (b.uri === undefined) return i === 0 && bin ? bin : Promise.reject(new Error("missing GLB binary chunk"));
      return fetch(new URL(b.uri, new URL(base, location.href)).href).then(r => r.arrayBuffer());
    }));
    const asset = new GLTFAsset(json, buffers, base);
    await asset.loadTextures();
    asset.clips = asset.buildClips();
    return asset;
  }

  /* ---------- raw data ---------- */
  view(index) {
    const v = this.json.bufferViews[index];
    return { buffer: this.buffers[v.buffer], offset: v.byteOffset || 0, length: v.byteLength, stride: v.byteStride || 0 };
  }

  accessor(index) {
    if (this.accessorCache.has(index)) return this.accessorCache.get(index);
    const a = this.json.accessors[index], Type = ARRAY[a.componentType], size = SIZE[a.type], n = a.count * size;
    let arr;
    if (a.bufferView === undefined) arr = new Type(n);
    else {
      const v = this.view(a.bufferView), offset = v.offset + (a.byteOffset || 0), elem = Type.BYTES_PER_ELEMENT * size;
      if (!v.stride || v.stride === elem) arr = new Type(v.buffer.slice(offset, offset + n * Type.BYTES_PER_ELEMENT));
      else {
        /* Interleaved data: copy each element out into a packed array. */
        arr = new Type(n);
        const src = new Uint8Array(v.buffer), dst = new Uint8Array(arr.buffer);
        for (let i = 0; i < a.count; i++) dst.set(src.subarray(offset + i * v.stride, offset + i * v.stride + elem), i * elem);
      }
    }
    if (a.sparse) {
      const s = a.sparse, iv = this.view(s.indices.bufferView), vv = this.view(s.values.bufferView);
      const idx = new ARRAY[s.indices.componentType](iv.buffer, iv.offset + (s.indices.byteOffset || 0), s.count);
      const val = new Type(vv.buffer.slice(vv.offset + (s.values.byteOffset || 0), vv.offset + (s.values.byteOffset || 0) + s.count * size * Type.BYTES_PER_ELEMENT));
      for (let i = 0; i < s.count; i++) for (let k = 0; k < size; k++) arr[idx[i] * size + k] = val[i * size + k];
    }
    const out = { array: arr, size, normalized: !!a.normalized, count: a.count };
    this.accessorCache.set(index, out);
    return out;
  }

  floats(index) {
    const a = this.accessor(index);
    return a.array instanceof Float32Array ? a.array : a.normalized ? denormalise(a.array) : Float32Array.from(a.array);
  }

  /* ---------- textures and materials ---------- */
  async loadTextures() {
    const { images = [], textures = [], samplers = [] } = this.json;
    const bitmaps = await Promise.all(images.map(async img => {
      try {
        let blob;
        if (img.bufferView !== undefined) {
          const v = this.view(img.bufferView);
          blob = new Blob([new Uint8Array(v.buffer, v.offset, v.length)], { type: img.mimeType || "image/png" });
        } else blob = await (await fetch(new URL(img.uri, new URL(this.base, location.href)).href)).blob();
        return await createImageBitmap(blob, { imageOrientation: "none", premultiplyAlpha: "none", colorSpaceConversion: "none" });
      } catch (e) { console.warn("Isla's Farm models: an image would not load", e); return null; }
    }));
    textures.forEach((t, i) => {
      const bmp = bitmaps[t.source];
      if (!bmp) return;
      const tex = new THREE.Texture(bmp), s = samplers[t.sampler] || {};
      tex.flipY = false;
      tex.wrapS = WRAP[s.wrapS] ?? THREE.RepeatWrapping;
      tex.wrapT = WRAP[s.wrapT] ?? THREE.RepeatWrapping;
      tex.magFilter = FILTER[s.magFilter] ?? THREE.LinearFilter;
      tex.minFilter = FILTER[s.minFilter] ?? THREE.LinearMipmapLinearFilter;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      this.textureCache.set(i, tex);
    });
  }

  texture(info, srgb) {
    if (!info || !this.textureCache.has(info.index)) return null;
    let tex = this.textureCache.get(info.index);
    const tt = info.extensions?.KHR_texture_transform;
    if (tt || info.texCoord || srgb) {
      tex = tex.clone();
      if (tt) {
        if (tt.offset) tex.offset.fromArray(tt.offset);
        if (tt.scale) tex.repeat.fromArray(tt.scale);
        if (tt.rotation) tex.rotation = tt.rotation;
        tex.matrixAutoUpdate = true;
      }
      tex.channel = (tt?.texCoord ?? info.texCoord) || 0;
      tex.needsUpdate = true;
    }
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  material(index, { vertexColors, skinned, noTangents }) {
    const key = `${index}|${vertexColors}|${noTangents}`;
    if (this.materialCache.has(key)) return this.materialCache.get(key);
    const m = index === undefined ? {} : this.json.materials[index], pbr = m.pbrMetallicRoughness || {};
    const unlit = !!m.extensions?.KHR_materials_unlit;
    const mat = unlit ? new THREE.MeshBasicMaterial() : new THREE.MeshStandardMaterial();
    const f = pbr.baseColorFactor || [1, 1, 1, 1];
    mat.color.setRGB(f[0], f[1], f[2]);
    mat.opacity = f[3];
    mat.map = this.texture(pbr.baseColorTexture, true);
    if (!unlit) {
      mat.metalness = pbr.metallicFactor ?? 1;
      mat.roughness = pbr.roughnessFactor ?? 1;
      const mr = this.texture(pbr.metallicRoughnessTexture);
      mat.metalnessMap = mat.roughnessMap = mr;
      mat.normalMap = this.texture(m.normalTexture);
      if (mat.normalMap) {
        const s = m.normalTexture.scale ?? 1;
        mat.normalScale.set(s, noTangents ? -s : s);
      }
      mat.aoMap = this.texture(m.occlusionTexture);
      if (mat.aoMap) mat.aoMapIntensity = m.occlusionTexture.strength ?? 1;
      if (m.emissiveFactor) mat.emissive.setRGB(...m.emissiveFactor);
      mat.emissiveMap = this.texture(m.emissiveTexture, true);
      if (mat.emissiveMap && !m.emissiveFactor) mat.emissive.setRGB(1, 1, 1);
      /* Farm lighting is soft and there is no environment map, so fully metal parts would look black. */
      if (mat.metalness > .6 && !mr) mat.metalness = .6;
    }
    if (m.alphaMode === "BLEND") { mat.transparent = true; mat.depthWrite = false; }
    else if (m.alphaMode === "MASK") mat.alphaTest = m.alphaCutoff ?? .5;
    mat.side = m.doubleSided ? THREE.DoubleSide : THREE.FrontSide;
    mat.vertexColors = vertexColors;
    mat.name = m.name || "";
    this.materialCache.set(key, mat);
    return mat;
  }

  /* ---------- meshes ---------- */
  primitives(meshIndex) {
    if (this.meshCache.has(meshIndex)) return this.meshCache.get(meshIndex);
    const mesh = this.json.meshes[meshIndex], out = [];
    for (const p of mesh.primitives) {
      const mode = p.mode ?? 4;
      if (mode !== 4 && mode !== 1 && mode !== 0) { console.warn("Isla's Farm models: skipping strip/fan primitive"); continue; }
      const g = new THREE.BufferGeometry();
      for (const [name, idx] of Object.entries(p.attributes)) {
        const key = ATTRIBUTE[name];
        if (!key) continue;
        const a = this.accessor(idx);
        let attr;
        if (key === "skinIndex") attr = new THREE.BufferAttribute(a.array instanceof Float32Array ? a.array : Uint16Array.from(a.array), 4);
        else if (NEEDS_FLOAT.has(key) || key === "skinWeight") attr = new THREE.BufferAttribute(this.floats(idx), a.size);
        else attr = new THREE.BufferAttribute(a.array, a.size, a.normalized);
        g.setAttribute(key, attr);
      }
      if (p.indices !== undefined) {
        const a = this.accessor(p.indices);
        g.setIndex(new THREE.BufferAttribute(a.array instanceof Uint8Array ? Uint16Array.from(a.array) : a.array, 1));
      }
      if (!g.attributes.normal && mode === 4) g.computeVertexNormals();
      g.computeBoundingBox(); g.computeBoundingSphere();
      const material = this.material(p.material, { vertexColors: !!g.attributes.color, noTangents: !g.attributes.tangent });
      out.push({ geometry: g, material, mode, skinned: !!g.attributes.skinIndex });
    }
    this.meshCache.set(meshIndex, out);
    return out;
  }

  /* ---------- animations ---------- */
  nodeName(i) {
    if (!this.names) {
      const used = new Set();
      this.names = (this.json.nodes || []).map((n, k) => {
        let name = THREE.PropertyBinding.sanitizeNodeName(n.name || `node_${k}`) || `node_${k}`, s = name, j = 1;
        while (used.has(s)) s = `${name}_${j++}`;
        used.add(s);
        return s;
      });
    }
    return this.names[i];
  }

  buildClips() {
    return (this.json.animations || []).map((anim, ai) => {
      const tracks = [];
      for (const ch of anim.channels) {
        const path = ch.target.path, node = ch.target.node;
        if (node === undefined || path === "weights") continue;
        const s = anim.samplers[ch.sampler], times = this.floats(s.input);
        let values = this.floats(s.output);
        const size = path === "rotation" ? 4 : 3;
        if (s.interpolation === "CUBICSPLINE") {
          /* Keep the value of each in-tangent/value/out-tangent triple and play it back linearly. */
          const v = new Float32Array(times.length * size);
          for (let i = 0; i < times.length; i++) for (let k = 0; k < size; k++) v[i * size + k] = values[(i * 3 + 1) * size + k];
          values = v;
        }
        const Track = path === "rotation" ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack;
        const prop = path === "translation" ? "position" : path === "rotation" ? "quaternion" : "scale";
        const track = new Track(`${this.nodeName(node)}.${prop}`, Array.from(times), Array.from(values),
          s.interpolation === "STEP" ? THREE.InterpolateDiscrete : THREE.InterpolateLinear);
        tracks.push(track);
      }
      return new THREE.AnimationClip(anim.name || `animation_${ai}`, -1, tracks);
    });
  }

  /* ---------- a fresh copy of the scene ---------- */
  create() {
    const json = this.json, nodes = json.nodes || [], joints = new Set();
    for (const skin of json.skins || []) skin.joints.forEach(j => joints.add(j));
    const objects = nodes.map((n, i) => {
      const o = joints.has(i) ? new THREE.Bone() : new THREE.Group();
      o.name = this.nodeName(i);
      if (n.matrix) new THREE.Matrix4().fromArray(n.matrix).decompose(o.position, o.quaternion, o.scale);
      else {
        if (n.translation) o.position.fromArray(n.translation);
        if (n.rotation) o.quaternion.fromArray(n.rotation);
        if (n.scale) o.scale.fromArray(n.scale);
      }
      return o;
    });
    const skinnedMeshes = [];
    nodes.forEach((n, i) => {
      for (const c of n.children || []) objects[i].add(objects[c]);
      if (n.mesh === undefined) return;
      for (const p of this.primitives(n.mesh)) {
        let m;
        if (p.mode === 1) m = new THREE.LineSegments(p.geometry, new THREE.LineBasicMaterial({ color: p.material.color }));
        else if (p.mode === 0) m = new THREE.Points(p.geometry, new THREE.PointsMaterial({ color: p.material.color, size: .05 }));
        else if (p.skinned && n.skin !== undefined) { m = new THREE.SkinnedMesh(p.geometry, p.material); skinnedMeshes.push([m, n.skin]); }
        else m = new THREE.Mesh(p.geometry, p.material);
        m.castShadow = true; m.receiveShadow = true;
        if (m.isSkinnedMesh) m.frustumCulled = false; /* bounds don't follow the bones */
        objects[i].add(m);
      }
    });
    const root = new THREE.Group(), sceneDef = (json.scenes || [])[json.scene ?? 0];
    const top = sceneDef ? sceneDef.nodes : nodes.map((_, i) => i).filter(i => !nodes.some(n => (n.children || []).includes(i)));
    for (const i of top) root.add(objects[i]);
    root.updateMatrixWorld(true);
    for (const [mesh, skinIndex] of skinnedMeshes) {
      const skin = json.skins[skinIndex], bones = skin.joints.map(j => objects[j]);
      let inverses;
      if (skin.inverseBindMatrices !== undefined) {
        const m = this.floats(skin.inverseBindMatrices);
        inverses = bones.map((_, k) => new THREE.Matrix4().fromArray(m, k * 16));
      }
      mesh.bind(new THREE.Skeleton(bones, inverses), mesh.matrixWorld);
    }
    return { scene: root, animations: this.clips };
  }
}
