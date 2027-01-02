// The bay: the systems of a company as islands in the sea at dusk. The Acclence sign comes up and joins them, and the sun rises over them.
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { light, live } from '../v5/kit.js';
import { clamp, smooth, mix, pop, seeded } from '../v5/engine.js';
import { sign } from '../v5/models.js';
import { island, heart, boat, LAND, P } from './models.js';

const SKY = /* glsl */`
uniform float uDay,uTime;uniform vec3 uSun;
float hash2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise2(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 sky(vec3 d){
  float h=max(d.y,0.),near=max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.),c=max(dot(d,uSun),0.);
  vec3 night=mix(mix(vec3(.30,.085,.05),vec3(.62,.17,.05),pow(near,5.)),vec3(.085,.035,.085),smoothstep(0.,.17,h));night=mix(night,vec3(.022,.018,.05),smoothstep(.12,.5,h));
  vec3 day=mix(mix(vec3(1.,.67,.43),vec3(1.,.56,.24),pow(near,6.)),vec3(1.,.83,.67),smoothstep(0.,.13,h));day=mix(day,vec3(.80,.83,.93),smoothstep(.1,.5,h));
  vec3 k=mix(night,day,uDay);
  vec2 q=vec2(atan(d.x,-d.z)*2.6,d.y*17.);float cl=smoothstep(.5,.86,fbm(q+vec2(uTime*.008,0.)))*smoothstep(.0,.06,h)*(1.-smoothstep(.25,.5,h));
  k=mix(k,mix(vec3(.30,.10,.09),vec3(1.,.90,.80),uDay)+vec3(.35,.14,.04)*pow(c,10.)*(.4+uDay),cl*.62);
  k+=vec3(1.,.42,.12)*(pow(c,26.)*.5+pow(c,180.)*.55)*smoothstep(-.09,.03,uSun.y);
  return k;}
float disc(vec3 d){float a=acos(clamp(dot(d,uSun),-1.,1.));return smoothstep(.0505,.0485,a);}
`;
const SEA = {
  name: 'Sea', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uDay: { value: 0 }, uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0, 0, -1) }, uSpots: { value: [] }, uWave: { value: new THREE.Vector4(0, 0, 0, 0) }, uRich: { value: 1 } },
  vertexShader: 'uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vW;void main(){vU=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: /* glsl */`uniform sampler2D tDiffuse;uniform vec3 uSpots[10];uniform vec4 uWave;uniform float uRich;varying vec4 vU;varying vec3 vW;${SKY}
  void main(){
    vec3 e=vW-cameraPosition;float far=length(e);vec3 v=e/far;vec2 p=vW.xz;float t=uTime;
    vec2 n=vec2(noise2(p*.9+vec2(t*.32,t*.1))-.5,noise2(p*.9+vec2(9.,-t*.28))-.5)+.6*vec2(noise2(p*2.6-vec2(t*.5,0.))-.5,noise2(p*2.6+vec2(3.,t*.45))-.5);
    n+=.35*vec2(noise2(p*.22+t*.06)-.5,noise2(p*.22+5.-t*.05)-.5);
    float r=length(p-uWave.xy),ring=exp(-pow((r-uWave.z)*.8,2.))*uWave.w;n+=normalize(p-uWave.xy+.001)*ring*sin((r-uWave.z)*5.)*.9;
    float calm=1./(1.+far*.016);vec3 N=normalize(vec3(n.x*.16*calm,1.,n.y*.3*calm));
    vec3 R=reflect(v,N);R.y=abs(R.y)+.004;vec3 s=sky(normalize(R));
    vec2 uv=vU.xy/vU.w+vec2(n.x*.03,n.y*.045)*calm;vec4 m=texture2D(tDiffuse,uv);
    vec3 c=mix(s,m.rgb/max(m.a,.001),clamp(m.a,0.,1.)*.86);
    float f=.06+.94*pow(1.-max(dot(-v,N),0.),3.2);vec3 deep=mix(vec3(.030,.020,.045),vec3(.50,.43,.50),uDay);
    c=mix(deep,c,clamp(f*1.25+.22,0.,1.));
    float g=pow(max(dot(normalize(R),uSun),0.),mix(220.,90.,uDay))*smoothstep(-.05,.03,uSun.y);c+=vec3(1.,.55,.2)*g*mix(.9,1.3,uDay);
    float foam=0.;for(int i=0;i<10;i++){vec3 q=uSpots[i];if(q.z>.01){float a=atan(p.y-q.y,p.x-q.x),d=length(p-q.xy)-q.z*(1.+.05*sin(a*3.+float(i)));foam+=smoothstep(.10,.0,abs(d-.16-.07*sin(t*1.1+a*2.)))*.55+smoothstep(.07,.0,abs(d-.5-.12*sin(t*.8+a*3.+1.)))*.26;}}
    c=mix(c,mix(vec3(.62,.36,.26),vec3(1.,.97,.93),uDay),min(foam+ring*.35,.8)*.8);
    c=mix(c,sky(normalize(vec3(v.x,.002,v.z))),smoothstep(34.,120.,far));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` };

// a way for the marbles: from the edge of an island to the sign
class Bridge {
  constructor(from, to, r0, r1, mats) {
    const d = to.clone().sub(from), n = d.clone().normalize(), a = from.clone().addScaledVector(n, r0), b = to.clone().addScaledVector(n, -r1), side = new THREE.Vector3(-n.z, 0, n.x), bow = (from.x * from.z > 0 ? 1 : -1) * Math.min(1.1, a.distanceTo(b) * .16);
    a.y = LAND + .02; b.y = .82; const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push(a.clone().lerp(b, u).addScaledVector(side, Math.sin(u * Math.PI) * bow).add(new THREE.Vector3(0, Math.sin(u * Math.PI) * .52, 0))); }
    this.curve = new THREE.CatmullRomCurve3(pts.reverse()); this.length = this.curve.getLength(); const N = Math.max(20, Math.round(this.length * 9)); this.N = N;
    this.P = this.curve.getSpacedPoints(N); this.S = this.P.map((p, i) => { const q = this.P[Math.min(N, i + 1)].clone().sub(this.P[Math.max(0, i - 1)]); return new THREE.Vector3(-q.z, 0, q.x).normalize(); });
    const g = this.group = new THREE.Group(), strip = (w, h, y, color, x = 0) => {
      const v = [], id = [], c = new THREE.Color(color), cols = []; this.P.forEach((p, i) => { const s = this.S[i]; for (const [u, t] of [[-w, 0], [-w, h], [w, h], [w, 0]]) { v.push(p.x + s.x * (u + x), p.y + y + t, p.z + s.z * (u + x)); cols.push(c.r, c.g, c.b); } if (i < N) { const o = i * 4; for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; id.push(o + k, o + k2, o + 4 + k, o + k2, o + 4 + k2, o + 4 + k); } } });
      let q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); q.setIndex(id); q = q.toNonIndexed(); q.computeVertexNormals(); const m = new THREE.Mesh(q, mats.deck); m.castShadow = m.receiveShadow = true; m.userData.per = 24; g.add(m); return m;
    };
    this.parts = [strip(.34, .1, -.1, P.cream), strip(.045, .1, 0, P.orange, -.3), strip(.045, .1, 0, P.orange, .3), strip(.03, .07, 0, P.navy)];
    const posts = this.posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(.055, .07, 1, 8), mats.post, Math.floor(this.length / .8)), M = new THREE.Matrix4(); posts.castShadow = true;
    for (let i = 0; i < posts.count; i++) { const p = this.curve.getPointAt((i + .5) / posts.count), h = p.y + .7; posts.setMatrixAt(i, M.makeScale(1, h, 1).setPosition(p.x, p.y - .08 - h / 2, p.z)); } this.all = posts.count; g.add(posts); this.grow(0);
  }
  grow(k) { this.k = k; this.group.visible = k > .002; const n = Math.round(k * this.N); this.parts.forEach(m => m.geometry.setDrawRange(0, n * m.userData.per)); this.posts.count = Math.round(k * this.all); }
  at(u, lane, out) { const f = clamp(u) * this.N, i = Math.min(this.N - 1, Math.floor(f)), p = this.P[i], q = this.P[i + 1], s = this.S[i]; return out.copy(p).lerp(q, f - i).addScaledVector(s, lane).setY(out.y); }
}

const WARM = { sun: new THREE.Color('#ffb070'), noon: new THREE.Color('#ffe2c2'), moon: new THREE.Color('#c58fa6'), skyN: new THREE.Color('#7d4a66'), skyD: new THREE.Color('#fff2e4'), lowN: new THREE.Color('#3a1c26'), lowD: new THREE.Color('#e9a98a') };
const V = new THREE.Vector3(), M4 = new THREE.Matrix4(), ONE = new THREE.Vector3(1, 1, 1), Q0 = new THREE.Quaternion();

export class Bay {
  constructor(canvas, { dark = false, soft = false, phone = false, keep = false } = {}) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !soft, preserveDrawingBuffer: keep });
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.dark = dark; this.phone = phone; this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(38, 1, .5, 600); this.time = 0; this.join = 0; this.joined = false; this.items = []; this.gone = []; this.look = { x: 0, y: 0 }; this.level = 0; this.times = []; this.zoom = 1; this.pull = 1;
    const sky = this.sky = { uDay: { value: 0 }, uTime: { value: 0 }, uSun: { value: new THREE.Vector3(.05, -.05, -1).normalize() } };
    const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), new THREE.ShaderMaterial({ uniforms: sky, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 vD;${SKY}void main(){vec3 d=normalize(vD);vec3 c=sky(d);float h=max(d.y,0.);c+=step(.9975,hash2(floor(d.xy*330.)))*vec3(1.,.9,.8)*.6*smoothstep(.14,.32,h)*(1.-uDay)*(1.-uDay);float a=acos(clamp(dot(d,uSun),-1.,1.));c+=vec3(1.,.62,.30)*exp(-a*19.)*mix(.25,.75,uDay)*smoothstep(-.06,.03,uSun.y);c=mix(c,mix(vec3(1.6,.62,.2),vec3(2.2,1.75,1.2),uDay),disc(d)*smoothstep(-.001,.004,d.y));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); dome.renderOrder = -1; this.scene.add(dome); this.dome = dome;
    // the light of this sky, for the surfaces
    const pm = new THREE.PMREMGenerator(r), env = new THREE.Scene(), e2 = dome.clone(); e2.material = dome.material.clone(); e2.material.uniforms = { uDay: { value: 1 }, uTime: { value: 0 }, uSun: { value: new THREE.Vector3(.2, .2, -1).normalize() } }; env.add(e2, new THREE.Mesh(new THREE.CircleGeometry(300, 32).rotateX(-Math.PI / 2).translate(0, -8, 0), new THREE.MeshBasicMaterial({ color: '#c99a86' }))); this.scene.environment = pm.fromScene(env, .03, .1, 1000).texture; pm.dispose();
    this.sun = new THREE.DirectionalLight('#fff', 2); this.sun.castShadow = true; const c = this.sun.shadow.camera; c.left = -17; c.right = 17; c.top = 15; c.bottom = -15; c.near = 1; c.far = 80; this.sun.shadow.mapSize.setScalar(phone ? 1024 : 2048); this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .04; this.sun.shadow.radius = 3;
    this.fill = new THREE.DirectionalLight('#fff', 1); this.fill.position.set(-9, 9, 16); this.hemi = new THREE.HemisphereLight('#fff', '#e9a98a', 1); this.scene.add(this.sun, this.sun.target, this.fill, this.hemi);
    // the sea, with the picture of the islands in it
    const sea = this.sea = new Reflector(new THREE.CircleGeometry(420, 64), { shader: SEA, textureWidth: phone ? 384 : 768, textureHeight: phone ? 384 : 512, clipBias: .002, multisample: 0 }); sea.rotation.x = -Math.PI / 2; const u = sea.material.uniforms; u.uSpots.value = Array.from({ length: 10 }, () => new THREE.Vector3()); this.su = u;
    const draw = sea.onBeforeRender; sea.onBeforeRender = (rr, s, cam) => { if (this.level >= 3 && this.frame % 3) return; const a = rr.getClearAlpha(); dome.visible = false; rr.setClearColor(0, 0); draw.call(sea, rr, s, cam); rr.setClearColor(0, a); dome.visible = true; }; this.scene.add(sea);
    const deck = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55 }); this.mats = { deck, post: new THREE.MeshStandardMaterial({ color: P.navy, roughness: .6 }) };
    // the sign
    const h = this.heart = new THREE.Group(), k = heart(); sign(k, 4.9, .96, P.navy); h.add(k.mesh()); h.position.y = -7; this.scene.add(h);
    // marbles: the data
    this.marbles = new THREE.InstancedMesh(new THREE.SphereGeometry(.125, 20, 14), new THREE.MeshStandardMaterial({ roughness: .16, metalness: .05 }), 200); this.marbles.castShadow = true; this.marbles.frustumCulled = false; const tone = [P.orange, P.navy, P.white, P.amber].map(x => new THREE.Color(x)); for (let i = 0; i < 200; i++) this.marbles.setColorAt(i, tone[i % 4]); this.marbles.count = 0; this.scene.add(this.marbles);
    // boats: people who carry data from system to system by hand
    const R = seeded(71); this.boats = Array.from({ length: 5 }, (_, i) => { const b = boat(); b.userData = { ...b.userData, t: R(), a: i, b: i + 2, v: .05 + R() * .03 }; this.scene.add(b); return b; }); this.R = R;
    // small far islands at the horizon
    const far = new THREE.MeshBasicMaterial({ color: '#b98a86' }); this.far = far; [[-86, 34, 9, 3], [-38, 20, 4.6, 8], [70, 30, 7, 5], [104, 30, 11, 12], [30, 13, 2.6, 21]].forEach(([x, w, y, n]) => { const s = new THREE.Shape(), r = seeded(n * 53), a = r() * 9, b = r() * 9; s.moveTo(-w / 2, 0); for (let i = 1; i < 40; i++) { const u = i / 40; s.lineTo((u - .5) * w, y * Math.sin(u * Math.PI) ** 1.3 * (.62 + .28 * Math.sin(u * 7 + a) + .1 * Math.sin(u * 17 + b))); } s.lineTo(w / 2, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), far); m.position.set(x, -.3, -150); this.scene.add(m); });
    this.lit();
  }
  // the places around the sign. An island keeps its place as long as it is there
  place(n) { const [x, z] = [[-7.3, 1.5], [7.2, 1.1], [-5.3, -6.6], [5.2, -6.8], [-3.5, 6.1], [4.1, 5.9], [-10.9, -3.6], [10.6, -4]][n]; return new THREE.Vector3(x * (this.phone ? .84 : 1), 0, z); }
  // list: [{ id, kind, name }]
  set(list, now = false) {
    const keep = new Map(this.items.map(i => [i.id, i])), stay = list.filter(s => keep.has(s.id)).map(s => keep.get(s.id)), used = new Set(stay.map(i => i.slot));
    this.items = list.map(s => { const old = keep.get(s.id); keep.delete(s.id); if (old) return old; let slot = 0; while (used.has(slot)) slot++; used.add(slot); const g = island(s.kind, [...s.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 50 + 1), pos = this.place(slot); g.position.copy(pos).setY(-6); this.scene.add(g); if (!now) this.wave(pos, .7); return { ...s, g, slot, pos, k: now ? 1 : 0 }; });
    keep.forEach(it => { it.out = true; this.gone.push(it); }); this.moved = true; if (now) { this.bridges(); }
  }
  wave(p, strong = 1) { this.su.uWave.value.set(p.x, p.z, 1.6, strong); }
  bridges() { this.items.forEach(it => { if (it.bridge) { this.scene.remove(it.bridge.group); it.bridge.group.traverse(o => o.geometry?.dispose()); } it.bridge = new Bridge(it.pos, new THREE.Vector3(0, 0, 0), 1.75, 2.1, this.mats); this.scene.add(it.bridge.group); }); this.moved = false; }
  connect(on, now = false) { if (on && (this.moved || this.items.some(i => !i.bridge))) this.bridges(); if (on && !this.joined) this.splash = false; this.joined = on; if (now) this.join = on ? 9 : 0; }
  get day() { return this.sky.uDay.value; }
  lit() {
    const d = this.dark ? .0 : 1, j = smooth((this.join - 1.25) / 2.3), day = j * mix(.3, 1, d), up = j; this.sky.uDay.value = day; const s = this.sky.uSun.value.set(this.phone ? .03 : .05, mix(-.075, this.dark ? .024 : .058, up), -1).normalize(), n = 1 - day; this.risen = j;
    light.uNight.value = n; light.uHot.value = mix(.3, 1.35, n);
    this.sun.position.set(s.x * 30 + 13, 9 + day * 9, -17 + day * 9); this.sun.color.copy(WARM.moon).lerp(WARM.sun, smooth(j * 2)).lerp(WARM.noon, day * .6); this.sun.intensity = mix(.9, 3.1, day) + .8 * Math.sin(Math.PI * j);
    this.fill.color.copy(WARM.moon).lerp(WARM.noon, day); this.fill.intensity = mix(.75, 1.15, day); this.hemi.color.lerpColors(WARM.skyN, WARM.skyD, day); this.hemi.groundColor.lerpColors(WARM.lowN, WARM.lowD, day); this.hemi.intensity = mix(.75, .8, day); this.scene.environmentIntensity = mix(.16, .55, day); this.far.color.set('#5e2420').lerp(new THREE.Color('#eeb593'), day);
    const u = this.su; u.uDay.value = day; u.uSun.value.copy(s);
  }
  size(w, h, max = 2) { this.w = w; this.h = h; this.max = max; this.ratio(); }
  ratio() { const d = Math.min(devicePixelRatio || 1, this.max) * [1, .8, .62, .5][this.level]; this.renderer.setPixelRatio(Math.max(.5, d)); this.renderer.setSize(this.w, this.h, false); this.camera.aspect = this.w / this.h; }
  judge(ms) {
    if (ms > 1000) return; this.times.push(ms); this.sum = (this.sum || 0) + ms; if (this.times.length < 45 && (this.sum < 1400 || this.times.length < 6)) return;
    const t = [...this.times].sort((a, b) => a - b)[this.times.length >> 1]; this.times = []; this.sum = 0;
    if (t > 25 && this.level < 3) { this.level = Math.min(3, this.level + (t > 70 ? 3 : 1)); if (this.level >= 2) this.renderer.shadowMap.autoUpdate = false; this.ratio(); } else if (t > 66 && this.level === 3) this.dead = true;
  }
  update(dt) {
    const t = this.time += dt; this.frame = (this.frame || 0) + 1; this.sky.uTime.value = this.su.uTime.value = t;
    this.join = clamp(this.join + (this.joined ? dt : -dt * 3.2), 0, 9); if (!this.joined) this.join = Math.min(this.join, 3.6);
    const w = this.su.uWave.value; w.z += dt * 5.2; w.w *= Math.exp(-dt * 1.15); if (this.joined && !this.splash && this.join > .25) { this.splash = true; this.wave({ x: 0, z: 0 }, 1.4); }
    // islands come up, move over for a new one, and go down again
    for (const it of [...this.items, ...this.gone]) { it.k = clamp(it.k + (it.out ? -dt * 1.9 : dt / 1.05)); const e = it.out ? smooth(it.k) : 1 - (1 - it.k) ** 3 * Math.cos(it.k * 5.2); it.g.position.set(it.pos.x, -5.2 * (1 - e), it.pos.z); it.g.rotation.y = clamp(-it.pos.x * .045, -.45, .45); live(it.g.userData.model, t + it.pos.x); if (it.out && it.bridge) it.bridge.grow(0); }
    this.gone = this.gone.filter(it => { if (it.k > 0) return true; this.scene.remove(it.g); it.g.traverse(o => o.geometry?.dispose()); if (it.bridge) this.scene.remove(it.bridge.group); return false; });
    const a = clamp((this.join - .1) / 1.25), e = 1 - (1 - a) ** 3; this.heart.position.y = -6.9 * (1 - e) + Math.sin(a * Math.PI) * .25; this.heart.visible = a > 0; this.heart.rotation.y = (1 - e) * -1.1 + Math.sin(t * .35) * .07;
    let n = 0; this.items.forEach((it, i) => {
      const b = it.bridge; if (!b) return; const k = this.moved ? 0 : smooth((this.join - 1.0 - i * .07) / .95); if (k !== b.k) b.grow(k); if (k < .98) return; const age = this.join >= 9 ? 9 : this.join - 1.95 - i * .07, each = Math.max(3, Math.round(b.length / 1.35));
      for (let lane = 0; lane < 2; lane++) for (let j = 0; j < each && n < 200; j++) { let u = (t * .95 / b.length + j / each + i * .13) % 1; if (lane) u = 1 - u; const o = smooth(age / .5) * smooth(Math.min(u, 1 - u) * 9); if (o < .03) continue; b.at(u, lane ? .15 : -.15, V); V.y += .13 * o; this.marbles.setMatrixAt(n++, M4.compose(V, Q0, ONE.setScalar(o))); } });
    this.marbles.count = n; this.marbles.instanceMatrix.needsUpdate = true;
    // boats between the islands, as long as nobody joined them
    const on = this.items.length > 1 ? 1 - smooth((this.join - .7) / .9) : 0; this.boats.forEach((b, i) => { const s = b.userData; s.t += dt * s.v * 1.5; const L = this.items.length; if (s.t >= 1) { s.t = 0; s.a = s.b; s.b = (s.a + 1 + Math.floor(this.R() * Math.max(1, L - 1))) % Math.max(1, L); } const A = this.items[s.a % Math.max(1, L)], B = this.items[s.b % Math.max(1, L)]; b.visible = on > .01 && A && B && A !== B && i < L + 1; if (!b.visible) return; V.copy(B.pos).sub(A.pos); const d = V.length(); V.normalize(); const u = smooth(s.t), q = mix(2.9, d - 2.9, u), bend = Math.sin(u * Math.PI) * 2.6; b.position.set(A.pos.x + V.x * q - V.z * 0 , -.03 + Math.sin(t * 1.7 + i) * .035, A.pos.z + V.z * q + bend); b.rotation.set(Math.sin(t * 1.3 + i) * .05, Math.atan2(-(V.z * d + Math.cos(u * Math.PI) * Math.PI * 2.6), V.x * d), 0); b.scale.setScalar(on * smooth(Math.min(s.t, 1 - s.t) * 12) * 1.15); });
    const sp = this.su.uSpots.value; sp.forEach(x => x.set(0, 0, 0)); [...this.items, ...this.gone].slice(0, 9).forEach((it, i) => sp[i].set(it.pos.x, it.pos.z, 2.4 * smooth(it.k * 1.6 - .5))); sp[9].set(0, 0, 2.9 * smooth(a * 2 - .8));
    this.lit();
    // the camera: it starts low over the water and comes back
    const far = (this.phone ? 25.5 : 24.5) * mix(.66, 1, smooth(this.pull)) * (this.zoom + (this.full || 0)), el = mix(.1, this.phone ? .235 : .215, smooth(this.pull)) + this.look.y * -.02, az = Math.sin(t * .11) * .035 + this.look.x * .075, c = this.camera; c.fov = this.phone ? 40 : 38; if (!this.phone) c.fov = clamp(38 * Math.max(1, 1.62 / c.aspect), 38, 52);
    V.set(0, 1.45, 0); c.position.set(Math.sin(az) * far * Math.cos(el), V.y + Math.sin(el) * far, Math.cos(az) * far * Math.cos(el)); c.lookAt(V); c.updateProjectionMatrix(); this.sun.target.position.set(0, 0, 0);
  }
  shift(x, y) { this.camera.setViewOffset(this.w, this.h, -x * this.w, -y * this.h, this.w, this.h); }
  draw() { if (this.level >= 2 && this.frame % 4 === 1) this.renderer.shadowMap.needsUpdate = true; this.renderer.render(this.scene, this.camera); }
  labels() { return this.items.map(it => { V.copy(it.pos); V.y = it.g.position.y + 4.1 - (it.kind === 'store' || it.kind === 'suppliers' || it.kind === 'lake' ? .9 : it.kind === 'inhouse' ? .8 : 0); V.project(this.camera); return [(V.x + 1) / 2 * this.w, (1 - V.y) / 2 * this.h, smooth(it.k * 2 - .9), it.name]; }); }
  compile() { return this.renderer.compileAsync(this.scene, this.camera).catch(() => {}); }
}
