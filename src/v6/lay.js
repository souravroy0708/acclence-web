// Lays the marble run through the homepage: around the services, past the projects, down the four steps and into the bowl.
import { Way, RUN_COLORS as C } from './run.js';
import { mix, smooth, clamp } from '../v5/engine.js';
import * as THREE from 'three';

export const layRun = (run, main) => {
  run.clear(); run.discs = [];
  const base = run.host.getBoundingClientRect(), box = n => { const b = n.getBoundingClientRect(); return { x: b.left - base.left, y: b.top - base.top, w: b.width, h: b.height, r: b.right - base.left, b: b.bottom - base.top }; }, $ = s => main.querySelector(s), W = base.width, phone = run.phone, r = run.r;
  const wrap = box($('.tally .wrap')), L = wrap.x, R = wrap.r, edge = Math.max(r * 1.5, 12), right = phone ? W - edge : Math.min(W - edge, R + r * 2.4), left = phone ? edge : Math.max(edge, L - r * 2.4), PI = Math.PI;
  // colours of the track on every wall of the page
  const walls = [...main.querySelectorAll('[data-wall]')].map(n => ({ ...box(n), c: { light: [C.navy, C.orange], dark: [C.white, C.orange], warm: [C.navy, C.white] }[run.dark ? 'dark' : n.dataset.wall] })), paint = y => (walls.find(w => y < w.b) || walls.at(-1)).c;
  const trays = [...main.querySelectorAll('.tray')]; trays.forEach((t, i) => run.tray(box(t), Number(t.dataset.n), i + 1));
  const way = new Way(right, 0), q = r * 2.2;   // q: the size of a soft corner
  // from a pipe at one side to a level track, and back into a pipe
  const pipe = y => way.to(way.end[0], y, 'pipe');
  const into = (dir, y) => { const x = way.end[0]; pipe(y - q); way.arc(x + dir * q, y - q, q, dir > 0 ? PI : 0, PI / 2, 'ring'); };   // down, then level
  const out = (dir, x) => { const y = way.end[1]; way.arc(x - dir * q, y + q, q, -PI / 2, dir > 0 ? 0 : -PI, 'ring'); };   // level, then down
  const rows = [...main.querySelectorAll('.serp > li')], icons = rows.map(n => n.dataset.icon), tones = [C.white, C.navy, C.orange, C.cream], inks = [C.navy, C.white, C.white, C.navy];
  if (!phone) {
    const t0 = box(trays[0]), ty = t0.y - r * 3.4; into(-1, ty - 26); way.ease(left + q, ty + 8); out(-1, left);
    rows.forEach((n, i) => {
      const b = box(n), to = i % 2 ? -1 : 1, d = box(n.querySelector('.disc')), cx = d.x + d.w / 2, cy = d.y + d.h / 2, rr = d.w / 2, o = rr + r * 1.25; run.discs.push(run.disc(cx, cy, rr, icons[i], tones[i], inks[i]));
      if (!i) into(1, cy - o - 34);
      way.ease(cx, cy - o); way.arc(cx, cy, o, -PI / 2, to > 0 ? PI / 2 : -PI * 1.5, 'ring');
    });
    // after the last wheel (on the left) the order leaves to the right
    const last = box(rows.at(-1)); way.ease(right - q, last.b + 6); out(1, right);
    const steps = [...main.querySelectorAll('.stairs li')].map(box), st = box($('.stairs')); into(-1, st.y - 74); way.ease(left + q, st.y - 46); out(-1, left); way.to(left, steps[0].y - 90, 'pipe');
    steps.forEach((s, i) => way.hop(s.x + (i ? Math.min(90, s.w * .3) : Math.max(60, s.w * .25)), s.y - r - 1, i ? 54 : 1).hop(s.x + s.w * .72, s.y - r - 1, 30));
    way.hop(right, steps.at(-1).b - 30, 46); const cup = box($('.cup')), rad = Math.min(120, cup.h * .62), cx = cup.x + cup.w * .5, cy = cup.y + cup.h * .62; into(-1, cup.y - 20 + r); way.ease(cx + rad * .8, cup.y + r + 14); run.bowl(cx, cy, rad); const from = way.raw.length; way.to(cx + rad * .8, cy - rad * .3, 'bowl').to(cx, cy + 340, 'bowl'); run.end = { x: cx, y: cy, r: rad };
  } else {
    rows.forEach((n, i) => { const d = box(n.querySelector('.disc')), cx = d.x + d.w / 2, cy = d.y + d.h / 2, rr = d.w / 2, o = rr + r * 1.35; run.discs.push(run.disc(cx, cy, rr, icons[i], tones[i], inks[i])); into(-1, cy - o - 7); way.ease(cx, cy - o); way.arc(cx, cy, o, -PI / 2, -PI * 1.5, 'ring'); way.ease(right - q, cy + o + 7); out(1, right); });
    const cup = box($('.cup')), rad = Math.min(84, cup.h * .5), cx = cup.x + cup.w * .5, cy = cup.y + cup.h * .6; into(-1, cup.y - 4 + r); way.ease(cx + rad * .8, cup.y + r + 10); run.bowl(cx, cy, rad); way.to(cx + rad * .8, cy - rad * .3, 'bowl').to(cx, cy + 260, 'bowl'); run.end = { x: cx, y: cy, r: rad };
  }
  way.done(); run.end.from = way.K.indexOf('bowl') * 5; run.way = way; run.rails(way, r, paint);
  // in the bowl the height on the page no longer tells the place: the order arrives as soon as the bowl is well in view
  const a = Math.floor(run.end.from / 5), y0 = way.low[a - 1], y1 = y0 + (phone ? 90 : 130); for (let i = a; i < way.n; i++) way.low[i] = mix(y0, y1, (i - a) / (way.n - a));

  // ---- the document that three systems receive ----
  const desk = $('.desk'); if (desk) {
    const mouth = box(desk.querySelector('.mouth')), ends = [...desk.querySelectorAll('.desk-systems li')].map(box), mx = mouth.x + mouth.w / 2, small = phone ? 6.5 : 10, my = mouth.b;
    run.block(mx, mouth.y + mouth.h / 2, mouth.w, mouth.h, 54, C.navy, 12); run.block(mx, mouth.y + 1, mouth.w * .84, 7, 40, C.orange, 3, 4); run.block(mx, mouth.b - 3, 60, 14, 46, C.white, 5, 6);
    const lanes = ends.map((e, i) => { const tx = phone ? e.x + e.w / 2 : e.x + e.w / 2, w = new Way(mx, my + 4), far = tx - mx; if (Math.abs(far) < 30) w.to(mx, e.y - 8, 'pipe'); else { const d = Math.sign(far), c = small * 2.2, y = my + 30 + (phone ? 4 : 0); w.to(mx, y - c, 'pipe'); w.arc(mx + d * c, y - c, c, d > 0 ? PI : 0, PI / 2, 'ring'); w.ease(tx - d * c, e.y - 8 - c - (phone ? 6 : 18)); w.arc(tx - d * c, w.end[1] + c, c, -PI / 2, d > 0 ? 0 : -PI, 'ring'); w.to(tx, e.y - 4, 'pipe'); } w.done(); run.rails(w, small, paint, { pegs: false }); return w; });
    const n = 9, m = run.spheres(n * 3, small * .82, [C.orange, C.white, C.navy]), act = { box: box(desk), t: -1, end: 4.4, hold: true, arrive: [0, 0, 0], go: t => { act.got = [0, 0, 0]; lanes.forEach((w, l) => { for (let j = 0; j < n; j++) { const u = t - 1.15 - j * .2 - l * .05, k = clamp(u / (.9 + w.length / 900)), i = l * n + j; if (u <= 0 || k >= 1) { M4.makeScale(0, 0, 0); if (k >= 1) act.got[l]++; } else { w.at(w.length * (k * k * .55 + k * .45), V3); M4.makeTranslation(V3.x, V3.y, V3.z); } m.setMatrixAt(i, M4); } }); m.instanceMatrix.needsUpdate = true; run.onDesk?.(t, act.got.map(x => x / n)); } };
    const M4 = new THREE.Matrix4(), V3 = new THREE.Vector3(); act.go(run.deskDone ? 9 : 0); if (run.deskDone) act.t = act.end; run.acts.push(act); run.feed = () => { act.hold = false; act.t = 0; act.go(0); };
  }
};
