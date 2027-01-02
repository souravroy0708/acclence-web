// The models of the Acclence world. Every island is about 5 units wide and stands on y = 0.
import * as THREE from 'three';
import { C, Kit, grow, iconTube } from './kit.js';
import { clamp, pop, smooth } from './engine.js';
const PI = Math.PI, loop = (t, s, at = 0) => ((t / s + at) % 1 + 1) % 1, edge = (k, w = .12) => smooth(k / w) * smooth((1 - k) / w);
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

export const base = (k, w = 5, d = 5, r = 1.1) => k.plate(w, d, .34, r, C.white, 0, -.34, 0).plate(w - .12, d - .12, .09, r, C.orange, 0, -.43, 0).plate(w - .3, d - .3, .5, r, C.mist, 0, -.92, 0).plate(w - 1.1, d - 1.1, .42, r * .8, C.blue, 0, -1.33, 0);
const pawn = (k, x, z, color = C.navy, y = 0, s = 1) => k.tube(.055 * s, .13 * s, .3 * s, color, x, y, z, { n: 18 }).ball(.095 * s, color === C.orange ? C.white : C.amber, x, y + .38 * s, z, { n: 18 });
const tree = (k, x, z, s = 1) => k.tube(.035 * s, .045 * s, .22 * s, C.grey, x, 0, z, { n: 10 }).ball(.2 * s, C.blue, x, .4 * s, z, { n: 18 }).ball(.14 * s, C.mist, x + .1 * s, .55 * s, z + .04, { n: 16 });
const windows = (k, w, h, x, y, z, nx, ny, turn, size = [.16, .17], skip = () => false) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { if (skip(i, j)) continue; const a = -w / 2 + (i + .5) * w / nx, b = (j + .5) * h / ny; const c = Math.cos(turn), s = Math.sin(turn); k.add(new THREE.BoxGeometry(size[0], size[1], .03), (i * 7 + j * 5) % 4 ? C.lamp : C.ice, [x + a * c, y + b, z - a * s], [0, turn, 0], 'glass'); } };

export const ISLANDS = {
  // servers
  datacentre(k) {
    base(k); k.plate(4.1, 3.9, .1, .3, C.pale, 0, 0, 0);
    [-1.05, .75].forEach((z, r) => [-1.35, -.45, .45, 1.35].forEach((x, i) => {
      k.box(.78, 1.9, .95, C.navy, x, .1, z, { r: .06 }).box(.82, .09, .99, C.orange, x, 1.99, z, { r: .03 });
      for (let j = 0; j < 8; j++) { k.box(.62, .15, .03, C.deep, x, .24 + j * .215, z + .475, { r: .01 }); for (let n = 0; n < 3; n++) k.add(new THREE.BoxGeometry(.045, .045, .02), (i * 3 + j * 5 + n * 7 + r) % 5 === 0 ? C.orange : C.ice, [x - .22 + n * .09, .315 + j * .215, z + .497], [0, 0, 0], 'hot'); k.add(new THREE.BoxGeometry(.16, .03, .02), C.blue, [x + .18, .315 + j * .215, z + .497]); }
    }));
    k.box(3.6, .07, .07, C.blue, 0, 2.25, -.15).box(.07, .07, 1.8, C.blue, -1.35, 2.25, -.15).box(.07, .07, 1.8, C.blue, 1.35, 2.25, -.15);
    pawn(k, 2.05, 1.9, C.orange); tree(k, -2.05, 1.95); 
  },
  database(k) {
    base(k);
    const stack = (x, z, r, n, h = .46) => { for (let i = 0; i < n; i++) k.tube(r, r, h - .09, C.white, x, .05 + i * h, z, { n: 52 }).tube(r * .985, r * .985, .1, i % 2 ? C.navy : C.orange, x, .05 + i * h + h - .095, z, { n: 52 }); k.tube(r, r, .1, C.pale, x, .05 + n * h, z, { n: 52 }).ring(r * .62, .025, C.blue, x, .155 + n * h, z); };
    stack(-.35, -.35, 1.25, 5); stack(1.45, 1.15, .62, 3, .36); stack(-1.5, 1.45, .48, 2, .36);
    for (let i = 0; i < 5; i++) k.add(new THREE.BoxGeometry(.05, .12, .02), C.amber, [-.35 + .5 * Math.sin(-.3), .27 + i * .46, -.35 + 1.255], [0, 0, 0], 'hot');
    // a light reads the store from bottom to top
    k.part([-.35, .1, -.35], (o, t) => { const v = loop(t, 3.4); o.position.y += v * 2.25; o.scale.set(1, 1, 1).multiplyScalar(edge(v, .08) > .05 ? 1 : .0001); }, q => q.ring(1.27, .035, C.amber, -.35, .1, -.35, { in: 'hot' }));
    pawn(k, .55, 1.85); tree(k, 1.95, -1.6, 1.15); tree(k, 1.5, -1.95, .8);
  },
  cloud(k) {
    base(k);
    k.part([0, 2.2, -.5], (o, t) => { o.position.y += Math.sin(t * .9) * .07; o.scale.setScalar(1 + Math.sin(t * .9 + 1) * .012); }, q => [[-.95, 0, 0, .62], [-.3, .36, .05, .82], [.52, .22, -.05, .72], [1.1, -.04, .05, .5], [.1, -.12, .28, .62]].forEach(([a, b, c, r]) => q.ball(r * 1.12, C.white, -.1 + a * 1.12, 2.25 + b * 1.12, -.5 + c * 1.12, { size: [1, .92, 1] })));
    // data goes up into the cloud
    [-.9, 0, .9].forEach((x, i) => [0, .5].forEach(d => k.part([x, .1, -.5], (o, t) => { const v = loop(t, 2.6, d + i * .21); o.position.y += v * 1.45; grow(o, edge(v)); o.rotation.y = v * 5; }, q => q.box(.2, .2, .2, i === 1 ? '#5f86e8' : C.orange, x, 0, -.5, { in: 'hot' })))); k.add(new THREE.CylinderGeometry(.03, .03, 1.1, 10), C.blue, [-.9, .75, -.5]).add(new THREE.CylinderGeometry(.03, .03, 1.1, 10), C.blue, [.9, .75, -.5]).add(new THREE.CylinderGeometry(.03, .03, 1.1, 10), C.blue, [0, .75, -.5]);
    [[-1.3, 1.05, C.orange], [-.1, 1.35, C.navy], [1.15, 1.05, C.blue]].forEach(([x, z, c], i) => { k.box(.86, .16, .86, c, x, .02, z, { r: .07 }); if (i === 0) k.box(.4, .05, .1, C.white, x, .18, z - .12).box(.4, .05, .1, C.white, x, .18, z + .12); else if (i === 1) k.ring(.2, .04, C.white, x, .2, z); else for (let j = 0; j < 3; j++) k.box(.1, .05, .18 + j * .13, C.white, x - .2 + j * .2, .18, z + .2 - j * .065); });
    for (let i = 0; i < 3; i++) k.box(.5, .1, .5, C.pale, -.9 + i * .9, 0, -.5, { r: .05 });
    pawn(k, 2, .1); tree(k, -2, -1.7, 1.1);
  },
  office(k) {
    base(k);
    k.box(1.9, 2.5, 1.6, C.white, -.65, 0, -.7, { r: .08 }).box(1.98, .1, 1.68, C.navy, -.65, 2.5, -.7).box(.6, .32, .5, C.mist, -.85, 2.6, -.75).box(1.35, 1.35, 1.3, C.pale, 1.1, 0, -.75, { r: .08 }).box(1.43, .09, 1.38, C.orange, 1.1, 1.35, -.75);
    windows(k, 1.6, 2.2, -.65, .2, .115, 5, 5, 0, [.2, .24]); windows(k, 1.3, 2.2, -1.615, .2, -.7, 4, 5, -PI / 2, [.2, .24]); windows(k, 1.1, 1.05, 1.1, .18, -.085, 4, 2, 0, [.18, .3]);
    k.box(.5, .55, .05, C.navy, -.65, 0, .12);
    // the sheet with rows and columns
    k.box(1.7, 1.15, .07, C.white, .95, .62, 1.25, { r: .05 }).box(1.7, .2, .09, C.orange, .95, 1.57, 1.25, { r: .03 }).box(.06, .62, .06, C.grey, .3, 0, 1.25).box(.06, .62, .06, C.grey, 1.6, 0, 1.25);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) k.add(new THREE.BoxGeometry(.3, .13, .02), i === 0 ? C.blue : (i * j) % 3 === 1 ? C.amber : C.mist, [.39 + i * .375, .74 + j * .21, 1.295]);
    pawn(k, -.9, 1.55, C.orange); pawn(k, -1.45, 1.35); pawn(k, -.45, 1.9, C.grey); tree(k, 2.05, .1, 1); tree(k, -2.05, 1.9, .9);
  },
  warehouse(k) {
    base(k, 5.6, 5.2);
    k.shape([[-1.25, 0], [1.25, 0], [1.25, 1.2], [0, 1.85], [-1.25, 1.2]], 1.9, C.white, [-1.05, 0, -2.15], [0, 0, 0]);
    [1, -1].forEach(s => k.box(1.56, .1, 2.2, C.orange, -1.05 + s * .66, 1.5, -1.2, { turn: [0, 0, -s * .48], r: .03 }));
    k.box(1.25, .95, .05, C.navy, -1.05, 0, -.215, { r: .02 }); for (let i = 0; i < 4; i++) k.box(1.2, .035, .03, C.grey, -1.05, .17 + i * .2, -.19);
    // containers
    [[C.navy, 1.05, 0, -1.75], [C.orange, 1.05, .56, -1.75], [C.blue, 2, 0, -1.55]].forEach(([c, x, y, z]) => { k.box(.78, .55, 1.3, c, x, y, z, { r: .03 }); for (let i = 0; i < 6; i++) k.box(.8, .47, .035, c, x, y + .04, z - .5 + i * .2, { r: .01 }); });
    // customs house
    k.box(1.05, .1, .95, C.mist, 1.85, 0, 1.45, { r: .03 }).box(.9, .78, .78, C.white, 1.85, .1, 1.45, { r: .03 }).shape([[-.58, 0], [.58, 0], [0, .34]], .86, C.navy, [1.85, .9, 1.02], [0, 0, 0], { bevel: .02 }); [-.33, -.11, .11, .33].forEach(x => k.tube(.045, .05, .72, C.pale, 1.85 + x, .12, 1.92, { n: 14 })); k.ring(.1, .025, C.orange, 1.85, 1.03, 1.91, { turn: [0, 0, 0] });
    // belt and scanner
    k.box(3, .16, .62, C.navy, -.75, .2, 1.3, { r: .07 }); [-1.9, -.75, .4].forEach(x => k.box(.1, .2, .5, C.grey, x, 0, 1.3)); for (let i = 0; i < 12; i++) k.add(new THREE.CylinderGeometry(.045, .045, .58, 12), C.blue, [-2.1 + i * .245, .365, 1.3], [PI / 2, 0, 0]);
    k.box(.16, 1.05, .12, C.white, -.6, .05, .88).box(.16, 1.05, .12, C.white, -.6, .05, 1.72).box(.34, .22, 1.02, C.orange, -.6, 1.02, 1.3, { r: .06 });
    pawn(k, -2.25, .55, C.orange); tree(k, 2.4, .2, .9);
  },
  store(k) {
    base(k);
    k.box(1.75, 3.1, .2, C.navy, -.55, .05, -.7, { r: .1 }).box(1.56, 2.72, .05, C.white, -.55, .24, -.585, { r: .02 });
    for (let i = 0; i < 6; i++) k.box(.265, .1, .55, i % 2 ? C.white : C.orange, -1.21 + i * .265, 2.52, -.35, { turn: [.5, 0, 0], r: .03 });
    [[-.95, 1.55], [-.2, 1.55], [-.95, .8], [-.2, .8]].forEach(([x, y], i) => k.box(.6, .56, .06, [C.mist, C.amber, C.blue, C.mist][i], x, y, -.56, { r: .05 }));
    k.box(1.3, .24, .07, C.orange, -.55, .38, -.56, { r: .05 });
    const crate = (x, y, z, s, c = C.amber) => k.box(s, s, s, c, x, y, z, { r: .04 }).box(s * .18, s + .012, s + .012, C.white, x, y - .006, z, { r: .01 }); crate(1.15, 0, .3, .72); crate(1.3, 0, 1.15, .6, C.blue); crate(1.1, .72, .35, .48, C.orange); crate(.35, 0, 1.25, .5);
    pawn(k, -1.1, .9); pawn(k, -.45, 1.5, C.orange); tree(k, 2.05, -1.55, 1.15); tree(k, -2.1, .9, .85);
  },
};

// The sign of Acclence, from the outline of the logo. Front faces z
const LOGO = {
  orange: s => { s.moveTo(267, 68); s.lineTo(365, 265); s.lineTo(308, 290); s.lineTo(272, 247); s.lineTo(187, 402); s.bezierCurveTo(270, 335, 380, 285, 495, 245); s.bezierCurveTo(330, 335, 150, 470, 32, 633); s.closePath(); },
  white: s => { s.moveTo(397, 335); s.lineTo(540, 633); s.lineTo(373, 390); s.bezierCurveTo(260, 455, 160, 535, 72, 645); s.bezierCurveTo(150, 505, 270, 410, 397, 335); s.closePath(); },
};
export const sign = (k, height = 3.3, y = .2, dark = C.navy, only = ['orange', 'white']) => {
  const f = height / 580;
  for (const [name, draw] of Object.entries(LOGO)) {
    if (!only.includes(name)) continue;
    const s = new THREE.Shape(); draw(s);
    const g = new THREE.ExtrudeGeometry(s, { depth: 62, bevelThickness: 7, bevelSize: 5, bevelSegments: 3, curveSegments: 24 });
    g.applyMatrix4(new THREE.Matrix4().makeScale(f, -f, f).setPosition(-284 * f, 645 * f + y, -31 * f));
    // the flip turns the faces inside out: put them right again
    const h = g.index ? g.toNonIndexed() : g, p = h.attributes.position; for (let i = 0; i < p.count; i += 3) { const a = [p.getX(i), p.getY(i), p.getZ(i)], b = [p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)]; p.setXYZ(i, ...b); p.setXYZ(i + 2, ...a); } h.computeVertexNormals();
    k.add(h, name === 'orange' ? C.orange : dark);
  }
};
export const hub = k => {
  k.tube(3.1, 3.1, .34, C.white, 0, -.34, 0, { n: 96 }).tube(3.04, 3.04, .09, C.orange, 0, -.43, 0, { n: 96 }).tube(2.9, 2.9, .5, C.mist, 0, -.93, 0, { n: 96 }).tube(2.3, 1.6, .5, C.blue, 0, -1.42, 0, { n: 72 });
  k.ring(2.62, .035, C.blue, 0, .01, 0, { n: 110 }).tube(1.55, 1.62, .16, C.pale, 0, 0, 0, { n: 80 }).ring(1.56, .03, C.orange, 0, .165, 0, { n: 90, in: 'hot' });
};
export const subject = (k, svg) => { base(k, 4.6, 4.6, 1.2); k.tube(1.5, 1.6, .22, C.pale, 0, 0, 0, { n: 72 }).ring(1.52, .03, C.orange, 0, .225, 0, { n: 80, in: 'hot' }); iconTube(k, svg, C.navy, C.orange, [0, 2, 0], 1.42, .095); const R = seeded(9); for (let i = 0; i < 4; i++) { const a = R() * 6.28; k.box(.3, .16 + R() * .3, .3, [C.mist, C.blue, C.amber][i % 3], Math.cos(a) * 1.95, 0, Math.sin(a) * 1.9, { r: .04 }); } };
// people of a staffing team
export const team = k => { base(k); [[0, .5, C.orange, 1.9], [-1.05, -.1, C.navy, 1.6], [1.1, -.05, C.navy, 1.65], [-1.75, 1.05, C.grey, 1.15], [1.7, 1.15, C.grey, 1.15], [.1, -1.3, C.blue, 1.4]].forEach(([x, z, c, s], i) => { k.tube(.28 * s, .42 * s, .09 * s, C.pale, x, 0, z).part([x, .09 * s, z], (o, t) => { const v = loop(t, 5.4, -i * .11), j = v < .12 ? Math.sin(v / .12 * PI) : 0; o.position.y += j * .34; o.scale.set(1 - j * .05, 1 + j * .09, 1 - j * .05).multiplyScalar(Math.max(.001, pop((t - i * .09) / .5))); }, q => q.tube(.13 * s, .3 * s, .78 * s, c, x, .09 * s, z, { n: 30 }).ball(.235 * s, c === C.orange ? C.white : C.amber, x, 1.02 * s, z)); }); };
export const chart = k => { base(k); [[-1.5, 1, C.blue], [-.75, 1.6, C.navy], [0, 1.25, C.blue], [.75, 2.3, C.navy], [1.5, 3, C.orange]].forEach(([x, h, c], i) => k.part([x, 0, .1], (o, t) => o.scale.set(1, Math.max(.001, pop((t - .25 - i * .13) / .6)) * (1 + Math.sin(t * 1.1 - i * .7) * .025 * smooth((t - 1.5) / 1)), 1), q => q.box(.5, h, .5, c, x, 0, .1, { r: .05 }))); const p = [[-1.5, 1.45], [-.75, 2.05], [0, 1.75], [.75, 2.8], [1.5, 3.5]].map(([x, y]) => new THREE.Vector3(x, y, .1)); k.part([-1.5, 1.45, .1], (o, t) => grow(o, smooth((t - 1) / .7)), q => q.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, 'catmullrom', .1), 60, .045, 10), C.amber, undefined, undefined, 'hot')); p.forEach((v, i) => k.part(v.toArray(), (o, t) => grow(o, pop((t - 1.1 - i * .12) / .4) * (1 + Math.max(0, Math.sin(t * 2.2 - i * 1.1)) ** 6 * .5)), q => q.ball(.11, C.white, v.x, v.y, v.z))); tree(k, -2, 1.7); pawn(k, 1.7, 1.6, C.orange); pawn(k, .9, 1.8); };

// An open book. Its pages are made here, the turning page and the paper town are moved in world.js
export const arch = u => .16 * Math.sin(u * 2.7) * (1 - .25 * u);
export const book = k => {
  k.plate(4.7, 3.1, .12, .14, C.navy, 0, -.02, 0);
  [1, -1].forEach(s => {
    const n = 18, shape = new THREE.Shape(); shape.moveTo(0, 0); for (let i = 0; i <= n; i++) shape.lineTo(s * 2.2 * i / n, .16 + arch(i / n)); shape.lineTo(s * 2.2, 0); shape.closePath();
    let g = new THREE.ExtrudeGeometry(shape, { depth: 2.8, bevelEnabled: false });
    k.add(g, C.white, [0, .1, -1.4]);
    for (let j = 0; j < 9; j++) { const w = [.86, .7, .8, .55, .84, .66, .78, .5, .72][j]; const q = []; for (let i = 0; i <= 10; i++) { const u = .12 + (w - .12) * i / 10; q.push(new THREE.Vector3(s > 0 ? 2.2 * u : -2.2 * (1.0 - .04 - (w - u) * 1) , .283 + arch(s > 0 ? u : .96 - w + u), -1.08 + j * .27)); } if (s < 0 || j > 4) k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 12, .022, 6), j === 0 ? C.orange : C.blue); }
  });
  k.box(.14, .05, 3.4, C.orange, .1, .2, .25, { r: .02 });
};

// ---- Subjects of the website as small scenes ----
const wheel = (k, x, y, z, r = .3, speed = -5) => k.part([x, y, z], (o, t) => { o.rotation.z = t * speed; }, q => q.box(r * .8, .07, .24, C.grey, x, y - .035, z).tube(r, r, .2, C.deep, x, y - .1, z, { turn: [PI / 2, 0, 0], n: 30 }).tube(r * .5, r * .5, .22, C.mist, x, y - .11, z, { turn: [PI / 2, 0, 0], n: 7 }));
const road = (k, z = .5) => { k.box(4.7, .05, 1.9, C.grey, 0, 0, z, { r: .02 }); for (let i = 0; i < 5; i++) k.part([0, .05, z], (o, t) => { const v = loop(t, 2.4, -i / 5); o.position.x = 2.15 - v * 4.3; o.scale.x = Math.max(.001, edge(v, .08)); }, q => q.box(.5, .02, .09, C.white, 0, .05, z)); };
export const SUBJECTS = {
  truck(k) {
    base(k); road(k, .55); const z = .55;
    k.part([0, .4, z], (o, t) => { o.position.y += Math.abs(Math.sin(t * 8.5)) * .022 + Math.sin(t * 2.1) * .012; o.rotation.z = Math.sin(t * 3.1) * .006; }, q => { q.box(2.6, 1.55, 1.25, C.white, -.55, .52, z, { r: .07 }).box(2.62, .22, 1.27, C.orange, -.55, .78, z, { r: .02 }).box(3.9, .14, 1.05, C.navy, .05, .38, z, { r: .05 });
    k.box(.95, 1.2, 1.2, C.orange, 1.42, .45, z, { r: .16 }).box(.5, .46, 1.0, C.deep, 1.68, 1.02, z, { r: .06 }).box(.34, .46, 1.215, C.deep, 1.45, 1.02, z, { r: .05 }).box(.1, .12, .24, C.lamp, 1.9, .62, z + .35, { in: 'hot' }).box(.1, .12, .24, C.lamp, 1.9, .62, z - .35, { in: 'hot' }); });
    [-1.45, -.75, 1.4].forEach(x => { wheel(k, x, .33, z + .58); wheel(k, x, .33, z - .58); });
    k.box(.5, .5, .5, C.amber, -1.7, 0, -1.3).box(.42, .42, .42, C.blue, -1.1, 0, -1.45).box(.36, .36, .36, C.orange, -1.62, .5, -1.32); tree(k, 1.5, -1.5, 1.35); tree(k, 2, -1.1, .9);
  },
  factory(k) {
    base(k); k.box(3.6, 1.3, 1.9, C.white, -.15, 0, -.35, { r: .04 });
    [-1.35, -.15, 1.05].forEach(x => k.shape([[-.6, 0], [.6, 0], [-.6, .72]], 1.84, C.orange, [x, 1.3, -1.27], [0, 0, 0], { bevel: .02 }));
    windows(k, 3.3, .5, -.15, .62, .615, 6, 1, 0, [.36, .32]); k.box(.62, .52, .05, C.navy, -.15, 0, .61);
    k.tube(.17, .24, 2.9, C.pale, 1.95, 0, -.9).ring(.19, .05, C.orange, 1.95, 2.55, -.9).ring(.185, .05, C.orange, 1.95, 2.85, -.9); [0, 1, 2, 3].forEach(i => k.part([1.95, 3, -.9], (o, t) => { const v = loop(t, 4.2, i / 4); o.position.x += v * v * .95; o.position.y += v * 1.15; grow(o, (.45 + v * .75) * edge(v, .2)); }, q => q.ball(.36, C.white, 1.95, 3, -.9)));
    k.box(2.3, .14, .44, C.navy, .5, .22, 1.35).box(.1, .22, .36, C.grey, -.4, 0, 1.35).box(.1, .22, .36, C.grey, 1.4, 0, 1.35); [0, 1, 2].forEach(i => k.part([.5, .36, 1.35], (o, t) => { const v = loop(t, 5, i / 3); o.position.x += -1 + v * 2; grow(o, edge(v, .1)); }, q => q.box(.32, .32, .32, i === 1 ? C.amber : C.orange, .5, .36, 1.35))); pawn(k, -1.3, 1.4, C.orange); tree(k, -2, .9);
  },
  cup(k) {
    base(k); k.box(2.9, 1.5, 1.5, C.white, 0, 0, -.9, { r: .06 }).box(3, .12, 1.6, C.navy, 0, 1.5, -.9); for (let i = 0; i < 8; i++) k.box(.36, .09, .75, i % 2 ? C.white : C.orange, -1.26 + i * .36, 1.18, .05, { turn: [.42, 0, 0] }); windows(k, 2.4, .6, 0, .42, -.135, 3, 1, 0, [.62, .52]);
    k.tube(.62, .46, .85, C.orange, .1, 1.62, -.9, { n: 44 }).tube(.55, .55, .03, '#5a3320', .1, 2.455, -.9, { n: 40 }).ring(.27, .075, C.orange, .76, 2.05, -.9, { turn: [0, 0, 0] }); [0, 1, 2].forEach(i => k.part([.1, 2.5, -.9], (o, t) => { const v = loop(t, 3, i / 3); o.position.x += Math.sin(v * 7 + i * 2) * .12; o.position.y += v * .95; grow(o, (.5 + v * .6) * edge(v, .25)); }, q => q.ball(.17, C.white, .1, 2.5, -.9, { n: 18 })));
    [[-1.3, 1.3], [1.2, 1.35]].forEach(([x, z]) => { k.tube(.42, .42, .06, C.pale, x, .5, z).tube(.05, .05, .5, C.grey, x, 0, z).tube(.09, .07, .13, C.orange, x, .56, z, { n: 18 }); pawn(k, x + .62, z + .1, x < 0 ? C.navy : C.orange); }); tree(k, 2.05, -.3);
  },
  bell(k) {
    base(k); k.box(3.2, .95, 1, C.navy, 0, 0, .35, { r: .07 }).box(3.4, .12, 1.15, C.white, 0, .95, .35).box(3.05, .07, .05, C.orange, 0, .3, .86);
    k.tube(.78, .86, .12, C.navy, -.1, 1.07, .35, { n: 50 }).part([-.1, 1.19, .35], (o, t) => { const v = loop(t, 3.2), h = v < .4 ? Math.sin(v * 70) * (1 - v / .4) ** 2 : 0; o.rotation.z = h * .16; o.scale.y = 1 - Math.max(0, .05 - Math.abs(v - .01)) * 2; }, q => q.add(new THREE.SphereGeometry(.7, 44, 20, 0, 6.3, 0, PI / 2), C.orange, [-.1, 1.19, .35]).tube(.05, .05, .16, C.navy, -.1, 1.86, .35, { n: 16 }).ball(.1, C.navy, -.1, 2.05, .35));
    k.box(2.6, 2, .1, C.white, 0, .1, -1.5, { r: .04 }); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) k.box(.34, .5, .06, C.mist, -.96 + i * .48, .9 + j * .6, -1.43).ball(.045, C.orange, -.96 + i * .48, 1.1 + j * .6, -1.36, { n: 12 }); pawn(k, .95, -.65, C.orange, 0, 2.2); k.box(.5, .62, .28, C.orange, 1.75, 0, 1.5, { r: .06 }).box(.18, .12, .05, C.navy, 1.75, .6, 1.5); pawn(k, 1.2, 1.65); tree(k, -2, 1.6);
  },
  cart(k) {
    base(k); const z = .1; k.box(1.9, .09, 1.1, C.navy, 0, .62, z); for (let i = 0; i < 7; i++) k.box(.05, .8, .05, C.orange, -.9 + i * .3, .68, z + .55).box(.05, .8, .05, C.orange, -.9 + i * .3, .68, z - .55); [.05, .4, .75].forEach(y => k.box(1.95, .055, .055, C.orange, 0, .68 + y, z + .56).box(1.95, .055, .055, C.orange, 0, .68 + y, z - .56).box(.055, .055, 1.12, C.orange, .95, .68 + y, z).box(.055, .055, 1.12, C.orange, -.95, .68 + y, z));
    k.box(.07, .07, 1.2, C.navy, -1.55, 1.85, z).box(.07, 1.35, .07, C.navy, -1.25, .6, z + .5, { turn: [0, 0, .45] }).box(.07, 1.35, .07, C.navy, -1.25, .6, z - .5, { turn: [0, 0, .45] }); [[-.7, .5], [.7, .5], [-.7, -.3], [.7, -.3]].forEach(([x, q]) => wheel(k, x, .2, q, .19, 0)); k.box(1.6, .1, .08, C.navy, 0, .32, .5).box(1.6, .1, .08, C.navy, 0, .32, -.3);
    [[-.45, .72, .7, .8, C.amber, 0], [.42, .72, .6, 1.1, C.blue, .2], [-.4, 1.52, .5, .5, C.white, .4]].forEach(([x, y, w, h, c, r], i) => k.part([x, y, z], (o, t) => { const c = t < 6 ? t + .2 : (t - 6) % 7, v = c - .7 - i * .24, e = t < 6 ? 0 : 1 - smooth(c / .35); o.position.y += v >= 0 && v < .5 ? (1 - v / .5) ** 2 * 1.6 : 0; grow(o, v >= 0 ? pop(v / .4) : e); }, q => q.box(w, h, w, c, x, y, z, { turn: [0, r, 0] }))); tree(k, 1.9, -1.6, 1.2); k.box(.5, .5, .5, C.orange, 1.7, 0, 1.3); pawn(k, -1.9, 1.3);
  },
  code(k) {
    base(k); k.box(3.3, .14, 2.1, C.navy, 0, .05, .55, { r: .06 }); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) k.box(.26, .04, .22, C.blue, -1.28 + i * .32, .19, -.1 + j * .29); k.box(1, .02, .5, C.grey, 0, .19, 1.2);
    k.box(3.3, 2.15, .1, C.navy, 0, .2, -.62, { r: .05, turn: [-.2, 0, 0] }).box(3.06, 1.92, .03, C.white, 0, .31, -.56, { turn: [-.2, 0, 0] });
    [[-.95, .85, C.orange], [-.55, 1.25, C.blue], [-.35, 1.0, C.navy], [-.7, .8, C.amber], [-.95, 1.2, C.blue]].forEach(([x, w, c], i) => { const y = 1.85 - i * .32 * .98, z = -.62 - (1.85 - i * .314 - 1.27) * .2 + .07; k.part([x - .25, y, z], (o, t) => { const v = t < 6 ? t : (t - 6) % 6.5; o.scale.x = Math.max(.001, smooth((v - .3 - i * .5) / .5)); }, q => q.box(w, .12, .03, c, x + w / 2 - .25, y, z, { turn: [-.2, 0, 0] })); });
    [[-1, .35, 0], [-1, -.35, 1], [1, .35, 1], [1, -.35, 0]].forEach(([s, y, q]) => k.add(new THREE.BoxGeometry(.13, .72, .13), C.orange, [s * (q ^ (s > 0) ? .62 : .62) + s * .28, 3.05 + y * .72, -.9], [0, 0, (y > 0 ? -1 : 1) * s * -.7])); k.add(new THREE.BoxGeometry(.13, 1.1, .13), C.navy, [0, 3.05, -.9], [0, 0, -.3]); pawn(k, 2, 1.7, C.orange); tree(k, -2.1, -1.4);
  },
  play(k) {
    base(k); k.box(3.7, 2.3, .16, C.navy, 0, .55, -.7, { r: .08 }).box(3.46, 2.06, .04, C.white, 0, .67, -.61).box(.12, .6, .12, C.grey, -1.2, 0, -.7).box(.12, .6, .12, C.grey, 1.2, 0, -.7); k.part([0, 1.74, -.5], (o, t) => grow(o, 1 + Math.sin(t * 2.6) * .05), q => q.tube(.66, .66, .12, C.orange, 0, 1.68, -.53, { turn: [PI / 2, 0, 0], n: 50 }).shape([[-.2, -.3], [.34, 0], [-.2, .3]], .06, C.white, [0, 1.74, -.44], [0, 0, 0], { bevel: .02 })); k.box(3, .07, .05, C.mist, 0, .8, -.58); k.part([-1.5, .795, -.57], (o, t) => { o.scale.x = Math.max(.001, loop(t, 7)); }, q => q.box(3, .08, .06, C.orange, 0, .795, -.57));
    for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { k.box(.44, .22, .4, j ? C.blue : C.navy, -1.24 + i * .62, 0, .75 + j * .8).box(.44, .5, .1, j ? C.blue : C.navy, -1.24 + i * .62, 0, .98 + j * .8); if ((i + j) % 2) pawn(k, -1.24 + i * .62, .75 + j * .8, C.orange, .2, .9); } tree(k, 2.1, -1.5);
  },
  bolt(k) {
    base(k); [-1.45, 1.05].forEach((x, n) => { const s = n ? .82 : 1, z = n ? -1.1 : -.5; [[-.35, -.35], [.35, -.35], [-.35, .35], [.35, .35]].forEach(([a, b]) => k.add(new THREE.CylinderGeometry(.03, .045, 3.1 * s, 8), C.navy, [x + a * .55 * s, 1.55 * s, z + b * .55 * s], [-b * .36, 0, a * .36])); [1.9, 2.5].forEach((y, i) => { k.box((1.9 - i * .5) * s, .08, .08, C.navy, x, y * s, z); [-1, 1].forEach(q => k.tube(.05, .05, .16, C.orange, x + q * (.88 - i * .25) * s, (y - .16) * s, z, { n: 12 })); }); [.6, 1.2].forEach(y => k.box((.62 - y * .18) * s, .05, .05, C.grey, x, y * s, z + .2)); });
    k.part([.15, .6, .87], (o, t) => { const v = loop(t, 2.4), j = v < .18 ? Math.sin(v / .18 * PI) : 0; o.position.y += Math.sin(t * 1.5) * .05; grow(o, 1 + j * .14); o.rotation.y = Math.sin(t * .8) * .3; }, q => q.shape([[.16, 1.15], [-.52, -.12], [-.06, -.12], [-.22, -1.15], [.54, .24], [.06, .24]], .24, C.orange, [.15, 1.75, .75], [0, 0, 0], { bevel: .05 })); k.tube(.62, .72, .2, C.pale, .15, 0, .87).ring(.64, .03, C.orange, .15, .2, .87, { in: 'hot' });
    for (let i = 0; i < 2; i++) k.box(1, .05, .72, C.navy, 1.55, .35, .55 + i * .95, { turn: [.45, 0, 0] }).box(.06, .36, .06, C.grey, 1.55, 0, .55 + i * .95); tree(k, -1.9, 1.5, 1.2); pawn(k, -.9, 1.6, C.orange);
  },
  layers(k) {
    base(k); [[.35, C.navy], [1.2, C.blue], [2.05, C.white], [2.9, C.orange]].forEach(([y, c], n) => k.part([0, y, 0], (o, t) => { o.position.y += (1 - smooth((t - .15 - n * .16) / .7)) * 2.4 + Math.sin(t * 1.2 - n * .7) * .05; }, q => { q.plate(2.9, 2.9, .2, .35, c, 0, y, 0); if (n) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => q.tube(.05, .05, .66, C.grey, a * 1.1, y - .64, b * 1.1, { n: 12 })); }));
    // data travels over every layer
    [.55, 1.4, 2.25, 3.1].forEach((y, n) => [0, 1, 2].forEach(i => k.part([0, y, 0], (o, t) => { const v = loop(t, 5 + n * .6, i / 3) * 4, s = Math.floor(v), f = (v - s) * 2.1 - 1.05, d = n % 2 ? -1 : 1, [x, z] = [[f, 1.05], [1.05, -f], [-f, -1.05], [-1.05, f]][s]; o.position.x = x * d; o.position.z = z; o.position.y += Math.sin(t * 1.2 - n * .7) * .05; grow(o, smooth((t - .9) / .4)); }, q => q.box(.24, .24, .24, n % 2 ? C.orange : C.amber, 0, y, 0, { r: .04, in: 'hot' }))));
    pawn(k, 1.95, 1.85, C.orange); tree(k, -2.05, 1.8);
  },
  people: k => team(k),
};
const curve = (k, draw, depth, color, at, f = 1) => { const s = new THREE.Shape(); draw(s); k.add(new THREE.ExtrudeGeometry(s, { depth, bevelThickness: .06, bevelSize: .06, bevelSegments: 4, curveSegments: 22 }), color, at, [0, 0, 0], 'solid', f); };
const foot = k => { base(k); k.tube(1.35, 1.48, .2, C.pale, 0, 0, 0, { n: 72 }).ring(1.38, .03, C.orange, 0, .2, 0, { n: 80, in: 'hot' }); };
const shield = s => { s.moveTo(0, 1.3); s.bezierCurveTo(.45, 1.08, .78, 1, 1.12, .96); s.bezierCurveTo(1.16, -.1, .82, -.95, 0, -1.4); s.bezierCurveTo(-.82, -.95, -1.16, -.1, -1.12, .96); s.bezierCurveTo(-.78, 1, -.45, 1.08, 0, 1.3); };
Object.assign(SUBJECTS, {
  clock(k) {
    foot(k); k.tube(1.5, 1.5, .34, C.navy, 0, 1.63, 0, { turn: [PI / 2, 0, 0], n: 72 }).tube(1.3, 1.3, .06, C.white, 0, 1.77, .17, { turn: [PI / 2, 0, 0], n: 72 });
    for (let i = 0; i < 12; i++) { const a = i * PI / 6; k.add(new THREE.BoxGeometry(i % 3 ? .05 : .09, i % 3 ? .13 : .24, .05), i % 3 ? C.grey : C.navy, [Math.sin(a) * 1.08, 1.8 + Math.cos(a) * 1.08, .21], [0, 0, -a]); }
    k.part([0, 1.8, .25], (o, t) => { o.rotation.z = -.9 - t / 12 * .52; }, q => q.box(.13, .74, .06, C.navy, 0, 1.76, .25)).part([0, 1.8, .29], (o, t) => { const s = Math.floor(t * 1.6), f = smooth(clamp((t * 1.6 - s) / .35)); o.rotation.z = .36 - (s + f) * PI / 30 * 2; }, q => q.box(.1, 1.02, .06, C.orange, 0, 1.76, .29)).ball(.12, C.orange, 0, 1.8, .28); [-.7, .7].forEach(x => k.box(.2, .5, .34, C.navy, x, .16, 0, { turn: [0, 0, x * -.5] })); pawn(k, 1.7, 1.5, C.orange); tree(k, -1.9, 1.3);
  },
  shield(k) { foot(k); curve(k, shield, .3, C.navy, [0, 1.85, -.2], 1.12); curve(k, shield, .1, C.orange, [0, 1.87, .14], .86); k.part([0, 1.85, .36], (o, t) => grow(o, pop((t - .8) / .45) * (1 + Math.max(0, Math.sin(t * 1.6)) ** 8 * .16)), q => q.add(new THREE.BoxGeometry(.18, .58, .12), C.white, [-.3, 1.76, .36], [0, 0, .78]).add(new THREE.BoxGeometry(.18, 1.06, .12), C.white, [.2, 1.94, .36], [0, 0, -.66])); [0, .5].forEach(d => k.part([0, .22, 0], (o, t) => { const v = loop(t, 3, d); o.scale.set(.75 + v * .7, 1, .75 + v * .7); o.position.y += .02 - v * .03; o.visible = v < .92; }, q => q.ring(1.3, .02, C.orange, 0, .22, 0, { in: 'hot' }))); [[-1.75, 1.3, .45], [1.7, 1.45, .36], [1.9, -1.2, .5]].forEach(([x, z, s], i) => k.box(s, s * 1.6, s, [C.navy, C.blue, C.navy][i], x, 0, z).box(s * 1.02, .05, s * 1.02, C.orange, x, s * 1.6, z)); },
  heart(k) { foot(k); k.part([0, 1.7, 0], (o, t) => { const v = loop(t, 1.5), b = v < .14 ? Math.sin(v / .14 * PI) : v > .2 && v < .36 ? Math.sin((v - .2) / .16 * PI) * .6 : 0; grow(o, 1 + b * .09); }, q => curve(q, s => { s.moveTo(0, -1.15); s.bezierCurveTo(-.6, -.66, -1.35, -.1, -1.35, .56); s.bezierCurveTo(-1.35, 1.2, -.55, 1.5, 0, .84); s.bezierCurveTo(.55, 1.5, 1.35, 1.2, 1.35, .56); s.bezierCurveTo(1.35, -.1, .6, -.66, 0, -1.15); }, .42, C.orange, [0, 1.75, -.25], 1.12)); [[-1.7, .9, C.navy, 1.9], [1.75, .9, C.navy, 1.9], [-1.2, 1.75, C.blue, 1.5], [1.25, 1.75, C.blue, 1.5], [0, 2, C.orange, 1.5]].forEach(([x, z, c, s]) => pawn(k, x, z, c, 0, s)); },
  flow(k) {
    base(k); // an old machine without an interface, a robot arm, and the new application
    k.box(1.15, 1.9, 1.1, C.navy, -1.55, 0, -.4, { r: .06 }).box(.8, .5, .04, '#173f35', -1.55, 1.15, .155); for (let i = 0; i < 3; i++) k.box(.55 - i * .12, .05, .03, '#63e0a8', -1.62, 1.5 - i * .13, .18, { in: 'hot' }); for (let i = 0; i < 4; i++) k.box(.8, .05, .04, C.deep, -1.55, .3 + i * .16, .155);
    k.box(1.25, 1.75, .14, C.navy, 1.6, .3, -.2, { r: .06 }).box(1.1, 1.55, .04, C.white, 1.6, .4, -.12).box(1.1, .26, .05, C.orange, 1.6, 1.69, -.11).box(.1, .35, .1, C.grey, 1.6, 0, -.2); for (let i = 0; i < 4; i++) k.box(.82, .15, .03, i % 2 ? C.amber : C.mist, 1.6, .58 + i * .26, -.09);
    k.tube(.42, .5, .2, C.pale, 0, 0, .6); // the arm turns to the machine, takes a parcel, and brings it to the application
    const way = t => { const v = loop(t, 5); return v < .42 ? smooth(v / .42) : v < .5 ? 1 : v < .92 ? 1 - smooth((v - .5) / .42) : 0; };
    k.part([0, .2, .6], (o, t) => { o.rotation.y = -1.9 + way(t) * 2.55; }, q => q.tube(.3, .34, .28, C.orange, 0, .2, .6).ball(.24, C.navy, 0, .58, .6).add(new THREE.CylinderGeometry(.11, .15, 1.3, 20), C.orange, [-.3, 1.12, .6], [0, 0, .46]).ball(.2, C.navy, -.58, 1.7, .6).add(new THREE.CylinderGeometry(.08, .11, 1.3, 20), C.orange, [.02, 1.97, .6], [0, 0, -1.12]).ball(.14, C.navy, .6, 2.25, .6).box(.06, .3, .06, C.grey, .5, 1.92, .6).box(.06, .3, .06, C.grey, .7, 1.92, .6));
    k.part([0, .2, .6], (o, t) => { o.rotation.y = -1.9 + way(t) * 2.55; const v = loop(t, 5); o.visible = v < .5; }, q => q.box(.3, .3, .3, C.amber, .6, 1.68, .6, { in: 'hot' }));
    k.box(3.5, .09, .5, C.blue, 0, 0, 1.6, { r: .03 }); [0, 1, 2, 3].forEach(i => k.part([0, .09, 1.6], (o, t) => { const v = loop(t, 6, i / 4); o.position.x = -1.6 + v * 3.2; grow(o, edge(v, .08)); }, q => q.box(.28, .28, .28, i % 2 ? C.orange : C.amber, 0, .09, 1.6, { in: 'hot' }))); tree(k, -2, 1);
  },
  mail(k) { foot(k); k.part([0, 1.8, 0], (o, t) => { o.position.y += .12 + Math.sin(t * 1.4) * .08; o.rotation.z = Math.sin(t * 1.1) * .03; }, q => { q.box(2.7, 1.8, .22, C.white, 0, .9, 0, { r: .1 }); q.shape([[-1.28, .82], [1.28, .82], [0, -.28]], .07, C.orange, [0, 1.82, .1], [0, 0, 0], { bevel: .03 }); [[-.68, .5], [.68, -.5]].forEach(([x, r]) => q.add(new THREE.BoxGeometry(1.5, .035, .03), C.blue, [x, 1.3, .125], [0, 0, r + Math.sign(r) * .08])); }); k.part([1.34, 2.66, .12], (o, t) => { const v = loop(t, 2.6), j = v < .2 ? Math.sin(v / .2 * PI) : 0; o.position.y += .12 + Math.sin(t * 1.4) * .08; grow(o, pop((t - .9) / .4) * (1 + j * .25)); }, q => q.ball(.3, C.navy, 1.34, 2.66, .12).add(new THREE.BoxGeometry(.07, .28, .06), C.white, [1.34, 2.66, .41])); pawn(k, -1.8, 1.4, C.orange, 0, 1.4); pawn(k, 1.8, 1.4, C.navy, 0, 1.4); k.box(.3, .3, .3, C.amber, -1.8, 0, -1.4); tree(k, 1.9, -1.4); },
});

// A small flying courier. It also repairs things, see world.js
export const drone = k => { k.box(.62, .2, .42, C.white, 0, 0, 0, { r: .09 }).box(.64, .07, .2, C.orange, 0, .09, 0).ball(.09, C.navy, 0, .02, .22); [[-.42, -.3], [.42, -.3], [-.42, .3], [.42, .3]].forEach(([x, z], i) => { k.box(Math.abs(x) * 1.1, .05, .05, C.navy, x * .6, .14, z * .72, { turn: [0, x * z > 0 ? -.6 : .6, 0], r: .02 }).part([x, .23, z], (o, t) => { o.rotation.y = t * (i % 2 ? 19 : -21); }, q => q.box(.56, .018, .07, C.blue, x, .22, z).tube(.05, .05, .05, C.navy, x, .2, z, { n: 12 })); }); return k; };
