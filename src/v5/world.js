// The Acclence world: six systems on islands, the hub that joins them, and five places the camera visits.
import * as THREE from 'three';
import { C, Kit, MAT, live } from './kit.js';
import { ISLANDS, arch, book, drone, hub, sign } from './models.js';
import { clamp, mix, pop, seeded, smooth } from './engine.js';
import { Swarm, onSurface } from './swarm.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, UP = V(0, 1, 0);
// name of the island, its place, its turn, height of the label
export const PLACES = [
  ['cloud', V(-8.3, 1.6, -5.6), .24, 4.1], ['database', V(3.9, 1.7, -11.6), 0, 3.3], ['office', V(-9, -.8, 3.9), .32, 3.5],
  ['store', V(-.9, -2.5, 9.8), .1, 3.8], ['warehouse', V(9.3, -.9, 4.5), -.3, 2.7], ['datacentre', V(8.9, 1, -5.2), -.26, 3.1],
];
const BOOK = V(-27, 0, 13), HUB = 3.1, EDGE = 2.75, cards = 9, TALL = 4.5;
// a light runs over the logo: uSweep goes from 0 to 1
const sweep = { uSweep: { value: 2 } };
const polish = m => { m.onBeforeCompile = s => { Object.assign(s.uniforms, sweep); s.vertexShader = 'varying vec3 vAt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt=position;'); s.fragmentShader = 'varying vec3 vAt;uniform float uSweep;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'float band=(vAt.x*.5+vAt.y)/5.2;totalEmissiveRadiance+=vec3(1.,.86,.66)*smoothstep(.13,0.,abs(band-uSweep*1.5+.2))*.85;'); }; return m; };
const glow = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), a = g.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(255,255,255,.9)'); a.addColorStop(.3, 'rgba(255,255,255,.32)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };

// A white card with the logo of a platform, drawn from the pictures of the website
export const logoCard = item => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 208; const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const clear = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 208); };
  clear();
  if (item.src) { const i = new Image(); i.onload = () => { const f = Math.min(404 / i.naturalWidth, 128 / i.naturalHeight); clear(); g.drawImage(i, 256 - i.naturalWidth * f / 2, 104 - i.naturalHeight * f / 2, i.naturalWidth * f, i.naturalHeight * f); tex.needsUpdate = true; }; i.src = item.src; }
  else { const say = () => { clear(); g.fillStyle = item.text === 'Oracle' ? '#c74634' : '#1f2b45'; g.font = '700 86px "Red Hat Display",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(item.text, 256, 110); tex.needsUpdate = true; }; say(); document.fonts?.ready.then(say); }
  const n = new Kit().plate(2.06, .9, .14, .12, C.white).plate(2.14, .98, .08, .14, C.orange, 0, -.07, 0).mesh(); n.rotation.x = PI / 2;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.96, .8), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.z = .145;
  const all = new THREE.Group(); all.add(n, face); return all;
};

export class World {
  // centre: an address of a logo to show in the middle instead of the Acclence sign. parts: what this page needs
  constructor(engine, { centre = null, logos = [], stations = true, phone = false, warm = null } = {}) {
    this.e = engine; this.phone = phone; this.o = { centre, logos, stations }; this.p = 0; this.t = 0; this.join = 0; this.eye = V(0, 0, 0); this.aim = V(0, 0, 0); this.look = { x: 0, y: 0 }; this.clocks = [0, 0, 0, 0, 0]; this.lift = PLACES.map(() => 0); this.hover = -1; this.warm = warm || (() => null);
  }
  // built piece by piece, so the page stays quick while it loads
  async build() {
    const s = this.e.scene, phone = this.phone; this.islands = [];
    const k0 = new Kit(); hub(k0); this.hub = k0.mesh(); s.add(this.hub);
    this.mark = new THREE.Group(); this.mark.position.y = .16; this.hub.add(this.mark); this.solid = new THREE.Group(); this.mark.add(this.solid);
    if (this.o.centre) { const c = logoCard(this.o.centre); c.scale.setScalar(2.05); c.position.y = 1.72; this.solid.add(c); this.form = [{ geometry: new THREE.BoxGeometry(4.2, 1.85, .2).toNonIndexed().translate(0, 1.72, .1), tone: 2 }]; const f = new Kit().box(3.4, .22, .7, C.navy, 0, .5, 0).box(.22, .5, .4, C.navy, -1.1, 0, 0).box(.22, .5, .4, C.navy, 1.1, 0, 0).mesh(); this.solid.add(f); }
    else {
      const a = new Kit(), b = new Kit(); sign(a, TALL, 0, C.white, ['orange']); sign(b, TALL, 0, C.white, ['white']); const o = a.mesh(), w = b.mesh();
      this.glow = polish(new THREE.MeshStandardMaterial({ color: C.orange, roughness: .3, metalness: .05, emissive: C.orange, emissiveIntensity: 0 })); this.ink = polish(new THREE.MeshStandardMaterial({ color: C.navy, roughness: .32 })); o.children[0].material = this.glow; w.children[0].material = this.ink;
      this.solid.add(o, w); this.form = [{ geometry: o.children[0].geometry, tone: 0 }, { geometry: w.children[0].geometry, tone: 1 }];
    }
    await this.warm();
    for (const [name, at, turn] of PLACES) { const k = new Kit(); ISLANDS[name](k); const g = k.mesh(); g.position.copy(at); g.rotation.y = turn; s.add(g); this.islands.push(g); await this.warm(); }
    this.bridges(); this.parcels(phone ? 46 : 84); this.clouds(); this.sky(); await this.warm(); this.flock(phone ? 2100 : 5600);
    if (this.o.stations) { await this.warm(); this.monitor(); this.results(); await this.warm(); this.platforms(); await this.warm(); this.guide(); }
    else if (this.o.logos.length) this.platforms();
    this.warmUp();
    return this;
  }

  // ---- bridges: planks that fly in one after the other, from the hub to the island
  bridges() {
    this.ways = PLACES.map(([, at]) => {
      const d = V(at.x, 0, at.z).normalize(), a = d.clone().multiplyScalar(HUB - .1), b = V(at.x, at.y, at.z).sub(d.clone().multiplyScalar(EDGE)), length = a.distanceTo(b), n = Math.round(length / .3);
      return { d, a, b, length, n, at: (t, out) => out.lerpVectors(a, b, t).setY(mix(a.y, b.y, smooth(t)) + Math.sin(t * PI) * .34 - .02) };
    });
    const g = new Kit().box(1.2, .12, .25, '#f6f8fd', 0, -.05, 0).box(1.2, .07, .2, C.blue, 0, -.13, 0).box(.09, .13, .27, C.orange, -.6, -.02, 0).box(.09, .13, .27, C.orange, .6, -.02, 0).geometry();
    this.planks = new THREE.InstancedMesh(g, MAT.solid, this.ways.reduce((a, w) => a + w.n + 1, 0)); this.planks.castShadow = this.planks.receiveShadow = true; this.planks.frustumCulled = false; this.e.scene.add(this.planks);
  }
  lay() {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), a = V(0, 0, 0), b = V(0, 0, 0), e = new THREE.Euler(), sc = V(1, 1, 1); let n = 0;
    this.ways.forEach((w, i) => { const mine = clamp(this.join * 1.35 - i * .07); for (let j = 0; j <= w.n; j++) { const t = j / w.n, k = clamp((mine * 1.3 - t) / .3), up = pop(k); w.at(t, a); w.at(Math.min(1, t + .03), b); const slope = Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z) || 1); e.set(-slope + (1 - smooth(k)) * 1.6, Math.atan2(w.d.x, w.d.z), 0, 'YXZ'); a.y += (1 - smooth(k)) * 2.6 + this.bob(i) * t; this.planks.setMatrixAt(n++, m.compose(a, q.setFromEuler(e), sc.setScalar(Math.max(.0001, up)))); } });
    this.planks.instanceMatrix.needsUpdate = true;
  }
  bob(i) { return Math.sin(this.t * .7 + i * 1.9) * .09 + this.lift[i] * .5; }

  // ---- parcels of data: they cross when the bridge is there, and fall when it is not
  parcels(n) {
    const g = new Kit().box(.34, .34, .34, C.white, 0, -.17, 0, { r: .07, in: 'hot' }).geometry('hot'), R = seeded(31), six = PLACES.length;
    this.boxes = new THREE.InstancedMesh(g, MAT.hot, n); this.boxes.frustumCulled = false; this.boxes.castShadow = true; this.e.scene.add(this.boxes);
    const colours = [C.orange, C.amber, C.orange, '#5f86e8'].map(c => new THREE.Color(c));
    this.cargo = Array.from({ length: n }, (_, i) => { const from = i % six, to = (from + 1 + Math.floor(R() * (six - 1))) % six; this.boxes.setColorAt(i, colours[i % 4]); return { from, to, s: R() * 30, v: 2.5 + R() * .9, side: R() > .5 ? .2 : -.2, turn: R() * 6, fall: false }; });
    // the way around the hub, from one bridge to the next
    this.cargo.forEach(c => { c.a = Math.atan2(this.ways[c.from].d.z, this.ways[c.from].d.x); let b = Math.atan2(this.ways[c.to].d.z, this.ways[c.to].d.x) - c.a; if (b > PI) b -= 2 * PI; if (b < -PI) b += 2 * PI; c.arc = b; c.L = [1.7, this.ways[c.from].length, Math.abs(b) * 2.25, this.ways[c.to].length, 1.5]; c.all = c.L.reduce((x, y) => x + y); c.s = R() * c.all; });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.halo = new THREE.Points(geo, new THREE.PointsMaterial({ map: glow(), size: 1.5, color: '#ff9d52', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); this.halo.frustumCulled = false; this.e.scene.add(this.halo);
  }
  carry(dt) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), a = V(0, 0, 0), side = V(0, 0, 0), sc = V(1, 1, 1), halo = this.halo.geometry.attributes.position;
    this.cargo.forEach((c, i) => {
      c.s += c.v * dt; if (c.s > c.all) { c.s = 0; c.fall = false; }
      let s = c.s, k = 0; while (k < 4 && s > c.L[k]) s -= c.L[k++];
      const A = this.ways[c.from], B = this.ways[c.to], t = s / c.L[k]; let size = 1, spin = 0;
      if (k === 0) { a.copy(A.b).addScaledVector(A.d, 1.7 - s).setY(A.b.y + this.bob(c.from)); size = smooth(t * 3); side.set(-A.d.z, 0, A.d.x); }
      else if (k === 1) {
        if (!c.fall && t < .12 && this.join < .86) c.fall = true;
        side.set(-A.d.z, 0, A.d.x);
        if (c.fall) { a.copy(A.b).addScaledVector(A.d, -s * .55); a.y -= s * s * .62; size = 1 - smooth((s - 2.4) / 2.2); spin = s * 1.5; if (s > 4.7) { c.s = 0; c.fall = false; } } else { A.at(1 - t, a); a.y += this.bob(c.from) * (1 - t) + .05; }
      }
      else if (k === 2) { const g = c.a + c.arc * t, r = mix(2.9, 2.25, Math.sin(t * PI)); a.set(Math.cos(g) * r, 0, Math.sin(g) * r); side.set(Math.cos(g), 0, Math.sin(g)); }
      else if (k === 3) { B.at(t, a); a.y += this.bob(c.to) * t + .05; side.set(-B.d.z, 0, B.d.x); }
      else { a.copy(B.b).addScaledVector(B.d, s).setY(B.b.y + this.bob(c.to)); size = 1 - smooth((t - .5) * 2); side.set(-B.d.z, 0, B.d.x); }
      a.addScaledVector(side, c.side); a.y += .2; e.set(spin, c.turn + spin, spin * .7);
      this.boxes.setMatrixAt(i, m.compose(a, q.setFromEuler(e), sc.setScalar(Math.max(.0001, size)))); halo.setXYZ(i, a.x, size > .3 ? a.y : -99, a.z);
    });
    this.boxes.visible = this.boxes.visible && (this.intro > 2.8 || !this.o.stations || this.calm || this.p > .4); this.boxes.instanceMatrix.needsUpdate = true; halo.needsUpdate = true; this.halo.material.opacity = this.e.night * .5; this.halo.visible = this.e.night > .02 && this.boxes.visible;
  }

  // ---- soft clouds below and between the islands
  clouds() {
    const R = seeded(5), puff = new Kit(); [[-1.2, 0, 0, .8], [-.2, .3, 0, 1.15], [1, .05, .1, .9], [1.9, -.12, 0, .55], [-2, -.15, .1, .5]].forEach(([x, y, z, r]) => puff.ball(r, C.white, x, y, z, { size: [1.15, .62, .9], n: 24 }));
    const g = puff.geometry(); this.mist = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 1, transparent: true, opacity: .9 }); this.puffs = Array.from({ length: this.phone ? 9 : 17 }, (_, i) => { const m = new THREE.Mesh(g, this.mist), a = i * 2.4, r = 9 + R() * 20; m.position.set(Math.cos(a) * r - (i % 4 ? 0 : 15), -6.2 - R() * 5, Math.sin(a) * r - 2); m.scale.setScalar(.8 + R() * 1.5); m.userData.x = m.position.x; this.e.scene.add(m); return m; });
  }

  // ---- life in the sky: couriers with parcels, stars at night, warm light around the sign, and the parcel that leads the way
  sky() {
    const s = this.e.scene, R = seeded(88), load = new Kit().box(.3, .3, .3, C.amber, 0, -.38, 0, { in: 'hot' });
    this.couriers = Array.from({ length: this.phone ? 2 : 4 }, (_, i) => { const k = new Kit(); drone(k); k.box(.34, .32, .34, i % 2 ? '#5f86e8' : C.orange, 0, -.4, 0, { in: 'hot' }); const m = k.mesh(); m.scale.setScalar(.95); m.userData.way = [7 + i * 2.1, 4.6 + i * .75, .13 + i * .022, i * 1.9, i % 2 ? -1 : 1]; s.add(m); return m; });
    const dots = (n, size) => { const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = R() * 6.28, h = -.95 + R() * 1.5, q = Math.sqrt(Math.max(0, 1 - h * h)) || .3; p.set([Math.cos(a) * q * 112, h * 112, Math.sin(a) * q * 112], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: this.dot ||= glow(), size, sizeAttenuation: false, color: '#dfe8ff', transparent: true, opacity: 0, depthWrite: false, fog: false })); m.frustumCulled = false; s.add(m); return m; };
    this.stars = [dots(420, 6), dots(240, 9), dots(60, 16)];
    this.lamp = new THREE.PointLight('#ff9a50', 0, 17, 1.6); this.lamp.position.set(0, 3.2, 2.4); s.add(this.lamp);
    if (!this.o.stations) return;
    this.link = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(load.geometry('hot'), MAT.hot); m.scale.setScalar(.01); s.add(m); return m; });
  }

  // ---- the data itself: thousands of cubes. They build the logo, leave it, and travel with the camera
  flock(n) {
    const sw = this.swarm = new Swarm(this.e.scene, n, this.phone ? .135 : .088), tone = (R, o = .5) => R() < o ? 0 : R() < .55 ? 2 : 3, I = this.still = new THREE.Matrix4();
    sw.shape('logo', onSurface(this.form, n, sw.R));
    sw.shape('space', (i, R) => { const r = 1.6 + R() ** .8 * 7.4, a = (i % 3) * 2.094 + r * .62 + (R() + R() - 1) * .55, x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, 2.5 + x * .16 + (R() - .5) * .5, z, tone(R, .5)]; });
    sw.shape('homes', (i, R) => { const g = PLACES[i % PLACES.length][1], a = R() * 6.28, r = R() ** .5 * 1.5; return [g.x + Math.cos(a) * r, g.y + .5 + R() * 1.6, g.z + Math.sin(a) * r, tone(R, .45)]; });
    // a ribbon of data around a stop
    const ribbon = (r, wide, wave) => (i, R) => { const a = (i + R()) / n * 2 * PI, q = R() + R() - 1; return [Math.cos(a) * (r + q * wide), Math.sin(a * 3) * wave + (R() - .5) * .12, Math.sin(a) * (r + q * wide), tone(R, .5)]; };
    sw.shape('ring', ribbon(3.95, .32, .1)); sw.shape('wide', ribbon(4.9, .34, .12)); sw.shape('page', ribbon(5.3, .4, .14));
    const ringAt = (v, y, s = 1) => new THREE.Matrix4().compose(v.clone().setY(v.y + y), new THREE.Quaternion(), V(s, s, s)); this.posts = [null, ringAt(PLACES[5][1], -.55), ringAt(PLACES[4][1], -.55), ringAt(V(0, 0, 0), -.3), ringAt(BOOK, .2)];
    this.aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.dot, color: '#ff8b3d', transparent: true, opacity: 0, depthWrite: false, fog: false })); this.e.scene.add(this.aura);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 96), new THREE.MeshBasicMaterial({ color: '#ff9d52', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); ring.rotation.x = -PI / 2; this.wave = ring; this.e.scene.add(ring); this.born = -1; this.intro = 0; this.hit = 9;
    this.finale = new THREE.Group(); this.finale.matrixAutoUpdate = false; this.finale.visible = false; this.solid.children.forEach(n => this.finale.add(n.clone())); this.e.scene.add(this.finale);
  }
  // a slow galaxy that leans towards the visitor
  disc() { return new THREE.Matrix4().makeTranslation(0, 2.4, -2.4).multiply(new THREE.Matrix4().makeRotationX(.85)).multiply(new THREE.Matrix4().makeRotationY(this.t * -.95)).multiply(new THREE.Matrix4().makeTranslation(0, -2.5, 0)); }
  spun(m, speed) { return m.clone().multiply(new THREE.Matrix4().makeRotationY(this.t * speed)); }
  // seconds. intro: 0 the cubes swirl, 1.4 the logo stands, 1.9 they go home to their systems, 3.2 all islands are there.
  // born: seconds since the systems are joined (about 3.7 after the start). The logo is complete 1.4 later, so the best moment comes within 5 seconds
  playSwarm(dt) {
    const sw = this.swarm, p = this.p; if (!sw) return; this.mark.updateWorldMatrix(true, false); const M = this.mark.matrixWorld, I = this.still, tour = this.o.stations && !this.calm; let whole = true, glow = 0; this.hit += dt;
    if (tour && p < .62) {
      if (this.join > .42 || p > .3) { this.born = Math.max(0, this.born) + dt * (p > .1 ? 2 : 1); } else this.born = -1;
      const i = this.intro, b = this.born / 1.4;
      if (this.born >= 0) { if (b < 1) { sw.flow('homes', 'logo', b, { from: I, to: M, lag: 1.9, lift: 2.3, swirl: .34, sizeA: .02, sizeB: 1, out: 1.25, flash: smooth((b - .8) / .2) * .25 }); whole = false; glow = smooth((b - .4) / .5); this.hit = 0; } else glow = 1; }
      else if (i < 1.45) { sw.flow('space', 'logo', i / 1.4, { from: this.disc(), to: M, lag: 1.3, lift: .5, swirl: .5, flash: smooth((i - 1.1) / .3) * .3 }); whole = false; glow = smooth((i - .45) / .8); this.hit = 0; }
      else if (i < 1.95) glow = 1;
      else { const k = (i - 1.95) / 1.3; sw.flow('logo', 'homes', k, { from: M, to: I, lag: 1.5, lift: 2, swirl: .4, sizeB: .02 }); whole = false; glow = 1 - smooth(k * 2.2); }
      if (whole) { const q = this.hit, shrink = 1 - smooth(q / .5); sw.flow('logo', 'logo', 0, { from: M, to: M, out: (p > .04 ? 1 : shrink) * 1.25 }); }
    }
    if (tour && (p >= .62 || (whole && p > .04))) {
      whole = true; glow = Math.max(glow, 1); const i = Math.min(3, Math.floor(p)), f = clamp((p - i - .1) / .76), names = ['logo', 'ring', 'ring', 'wide', 'page'], here = n => n ? this.spun(this.posts[n], [0, .32, -.3, .26, .22][n]) : M;
      if (p >= 3.98 && this.clocks[4] > 3.4) { const k = clamp((this.clocks[4] - 3.4) / 2.4), L = new THREE.Matrix4().compose(BOOK.clone().add(V(0, 2.15 + Math.sin(this.t * .9) * .1, -2.3)), new THREE.Quaternion().setFromEuler(new THREE.Euler(-.2, .05 + Math.sin(this.t * .5) * .34, 0, 'YXZ')), V(1, 1, 1).multiplyScalar(.8)); sw.flow('page', 'logo', k, { from: here(4), to: L, lag: .9, lift: 1.5, swirl: 1.1, flash: Math.max(0, 1 - Math.abs(k - .96) / .05) * .25 }); this.top = smooth((k - .5) / .5); this.topAt = L; if (k >= 1) { const q = this.clocks[4] - 5.8; if (q < .1) this.hit = 0; sw.mesh.visible = q < .5; sw.u.uOut.value = 1 - smooth(q / .5); this.finale.visible = true; this.finale.matrix.copy(L); } else this.finale.visible = false; }
      else { this.top = 0; this.finale.visible = false; const side = [V(0, 0, 3), V(-1, 0, 1), V(0, 0, 1), V(0, 1, 2)][i]; sw.flow(names[i], names[i + 1], f, { from: here(i), to: here(i + 1), lag: 1.7, lift: [1.6, 3.2, 2.6, 3][i], swirl: .7, side, sizeA: i ? 1 : smooth(p / .1), sizeB: 1 }); }
    }
    if (!tour) { // other pages: the cubes build the sign or the logo of the platform, then circle around it
      const t = this.calm ? 99 : this.t; if (t < 2.5) { sw.flow('space', 'logo', t / 2.4, { from: this.disc(), to: M, lag: 1.3, lift: .5, swirl: .5 }); whole = false; this.hit = 0; glow = smooth((t - 1) / 1.3); } else { glow = 1; sw.flow('logo', 'wide', (t - 2.5) / 2.2, { from: M, to: this.spun(this.posts[3], .26), lag: .8, lift: 1, swirl: 1 }); }
    }
    if (this.finale && p < 3.9) this.finale.visible = false;
    this.solid.visible = whole; sweep.uSweep.value = this.hit < 1.6 ? this.hit / 1.5 : (this.t % 7) / 1.5; sw.light(this.e, this.t);
    // glow behind the logo, and a wave of light when it is complete
    const n = this.e.night, high = (this.top || 0) > .01; if (high) this.aura.position.setFromMatrixPosition(this.topAt).add(V(0, 1.9, -1.2)); else this.aura.position.set(0, 2.3 + (this.big || 0) * 1.2, 0).addScaledVector(this.eye.clone().setY(0).normalize(), -1.4);
    this.aura.scale.setScalar(high ? 10 : 11.5 + (this.big || 0) * 5); this.aura.material.opacity = (high ? this.top : glow * (p < 3.6 || !tour ? 1 : 0) * (this.o.centre ? .5 : 1)) * mix(.3, .62, n) * (1 + Math.sin(this.t * 1.7) * .07);
    const w = clamp((this.hit - .02) / 1.5); this.wave.visible = w > 0 && w < 1 && p < 3.5; if (this.wave.visible) { this.wave.scale.setScalar(1.6 + (1 - (1 - w) ** 2) * 11); this.wave.position.y = .25; this.wave.material.opacity = (1 - w) ** 1.5 * .75; }
    if (this.glow) this.glow.emissiveIntensity = mix(.04, .5, n) + (1 - clamp(this.hit / .9)) * .5;
  }
  playSky() {
    const n = this.e.night; this.stars.forEach((m, i) => { m.visible = n > .02; m.material.opacity = n * (.62 + .3 * Math.sin(this.t * (.9 + i * .5) + i * 2)); }); this.lamp.intensity = n * 15;
    this.couriers.forEach((m, i) => { const [r, y, v, a, d] = m.userData.way, q = a + this.t * v * d; m.visible = !this.o.stations || (this.p < 3.6 && (this.intro > 3.3 || this.p > .4)); m.position.set(Math.cos(q) * r * 1.18, y + Math.sin(this.t * .8 + i) * .25, Math.sin(q) * r - 1); m.rotation.set(0, -q + (d > 0 ? 0 : PI), d * -.13); live(m, this.t); });
  }

  // ---- 2. Monitoring: a scan finds a fault, a drone repairs it, the line on the board is calm again
  monitor() {
    const g = this.watch = new THREE.Group(); this.islands[5].add(g);
    const clear = (color, o) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    this.scan = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.5), clear('#ff9d52', .26)); this.scan.rotation.y = PI / 2; this.scan.position.y = 1.3; const rim = new THREE.LineSegments(new THREE.EdgesGeometry(this.scan.geometry), new THREE.LineBasicMaterial({ color: '#e9692c' })); this.scan.add(rim);
    this.fault = new THREE.Mesh(new THREE.BoxGeometry(.9, 2.1, 1.08), clear('#ff2b12', .5)); this.fault.position.set(.45, 1.13, .75);
    const warn = new Kit(); warn.shape([[-.48, -.4], [.48, -.4], [0, .44]], .1, '#e0361c', [0, 0, -.05], [0, 0, 0]).box(.1, .36, .06, C.white, 0, -.16, .09).ball(.06, C.white, 0, -.27, .12); this.warn = warn.mesh(); this.warn.position.set(.45, 2.9, .75);
    const ok = new Kit(); ok.tube(.46, .46, .12, '#1f8f5f', 0, -.06, 0, { turn: [PI / 2, 0, 0] }); [[-.13, -.04, .28, -PI / 4], [.09, .05, .5, PI / 4]].forEach(([x, y, w, r]) => ok.add(new THREE.BoxGeometry(w, .095, .08), C.white, [x, y, .1], [0, 0, r])); this.ok = ok.mesh(); this.ok.position.copy(this.warn.position);
    const d = drone(new Kit()); this.drone = d.mesh(); this.drone.scale.setScalar(1.5);
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(.06, .5, 1.5, 24, 1, true), clear('#ffb877', .45)); this.beam.position.y = -.8; this.drone.add(this.beam);
    const c = document.createElement('canvas'); c.width = 640; c.height = 300; this.pen = c.getContext('2d'); this.board = new THREE.CanvasTexture(c); this.board.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Group(); screen.add(new Kit().box(3.3, 1.62, .1, C.navy, 0, -.81, -.07, { r: .05 }).mesh(), new THREE.Mesh(new THREE.PlaneGeometry(3.14, 1.47), new THREE.MeshBasicMaterial({ map: this.board, toneMapped: false }))); screen.children[1].position.z = .005; screen.position.set(-.2, 4.05, -1.5); screen.rotation.x = -.06; this.screen = screen;
    g.add(this.scan, this.fault, this.warn, this.ok, this.drone, screen);
  }
  playMonitor(t, on) {
    const k = t % 10, at = V(.45, 3.9, .75), bad = smooth((k - 1.7) / .3) * (1 - smooth((k - 5.1) / .5)), come = smooth((k - 2.5) / 1.1), go = smooth((k - 6.2) / 1.2);
    this.watch.visible = on > .01; if (!this.watch.visible) return;
    const sweep = k < 2.6 ? k / 2.6 : k > 6.9 ? (k - 6.9) / 2.6 : 2; this.scan.visible = sweep <= 1; this.scan.position.x = mix(-2.1, 2.1, smooth(sweep)); this.scan.material.opacity = .28 * Math.sin(clamp(sweep) * PI) ** .5;
    this.fault.visible = bad > .01; this.fault.material.opacity = bad * (.42 + .2 * Math.sin(t * 9));
    this.warn.scale.setScalar(Math.max(.0001, pop((k - 1.9) / .45) * (1 - smooth((k - 5) / .25)))); this.warn.position.y = 2.85 + Math.sin(t * 5) * .05; this.ok.scale.setScalar(Math.max(.0001, pop((k - 5.25) / .45) * (1 - smooth((k - 7.4) / .4)))); this.ok.rotation.y = (1 - smooth((k - 5.25) / .7)) * -1.3;
    this.drone.position.set(mix(-6.5, at.x, come) + go * 8, mix(6.2, at.y + .2, come) + go * 2.6 + Math.sin(t * 2.6) * .06, mix(-1.5, at.z, come) - go * 5); this.drone.rotation.set(0, 0, (1 - come) * -.32 - go * (1 - go) * 1.1); this.drone.visible = k > 2.4 && go < 1; live(this.drone, t); this.beam.visible = k > 3.7 && k < 5.3; this.beam.material.opacity = .34 + .16 * Math.sin(t * 22);
    const g = this.pen; g.fillStyle = '#10182a'; g.fillRect(0, 0, 640, 300); g.strokeStyle = 'rgba(174,189,221,.16)'; g.lineWidth = 2; g.beginPath(); for (let y = 50; y < 300; y += 50) { g.moveTo(0, y); g.lineTo(640, y); } for (let x = 64 - t * 90 % 64; x < 640; x += 64) { g.moveTo(x, 0); g.lineTo(x, 300); } g.stroke();
    g.lineWidth = 8; g.lineJoin = 'round'; let was = null; for (let x = 0; x <= 640; x += 5) { const q = k - (640 - x) / 180, wrong = q > 1.8 && q < 5.2, b = ((t - (640 - x) / 180) * 1.1 % 1 + 1) % 1, beat = Math.exp(-(((b - .42) / .028) ** 2)) * 88 - Math.exp(-(((b - .5) / .034) ** 2)) * 42 + Math.exp(-(((b - .72) / .07) ** 2)) * 16, y = 165 - (wrong ? Math.sin(x * .21 + t) * 46 + Math.sin(x * .53) * 38 : beat); if (wrong !== was) { if (was !== null) g.stroke(); g.beginPath(); g.strokeStyle = wrong ? '#ff5a3c' : '#ffa45c'; was = wrong; } g.lineTo(x, y); } g.stroke(); this.board.needsUpdate = true;
  }

  // ---- 3. Results: scanned papers become data, and the data goes into three systems
  results() {
    const g = this.ship = new THREE.Group(); this.islands[4].add(g);
    const paper = new Kit().box(.62, .05, .46, C.white, 0, 0, 0, { r: .012 }); [[.4, -.14], [.46, -.05], [.34, .04], [.42, .13]].forEach(([w, z], i) => paper.add(new THREE.BoxGeometry(w, .008, .035), i ? C.grey : C.orange, [-.02, .054, z])); this.papers = Array.from({ length: 4 }, () => { const m = paper.mesh(); g.add(m); return m; });
    // small islands for the two systems that are somewhere else
    const pad = (x, y, z, draw) => { const k = new Kit().plate(1.7, 1.5, .14, .3, C.white, 0, -.14, 0).plate(1.64, 1.44, .06, .3, C.orange, 0, -.2, 0).plate(1.3, 1.1, .2, .25, C.blue, 0, -.4, 0); draw(k); const m = k.mesh(); m.position.set(x, y, z); g.add(m); return m; };
    const crm = pad(-1.35, 4.75, .5, k => [[-.38, 0, 0, .3], [-.05, .2, 0, .4], [.36, .08, 0, .33]].forEach(([x, y, z, r]) => k.ball(r, '#1b9ad6', x, .5 + y, z))), old = pad(1.05, 4.95, -1.25, k => { k.box(.95, 1.05, .6, C.navy, 0, 0, 0).box(.97, .1, .62, C.orange, 0, .95, 0); for (let i = 0; i < 4; i++) k.box(.72, .1, .03, C.deep, 0, .16 + i * .19, .3).add(new THREE.BoxGeometry(.05, .05, .02), C.amber, [-.26, .21 + i * .19, .325], [0, 0, 0], 'hot'); });
    this.goals = [{ m: crm, at: V(-1.35, 5.35, .5) }, { m: old, at: V(1.05, 5.55, -1.25) }, { m: null, at: V(1.85, 1.3, 1.45) }];
    const b = new Kit().box(.22, .22, .22, C.white, 0, -.11, 0, { r: .05, in: 'hot' }).geometry('hot'); this.bits = new THREE.InstancedMesh(b, MAT.hot, 48); this.bits.frustumCulled = false; for (let i = 0; i < 48; i++) this.bits.setColorAt(i, new THREE.Color(i % 2 ? C.amber : C.orange)); g.add(this.bits);
    this.flash = new THREE.Mesh(new THREE.PlaneGeometry(.06, .62), new THREE.MeshBasicMaterial({ color: '#ffb066', transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); this.flash.rotation.set(-PI / 2, 0, 0); this.flash.scale.x = 3; this.flash.position.set(-.6, .47, 1.3); g.add(this.flash);
  }
  playResults(t, on) {
    this.ship.visible = on > .01; if (!this.ship.visible) return;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), a = V(0, 0, 0), s = V(1, 1, 1), every = 1.5, round = every * 4, hit = [0, 0, 0]; let flash = 0;
    this.papers.forEach((n, i) => {
      const k = ((t + 1.2 - i * every) % round + round) % round, go = k / 1.7; n.visible = go < 1 && t + 1.2 >= i * every; n.position.set(mix(-2.3, -.6, go), .41 + (1 - smooth(k / .25)) * .7, 1.3); n.scale.setScalar(1.25 * (1 - smooth((go - .9) / .1))); flash = Math.max(flash, 1 - Math.abs(k - 1.65) / .35);
      for (let j = 0; j < 12; j++) { const goal = j % 3, c = clamp((k - 1.6 - j * .045) / 1.25), z = smooth(c), g = this.goals[goal].at; a.set(mix(-.6 + (j % 4 - 1.5) * .12, g.x, z), mix(.55, g.y, z) + Math.sin(z * PI) * (goal === 2 ? 1.3 : 1.1), mix(1.3, g.z, z) + Math.sin(z * PI) * .5); const size = c > 0 && c < 1 && t + 1.2 >= i * every + 1.6 ? Math.sin(c * PI) ** .35 : 0; e.set(c * 5, c * 4 + j, 0); this.bits.setMatrixAt(i * 12 + j, m.compose(a, q.setFromEuler(e), s.setScalar(Math.max(.0001, size)))); hit[goal] = Math.max(hit[goal], 1 - Math.abs(k - 3.1) / .25); }
    });
    this.bits.instanceMatrix.needsUpdate = true; this.flash.material.opacity = clamp(flash);
    this.goals.forEach((g, i) => { if (g.m) { g.m.scale.setScalar(on * (1 + clamp(hit[i]) * .09)); g.m.position.y = [4.75, 4.95][i] + Math.sin(t * 1.3 + i * 2) * .05; } });
  }

  // ---- 4. Platforms: nine cards around the sign. One after the other comes forward
  platforms() { this.cards = this.o.logos.slice(0, cards).map(l => { const c = logoCard(l); this.hub.add(c); return c; }); }
  playPlatforms(t, on) {
    if (!this.cards) return;
    const yaw = Math.atan2(this.eye.x, this.eye.z), N = this.cards.length, few = N < 5, step = few ? 1 : 2, now = Math.floor(t / 1.7), part = smooth((t / 1.7 % 1) / .4);
    this.cards.forEach((c, i) => {
      const k = pop(on * 1.9 - i * .1); c.visible = k > .002; if (!c.visible) return;
      const turn = few ? -yaw + PI / 2 - (i - (N - 1) / 2) * 1.35 + Math.sin(t * .4) * .08 : yaw + PI / 2 + (i / N) * 2 * PI - t * .07, pick = (i === (now * step) % N ? part : 0) + (i === ((now - 1) * step + N * step) % N ? 1 - part : 0), r = mix(1.2, this.phone ? 3.5 : 3.85, k) + pick * .55;
      if (pick > .5) this.picked = c;
      c.position.set(Math.cos(turn) * r, mix(.2, 1.55, k) + Math.sin(turn - yaw) * -.62 + pick * .28 + Math.sin(t * 1.2 + i) * .04 + (c.userData.up = (c.userData.up || 0) + ((this.pick === i ? 1 : 0) - (c.userData.up || 0)) * .15) * .3, Math.sin(turn) * r); c.rotation.y = yaw * .9; c.scale.setScalar(k * (1 + pick * .24) * (few ? 1.4 : 1) * (this.phone ? .84 : 1));
    });
    // small cubes run from the sign to the platform that is chosen
    this.link?.forEach((m, i) => { const to = this.picked, v = ((t * .9 + i / 12) % 1); m.visible = on > .9 && !!to; if (!m.visible) return; const e = to.position; m.position.set(e.x * v, mix(2.6, e.y, v) + Math.sin(v * PI) * 1.1, e.z * v); m.scale.setScalar(.001 + Math.sin(v * PI) ** .4 * .5); m.rotation.set(v * 6, v * 5 + i, 0); });
  }

  // ---- 5. Insights: an open book. A page turns, and the whole world stands up from the paper
  guide() {
    const g = this.tale = new THREE.Group(); g.position.copy(BOOK); g.rotation.y = -.16; g.scale.setScalar(1.9); this.e.scene.add(g); const k = new Kit(); book(k); g.add(k.mesh());
    this.tiny = [this.hub, ...this.islands].map((o, i) => { const c = new THREE.Group(); o.children.filter(n => n.isMesh || n.userData.part).forEach(n => c.add(n.clone())); if (!i) this.solid.children.forEach(n => { const m = n.clone(); m.position.y += .16; c.add(m); }); const at = i ? PLACES[i - 1][1] : V(0, 0, 0); c.position.set(at.x * .178, .42, at.z * .098); c.rotation.y = i ? PLACES[i - 1][2] : 0; c.userData.y = .5 + (i ? at.y * .05 : .1); g.add(c); return c; });
    // thin bridges of paper between the small islands
    this.arcs = PLACES.map(([, at]) => { const a = V(at.x * .178, .6 + at.y * .05, at.z * .098), d = a.clone().setY(0).normalize(), b = d.clone().multiplyScalar(.5).setY(.6), c = new THREE.QuadraticBezierCurve3(b, a.clone().lerp(b, .5).setY(.98), a.clone().addScaledVector(d, -.36)); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 24, .028, 8), new THREE.MeshStandardMaterial({ color: C.orange, roughness: .5 })); m.castShadow = true; g.add(m); return m; });
    const n = 20; this.sheet = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.76, n, 1), new THREE.MeshStandardMaterial({ color: '#fff', side: THREE.DoubleSide, roughness: .8 })); this.sheet.castShadow = true; g.add(this.sheet);
  }
  playGuide(t, on) {
    this.tale.visible = on > .005; if (!this.tale.visible) return;
    const turn = smooth((t - .5) / 1.5), P = this.sheet.geometry.attributes.position, n = 21; this.sheet.visible = turn > .002 && turn < .998;
    if (this.sheet.visible) { for (let i = 0; i < n; i++) { const u = i / (n - 1), a = turn * PI, bend = Math.sin(a) * .9, x = [0, 0]; let c = a - bend * .5; for (let j = 0; j < i; j++) { const h = c + bend * (j / n) * (1 - turn * 1.1); x[0] += Math.cos(h) * 2.2 / (n - 1); x[1] += Math.sin(h) * 2.2 / (n - 1); } const y = .3 + Math.max(0, x[1]) + arch(u) * Math.abs(Math.cos(a)); P.setXYZ(i, x[0], y, -1.38); P.setXYZ(i + n, x[0], y, 1.38); } P.needsUpdate = true; this.sheet.geometry.computeVertexNormals(); }
    this.arcs.forEach((m, i) => { m.geometry.setDrawRange(0, Math.floor(24 * smooth((t - 3.1 - i * .13) / .6)) * 48); });
    this.tiny.forEach((c, i) => { const k = pop((t - 1.5 - i * .17) / .7); c.visible = k > .002; c.scale.set(.158, .158 * Math.max(.001, k), .158); c.position.y = c.userData.y + (k > .9 ? Math.sin(t * 1.1 + i) * .012 : 0); c.rotation.x = (1 - clamp(k)) * -1.2; });
  }

  // ---- the flight. Each stop has an eye and an aim, and a higher point on the way to the next
  stops() {
    const near = this.phone ? 1.02 : 1, at = (i, e, a) => [PLACES[i][1].clone().add(V(...e).multiplyScalar(near)), PLACES[i][1].clone().add(V(...a))];
    return [
      [V(5, 16, 34).multiplyScalar(this.phone ? 1.3 : 1.16), V(0, -.9, .6)],
      at(5, this.phone ? [3.4, 5.2, 14.8] : [7.6, 5.4, 13.6], [-.1, 2.25, 0]),
      at(4, this.phone ? [10.8, 8.4, 17.8] : [8.6, 6.3, 14], [this.phone ? -.3 : 0, this.phone ? 3.1 : 2.7, -.3]),
      [V(4, 6, 18.4).multiplyScalar(this.phone ? 1.04 : 1), V(0, 1.15, 0)],
      [BOOK.clone().add(V(-1.6, 8.6, 17.4).multiplyScalar(near)), BOOK.clone().add(V(.1, 2.5, .2))],
    ];
  }
  fly(p) {
    const s = this.path ||= this.stops(), i = Math.min(3, Math.floor(p)), f = smooth(clamp((p - i - .17) / .66)), [a, x] = s[i], [b, y] = s[Math.min(4, i + 1)];
    const high = Math.sin(f * PI), far = a.distanceTo(b); this.eye.lerpVectors(a, b, f); this.eye.y += high * far * .1; this.eye.z += high * far * .16; this.aim.lerpVectors(x, y, f);
    // the way to the first stop on load
if (this.intro < 4.3 && p < .5) { const k = smooth((this.intro - 1.7) / 2.3), q = smooth(this.intro / 2); const near = V(mix(5.6, 2.6, q), mix(3.4, 3.9, q), mix(12.6, 11.2, q)).multiplyScalar(this.phone ? 1.12 : 1), high = Math.sin(k * PI); this.eye.lerpVectors(near, this.eye.clone(), k); this.eye.x -= high * 7; this.eye.y -= high * 1.5; this.aim.lerpVectors(V(0, 2.35, 0), this.aim.clone(), k); }
    return f;
  }
  near(i) { return 1 - smooth((Math.abs(this.p - i) - .34) / .3); }
  reset(t = 0) { this.clocks = this.clocks.map(() => t); }
  // everything has already happened: for other pages and for photos
  skip() { this.intro = this.born = 99; return this; }
  warmUp() { this.fly(0); this.carry(.01); this.lay(); }

  // p: where the visitor is, 0 to 4. join: 0 = systems apart, 1 = joined
  update(dt, p, join, view = {}) {
    this.t += dt; this.p = p; this.join = join; const e = this.e, cam = e.camera;
    this.lift.forEach((v, i) => { this.lift[i] = v + ((this.hover === i ? 1 : 0) - v) * (1 - Math.exp(-dt * 7)); });
    this.clocks.forEach((c, i) => { this.clocks[i] = Math.abs(p - i) < .42 ? c + dt : Math.abs(p - i) > .6 ? 0 : c; });
    if (view.eye) { this.eye.copy(view.eye); this.aim.copy(view.aim); } else this.fly(p);
    // the visitor looks around with the mouse
    const d = this.eye.clone().sub(this.aim), yaw = this.look.x * -.13 + (view.sway || 0), up = this.look.y * .07; d.applyAxisAngle(UP, yaw); d.applyAxisAngle(V(d.z, 0, -d.x).normalize(), -up); cam.position.copy(this.aim).add(d); cam.lookAt(this.aim);
    // it leans into the curve between two stops, like a small plane
    const along = clamp((p % 1 - .17) / .66), lean = view.eye || p >= 4 ? 0 : Math.sin(along * PI) * [-.05, .045, .05, -.06][Math.floor(p)]; cam.rotateZ(lean);
    this.playSky();
    this.islands.forEach((g, i) => { if (g.visible) live(g, this.t + 9); const up = !this.o.stations || this.calm || p > .5 ? 1 : clamp((this.intro - 1.85 - i * .08) / .9); g.position.y = PLACES[i][1].y + this.bob(i) - (1 - smooth(up)) * 9; g.scale.setScalar(Math.max(.001, .4 + .6 * pop(up))); if (up <= 0) { g.visible = false; return; } g.visible = p < 3.72 || !this.o.stations; });
    // the logo is the hero of the first picture: it grows when the systems are joined
    this.big = (this.big ?? 0) + ((this.o.stations && !this.calm && this.born >= 0 ? 1 - smooth((p - .15) / .5) : 0) - (this.big ?? 0)) * (this.born > 50 && p < .01 ? 1 : 1 - Math.exp(-dt * 3)); this.mark.scale.setScalar(1 + this.big * .5);
    const face = Math.atan2(cam.position.x, cam.position.z); this.mark.rotation.y = face * .8 + Math.sin(this.t * .55) * .16;
    this.playSwarm(dt);
    if (this.ink) this.ink.color.set(C.navy).lerp(new THREE.Color('#fff'), e.night);
    this.mist.color.set('#ffffff').lerp(new THREE.Color('#4a5f96'), e.night); this.mist.opacity = mix(.92, .5, e.night); this.puffs.forEach((m, i) => { m.position.x = m.userData.x + Math.sin(this.t * .06 + i) * 1.6; });
    const all = p < 3.72 || !this.o.stations; this.hub.visible = this.planks.visible = this.boxes.visible = all; if (all) { this.lay(); this.carry(dt); } else this.halo.visible = false;
    if (this.o.stations) { this.playMonitor(this.clocks[1], this.near(1)); this.playResults(this.clocks[2], this.near(2)); this.playPlatforms(this.clocks[3], this.near(3)); this.playGuide(this.clocks[4], smooth((p - 3.2) / .2)); }
    else if (this.cards) this.playPlatforms(this.t, smooth((this.t - .6) / 1.2));
    e.sunAt(this.aim, view.reach || mix(p < .9 || (p > 3.3 && p < 3.7) ? 17 : 8.5, 17, Math.max(0, 1 - p)));
    // haze behind the subject of a stop, so the eye goes to the right place
    const far = cam.position.distanceTo(this.aim), focus = view.eye && this.o.stations ? .8 : this.o.stations && p < 3.6 ? Math.max(this.near(1), this.near(2), this.near(3) * .55) : 0;
    e.scene.fog.near = mix(mix(40, 58, Math.sin(clamp(p % 1) * PI)), far * 1.08, focus); e.scene.fog.far = mix(112, far * 2.35, focus);
  }
  // places of the labels on the screen: [x, y, strength]
  labels() {
    const out = [], v = V(0, 0, 0), e = this.e, put = (p, k) => { v.copy(p).project(e.camera); out.push([(v.x + 1) / 2 * e.w, (1 - v.y) / 2 * e.h, k]); };
    PLACES.forEach(([, at, , h], i) => put(V(at.x, at.y + h + this.bob(i), at.z), (1 - smooth((this.p - .12) / .2)) * smooth((this.intro - 3 - i * .05) / .35)));
    if (this.ship) { const k = this.near(2) ** 3, g = this.islands[4]; [V(-2.5, 1.0, 1.7), V(-1.35, 6.1, .5), V(1.05, this.phone ? 7.2 : 6.4, -1.25), V(2.1, 1.85, 1.6)].forEach(a => put(g.localToWorld(a), k)); }
    return out;
  }
  // what is under the mouse: an island in the overview, a card at the platforms, or nothing
  touch(x, y) {
    this.hover = this.pick = -1; const r0 = new THREE.Raycaster(); r0.setFromCamera(new THREE.Vector2(x, y), this.e.camera);
    if (this.cards && Math.abs(this.p - 3) < .2) { let far = 1e9; this.cards.forEach((c, i) => { const h = r0.intersectObject(c, true)[0]; if (h && h.distance < far) { far = h.distance; this.pick = i; } }); return this.pick >= 0 ? ['card', this.pick] : null; }
    this.island(x, y); return this.hover >= 0 ? ['island', this.hover] : null;
  }
  island(x, y) { if (this.p > .2) return; const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(x, y), this.e.camera); let best = -1, far = 1e9; this.islands.forEach((g, i) => { const hit = r.ray.intersectSphere(new THREE.Sphere(g.position.clone().setY(g.position.y + .8), 2.7), V(0, 0, 0)); if (hit) { const d = hit.distanceTo(r.ray.origin); if (d < far) { far = d; best = i; } } }); this.hover = best; }
}
