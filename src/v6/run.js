// The marble run of version 6. It is fixed to the page: one unit in the 3D scene is one pixel, and the tracks are built around the real text and cards.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clamp, smooth, mix, seeded } from '../v5/engine.js';
import { Kit, iconTube } from '../v5/kit.js';

const C = { white: '#ffffff', cream: '#fff1e2', navy: '#2b3650', orange: '#ec6a26', amber: '#ffae6b', rose: '#e79a7d', steel: '#8d9bb8' };
const ZA = new THREE.Vector3(0, -.36, .93), V = new THREE.Vector3(), W = new THREE.Vector3(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1);
const STEP = 5;

// ---- a way: straight parts, turns, falls and pipes, as points in page pixels ----
export class Way {
  constructor(x, y) { this.raw = [[x, y, 'rail']]; }
  get end() { return this.raw.at(-1); }
  to(x, y, kind = 'rail') { const [a, b] = this.end, n = Math.max(1, Math.round(Math.hypot(x - a, y - b) / STEP)); for (let i = 1; i <= n; i++) this.raw.push([mix(a, x, i / n), mix(b, y, i / n), kind]); return this; }
  // a soft line: starts and ends level
  ease(x, y, kind = 'rail') { const [a, b] = this.end, n = Math.max(4, Math.round(Math.hypot(x - a, y - b) / STEP)); for (let i = 1; i <= n; i++) { const u = i / n; this.raw.push([mix(a, x, u), mix(b, y, .35 * smooth(u) + .65 * u), kind]); } return this; }
  arc(cx, cy, r, from, to, kind = 'ring') { const n = Math.max(6, Math.round(Math.abs(to - from) * r / STEP)); for (let i = 1; i <= n; i++) { const a = mix(from, to, i / n); this.raw.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, kind]); } return this; }
  // through the air, as a thrown ball
  hop(x, y, up, kind = 'air') { const [a, b] = this.end, n = Math.max(8, Math.round((Math.abs(x - a) + Math.abs(y - b) + up) / STEP)); const top = Math.min(b, y) - up, t1 = Math.sqrt(Math.max(.001, b - top)), t2 = Math.sqrt(Math.max(.001, y - top)); for (let i = 1; i <= n; i++) { const t = -t1 + (t1 + t2) * i / n; this.raw.push([mix(a, x, i / n), top + t * t, kind]); } return this; }
  // a quarter turn from the present direction to straight down (or from down to level)
  done() {
    // even steps, then the normals
    const P = [], K = []; let [x, y] = this.raw[0], rest = 0; P.push([x, y]); K.push(this.raw[1]?.[2] || 'rail');
    for (let i = 1; i < this.raw.length; i++) { let [a, b, k] = this.raw[i], d = Math.hypot(a - x, b - y); while (rest + d >= STEP) { const u = (STEP - rest) / d; x = mix(x, a, u); y = mix(y, b, u); P.push([x, y]); K.push(k); d = Math.hypot(a - x, b - y); rest = 0; } rest += d; x = a; y = b; }
    // round the corners
    for (let r = 0; r < 5; r++) for (let i = 1; i < P.length - 1; i++) { if (K[i] === 'air' || K[i] === 'bowl') continue; P[i] = [(P[i - 1][0] + P[i][0] * 2 + P[i + 1][0]) / 4, (P[i - 1][1] + P[i][1] * 2 + P[i + 1][1]) / 4]; }
    this.P = P.map(p => new THREE.Vector3(p[0], -p[1], 0)); this.K = K; this.n = P.length; this.length = (this.n - 1) * STEP;
    this.T = this.P.map((p, i) => this.P[Math.min(this.n - 1, i + 1)].clone().sub(this.P[Math.max(0, i - 1)]).normalize());
    // the lowest point reached so far: which place belongs to a height on the page
    this.low = []; let m = -1e9; for (const p of P) this.low.push(m = Math.max(m, p[1])); this.raw = null; return this;
  }
  at(s, out = V) { const f = clamp(s / STEP, 0, this.n - 1.001), i = Math.floor(f); return out.copy(this.P[i]).lerp(this.P[i + 1], f - i); }
  tangent(s) { return this.T[clamp(Math.round(s / STEP), 0, this.n - 1)]; }
  atY(y) { let a = 0, b = this.n - 1; while (a < b) { const m = (a + b) >> 1; if (this.low[m] < y) a = m + 1; else b = m; } return a * STEP; }
}

export class Run {
  constructor(host, canvas, { soft = false, phone = false, dark = false, keep = false } = {}) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !soft, preserveDrawingBuffer: keep });
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02; r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.host = host; this.canvas = canvas; this.phone = phone; this.D = 1900; this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(30, 1, 300, 4000); this.level = 0; this.times = [];
    const pm = new THREE.PMREMGenerator(r); this.scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); this.scene.environmentIntensity = .62;
    this.sun = new THREE.DirectionalLight('#fff3e4', 2.5); this.sun.castShadow = true; this.sun.shadow.mapSize.setScalar(phone ? 1024 : 2048); this.sun.shadow.radius = 5; this.sun.shadow.bias = -.0008; this.sun.shadow.normalBias = 1.2; this.scene.add(this.sun, this.sun.target, new THREE.HemisphereLight('#ffffff', '#f0d8c8', .85));
    this.wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ color: '#3a1e14', opacity: .26 })); this.wall.receiveShadow = true; this.wall.position.z = -46; this.scene.add(this.wall);
    this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .12 }); this.glass = new THREE.MeshStandardMaterial({ color: '#c3cde0', transparent: true, opacity: .34, roughness: .08, metalness: 0, depthWrite: false }); this.glass.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=mix(.05,.62,pow(1.-abs(normalize(vNormal).z),2.4));'); }; this.ballMat = new THREE.MeshStandardMaterial({ roughness: .13, metalness: .03 });
    this.r = phone ? 11 : 22; this.world = new THREE.Group(); this.scene.add(this.world); this.acts = []; this.s = 0; this.v = 0; this.t = 0; this.theme(dark);
    // the order: an orange ball with a white band and navy spots, so the rolling shows
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#e65a14'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#fff'; g.fillRect(0, 88, 512, 80); g.fillStyle = C.navy; [128, 384].forEach(x => { g.beginPath(); g.arc(x, 128, 27, 0, 7); g.fill(); }); [[0, 0], [0, 232]].forEach(([x, y]) => { g.fillStyle = C.navy; g.fillRect(x, y, 512, 24); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.ball = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ map: t, roughness: .12, metalness: .02 })); this.ball.scale.setScalar(this.r); this.ball.castShadow = true; this.scene.add(this.ball); this.ball.quaternion.setFromEuler(new THREE.Euler(.5, .4, .3));
  }
  theme(dark) { this.dark = dark; this.wall.material.opacity = dark ? .5 : .24; this.wall.material.color.set(dark ? '#000000' : '#3a1e14'); this.sun.intensity = dark ? 2 : 2.5; }
  clear() { this.world.traverse(o => { o.geometry?.dispose(); o.dispose?.(); }); this.world.clear(); this.acts = []; }

  // ---- building ----
  tube(list, r, color) {   // a rod along points
    const n = list.length, m = 7, p = [], q = [], id = []; if (n < 2) return; const t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
    list.forEach((c, i) => { t.copy(list[Math.min(n - 1, i + 1)]).sub(list[Math.max(0, i - 1)]).normalize(); a.set(0, 0, 1).cross(t).normalize(); b.copy(t).cross(a); for (let k = 0; k < m; k++) { const g = k / m * 6.2832, x = Math.cos(g), y = Math.sin(g); q.push(a.x * x + b.x * y, a.y * x + b.y * y, a.z * x + b.z * y); p.push(c.x + q.at(-3) * r, c.y + q.at(-2) * r, c.z + q.at(-1) * r); } if (i < n - 1) for (let k = 0; k < m; k++) { const o = i * m, l = (k + 1) % m; id.push(o + k, o + l, o + m + k, o + l, o + m + l, o + m + k); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(id); const col = new THREE.Color(color), cs = new Float32Array(p.length); for (let i = 0; i < cs.length; i += 3) { cs[i] = col.r; cs[i + 1] = col.g; cs[i + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); return this.mesh(g);
  }
  mesh(g, mat = this.mat, shadow = true) { const m = new THREE.Mesh(g, mat); m.castShadow = shadow; m.receiveShadow = true; this.world.add(m); return m; }
  solid(build, x, y, z = 0, parent = this.world) { const k = new Kit(); build(k); const g = k.mesh(); g.traverse(o => { if (o.isMesh) o.material = this.mat; }); g.position.set(x, -y, z); parent.add(g); return g; }
  // the tracks of a way. paint(y): colours at this height of the page
  rails(way, r, paint, { pegs = true } = {}) {
    const k = r * .66, rod = Math.max(1.5, r * .135), lanes = [[1, 1], [1, -1], [-1, 1], [-1, -1]], ties = [], hoops = [], posts = [], rings = [];
    const N = way.T.map(t => new THREE.Vector3(-t.y, t.x, 0)), on = (i, l) => { const q = way.K[i]; if (q === 'ring') return true; if (q !== 'rail') return false; return N[i].y * l[0] < .15 || Math.abs(N[i].y) < .25; };
    for (const l of lanes) { let list = [], tone = null; const flush = () => { if (list.length > 2) this.tube(list, rod, tone); list = []; };
      for (let i = 0; i < way.n; i++) { if (!on(i, l)) { flush(); continue; } const c = paint(-way.P[i].y)[0]; if (c !== tone) { const last = list.at(-1); flush(); tone = c; if (last) list.push(last); } list.push(way.P[i].clone().addScaledVector(N[i], l[0] * k).addScaledVector(ZA, l[1] * k)); } flush(); }
    let tie = 0, post = 60, pipe = null; const pipes = [];
    for (let i = 0; i < way.n; i++) { const q = way.K[i]; if (q === 'rail' || q === 'ring') { if ((tie += STEP) >= r * 2.4) { tie = 0; (q === 'ring' ? hoops : ties).push(i); } if ((post += STEP) >= 170) { post = 0; posts.push(i); } } if (q === 'pipe') { if (pipe === null) pipe = i; } else if (pipe !== null) { pipes.push([pipe, i]); pipe = null; } } if (pipe !== null) pipes.push([pipe, way.n - 1]);
    const many = (g, list, fit, tone) => { if (!list.length) return g.dispose(); const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: .34, metalness: .1 }), list.length), c = new THREE.Color(); list.forEach((i, n) => { fit(i); m.setMatrixAt(n, M4); m.setColorAt(n, c.set(tone(i))); }); m.castShadow = true; m.frustumCulled = false; this.world.add(m); };
    const frame = (i, half) => { const t = way.T[i], n = N[i], down = n.y > 0 ? -1 : 1; W.copy(ZA).normalize(); V.copy(n).multiplyScalar(half ? down : 1); M4.makeBasis(W, V, t).setPosition(way.P[i]); };
    const tone = i => paint(-way.P[i].y)[1];
    many(new THREE.TorusGeometry(r * .84, rod * .8, 6, 14, Math.PI), ties, i => frame(i, true), tone); many(new THREE.TorusGeometry(r * 1.06, rod * .8, 6, 26), hoops, i => frame(i, false), tone);
    if (pegs) many(new THREE.CylinderGeometry(rod * 1.1, rod * 1.1, 46, 8).rotateX(Math.PI / 2), posts, i => { const t = N[i]; M4.makeTranslation(way.P[i].x + t.x * (t.y > 0 ? -1 : 1) * r * 1.05, way.P[i].y + t.y * (t.y > 0 ? -1 : 1) * r * 1.05, -23); }, tone);
    for (const [a, b] of pipes) { const p = way.P[a], q = way.P[b], h = p.distanceTo(q); if (h < 20) continue; const g = new THREE.CylinderGeometry(r * 1.16, r * 1.16, h, 40, 1, true); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, 0); const m = this.mesh(g, this.glass, false); m.receiveShadow = false; for (let y = 0; y <= h; y += Math.max(70, h / Math.max(1, Math.round(h / 210)))) rings.push([p.x, p.y - Math.min(y, h)]); }
    if (rings.length) { const m = new THREE.InstancedMesh(new THREE.TorusGeometry(r * 1.17, rod, 8, 30).rotateX(Math.PI / 2 - .32), new THREE.MeshStandardMaterial({ roughness: .3, metalness: .1 }), rings.length), c = new THREE.Color(); rings.forEach(([x, y], i) => { m.setMatrixAt(i, M4.makeTranslation(x, y, 0)); m.setColorAt(i, c.set(paint(-y)[1])); }); m.castShadow = true; m.frustumCulled = false; this.world.add(m); }
    return way;
  }
  // a wheel with an icon. The outer ring turns when the order goes round it
  disc(x, y, r, svg, tone, ink) {
    const g = new THREE.Group(); g.position.set(x, -y, -14); this.world.add(g);
    const body = new THREE.CylinderGeometry(r * .8, r * .84, 26, 72).rotateX(Math.PI / 2), paint = (q, c) => { const k = new THREE.Color(c), a = new Float32Array(q.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = k.r; a[i + 1] = k.g; a[i + 2] = k.b; } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; };
    const add = (q, c, to = g) => { const m = new THREE.Mesh(paint(q, c), this.mat); m.castShadow = m.receiveShadow = true; to.add(m); return m; };
    add(body, tone); add(new THREE.TorusGeometry(r * .8, r * .035, 12, 90).translate(0, 0, 12), C.white); const rim = new THREE.Group(); g.add(rim); add(new THREE.TorusGeometry(r * .93, r * .045, 12, 100), ink, rim); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; add(new THREE.SphereGeometry(r * .055, 16, 12).translate(Math.cos(a) * r * .93, Math.sin(a) * r * .93, 5), i % 3 ? C.white : C.orange, rim); }
    const k = new Kit(); iconTube(k, svg, ink === C.navy ? C.navy : C.white, tone === C.orange ? C.white : C.orange, [0, 0, 0], r * .47, .1); const icon = k.mesh(); icon.traverse(o => { if (o.isMesh) o.material = this.mat; }); icon.position.z = 22; g.add(icon); return { x, y, r, rim, turn: 0, v: 0 };
  }
  spheres(n, r, tones) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 18, 12), this.ballMat, n), c = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, c.set(tones[i % tones.length])); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; this.world.add(m); return m; }
  // a tray in which every ball is one real thing: 35 projects are 35 balls
  tray(box, n, seed) {
    const w = box.w - 16, r0 = Math.sqrt(w * (box.h - 8) * .78 / (Math.PI * 175)), r = Math.min(r0, 9.5), cols = Math.floor((w - r) / (r * 2)), R = seeded(seed * 77 + 5), m = this.spheres(n, r, [C.orange, C.navy, C.cream, C.amber, C.orange, C.steel, C.navy]), list = [], left = box.x + 8 + (w - r - cols * r * 2) / 2;
    for (let i = 0; i < n; i++) { const pair = cols * 2 - 1, row = Math.floor(i / pair) * 2 + (i % pair >= cols ? 1 : 0), col = i % pair >= cols ? i % pair - cols : i % pair; list.push({ x: left + r + col * r * 2 + (row % 2 ? r : 0), y: box.y + box.h - r - row * r * 1.74, z: (R() - .5) * 5, late: i / n * (n > 60 ? 1.5 : .9) + R() * .12, from: box.x + box.w * (.3 + R() * .4) }); }
    const wall = [[box.x, box.y + 8], [box.x, box.y + box.h], [box.x + box.w, box.y + box.h], [box.x + box.w, box.y + 8]]; for (const z of [-15, 15]) { const pts = []; wall.forEach(([x, y], i) => { if (!i) { pts.push(new THREE.Vector3(x, -y, z)); return; } const [a, b] = wall[i - 1], k = Math.max(2, Math.round(Math.hypot(x - a, y - b) / 9)); for (let j = 1; j <= k; j++) pts.push(new THREE.Vector3(mix(a, x, j / k), -mix(b, y, j / k) - z * .42 + (j === k && 0), z)); }); for (let q = 0; q < 2; q++) for (let i = 1; i < pts.length - 1; i++) pts[i].x = (pts[i - 1].x + pts[i].x + pts[i + 1].x) / 3, pts[i].y = (pts[i - 1].y + pts[i].y + pts[i + 1].y) / 3; this.tube(pts, this.phone ? 2 : 2.8, z > 0 ? (this.dark ? C.cream : C.navy) : C.steel); }
    const act = { box, t: -1, end: 3.6, go: t => { list.forEach((b, i) => { const u = t - b.late; if (u <= 0) { M4.makeScale(0, 0, 0); m.setMatrixAt(i, M4); return; } const fall = b.y - box.y + 90, T = Math.sqrt(2 * fall / 2600), k = u / T; let y = b.y; if (k < 1) y = b.y - fall * (1 - k * k); else { const q = (u - T) / .3; if (q < 1) y -= fall * .07 * 4 * q * (1 - q); } M4.makeTranslation(mix(b.from, b.x, smooth(Math.min(1, k * 1.1))), -y, b.z); m.setMatrixAt(i, M4); }); m.instanceMatrix.needsUpdate = true; } }; act.go(0); this.acts.push(act); return act;
  }
  block(x, y, w, h, d, color, rad = 8, z = 0) { const g = new RoundedBoxGeometry(w, h, d, 3, Math.min(rad, d / 2.1, h / 2.1)), k = new THREE.Color(color), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = k.r; a[i + 1] = k.g; a[i + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.translate(x, -y, z); return this.mesh(g); }
  // the bowl at the end: the order goes round and comes to rest in the middle
  bowl(x, y, r) { const p = []; for (let i = 0; i <= 26; i++) { const u = i / 26; p.push(new THREE.Vector2(Math.max(.01, u * r), (u ** 2.1) * r * .42)); } for (let i = 1; i < 6; i++) p.push(new THREE.Vector2(r + Math.sin(i / 5 * 3.14) * 5, r * .42 + 3 - i * 2.4)); const g = new THREE.LatheGeometry(p, 80), a = new Float32Array(g.attributes.position.count * 3), k1 = new THREE.Color(C.cream), k2 = new THREE.Color(C.orange); for (let i = 0; i < g.attributes.position.count; i++) { const q = Math.hypot(g.attributes.position.getX(i), g.attributes.position.getZ(i)), k = i % 32 > 26 || q > r * .99 ? k2 : k1; const f = k === k1 ? .68 + .32 * Math.min(1, q / r) ** 1.3 : 1; a.set([k.r * (f * .3 + .7), k.g * f, k.b * f * f], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); const m = this.mesh(g, Object.assign(this.mat.clone(), { side: THREE.DoubleSide })); m.position.set(x, -y, 0); m.rotation.x = .62; return m; }

  // ---- every frame ----
  size(w, h) { const over = this.over = this.phone ? 120 : 180; this.w = w; this.vh = h; this.h = h + over * 2; this.ratio(); const c = this.sun.shadow.camera, a = w / 2 + 120, b = this.h / 2 + 120; c.left = -a; c.right = a; c.top = b; c.bottom = -b; c.near = 10; c.far = 2600; c.updateProjectionMatrix(); this.wall.scale.set(w * 1.3, this.h * 1.3, 1); }
  ratio() { const d = Math.min(devicePixelRatio || 1, this.phone ? 1.75 : 2) * [1, .8, .62, .5][this.level]; this.renderer.setPixelRatio(Math.max(.5, d)); this.renderer.setSize(this.w, this.h, false); this.canvas.style.width = `${this.w}px`; this.canvas.style.height = `${this.h}px`; this.camera.aspect = this.w / this.h; this.camera.fov = 2 * Math.atan(this.h / 2 / this.D) * 180 / Math.PI; this.camera.updateProjectionMatrix(); }
  judge(ms) { if (ms > 1000) return; this.times.push(ms); this.sum = (this.sum || 0) + ms; if (this.times.length < 40 && (this.sum < 1400 || this.times.length < 6)) return; const t = [...this.times].sort((a, b) => a - b)[this.times.length >> 1]; this.times = []; this.sum = 0; if (t > 25 && this.level < 3) { this.level = Math.min(3, this.level + (t > 70 ? 3 : 1)); if (this.level > 1) this.renderer.shadowMap.enabled = false, this.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); this.ratio(); } else if (t > 66 && this.level === 3) this.dead = true; }
  // top: how far the page has moved over the start of the run, in pixels
  place(top) { const y = this.top = top - this.over; this.canvas.style.transform = `translate3d(0,${y}px,0)`; const cy = -(y + this.h / 2); this.camera.position.set(this.w / 2, cy, this.D); this.camera.updateMatrixWorld(); this.wall.position.x = this.w / 2; this.wall.position.y = cy; this.sun.target.position.set(this.w / 2, cy, 0); this.sun.position.set(this.w / 2 - 520, cy + 760, 1150); }
  // the order rolls to the height that is being read
  roll(dt, goal, calm) {
    const way = this.way; if (!way) return; const to = way.atY(goal), gap = to - this.s, was = this.s; if (calm || Math.abs(gap) > 5200) this.s = to - (calm ? 0 : Math.sign(gap) * 1400); else { const want = clamp(gap * 3.4, -2600, 2600), k = 1 - Math.exp(-dt * (Math.abs(want) > Math.abs(this.v) ? 3.6 : 9)); this.v += (want - this.v) * k; this.s += this.v * dt; if (Math.abs(gap) < .4 && Math.abs(this.v) < 3) { this.s = to; this.v = 0; } }
    this.s = clamp(this.s, 0, way.length); const d = this.s - was; way.at(this.s, this.ball.position); const t = way.tangent(this.s), kind = this.kind = way.K[clamp(Math.round(this.s / STEP), 0, way.n - 1)]; if (this.end && this.s > this.end.from) this.spiral();
    if (d) { const side = V.set(-t.y, t.x, 0).cross(t).normalize(); Q.setFromAxisAngle(side.z < 0 ? side : side.negate(), (t.x < -.02 ? -1 : 1) * d / this.r); this.ball.quaternion.premultiply(Q); if (kind === 'pipe') this.ball.quaternion.premultiply(Q.setFromAxisAngle(W.set(0, 1, 0), d * .004)); }
    for (const w of this.discs || []) { const near = Math.hypot(this.ball.position.x - w.x, -this.ball.position.y - w.y) < w.r + this.r * 3; if (near) w.v = clamp(Math.abs(d) / Math.max(dt, .004) / w.r, 0, 9) * (w.x > this.w / 2 ? -1 : 1) * Math.sign(d || 1); w.v *= Math.exp(-dt * .9); w.rim.rotation.z += w.v * dt; if (Math.abs(w.v) > .03) this.busy = true; }
  }
  spiral() { const { x, y, r, from } = this.end, L = this.way.length - from, u = clamp((this.s - from) / L), a = -Math.PI * .1 + u * 15, q = r * .86 * (1 - smooth(u * 1.02)), h = (q / r) ** 2.1 * r * .42 + this.r * .95; V.set(Math.cos(a) * q, h, Math.sin(a) * q).applyAxisAngle(W.set(1, 0, 0), .62); this.ball.position.set(x + V.x, -y + V.y, V.z); }
  update(dt, top, calm = false) {
    this.t += dt; this.busy = false; this.place(top); this.roll(dt, top + this.vh * (this.phone ? .6 : .56), calm);
    for (const a of this.acts) { if (a.t < 0) { if (a.hold) continue; const y = a.box.y + a.box.h * .6; if (y < top + this.vh * .96 && y > top - 400 || calm) a.t = calm ? a.end : 0; else if (y < top) a.t = a.end; else continue; a.go(a.t); } if (a.t < a.end) { a.t = Math.min(a.end, a.t + dt); a.go(a.t); this.busy = true; } }
    if (Math.abs(this.v) > 1) this.busy = true;
  }
  draw() { this.renderer.render(this.scene, this.camera); }
}
export { C as RUN_COLORS };
