// Thousands of small cubes that flow from one shape into another: into the Acclence logo, out of it, and from stop to stop.
// The graphics card moves them. A shape is a list of places and colours; only two shapes are in use at a time.
import * as THREE from 'three';
import { C } from './kit.js';
import { seeded } from './engine.js';

const VERT = `
attribute vec4 aA,aB;attribute vec3 aR;
uniform mat4 uMA,uMB;uniform float uK,uLag,uLift,uSwirl,uT,uSize,uSA,uSB,uOut;uniform vec3 uTone[4];uniform vec3 uEnd;
varying vec3 vN,vC;varying float vD,vHot;
mat3 spin(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.y*c.z,c.y*s.z,-s.y,s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y,c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y);}
vec3 tone(float n){return n<.5?uTone[0]:n<1.5?uTone[1]:n<2.5?uTone[2]:uTone[3];}
void main(){
  float k=clamp(uK*(1.+uLag)-aR.x*uLag,0.,1.);k=k*k*(3.-2.*k);float fly=sin(k*3.14159);
  vec3 a=(uMA*vec4(aA.xyz,1.)).xyz,b=(uMB*vec4(aB.xyz,1.)).xyz,p=mix(a,b,k);
  p+=uEnd*fly*(.7+.6*aR.y);p.y+=uLift*fly*(.8+.4*aR.z);
  float q=aR.y*43.+k*5.5+uT*.7;p+=vec3(cos(q),sin(q*1.27+aR.x*9.),sin(q))*uSwirl*fly*(.25+aR.z);
  p+=vec3(sin(uT*1.9+aR.x*50.),cos(uT*1.6+aR.y*50.),0.)*.012;
  float size=uSize*mix(uSA,uSB,k)*(1.+fly*.55*aR.y)*(.72+.56*aR.z)*uOut;
  vec3 turn=aR*fly*9.;mat3 m=mat3(uMB)*(1./max(.001,length(uMB[0].xyz)))*spin(turn);
  vN=normalize(m*normal);vC=mix(tone(aA.w),tone(aB.w),smoothstep(.42,.58,k));vHot=fly;
  vec4 v=viewMatrix*vec4(p+m*position*size,1.);vD=-v.z;gl_Position=projectionMatrix*v;
}`;
const FRAG = `
uniform vec3 uFog;uniform vec2 uFar;uniform float uNight,uFlash;varying vec3 vN,vC;varying float vD,vHot;
void main(){
  vec3 n=normalize(vN);float l=max(0.,dot(n,normalize(vec3(-.42,.78,.5))));float sky=.5+.5*n.y;
  vec3 c=vC*mix(.5+.34*sky+.62*l,.62+.3*sky+.34*l,uNight);c+=vC*(mix(.08,.5,uNight)+vHot*mix(.16,.55,uNight))+uFlash*vec3(1.,.72,.42)*(.25+vC);
  c=mix(c,uFog,clamp((vD-uFar.x)/(uFar.y-uFar.x),0.,1.));gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// even places on the surface of a model. tone: which colour
export const onSurface = (meshes, n, R) => {
  const tri = [], a = new THREE.Vector3(), b = a.clone(), c = a.clone(), q = a.clone(); let all = 0;
  meshes.forEach(({ geometry: g, tone }) => { const P = g.attributes.position; for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); const s = q.crossVectors(b.clone().sub(a), c.clone().sub(a)).length() / 2; if (s < 1e-7) continue; all += s; tri.push([all, a.clone(), b.clone(), c.clone(), tone]); } });
  const out = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const at = (i + R()) / n * all; let lo = 0, hi = tri.length - 1; while (lo < hi) { const m = lo + hi >> 1; if (tri[m][0] < at) lo = m + 1; else hi = m; } const [, A, B, D, t] = tri[lo]; let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } q.copy(A).addScaledVector(b.copy(B).sub(A), u).addScaledVector(c.copy(D).sub(A), v); out.set([q.x, q.y, q.z, t], i * 4); }
  return out;
};

export class Swarm {
  constructor(scene, n, size) {
    this.n = n; const R = this.R = seeded(417), g = this.g = new THREE.InstancedBufferGeometry(), box = new THREE.BoxGeometry(1, 1, 1); g.index = box.index; g.setAttribute('position', box.attributes.position); g.setAttribute('normal', box.attributes.normal); g.instanceCount = n;
    const r = new Float32Array(n * 3).map(() => R()); g.setAttribute('aR', new THREE.InstancedBufferAttribute(r, 3)); this.sets = {}; this.ink = new THREE.Color(C.navy);
    this.u = { uMA: { value: new THREE.Matrix4() }, uMB: { value: new THREE.Matrix4() }, uK: { value: 0 }, uLag: { value: .8 }, uLift: { value: 0 }, uSwirl: { value: 1 }, uT: { value: 0 }, uSize: { value: size }, uSA: { value: 1 }, uSB: { value: 1 }, uOut: { value: 1 }, uEnd: { value: new THREE.Vector3() }, uTone: { value: [new THREE.Color(C.orange), this.ink, new THREE.Color(C.amber), new THREE.Color('#5f86e8')] }, uFog: { value: new THREE.Color() }, uFar: { value: new THREE.Vector2(40, 100) }, uNight: { value: 0 }, uFlash: { value: 0 } };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG })); this.mesh.frustumCulled = false; scene.add(this.mesh);
  }
  // make: gives [x, y, z, tone] for number i, or a ready list
  shape(name, make) { const a = make.length === this.n * 4 ? make : new Float32Array(this.n * 4); if (a !== make) for (let i = 0; i < this.n; i++) a.set(make(i, this.R), i * 4); this.sets[name] = new THREE.InstancedBufferAttribute(a, 4); return this; }
  use(a, b) { if (this.now === a + b) return; this.now = a + b; this.g.setAttribute('aA', this.sets[a]); this.g.setAttribute('aB', this.sets[b]); }
  // from shape a to shape b. k: 0 to 1. o: how they fly
  flow(a, b, k, { from, to, lag = .8, lift = 0, swirl = 1, sizeA = 1, sizeB = 1, side = null, out = 1, flash = 0 }) { const u = this.u; this.use(a, b); u.uK.value = k; u.uMA.value.copy(from); u.uMB.value.copy(to); u.uLag.value = lag; u.uLift.value = lift; u.uSwirl.value = swirl; u.uSA.value = sizeA; u.uSB.value = sizeB; u.uOut.value = out; u.uFlash.value = flash; if (side) u.uEnd.value.copy(side); else u.uEnd.value.set(0, 0, 0); this.mesh.visible = out > .01 && !(k <= 0 && sizeA < .01) && !(k >= 1 && sizeB < .01); }
  light(engine, t) { const f = engine.scene.fog, n = engine.night; this.u.uT.value = t; this.u.uNight.value = n; this.u.uFog.value.copy(f.color); this.u.uFar.value.set(f.near, f.far); this.ink.set(C.navy).lerp(new THREE.Color('#fff'), n); }
}
