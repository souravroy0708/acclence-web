// Small building kit: every model is made of simple solids with a colour, and joined into one mesh per material.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const C = { white: '#ffffff', pale: '#eef2fb', mist: '#d6deef', blue: '#aebddd', grey: '#8392b2', navy: '#2b3650', deep: '#1c2539', orange: '#e9692c', amber: '#ff9d52', red: '#e0361c', lamp: '#ffc98a', ice: '#cfe0ff' };

// Shared light levels. day: 0 = night, 1 = day
export const light = { uNight: { value: 0 }, uHot: { value: .35 } };
const patch = (m, body) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, light); s.fragmentShader = 'uniform float uNight,uHot;\n' + s.fragmentShader; body(s); }; return m; };
export const MAT = {
  // orange edges glow a little at night
  solid: patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0 }), s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=vColor.rgb*clamp((vColor.r-vColor.b*1.6)*1.6,0.,1.)*uNight*.62;'); }),
  // windows: dark by day, lit at night
  glass: patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .18, metalness: .1 }), s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=mix(vec3(.055,.085,.17),vec3(.02),uNight);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=vColor.rgb*uNight*1.5;'); }),
  // data and lamps: always bright, brighter at night
  hot: patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45 }), s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=vColor.rgb*uHot;'); }),
};

const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), col = new THREE.Color();
export class Kit {
  constructor() { this.parts = { solid: [], glass: [], hot: [] }; this.moves = []; }
  // a piece that moves. pivot: the point it turns and grows around. act(piece, seconds)
  part(pivot, act, build) { const q = new Kit(); build(q); this.moves.push({ pivot, act, q }); return this; }
  // at: [x, y, z], turn: [x, y, z] in radians
  add(geometry, color, at = [0, 0, 0], turn = [0, 0, 0], bucket = 'solid', size = 1) {
    let g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
    g.morphAttributes = {}; g.clearGroups();
    g.applyMatrix4(M.compose(V.set(...at), Q.setFromEuler(E.set(...turn)), Array.isArray(size) ? S.set(...size) : S.setScalar(size)));
    col.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.parts[bucket].push(g); return this;
  }
  // a box that stands on y
  box(w, h, d, color, x = 0, y = 0, z = 0, o = {}) { return this.add(Math.min(w, h, d) < .13 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, Math.min(o.r ?? .05, w / 2.01, h / 2.01, d / 2.01)), color, [x, y + h / 2, z], o.turn, o.in); }
  tube(r1, r2, h, color, x = 0, y = 0, z = 0, o = {}) { return this.add(new THREE.CylinderGeometry(r1, r2, h, o.n ?? 36), color, [x, y + h / 2, z], o.turn, o.in); }
  ball(r, color, x, y, z, o = {}) { return this.add(new THREE.SphereGeometry(r, o.n ?? 28, 18), color, [x, y, z], o.turn, o.in, o.size); }
  ring(r, t, color, x, y, z, o = {}) { return this.add(new THREE.TorusGeometry(r, t, 12, o.n ?? 56), color, [x, y, z], o.turn ?? [Math.PI / 2, 0, 0], o.in); }
  // a flat plate with round corners, lying down
  plate(w, d, h, r, color, x = 0, y = 0, z = 0, o = {}) {
    const s = new THREE.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
    const v = Math.min(.05, h / 3); return this.add(new THREE.ExtrudeGeometry(s, { depth: h - v * 2, bevelThickness: v, bevelSize: v, bevelSegments: 3, curveSegments: 14 }), color, [x, y + h - v, z], [Math.PI / 2, 0, 0], o.in);
  }
  shape(points, depth, color, at, turn, o = {}) { const s = new THREE.Shape(points.map(p => new THREE.Vector2(...p))); return this.add(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: o.bevel !== 0, bevelThickness: o.bevel ?? .04, bevelSize: o.bevel ?? .04, bevelSegments: 2 }), color, at, turn, o.in); }
  // one geometry, for things that are drawn many times
  geometry(bucket = 'solid') { return mergeGeometries(this.parts[bucket]); }
  mesh() {
    const g = new THREE.Group();
    for (const [k, list] of Object.entries(this.parts)) if (list.length) { const m = new THREE.Mesh(mergeGeometries(list), MAT[k]); m.castShadow = m.receiveShadow = true; g.add(m); list.forEach(x => x.dispose()); }
    g.userData.acts = this.moves.map(({ pivot, act, q }) => { const o = new THREE.Group(), i = q.mesh(), p = new THREE.Vector3(...pivot); i.position.copy(p).negate(); o.add(i); o.position.copy(p); o.userData.part = true; g.add(o); return { o, p, act }; });
    return g;
  }
}
// moves the pieces of a model
export const live = (g, t) => g.userData.acts?.forEach(a => { a.o.position.copy(a.p); a.act(a.o, t); });
export const grow = (o, k) => o.scale.setScalar(Math.max(.0001, k));

// An icon of the website as a rounded three-dimensional line
export const iconTube = (kit, svg, color, accent, at = [0, 0, 0], size = 1, thick = .085) => {
  const box = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); box.setAttribute('viewBox', '0 0 24 24'); box.style.cssText = 'position:absolute;width:24px;height:24px;visibility:hidden'; box.innerHTML = svg; document.body.append(box);
  [...box.children].forEach((n, k) => {
    const all = n.getTotalLength(), count = Math.max(8, Math.round(all / .22)), runs = [[]]; let last;
    for (let i = 0; i <= count; i++) { const q = n.getPointAtLength(all * i / count), p = new THREE.Vector3((q.x - 12) / 12 * size + at[0], (12 - q.y) / 12 * size + at[1], at[2]); if (last && p.distanceTo(last) > size * .055) runs.push([]); runs.at(-1).push(p); last = p; }
    runs.forEach(r => {
      if (r.length === 1) { kit.ball(thick * size * 1.25, color, ...r[0].toArray()); return; }
      if (r.length < 2) return;
      const closed = r.length > 6 && r[0].distanceTo(r.at(-1)) < size * .03, mid = r[Math.floor(r.length / 2)], c = mid.x - at[0] > size * .28 ? accent : color;
      kit.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(r, closed, 'catmullrom', .2), r.length * 2, thick * size, 12, closed), c);
      if (!closed) [r[0], r.at(-1)].forEach(p => kit.ball(thick * size, c, p.x, p.y, p.z, { n: 14 }));
    });
  });
  box.remove();
};
