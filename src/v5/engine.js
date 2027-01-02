// Renderer, light and quality. Shared by the homepage world, the page tops and the small models in cards.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { light } from './kit.js';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const mix = (a, b, k) => a + (b - a) * k;
export const pop = k => { k = clamp(k); return k === 0 ? 0 : k === 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; };   // a little too far, then back
export const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

const DAY = { sun: new THREE.Color('#fff1de'), sky: new THREE.Color('#ffffff'), low: new THREE.Color('#b9c9ea'), fog: new THREE.Color('#dfe8f8') };
const WARM = new THREE.Color('#ff9a5a');
const NIGHT = { sun: new THREE.Color('#9db8ff'), sky: new THREE.Color('#4b62a0'), low: new THREE.Color('#141d33'), fog: new THREE.Color('#131b2e') };

export class Engine {
  constructor(canvas, { dark = false, soft = false, shadow = 2048, alpha = true, keep = false } = {}) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !soft, preserveDrawingBuffer: keep });
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = shadow > 0; r.shadowMap.type = THREE.PCFShadowMap; r.setClearColor(0, 0);
    const scene = this.scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r);
    scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
    scene.fog = new THREE.Fog('#dfe8f8', 34, 88);
    this.camera = new THREE.PerspectiveCamera(30, 1, .5, 160);
    this.sun = new THREE.DirectionalLight('#fff', 2); this.sun.castShadow = shadow > 0; this.sun.shadow.mapSize.set(shadow || 16, shadow || 16); this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .035; this.sun.shadow.radius = 4;
    this.hemi = new THREE.HemisphereLight('#fff', '#b9c9ea', 1);
    scene.add(this.sun, this.sun.target, this.hemi);
    this.night = dark ? 1 : 0; this.dark = dark; this.lit();
    this.level = 0; this.wide = 1.78; this.times = []; this.dead = false; this.reach = 15;
  }
  // from day to night and back
  lit() {
    const n = smooth(this.night), s = this.scene; light.uNight.value = n; light.uHot.value = mix(.32, 1.15, n);
    this.sun.color.lerpColors(DAY.sun, NIGHT.sun, n); this.sun.intensity = mix(2.35, 1.3, n);
    this.hemi.color.lerpColors(DAY.sky, NIGHT.sky, n); this.hemi.groundColor.lerpColors(DAY.low, NIGHT.low, n); this.hemi.intensity = mix(.95, .8, n);
    s.environmentIntensity = mix(.5, .18, n); s.fog?.color.lerpColors(DAY.fog, NIGHT.fog, n);
  }
  // wide: how much room the subject needs beside the text (1.78) or above it (about 1.1)
  size(w, h, max = 2, wide = 1.78) { this.wide = wide; this.w = w; this.h = h; this.max = max; this.ratio(); }
  ratio() { const d = Math.min(devicePixelRatio || 1, this.max) * [1, .78, .6, .5][this.level]; this.renderer.setPixelRatio(Math.max(.5, d)); this.renderer.setSize(this.w, this.h, false); this.camera.aspect = this.w / this.h; this.lens(this.wide, this.tall); }
  // tall: the part of the height that is free for the scene
  lens(wide, tall = 1) { this.wide = wide; this.tall = tall; this.camera.fov = 2 * Math.atan(.268 * Math.max(1, wide / this.camera.aspect, .9 / tall)) * 180 / Math.PI; this.camera.updateProjectionMatrix(); }
  // where the subject stands on the screen: 0, 0 is the middle
  shift(x, y) { this.camera.setViewOffset(this.w, this.h, -x * this.w, -y * this.h, this.w, this.h); }
  sunAt(target, reach) {
    const c = this.sun.shadow.camera; this.sun.target.position.copy(target); this.sun.position.copy(target).add(new THREE.Vector3(-13, 26, 15));
    if (Math.abs(reach - (this.was || 0)) > .05) { this.was = reach; c.left = c.bottom = -reach; c.right = c.top = reach; c.near = 1; c.far = 75; c.updateProjectionMatrix(); }
  }
  // less work on a slow computer, step by step. "dead" means: use the pictures
  judge(ms) {
    if (ms > 1000) return;
    this.times.push(ms); this.sum = (this.sum || 0) + ms; if (this.times.length < 45 && (this.sum < 1400 || this.times.length < 6)) return;
    const t = [...this.times].sort((a, b) => a - b)[this.times.length >> 1]; this.times = []; this.sum = 0;
    if (t > 24 && this.level < 3) { this.level = Math.min(3, this.level + (t > 70 ? 3 : 1)); if (this.level >= 2) this.renderer.shadowMap.autoUpdate = false; this.ratio(); } else if (t > 62 && this.level === 3) this.dead = true;
  }
  draw(dt = 0) {
    const to = this.dark ? 1 : 0; if (this.night !== to) { this.night = Math.abs(to - this.night) < .01 || !dt ? to : this.night + Math.sign(to - this.night) * Math.min(Math.abs(to - this.night), dt / (this.pace || .9)); this.lit(); }
    if (this.level >= 2 && (this.count = (this.count || 0) + 1) % 4 === 1) this.renderer.shadowMap.needsUpdate = true;   // shadows follow in every fourth picture
    this.rise = this.pace ? Math.sin(Math.PI * smooth(this.night)) : 0; if (this.rise > .01) { this.sun.color.lerp(WARM, this.rise * .8); this.sun.intensity += this.rise * .5; this.hemi.color.lerp(WARM, this.rise * .35); }   // warm light at sunrise
    this.renderer.render(this.scene, this.camera);
  }
  free() { this.renderer.dispose(); this.renderer.forceContextLoss(); }
}
