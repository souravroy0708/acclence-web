// Version 2: filled pictures under the points of light. When the points have built a shape, the real thing appears in it:
// a cloud, a database, servers, a document, a book, the Acclence sign. Drawn by the same WebGL context as v2-points.js, so both always fit.
window.AcclenceSolid = (gl, { icons = {}, homes, phone }) => {
  const TAU = Math.PI * 2, SIZE = phone ? 1024 : 2048, CELL = SIZE / 4, sheet = document.createElement('canvas'), g = sheet.getContext('2d'); sheet.width = sheet.height = SIZE;
  const SIGN = [new Path2D('M267 68 365 265 308 290 272 247 187 402C270 335 380 285 495 245 330 335 150 470 32 633Z'), new Path2D('M397 335 540 633 373 390C260 455 160 535 72 645 150 505 270 410 397 335Z')];
  const DAY = { ink: '#263045', edge: '#263045', body: '#ffffff', tint: '#ffe3cd', soft: '#f7d3b8', dark: '#2f3b57', deep: '#202a40', line: '#e2cfc2', orange: '#e9692c', amber: '#ff9d52', leg: ['#1f2940', '#3a4a6e'], paper: '#fffdfa' };
  const NIGHT = { ink: '#fff1e2', edge: '#ffc795', body: '#5b4150', tint: '#7a5358', soft: '#4a3546', dark: '#4b3648', deep: '#35263a', line: '#8d6a68', orange: '#f07a38', amber: '#ffb06a', leg: ['#ffe9d6', '#ffffff'], paper: '#fdeedd' };
  let P = DAY;
  const round = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  // every picture is drawn in the units of its points: 0, 0 is the middle, up is plus
  const ART = {
    cloud: [.34, .3, () => {
      const balls = [[-.15, -.04, .12], [0, .05, .17], [.16, -.02, .13], [.03, -.07, .1]];
      g.save(); g.beginPath(); g.rect(-.4, -.155, .8, .6); g.clip(); g.fillStyle = P.edge; balls.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r + .014, 0, TAU); g.fill(); }); g.fillRect(-.17, -.155, .35, .05);
      g.beginPath(); g.rect(-.4, -.141, .8, .6); g.clip(); balls.forEach(([x, y, r]) => { const q = g.createLinearGradient(0, .2, 0, -.15); q.addColorStop(0, P.body); q.addColorStop(1, P.tint); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }); g.fillStyle = P.tint; g.fillRect(-.17, -.141, .34, .04); g.restore();
      g.strokeStyle = P.orange; g.lineWidth = .026; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -.07); g.lineTo(0, .09); g.moveTo(-.055, .035); g.lineTo(0, .09); g.lineTo(.055, .035); g.stroke();
    }],
    database: [.24, .3, () => {
      const r = .17, k = .055; g.lineWidth = .014; g.strokeStyle = P.edge;
      [-.2, -.067, .067].forEach((y, i) => { g.beginPath(); g.ellipse(0, y, r, k, 0, Math.PI, TAU); g.lineTo(r, y + .133); g.ellipse(0, y + .133, r, k, 0, TAU, Math.PI, true); g.closePath(); g.fillStyle = [P.orange, P.body, P.orange][i]; g.fill(); g.stroke(); g.fillStyle = P.amber; g.beginPath(); g.arc(.1, y + .045, .012, 0, TAU); g.fill(); });
      g.beginPath(); g.ellipse(0, .2, r, k, 0, 0, TAU); g.fillStyle = P.tint; g.fill(); g.stroke();
    }],
    grid: [.25, .21, () => {
      round(-.22, -.18, .44, .36, .022); g.fillStyle = P.body; g.fill(); g.save(); g.clip(); g.fillStyle = P.orange; g.fillRect(-.22, .102, .44, .09); g.fillStyle = P.tint; g.fillRect(-.22, -.18, .105, .282); g.fillStyle = P.amber; [[0, 1], [2, 0], [1, 2], [2, 3]].forEach(([a, b]) => g.fillRect(-.105 + a * .105, -.17 + b * .068, .105, .068));
      g.strokeStyle = P.line; g.lineWidth = .006; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(-.22, -.102 + i * .068); g.lineTo(.22, -.102 + i * .068); g.moveTo(-.105 + i * .105, -.18); g.lineTo(-.105 + i * .105, .102); } g.stroke(); g.restore(); round(-.22, -.18, .44, .36, .022); g.strokeStyle = P.edge; g.lineWidth = .013; g.stroke();
    }],
    mobile: [.15, .25, () => {
      round(-.122, -.222, .244, .444, .034); g.fillStyle = P.deep; g.fill(); g.strokeStyle = P.edge; g.lineWidth = .01; g.stroke(); round(-.103, -.16, .206, .35, .014); g.fillStyle = P.paper; g.fill(); g.fillStyle = P.orange; g.fillRect(-.103, .12, .206, .052);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { round(-.084 + i * .06, .062 - j * .062, .046, .042, .01); g.fillStyle = (i + j * 2) % 5 === 1 ? P.orange : (i * 2 + j) % 3 ? '#ffd6b8' : '#8c9ab8'; g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -.19, .013, 0, TAU); g.fill();
    }],
    house: [.21, .21, () => {
      g.beginPath(); g.moveTo(-.17, -.185); g.lineTo(-.17, -.008); g.lineTo(0, .12); g.lineTo(.17, -.008); g.lineTo(.17, -.185); g.closePath(); g.fillStyle = P.body; g.fill(); g.lineWidth = .012; g.strokeStyle = P.edge; g.stroke();
      g.fillStyle = P.dark; g.fillRect(-.095, -.185, .19, .135); g.strokeStyle = P.amber; g.lineWidth = .007; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(-.095, -.185 + i * .027); g.lineTo(.095, -.185 + i * .027); g.stroke(); }
      g.strokeStyle = P.orange; g.lineWidth = .034; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(-.186, -.018); g.lineTo(0, .122); g.lineTo(.186, -.018); g.stroke(); g.fillStyle = P.orange; g.beginPath(); g.arc(0, .035, .024, 0, TAU); g.fill();
    }],
    frame: [.14, .22, () => {
      g.fillStyle = P.dark; g.fillRect(-.13, -.21, .26, .42); g.fillStyle = P.orange; g.fillRect(-.13, .165, .26, .045); for (let i = 0; i < 7; i++) { g.fillStyle = P.deep; g.fillRect(-.105, -.185 + i * .048, .21, .032); g.fillStyle = i % 3 ? '#ffd6b8' : P.amber; g.beginPath(); g.arc(-.082, -.169 + i * .048, .008, 0, TAU); g.arc(-.055, -.169 + i * .048, .008, 0, TAU); g.fill(); g.fillStyle = P.line; g.globalAlpha = .6; g.fillRect(.02, -.172 + i * .048, .065, .006); g.globalAlpha = 1; }
    }],
    rack: [.28, .87, () => {
      g.fillStyle = P.dark; g.fillRect(-.27, -.86, .54, 1.72); g.fillStyle = P.orange; g.fillRect(-.27, .8, .54, .06); g.fillStyle = P.deep; g.fillRect(-.27, -.86, .54, .05);
      for (let u = 0; u < 8; u++) { const y = .725 - u * .185; round(-.23, y - .075, .46, .14, .015); g.fillStyle = P.deep; g.fill(); g.fillStyle = P.line; g.globalAlpha = .55; for (let i = 0; i < 3; i++) g.fillRect(.05, y - .04 + i * .03, .15, .01); g.globalAlpha = 1; for (let k = 0; k < 5; k++) { g.fillStyle = (k + u) % 3 ? '#ffd6b8' : P.amber; g.beginPath(); g.arc(-.2 + k * .055, y - .005, .012, 0, TAU); g.fill(); } }
    }],
    doc: [.42, .57, () => {
      const page = () => { g.beginPath(); g.moveTo(-.4, .55); g.lineTo(.22, .55); g.lineTo(.4, .37); g.lineTo(.4, -.55); g.lineTo(-.4, -.55); g.closePath(); }; page(); g.fillStyle = P.paper; g.fill(); g.strokeStyle = P.edge; g.lineWidth = .016; g.lineJoin = 'round'; g.stroke(); g.beginPath(); g.moveTo(.22, .55); g.lineTo(.22, .37); g.lineTo(.4, .37); g.closePath(); g.fillStyle = P.orange; g.fill(); g.stroke();
      [.32, .62, .5, .62, .4, .62, .56, .3, .46].forEach((w, i) => { g.fillStyle = '#dccabd'; g.fillRect(-.31, .385 - i * .1, w, .03); });
    }],
    portal: [.29, .22, () => {
      round(-.27, -.2, .54, .4, .025); g.fillStyle = P.body; g.fill(); g.save(); g.clip(); g.fillStyle = P.orange; g.fillRect(-.27, .12, .54, .08); g.fillStyle = '#fff'; [0, 1, 2].forEach(i => { g.beginPath(); g.arc(-.22 + i * .045, .16, .013, 0, TAU); g.fill(); }); g.restore(); round(-.27, -.2, .54, .4, .025); g.strokeStyle = P.edge; g.lineWidth = .014; g.stroke();
      g.beginPath(); g.arc(0, -.04, .092, 0, TAU); g.fillStyle = P.amber; g.fill(); g.strokeStyle = '#263045'; g.lineWidth = .026; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-.045, -.04); g.lineTo(-.01, -.075); g.lineTo(.055, .005); g.stroke();
    }],
    sign: [.76, .88, () => {
      g.scale(1 / 355, -1 / 355); g.translate(-284, -352);
      const a = g.createLinearGradient(60, 640, 380, 80); a.addColorStop(0, '#c94a12'); a.addColorStop(.5, '#e9692c'); a.addColorStop(1, '#ffa35c'); g.fillStyle = a; g.fill(SIGN[0]); const b = g.createLinearGradient(80, 640, 520, 380); b.addColorStop(0, P.leg[0]); b.addColorStop(1, P.leg[1]); g.fillStyle = b; g.fill(SIGN[1]);
      // a light edge, as on polished material
      [[SIGN[0], 'rgb(255 226 196/.85)'], [SIGN[1], P === DAY ? 'rgb(150 170 210/.55)' : 'rgb(255 255 255/.9)']].forEach(([p, c]) => { g.save(); g.clip(p); g.translate(5, 6); g.strokeStyle = c; g.lineWidth = 5; g.stroke(p); g.restore(); });
    }],
    page: [.52, 1.02, () => {
      const q = g.createLinearGradient(-.5, 0, .5, 0); q.addColorStop(0, P === DAY ? '#eed9c8' : '#dcc3ad'); q.addColorStop(.16, P.paper); q.addColorStop(1, P.paper); g.fillStyle = q; g.fillRect(-.5, -1, 1, 2);
      for (let row = 0; row < 9; row++) { const end = .9 - ((row * 37) % 5) * .07; g.fillStyle = row ? '#cdbcb0' : P.orange; g.fillRect(-.36, .78 - row * .195 - .022, end - .14, row ? .036 : .06); }
    }],
    tone: [1, 1, () => { [P.orange, P.deep, P.tint, P.dark].forEach((c, i) => { g.fillStyle = c; g.fillRect(i % 2 ? 0 : -1, i < 2 ? 0 : -1, 1, 1); }); }],   // plain colours for sides and roofs
  };
  const names = [...Object.keys(ART), ...Object.keys(icons).slice(0, 8).map(n => `icon:${n}`)].slice(0, 16), at = {};
  const box = (name, n) => { const hw = ART[name]?.[0] ?? 1.1, hh = ART[name]?.[1] ?? 1.1, s = CELL * .475 / Math.max(hw, hh), x = (n % 4 + .5) * CELL, y = (Math.floor(n / 4) + .5) * CELL; return { hw, hh, s, x, y, u: [(x - hw * s) / SIZE, (y - hh * s) / SIZE, (x + hw * s) / SIZE, (y + hh * s) / SIZE] }; };
  names.forEach((n, i) => { at[n] = box(n, i); });
  // plain colours: orange, deep, tint, dark
  const flat = i => { const q = at.tone, r = q.s / SIZE, x = q.x / SIZE + (i % 2 ? r : -r) / 2, y = q.y / SIZE + (i < 2 ? -r : r) / 2; return [x, y, x, y]; };
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
  const load = () => { gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); gl.generateMipmap(gl.TEXTURE_2D); };
  const paint = day => {
    P = day ? DAY : NIGHT; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, SIZE, SIZE);
    Object.entries(ART).forEach(([n, [, , draw]]) => { const q = at[n]; g.save(); g.translate(q.x, q.y); g.scale(q.s, -q.s); draw(); g.restore(); }); load();
    Object.entries(icons).forEach(async ([n, svg]) => {
      const q = at[`icon:${n}`]; if (!q) return; const w = Math.round(2.1 * q.s), im = new Image(), wrap = (c, x, width) => `<g transform="translate(${x} ${x})" stroke="${c}" stroke-width="${width}">${svg}</g>`;
      im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="a" gradientUnits="userSpaceOnUse" x1="3" y1="21" x2="21" y2="3"><stop offset=".12" stop-color="${P.leg[0]}"/><stop offset=".5" stop-color="${day ? '#a04a2b' : '#ffcaa0'}"/><stop offset=".78" stop-color="#e9692c"/><stop offset="1" stop-color="#ff9d52"/></linearGradient></defs>${wrap(day ? 'rgb(233 105 44 / .2)' : 'rgb(0 0 0 / .28)', .42, 2.1)}${wrap('url(#a)', 0, 1.9)}</svg>`);
      try { await im.decode(); } catch { return; } if (P !== (day ? DAY : NIGHT)) return; g.drawImage(im, q.x - w / 2, q.y - w / 2); load(); api.fresh?.();
    });
  };
  const make = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, make(gl.VERTEX_SHADER, 'attribute vec4 aPlace;attribute vec3 aLook;uniform vec2 uRes;varying vec2 vUv;varying vec3 vLook;void main(){vUv=aPlace.zw;vLook=aLook;gl_Position=vec4(aPlace.x/uRes.x*2.-1.,1.-aPlace.y/uRes.y*2.,0.,1.);}'));
  gl.attachShader(prog, make(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D uTex;varying vec2 vUv;varying vec3 vLook;void main(){vec4 c=texture2D(uTex,vUv);c.rgb=min(c.rgb*vLook.y+c.a*vec3(1.,.62,.34)*vLook.z,vec3(c.a));gl_FragColor=c*vLook.x;}'));
  gl.bindAttribLocation(prog, 6, 'aPlace'); gl.bindAttribLocation(prog, 7, 'aLook'); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  const uRes = gl.getUniformLocation(prog, 'uRes'), buffer = gl.createBuffer(), list = new Float32Array(7 * 6 * 220);

  // ---- where everything stands. The same movement as in the shader of v2-points.js ----
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, hill = x => Math.exp(-x * x);
  const turnY = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [c * x + s * z, y, c * z - s * x]; }, turnX = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, c * y - s * z, c * z + s * y]; }, add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], times = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const face = (w, h, z = 0) => [[-w, h, z], [w, h, z], [w, -h, z], [-w, -h, z]];
  let out = [];
  const put = (corners, uv, look) => { out.push({ c: corners, uv, a: look.a ?? 1, s: look.s ?? 1, h: look.h ?? 0, one: look.one }); };
  // large pictures are cut into strips, so they keep their shape when they turn
  const pic = (name, move, look, z = 0) => { const q = at[name], n = q.hw > .35 ? 10 : 2, [u0, v0, u1, v1] = q.u; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, x = k => q.hw * (k * 2 - 1); put([[x(a), q.hh, z], [x(b), q.hh, z], [x(b), -q.hh, z], [x(a), -q.hh, z]].map(move), [u0 + (u1 - u0) * a, v0, u0 + (u1 - u0) * b, v1], look); } };
  // a box: front picture, sides and top in plain colours. Sides that look away are left out
  const block = (name, w, h, d, move, look, side = 3, top = 0) => {
    const f = { ...look, one: true };
    put([[w, h, d], [w, h, -d], [w, -h, -d], [w, -h, d]].map(move), flat(side), { ...f, s: .82 }); put([[-w, h, -d], [-w, h, d], [-w, -h, d], [-w, -h, -d]].map(move), flat(side), { ...f, s: 1.12 }); put([[-w, h, -d], [w, h, -d], [w, h, d], [-w, h, d]].map(move), flat(top), { ...f, s: 1.05 });
    const q = at[name]; put(face(w, h, d).map(move), [q.x / SIZE - w * q.s / SIZE, q.y / SIZE - h * q.s / SIZE, q.x / SIZE + w * q.s / SIZE, q.y / SIZE + h * q.s / SIZE], look);
  };
  const SYSTEM = ['cloud', 'database', 'grid', 'mobile', 'house', 'frame'];
  const system = (n, move, look) => {
    if (n === 4) { // warehouse
      const f = { ...look, one: true }, w = .17, e = -.008, d = .13; put([[w, e, d], [w, e, -d], [w, -.185, -d], [w, -.185, d]].map(move), flat(2), { ...f, s: .9 }); put([[-w, e, -d], [-w, e, d], [-w, -.185, d], [-w, -.185, -d]].map(move), flat(2), { ...f, s: 1 });
      put([[0, .135, -d], [.19, -.012, -d], [.19, -.012, d], [0, .135, d]].map(move), flat(0), { ...look, s: .86 }); put([[-.19, -.012, -d], [0, .135, -d], [0, .135, d], [-.19, -.012, d]].map(move), flat(0), { ...look, s: 1.06 }); pic('house', move, look, d);
    } else if (n === 5) block('frame', .13, .21, .11, move, look, 1, 0); else pic(SYSTEM[n], move, look, n === 3 ? .016 : 0);
  };
  const SCENES = {
    opening(T, wide, sign) {
      const stand = ss(1.95, 2.8, T), lit = ss(7, 10, T), whole = Math.max(1 - ss(.5, .9, T), ss(9.55, 10.25, T)) * sign;
      homes.forEach((h, n) => {
        const home = [h[0] * wide, h[1], h[2]]; home[1] += Math.sin(T * .7 + home[0] * 3) * .022; const beat = ((T - 11.3 - n * .45) % 2.7 + 2.7) % 2.7, answer = T > 11.3 + n * .45 ? Math.exp(-(((beat - .62) * 5) ** 2)) : 0, a = Math.sin(.6) * (n % 2 ? -1 : 1), tip = n === 2 || n === 3 || n < 2 ? .05 : .3;
        system(n, p => add(home, times(turnY(turnX(turnY(p, a), tip), Math.sin(T * .5 + home[1] * 4) * .28), (1 + .13 * answer) * (.82 + .18 * stand) * 1.06)), { a: stand, h: answer * .16 + lit * .0 });
      });
      if (whole > 0) { const done = Math.max(T - 10.1, 0), pull = 1 - .1 * ss(.35, .95, T) * (1 - ss(1.5, 3, T)) + (T > 10.1 ? .07 * Math.exp(-done * 3.2) * Math.sin(done * 10) : 0), swing = ss(1, 2.2, T) * (.1 + .34 * Math.sin((T - 7) * .42)); pic('sign', p => turnY(times(p, pull), swing), { a: whole, h: hill((T - 10.3) * 3) * .35 }); }
      return [stand, whole];
    },
    hub(T, wide) { return [SCENES.opening(12 + T, wide, 0)[0], 0]; },
    monitor(t, wide) {
      const a = 1, move = x => p => { const q = [(p[0] + x) * wide, p[1] + .02, p[2]]; return turnX(turnY(add(times(q, .93), [0, .12, 0]), -.5 + .1 * Math.sin(t * .35)), .26); };
      [1.08, .36, -.36, -1.08].forEach(x => block('rack', .27, .86, .27, move(x), { a }, 1, 0)); return [a, 0];
    },
    results(t, wide) {
      const c = t % 4.9, gone = ss(4.45, 4.85, c), come = t > 4.9 ? 1 - ss(0, .4, c) : 0, shown = (1 - gone) * (1 - come);
      pic('doc', p => add(turnY(times([p[0], p[1] + gone * .55 - come * .5, p[2]], 1.12), .34 + .05 * Math.sin(t * .6)), [-.98 * wide, .02, 0]), { a: shown });
      [['cloud', 1.28], ['frame', 1.12], ['portal', 1]].forEach(([name, k], n) => {
        const at3 = [(n === 1 ? 1.1 : .98) * wide, [.74, 0, -.74][n], 0], hit = 2.35 + n * .38, glow = hill((c - hit - .25) * 2.3), move = p => add(turnY(times(n === 1 ? turnX(turnY(p, -.5), .28) : p, k * (1 + .13 * glow)), .16 * Math.sin(t * .7 + n * 2)), at3);
        if (n === 1) block('frame', .13, .21, .11, move, { a: 1, h: glow * .22 }, 1, 0); else pic(name, move, { a: 1, h: glow * .22 });
      }); return [1, 0];
    },
    platforms(t, wide, _, ring) { const s = Math.min(...ring) * .5, age = t / 1.15 % 1; pic('sign', p => turnY(times(p, s), .34 * Math.sin(t * .5)), { a: 1, h: .1 * hill((age - .1) * 5) }); return [1, 0]; },
    book(t) {
      const c = t % 4.2, th = Math.PI * ss(1.1, 2.9, c), q = at.page, stand = b => times(add(turnX(turnY(b, .16 * Math.sin(t * .3)), .8), [0, -.44, 0]), .99), arch = u => .2 * Math.sin(u * 2.75) * (1 - .3 * u), N = 9, w = q.s / SIZE;
      const strip = (at3, look, plain, back) => { for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, A = at3(a), B = at3(b), x = q.x / SIZE - .5 * w, y0 = q.y / SIZE - w, y1 = q.y / SIZE + w; put([[...A, -.69], [...B, -.69], [...B, .69], [...A, .69]].map(([x1, y, z]) => stand([x1, y, z])), plain ?? [x + a * w, y0, x + b * w, y1], { ...look, s: (look.s ?? 1) * (back ? .95 + .05 * a : 1) }); } };
      [-1, 1].forEach(s => { const z = .74; put([[0, -.07, -z], [s * 1.2, -.07, -z], [s * 1.2, -.07, z], [0, -.07, z]].map(stand), flat(1), {}); });
      [-1, 1].forEach(s => [-.05, -.025].forEach(y => strip(u => [s * u * 1.125, arch(u) + y], { s: .86 }, flat(2))));
      // the left page is read from left to right too
      for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, x = q.x / SIZE + .5 * w; put([[-b * 1.12, arch(b), -.68], [-a * 1.12, arch(a), -.68], [-a * 1.12, arch(a), .68], [-b * 1.12, arch(b), .68]].map(stand), [x - b * w, q.y / SIZE - w, x - a * w, q.y / SIZE + w], { s: .97 }); } strip(u => [u * 1.12, arch(u)], {});
      const run = ss(.9, 1.1, c) * (1 - ss(2.85, 3.05, c)); if (run > .01) strip(u => { const bow = Math.sin(u * Math.PI) * .16 * Math.sin(th); return [Math.cos(th) * u * 1.12 - Math.sin(th) * bow, Math.sin(th) * u * 1.12 + arch(u) * Math.abs(Math.cos(th)) + Math.cos(th) * bow * .5 + .01]; }, { a: run, s: .9 + .1 * Math.abs(Math.cos(th)) });
      return [1, 0];
    },
    icon(t, name) { if (!at[name]) return [0, 0]; const a = .30 * Math.sin(t * .55); pic(name, p => turnY(p, a), { a: 1, h: .1 * hill(((t - 1.6) % 4.4 - 1.3) * 2) }, .03); return [1, 0]; },
  };
  const api = {
    paint,
    // s: a scene with its place on the canvas. power: 0 to 1. Gives back how solid its systems and its sign are
    lay(s, power, tilt, ring, leave) {
      const from = out.length, kind = s.name.startsWith('icon:') ? 'icon' : s.name, solid = SCENES[kind] ? kind === 'icon' ? SCENES.icon(s.t, s.name) : SCENES[kind](s.t, s.wide, 1, ring) : [0, 0], far = 1 + leave * leave * 1.6, away = power * (1 - ss(.08, .5, leave));
      for (let i = from; i < out.length; i++) { const q = out[i]; q.a *= away; q.p = q.c.map(p => { const v = turnX(turnY(times(p, far), tilt[0]), tilt[1]), e = 3.4 / Math.max(.35, 3.4 - v[2]); return [s.mid[0] + v[0] * e * s.unit, s.mid[1] - v[1] * e * s.unit]; }); }
      return solid.map(v => v * power);
    },
    draw(w, h) {
      let n = 0;
      out.forEach(q => { if (q.a < .01 || n > 1290) return; const [a, b, c, d] = q.p; if (q.one && (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) <= 0) return; const [u0, v0, u1, v1] = q.uv, pts = [[a, u0, v0], [b, u1, v0], [c, u1, v1], [a, u0, v0], [c, u1, v1], [d, u0, v1]]; pts.forEach(([p, u, v]) => { list.set([p[0], p[1], u, v, q.a, q.s, q.h], n * 7); n++; }); });
      out = []; if (!n) return;
      gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, list.subarray(0, n * 7), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(6); gl.enableVertexAttribArray(7); gl.vertexAttribPointer(6, 4, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(7, 3, gl.FLOAT, false, 28, 16);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform2f(uRes, w, h); gl.drawArrays(gl.TRIANGLES, 0, n); gl.disableVertexAttribArray(6); gl.disableVertexAttribArray(7);
    },
  };
  return api;
};
