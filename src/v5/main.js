// What the page script uses. Built into docs/assets/js/v5-world.js with src/v5/build.sh
import * as THREE from 'three';
import { C, Kit, live } from './kit.js';
import { ISLANDS, SUBJECTS, chart, hub, sign, subject, team } from './models.js';
import { Engine, clamp, mix, pop, smooth } from './engine.js';
import { PLACES, World } from './world.js';
export { Engine, World, smooth };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const MAKE = { chart, team, ...ISLANDS, ...SUBJECTS };
const model = (kind, icons) => { const k = new Kit(); if (MAKE[kind]) MAKE[kind](k); else if (kind === 'hub') { hub(k); sign(k, 3.3, .16, C.navy); } else subject(k, icons[kind]); return k.mesh(); };

// The scene at the top of a page: one island (or several, one after the other), or the world with nine platforms, one platform or the book
export class Top {
  constructor(engine, kinds, o) { Object.assign(this, { e: engine, kinds, o, t: 0, n: 0, look: { x: 0, y: 0 }, since: 0 }); }
  async build() {
    const kind = this.kinds[0], o = this.o;
    if (['world', 'nine', 'logo', 'book', 'warehouse', 'datacentre'].includes(kind)) this.world = await new World(this.e, { centre: kind === 'logo' ? o.logos[0] : null, logos: kind === 'nine' ? o.logos : [], stations: ['book', 'warehouse', 'datacentre'].includes(kind), phone: o.phone, warm: o.warm }).build();
    else { this.models = []; for (const k of this.kinds) { const m = model(k, o.icons); m.visible = false; this.e.scene.add(m); this.models.push(m); await o.warm?.(); } }
    return this;
  }
  update(dt) {
    this.t += dt; this.since += dt; const t = this.t, w = this.world, near = this.o.phone ? 1.14 : 1, sway = Math.sin(t * .22) * .1;
    if (w) {
      w.look = this.look; if (w.intro < 99) w.skip(); const kind = this.kinds[0];
      if (kind === 'book') return w.update(dt, 4, 1, { ...this.at(w, 4), sway });
      if (kind === 'warehouse') return w.update(dt, 2, 1, { ...this.at(w, 2), sway });
      if (kind === 'datacentre') return w.update(dt, 1, 1, { ...this.at(w, 1), sway });
      const big = kind === 'nine', k = 1 - (1 - smooth(t / 2.2)) ** 2;
      return w.update(dt, 0, smooth((t - .4) / 2.2), { eye: (big ? V(2.8, 5.4, 15.6) : V(3.8, 14.2, 30.5)).multiplyScalar(mix(1.3, 1, k) * (this.o.phone && big ? 1.08 : near)), aim: big ? V(0, 1, 0) : V(0, -.95, .4), sway: sway + (1 - k) * -.7, reach: big ? 10 : 17 });
    }
    const many = this.models.length > 1, hold = 3.4; if (many && this.since > hold) { this.since = 0; this.n = (this.n + 1) % this.models.length; }
    this.models.forEach((m, i) => {
      const late = many && this.t > hold ? .3 : 0, here = Math.max(0, this.since - late), in1 = pop(here / .8), out = many && i === (this.n + this.models.length - 1) % this.models.length && this.t > hold ? smooth(this.since / .38) : 1, on = i === this.n;
      m.visible = on ? here > 0 || !late : out < 1; m.scale.setScalar(Math.max(.001, on ? .5 + .5 * in1 : 1 - out)); m.position.y = on ? (1 - in1) * -4 + Math.sin(t * .8) * .08 : out * 5; if (m.visible) live(m, on ? here : t + 9); m.rotation.y = -.3 + Math.sin(t * .42) * .34 + (on ? (1 - smooth(here / 1.1)) * -1.8 : out * 1.6);
    });
    const c = this.e.camera, d = V(0, 4.5, 12.6).multiplyScalar(near).applyAxisAngle(V(0, 1, 0), this.look.x * -.3); d.y += this.look.y * 1.4; c.position.copy(d).add(V(0, .9, 0)); c.lookAt(0, .9, 0); this.e.sunAt(V(0, 0, 0), 6);
  }
  at(w, i) { const s = (w.path ||= w.stops())[i]; return { eye: s[0], aim: s[1], reach: 9 }; }
}

// Small live models in cards. One renderer draws them all, each into its own little canvas
export class Minis {
  constructor(icons, dark, soft) { this.e = new Engine(document.createElement('canvas'), { dark, soft, shadow: 512, keep: true }); this.icons = icons; this.made = {}; this.e.scene.fog = null; }
  // time: seconds for the moving pieces. 20 and more: everything has arrived
  draw(name, canvas, turn, rise = 1, dark = false, time = 20) {
    const e = this.e, w = canvas.width, h = canvas.height, m = this.made[name] ||= (() => { const g = model(name, this.icons); e.scene.add(g); return g; })();
    if (this.size !== `${w}x${h}`) { this.size = `${w}x${h}`; e.renderer.setPixelRatio(1); e.renderer.setSize(w, h, false); e.camera.aspect = w / h; e.camera.fov = 26; e.camera.updateProjectionMatrix(); }
    Object.values(this.made).forEach(g => { g.visible = g === m; }); live(m, time); m.rotation.y = turn; m.position.y = (1 - pop(rise)) * -3; m.scale.setScalar(.6 + .4 * pop(rise));
    e.camera.position.set(0, 5.6, 13.6); e.camera.lookAt(0, .95, 0); e.sunAt(V(0, 0, 0), 5); e.dark = dark; e.night = dark ? 1 : 0; e.lit(); e.draw();
    const g = canvas.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(e.renderer.domElement, 0, 0);
  }
}
