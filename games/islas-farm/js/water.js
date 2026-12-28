/* Moving water for the pond and the river: rolling ripples, sky reflections that grow towards the horizon,
   a glint of sun, foam along the banks, rain rings in wet weather and ice at the edges in winter. */
import { THREE } from "./kit.js";

export const WATER = {
  time: { value: 0 }, rain: { value: 0 }, freeze: { value: 0 },
  sky: { value: new THREE.Color("#9fd4f2") }, sun: { value: new THREE.Vector3(.4, .8, .3) }, glow: { value: 1 }, night: { value: 0 }
};

const vertex = `
  attribute float edge;
  varying vec3 vWorld;
  varying float vEdge;
  #include <fog_pars_vertex>
  void main() {
    vEdge = edge;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;

const fragment = `
  uniform float time, rain, freeze, glow, night, flow;
  uniform vec3 sky, sun, deep, shallow;
  varying vec3 vWorld;
  varying float vEdge;
  #include <common>
  #include <fog_pars_fragment>
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  /* The slope of a few overlapping waves, which bends the surface normal. */
  vec2 slope(vec2 p) {
    p.x -= time * flow;
    vec2 s = vec2(0.0);
    s += vec2(0.8, 0.6) * cos(dot(p, vec2(0.8, 0.6)) * 1.3 + time * 1.4) * 0.09;
    s += vec2(-0.5, 0.86) * cos(dot(p, vec2(-0.5, 0.86)) * 2.1 + time * 1.9) * 0.06;
    s += vec2(0.2, -0.98) * cos(dot(p, vec2(0.2, -0.98)) * 3.7 + time * 2.6) * 0.035;
    s += vec2(0.95, 0.3) * cos(dot(p, vec2(0.95, 0.3)) * 6.3 + time * 3.3) * 0.02;
    return s;
  }
  /* Rain rings: one drop per cell, each starting at its own moment. */
  vec2 drops(vec2 p) {
    vec2 s = vec2(0.0);
    for (int i = 0; i < 2; i++) {
      vec2 q = p * (i == 0 ? 0.9 : 1.6) + float(i) * 7.3, cell = floor(q), f = fract(q) - 0.5;
      float h = hash(cell), age = fract(time * 0.9 + h);
      vec2 c = vec2(hash(cell + 1.7), hash(cell + 3.1)) * 0.6 - 0.3;
      float d = length(f - c), ring = sin((d - age * 0.5) * 40.0) * smoothstep(0.05, 0.0, abs(d - age * 0.5)) * (1.0 - age);
      s += normalize(f - c + 1e-4) * ring * 0.35;
    }
    return s * rain;
  }
  void main() {
    vec2 s = slope(vWorld.xz) * (1.0 - freeze * 0.8) + drops(vWorld.xz);
    vec3 n = normalize(vec3(-s.x, 1.0, -s.y));
    vec3 v = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    vec3 body = mix(deep, shallow, smoothstep(0.3, 1.0, vEdge));
    vec3 col = mix(body, sky, 0.18 + fres * 0.62);
    vec3 l = normalize(sun);
    float glint = pow(max(dot(reflect(-l, n), v), 0.0), 90.0) * glow;
    col += vec3(1.0, 0.96, 0.85) * glint * 1.4;
    float foam = smoothstep(0.86, 1.0, vEdge + (hash(floor(vWorld.xz * 3.0)) - 0.5) * 0.12 + sin(time * 1.5 + vWorld.x) * 0.03);
    col = mix(col, vec3(0.95, 0.98, 1.0), foam * 0.55 * (1.0 - freeze));
    float ice = freeze * smoothstep(0.15, 0.75, vEdge + freeze * 0.35 + (hash(floor(vWorld.xz * 1.5)) - 0.5) * 0.15);
    col = mix(col, vec3(0.82, 0.9, 0.96) + fres * 0.1, ice);
    col *= 1.0 - night * 0.55;
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;

export function waterMaterial({ deep = "#1f6f96", shallow = "#5cc3ee", flow = 0 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { deep: { value: new THREE.Color(deep) }, shallow: { value: new THREE.Color(shallow) }, flow: { value: flow } }]),
    vertexShader: vertex,
    fragmentShader: fragment,
    fog: true
  });
}

/* ShaderMaterial copies uniforms, so the shared ones are linked back in after creation. */
export function shareWater(material) {
  Object.assign(material.uniforms, WATER);
  return material;
}

/* An oval of water: edge runs from 0 in the middle to 1 at the bank. */
export function pondGeometry() {
  const g = new THREE.CircleGeometry(1, 72, 0, Math.PI * 2), p = g.attributes.position, e = [];
  for (let i = 0; i < p.count; i++) e.push(Math.hypot(p.getX(i), p.getY(i)));
  g.setAttribute("edge", new THREE.Float32BufferAttribute(e, 1));
  return g;
}

/* A ribbon following a centre line z = line(x), with edge 1 on both banks. */
export function riverGeometry(x0, x1, line, half) {
  const p = [], e = [], index = [];
  const rows = Math.ceil((x1 - x0) / 1.5);
  for (let i = 0; i <= rows; i++) {
    const x = x0 + (x1 - x0) * i / rows, z = line(x), dz = (line(x + .5) - line(x - .5)), len = Math.hypot(1, dz), nx = -dz / len, nz = 1 / len;
    for (const k of [-1, -.5, 0, .5, 1]) { p.push(x + nx * half * k, 0, z + nz * half * k); e.push(Math.abs(k)); }
    if (i) for (let k = 0; k < 4; k++) {
      const a = (i - 1) * 5 + k, b = a + 5;
      index.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("edge", new THREE.Float32BufferAttribute(e, 1));
  g.setIndex(index);
  return g;
}
