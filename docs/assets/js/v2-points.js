// Version 2: everything in this design is drawn with the same points of light, which stand for a company's data.
// On the homepage they begin as six separate systems and build the Acclence "A". Then the same points build one picture for
// every tab. At the top of other pages they build the subject of the page. Drawn with WebGL, so it reacts to the mouse.
// When a shape is complete, a filled picture appears in it (v2-solid.js). Without WebGL, or on a slow computer, the films play instead (see v2.js).
window.AcclencePoints = (canvas, host, options) => {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, depth: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;

  // ---- Shapes made of points ----
  let seed = 4217;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, span = (a, b) => a + (b - a) * R(), TAU = Math.PI * 2;
  // The sign, in units of the logo picture
  const sign = [
    new Path2D('M267 68 365 265 308 290 272 247 187 402C270 335 380 285 495 245 330 335 150 470 32 633Z'),
    new Path2D('M397 335 540 633 373 390C260 455 160 535 72 645 150 505 270 410 397 335Z'),
  ];
  const pen = document.createElement('canvas').getContext('2d');
  const mark = () => {
    for (;;) {
      const x = span(30, 542), y = span(66, 647), k = pen.isPointInPath(sign[0], x, y) ? 0 : pen.isPointInPath(sign[1], x, y) ? 1 : -1;
      if (k < 0) continue;
      // more points along the outline keep the edge sharp
      const edge = [[4, 0], [-4, 0], [0, 4], [0, -4]].some(([a, b]) => !pen.isPointInPath(sign[k], x + a, y + b));
      if (!edge && R() < .46) continue;
      return { p: [(x - 284) / 355, (352 - y) / 355, R() < .6 ? .03 : span(-.03, .03)], k, high: (633 - y) / 565 };
    }
  };
  const box = (w, h, d) => {
    const s = [w, h, d].map(v => span(-v, v)), flat = [h * d, w * d, w * h], n = R() * (flat[0] + flat[1] + flat[2]), a = n < flat[0] ? 0 : n < flat[0] + flat[1] ? 1 : 2;
    s[a] = [w, h, d][a] * (R() < .5 ? -1 : 1);
    if (R() < .42) { const b = (a + 1 + (R() < .5 ? 0 : 1)) % 3; s[b] = [w, h, d][b] * (R() < .5 ? -1 : 1); }   // edges
    return s;
  };
  const shapes = [
    () => { // cloud
      const [x, y, r] = [[-.15, -.04, .12], [0, .05, .17], [.16, -.02, .13], [.03, -.07, .1]][Math.floor(R() * 4)], a = R() * TAU, z = span(-1, 1), q = Math.sqrt(1 - z * z);
      return [x + r * q * Math.cos(a), Math.max(-.14, y + r * q * Math.sin(a)), r * z];
    },
    () => { // database
      const a = R() * TAU, f = R(), lid = f < .3, r = .17 * (lid && R() < .6 ? Math.sqrt(R()) : 1), y = lid ? .2 : f < .68 ? [.2, .067, -.067, -.2][Math.floor(R() * 4)] : span(-.2, .2);
      return [r * Math.cos(a), y + r * Math.sin(a) * .34, r * Math.sin(a)];
    },
    () => { // spreadsheet
      const line = R() < .78, across = R() < .5, n = Math.floor(R() * (across ? 6 : 5));
      return line ? across ? [span(-.21, .21), -.17 + n * .068, 0] : [-.21 + n * .105, span(-.17, .17), 0] : [span(-.21, .21), span(.102, .17), 0];
    },
    () => { // mobile app
      const f = R(), a = R() * TAU;
      return f < .62 ? box(.115, .215, .016) : f < .72 ? [span(-.035, .035), .185, .02] : f < .8 ? [.018 * Math.cos(a), -.182 + .018 * Math.sin(a), .02] : [-.05 + Math.floor(R() * 3) * .05 + span(-.016, .016), .1 - Math.floor(R() * 4) * .065 + span(-.016, .016), .02];
    },
    () => { // warehouse: walls, a pitched roof and a wide door
      const f = R(), z = R() < .4 ? (R() < .5 ? -.13 : .13) : span(-.13, .13), x = span(-.17, .17);
      if (f < .42) { const q = box(.17, .085, .13); return [q[0], q[1] - .1, q[2]]; }
      if (f < .74) return [x, .12 - Math.abs(x) * .75, z];
      if (f < .8) return [0, .12, span(-.13, .13)];
      return [span(-.09, .09), -.18 + Math.floor(R() * 5) * .03, .132];
    },
    () => R() < .6 ? box(.13, .21, .11) : [span(-.1, .1), -.15 + Math.floor(R() * 7) * .05, .11],       // mainframe
  ];
  const homes = [[-.98, .7, -.15], [1.02, .74, .1], [-1.24, -.08, .22], [1.28, .02, -.2], [-1.17, -.84, .1], [1.0, -.76, .2]];
  const bend = [-.42, .42, -.34, .34, -.3, .36];   // which way the line of each system curves, away from its name
  const phone = matchMedia('(max-width:700px)').matches, total = options.opening ? phone ? 18000 : 42000 : phone ? 12000 : 26000;
  const tilt = (s, q, tip) => { const x = s[0] * Math.cos(q) + s[2] * Math.sin(q), z = s[2] * Math.cos(q) - s[0] * Math.sin(q); return [x, s[1] * Math.cos(tip) - z * Math.sin(tip), z * Math.cos(tip) + s[1] * Math.sin(tip)]; };
  // what every point is in the opening: 0 builds the sign, 1 stays in its system, 2 keeps flowing
  const STRIDE = 16, data = new Float32Array(total * STRIDE), needMark = options.opening;
  for (let i = 0; i < total; i++) {
    const n = i % 6, m = needMark ? mark() : { p: [0, 0, 0], k: 0, high: R() }, f = (i * .61803) % 1, kind = f < .74 ? 0 : f < .91 ? 1 : 2, flat = n === 2 || n === 3;
    data.set([...m.p, kind, ...tilt(shapes[n](), Math.sin(.6) * (n % 2 ? -1 : 1), flat ? .05 : .3), m.k + n * 2, ...homes[n], bend[n], R(), R(), R(), m.high], i * STRIDE);
  }
  // Pictures for the tabs and the other pages. Each point: x, y, z and a number that says which part it belongs to:
  // part * 100 + group * 10 + row, and the part behind the comma is a random value
  const tag = (part, group = 0, row = 0) => part * 100 + group * 10 + row + R() * .98;
  const on = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const RACKS = [-1.08, -.36, .36, 1.08];
  const PICTURES = {
    // server racks, lights, a heartbeat line, one alert and its tick
    monitor: [1, () => {
      const f = R(), n = Math.floor(R() * 4), u = Math.floor(R() * 8), x = RACKS[n], y = .74 - u * .185;
      if (f < .46) { const q = box(.27, .78, .27); return [x + q[0], q[1] + .02, q[2], tag(0, n, u)]; }
      if (f < .62) return [x + span(-.27, .27), y - .0925 + .02, .27, tag(0, n, u)];
      if (f < .74) { const k = Math.floor(R() * 5), a = R() * TAU, r = .013 * Math.sqrt(R()); return [x - .2 + k * .055 + r * Math.cos(a), y + r * Math.sin(a), .275, 100 + n * 10 + u + (k * .19 + .02)]; }
      if (f < .78) return [x + span(.07, .22), y + span(-.03, .03), .275, tag(0, n, u)];
      if (f < .93) return [span(-1.5, 1.5), 0, 0, tag(2)];
      if (f < .955) return [RACKS[2], .74 - 3 * .185, .3, tag(4)];
      const k = R() * 1.5; return [...(k < .5 ? on([-.16, .02, 0], [-.04, -.1, 0], k * 2) : on([-.04, -.1, 0], [.2, .17, 0], k - .5)).map((v, i) => v + span(-.012, .012) + [RACKS[2], .74 - 3 * .185 + .02, .42][i]), tag(5)];
    }],
    // a scanned document, and the three systems that receive its data
    results: [2, () => {
      const f = R();
      if (f < .13) { const t = R() * 1.9; return [...(t < .4 ? [-.4, span(-.55, .55)] : t < .8 ? [.4, span(-.55, .37)] : t < 1.15 ? [span(-.4, .22), .55] : t < 1.5 ? [span(-.4, .4), -.55] : t < 1.7 ? [span(.22, .4), .37] : [.22, span(.37, .55)]), 0, tag(0)]; }
      if (f < .15) { const t = R(); return [.22 + .18 * t, .55 - .18 * t, 0, tag(0)]; }
      if (f < .44) { const row = Math.floor(R() * 9), long = [.32, .62, .5, .62, .4, .62, .56, .3, .46][row]; return [-.31 + R() * long, .4 - row * .1 + span(-.014, .014), 0, tag(1, 0, row)]; }
      if (f < .78) {
        const n = Math.floor(R() * 3), q = n === 0 ? shapes[0]().map(v => v * 1.28) : n === 1 ? tilt(shapes[5]().map(v => v * 1.12), -.5, .28)
          : (() => { const t = R(), a = R() * TAU; return t < .42 ? box(.27, .2, .012) : t < .55 ? [span(-.27, .27), .12, .015] : t < .6 ? [-.22 + Math.floor(R() * 3) * .045 + span(-.01, .01), .16 + span(-.01, .01), .015] : t < .8 ? [.09 * Math.cos(a), -.04 + .09 * Math.sin(a), .015] : on(...(R() < .35 ? [[-.045, -.04, .015], [-.01, -.075, .015]] : [[-.01, -.075, .015], [.055, .005, .015]]), R()); })();
        return [...q, tag(2, n)];
      }
      return [0, span(-.4, .45), 0, tag(f < .93 ? 3 : 4, Math.floor(R() * 3))];
    }],
    // the sign in the centre of the nine platforms
    platforms: [3, () => {
      const f = R(), n = Math.floor(R() * 9);
      if (f < .36) return [R() * TAU, 1 + span(-.012, .012) * (1 + 3 * R() * R()), span(-.03, .03), tag(0)];
      if (f < .46) return [R() * TAU, .64 + span(-.01, .01), 0, tag(0)];
      if (f < .54) return [R() * TAU, 1.16 + span(-.05, .05), span(-.2, .2), tag(5)];
      if (f < .62) return [n, R(), 0, tag(1, n)];
      if (f < .74) return [n, R(), 0, tag(2, n)];
      const m = mark(); return [...m.p, tag(3, m.k)];
    }],
    // an open book with a page that turns
    book: [4, () => {
      const f = R(), side = R() < .5 ? -1 : 1, v = span(-1, 1), u = R();
      if (f < .40) { const row = Math.floor(R() * 9), end = .9 - ((row * 37) % 5) * .07; return [side * (.14 + R() * (end - .14)), -.78 + row * .195 + span(-.022, .022), 0, tag(0, side > 0 ? 1 : 0, row)]; }
      if (f < .52) return [side * u, R() < .5 ? -1 : 1, Math.floor(R() * 4) * -.022, tag(1)];
      if (f < .60) return [side, v, Math.floor(R() * 4) * -.022, tag(1)];
      if (f < .63) return [0, v, 0, tag(1)];
      if (f < .80) { const edge = R() < .4, row = Math.floor(R() * 9); return edge ? [R() < .5 ? 1 : R(), R() < .5 ? -1 : 1, 0, tag(2, 1)] : [.12 + R() * .74, -.78 + row * .195 + span(-.02, .02), 0, tag(2, 0, row)]; }
      if (f < .82) return [1, v, 0, tag(2, 1)];
      return [span(-.75, .75), R(), span(-.4, .4), tag(3)];
    }],
    // the six systems of the opening, joined to the platform in the centre. The points of the sign become a frame around its logo
    hub: [5, () => { const a = R() * TAU, k = Math.floor(R() * 3), n = 5, c = Math.cos(a), s = Math.sin(a), q = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n); return [c * q, s * q, k, a / TAU * .98]; }],
  };
  // the subject of a page, from the strokes of its icon
  const fromIcon = async svg => {
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), S = 480; c.width = c.height = S;
    const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">${svg}</svg>`);
    await im.decode(); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, S, S).data, hit = [];
    for (let j = 0; j < S; j += 2) for (let i = 0; i < S; i += 2) if (d[(j * S + i) * 4 + 3] > 120) { const edge = [[4, 0], [-4, 0], [0, 4], [0, -4]].some(([a, b]) => !(d[((j + b) * S + i + a) * 4 + 3] > 120)); hit.push([i, j]); if (edge) hit.push([i, j], [i, j]); }
    return [6, () => {
      if (R() < .2) return [R() < .5 ? -1 : 1, span(-1, 1), R(), tag(1)];
      const [i, j] = hit[Math.floor(R() * hit.length)];
      return [((i + R() * 2) / S - .5) * 2.1, (.5 - (j + R() * 2) / S) * 2.1, R() < .55 ? .07 : R() < .5 ? -.07 : span(-.07, .07), tag(0)];
    }];
  };
  // roughly where a point will be, for sorting
  const spot = (id, [x, y, z, k]) => {
    const part = Math.floor(k / 100), group = Math.floor(k % 100 / 10);
    if (id === 1) return part === 2 ? [x, -1.05] : [x, y];
    if (id === 2) return part < 2 ? [x - 1, y] : part === 2 ? [x + 1, y + [.74, 0, -.74][group]] : [0, y * .5 + [.5, 0, -.5][group]];
    if (id === 3) { const a = part === 1 || part === 2 ? 1.22 - x / 9 * TAU : x, q = part === 1 || part === 2 ? .6 : y; return part === 3 ? [x * .5, y * .5] : [Math.cos(a) * q, Math.sin(a) * q]; }
    if (id === 4) return part === 3 ? [x, y + .3] : [x, -y * .5 - .4];
    return [x, y];
  };
  const sorted = list => { const keys = list.map(([x, y]) => { const c = Math.floor((x + 2) * 9); return c * 100 + (c % 2 ? -y : y); }); return keys.map((_, i) => i).sort((a, b) => keys[a] - keys[b]); };
  const order = sorted(Array.from({ length: total }, (_, i) => { const o = i * STRIDE; return data[o + 3] < .5 && needMark ? [data[o], data[o + 1]] : [data[o + 8] + R() * .6 - .3, data[o + 9] + R() * .6 - .3]; }));   // by chance within a system, so that half of the points still show every picture in full
  const buffers = {};
  const build = async name => {
    if (buffers[name]) return buffers[name];
    const [id, one] = name.startsWith('icon:') ? await fromIcon(options.icons[name.slice(5)]) : PICTURES[name], a = new Float32Array(total * 4);
    // neighbours stay neighbours: the points of every picture are sorted by place, so one picture flows into the next like a liquid
    const made = Array.from({ length: total }, one), places = made.map(q => spot(id, q)), by = sorted(places);
    order.forEach((slot, n) => a.set(made[by[n]], slot * 4));
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
    return (buffers[name] = { id, b });
  };

  // ---- The movement, worked out on the graphics card ----
  const vertex = `
precision highp float;
attribute vec4 aMark,aShape,aHome,aRand,aP,aQ;
uniform float uIdP,uIdQ,uTP,uTQ,uMix,uWideP,uWideQ,uUnitP,uUnitQ,uDpr,uLeave,uPower,uN,uTurn;uniform vec2 uRes,uMidP,uMidQ,uRing,uTilt;uniform vec3 uBlast;uniform vec4 uMouse;uniform vec2 uSolP,uSolQ;uniform float uDay;
varying vec3 vCol;varying float vA,vHot,vSoft;
struct Dot{vec3 p;vec3 col;float a,hot,size,still,body;};   // body: 1 = part of a filled picture, 2 = part of the sign
// by day the points have the colours of ink and embers, by night of candle light
vec3 dye(vec3 c,float n){float warm=smoothstep(-.02,.36,c.r-c.b);vec3 day=mix(mix(vec3(.15,.19,.29),vec3(.30,.38,.55),n),mix(vec3(.86,.33,.08),vec3(.98,.53,.17),n),warm);vec3 night=mix(vec3(dot(c,vec3(.4,.4,.2)))*mix(vec3(1.18,.90,.72),vec3(1.12,.98,.84),n),c,warm*.9);return mix(night,day,uDay);}
const vec3 ORANGE=vec3(1.,.45,.13),PEACH=vec3(1.,.80,.64),WHITE=vec3(.93,.95,1.);
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float hill(float x){return exp(-x*x);}
vec3 bez(vec3 a,vec3 b,vec3 c,vec3 d,float u){float v=1.-u;return v*v*v*a+3.*v*v*u*b+3.*v*u*u*c+u*u*u*d;}
vec3 turnY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}
vec3 turnX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,c*p.z+s*p.y);}
Dot opening(float T,float wide,vec4 halo,float hub){
  float kind=aMark.w,leg=mod(aShape.w,2.),who=floor(aShape.w*.5+.01),high=aRand.w;vec3 r=aRand.xyz,j=r-.5;
  vec3 home=aHome.xyz;home.x*=wide;home.y+=sin(T*.7+home.x*3.)*.022;
  vec3 isl=home+turnY(aShape.xyz,sin(T*.5+home.y*4.)*.28);
  float swing=ss(1.,2.2,T)*(.1+.34*sin((T-7.)*.42));
  // the sign draws itself together before it breaks apart, and settles with a small bounce when it is complete
  float done=max(T-10.1,0.);
  float pull=1.-.10*ss(.35,.95,T)*(1.-ss(1.5,3.,T))+.07*exp(-done*3.2)*sin(done*10.)*step(10.1,T);
  vec3 m=turnY(aMark.xyz*pull,swing);
  // in sync: one system after the other receives an answer from the centre
  float beat=mod(T-11.3-who*.45,2.7),turnOn=step(11.3+who*.45,T);
  float answer=turnOn*exp(-pow((beat-.62)*5.,2.));
  vec3 side=normalize(vec3(-home.y,home.x,0.));
  vec3 c1=home*.66+side*aHome.w*.9+vec3(0.,0.,.5)+j*.05;
  vec3 cold=mix(vec3(.40,.50,.74),vec3(.80,.87,1.),r.y*r.y);
  vec3 warm=mix(vec3(.90,.33,.09),vec3(1.,.62,.20),clamp(aMark.y*.62+.16+j.x*.3,0.,1.));
  warm=mix(warm,vec3(.93,.95,1.),leg);
  vec3 p,col;float a=1.,hot=0.,size=1.,body=0.;
  if(hub>.5&&kind<.5){ // a frame of light around the logo of the platform
    float run=fract(halo.w*2.-T*.16),grow=1.+halo.z*.13;p=vec3(halo.x*uRing.x*grow,halo.y*uRing.y*grow,-.08*halo.z)+j*.012;
    hot=hill((run-.5)*6.)*.8;col=mix(cold,vec3(1.,.5,.16),.25+.75*hill((run-.5)*3.2));a=mix(.75,.3,halo.z*.5);size=.95;
  }else if(kind<.5){
    float out1=1.-pow(1.-clamp((T-.95-r.x*.4)/1.15,0.,1.),3.);
    float go=4.1+clamp(high,0.,1.)*3.3+r.z*.9,u=clamp((T-go)/1.9,0.,1.);u=u*u*(3.-2.*u);
    vec3 first=mix(m,isl,out1)+side*sin(out1*3.14159)*.35*aHome.w+vec3(0.,0.,sin(out1*3.14159)*.7*r.y);
    vec3 c2=m*.55+side*aHome.w*.35+vec3(0.,0.,.25)+j*.05;
    p=T<go?first:bez(isl,c1,c2,m,u);
    body=out1<.03?2.:out1>.97&&T<go-.12?1.:T-go-1.9>.5?2.:0.;
    float came=T-go-1.9,inMark=max(1.-ss(.0,.6,out1)*step(T,go),step(0.,came));
    col=mix(cold,warm,max(1.-out1,ss(.15,.8,u)));
    hot=(1.-ss(.0,.9,came))*step(0.,came)+.45*sin(u*3.14159);
    float band=aMark.x*.75+aMark.y*.5,sweep=mod(T-10.2,4.2)*1.25-1.5;
    hot+=exp(-pow((band-sweep)*6.,2.))*step(10.2,T)*.9;
    a=mix(mix(.34,.62,r.y),mix(.62,.95,r.z),inMark);
    p+=inMark*vec3(j.x,j.y,j.z)*.007*sin(T*1.3+r.z*40.);
    size=mix(1.,.98,inMark);
  }else if(kind<1.5){
    p=home+(isl-home)*(1.+.13*answer);col=cold;float on=ss(7.,10.,T);
    a=ss(1.3,2.2,T)*mix(.46,.85,r.y);col=mix(col,vec3(1.,.80,.64),on*.6);hot=on*.18+answer*.75;a=min(1.,a+answer*.3);col=mix(col,vec3(1.,.62,.30),answer*.7);
    p+=j*.5*(1.-ss(1.2,2.2,T));
  }else{
    // a thin thread from every system, with parcels of data travelling along it
    float parcel=step(.34,r.y),u=mix(r.x,fract(T*.15+floor(r.x*5.)/5.+r.z*.05),parcel);
    vec3 goal=vec3(home.xy*vec2(.36,.44),.1);goal.x-=.06;if(hub>.5)goal=vec3(clamp(home.xy*.72,-uRing*1.12,uRing*1.12),.02);
    p=bez(home*.86,c1-j*.05,goal*1.3+side*aHome.w*.35,goal,u)+j*mix(.008,.03,parcel);
    col=mix(cold,vec3(1.,.44,.12),ss(.0,.3,u));
    a=ss(5.4,7.6,T)*ss(0.,.1,u)*(1.-ss(.86,1.,u))*mix(.5,.6,parcel);hot=parcel*.08;
    float way=exp(-pow((u-(1.-beat/.62))*9.,2.))*turnOn*step(beat,.75);hot+=way*1.1;a=min(1.,a+way*.7*ss(0.,.06,u));size=mix(.7,1.2,parcel);
  }
  Dot d;d.p=p;d.col=col;d.a=a;d.hot=hot;d.size=size;d.still=step(.5,kind);d.body=kind<.5?(hub>.5?0.:body):kind<1.5?1.:0.;return d;
}
Dot picture(float id,vec4 q,float t,float wide,vec3 r){
  Dot d;d.p=q.xyz;d.col=mix(vec3(.40,.50,.74),vec3(.80,.87,1.),r.y*r.y);d.a=mix(.42,.8,r.y);d.hot=0.;d.size=1.;d.still=1.;d.body=0.;
  float part=floor(q.w/100.),rest=q.w-part*100.,group=floor(rest/10.),row=floor(rest-group*10.),f=fract(q.w);vec3 j=r-.5;
  if(id<1.5){ // ---- monitoring: a scan runs down the racks. One light turns into an alert, and the next scan settles it
    float c=mod(t+.4,3.1),plane=1.-2.1*ss(.1,2.,c),near=hill((q.y-plane)*11.)*step(c,2.1);
    float alarm=ss(1.5,1.7,t)*(1.-ss(3.8,4.0,t)),me=step(1.5,group)*step(group,2.5)*step(2.5,row)*step(row,3.5);
    if(part<.5){d.body=1.;d.a*=mix(.75,1.,r.x);d.hot=near*.75;d.col=mix(d.col,ORANGE,near*.8);d.col=mix(d.col,ORANGE,alarm*me*.8);d.hot+=alarm*me*(.35+.3*sin(t*8.));}
    else if(part<1.5){float blink=step(.3,fract(f*5.3+group*.37+row*.61+t*(.35+f*.5)));d.a=.35+.6*blink;d.col=mix(WHITE,PEACH,step(.6,f));d.size=1.25;d.hot=near+.25*blink;d.col=mix(d.col,vec3(1.,.28,.06),alarm*me);d.hot+=alarm*me*.6;}
    else if(part<2.5){
      float u=(q.x+1.5)/3.,x=fract(u*4.)-.5,head=mod(t*.42,1.25),k=head-u;
      float beat=.30*hill(x*20.)-.13*hill((x-.075)*20.)-.07*hill((x+.075)*20.)+.05*hill((x-.25)*9.);
      float lit=k>0.?exp(-k*4.2):0.;
      d.p=vec3(q.x*1.02*wide,-1.05+beat+j.y*.008,.25);d.col=mix(vec3(.45,.55,.80),ORANGE,ss(0.,.25,lit));d.a=.3+.7*lit;d.hot=lit*lit*.8;d.size=.8+.55*lit;return d;
    }
    else if(part<4.5){float ring=floor(f*3.)/3.,g=fract(t*.8+ring),w=f*3.*6.28318+r.x*6.28318;d.p.xy+=vec2(cos(w),sin(w))*(.05+.34*g);d.a=alarm*(1.-g)*.95;d.col=vec3(1.,.34,.08);d.hot=.3;}
    else{float ok=ss(3.95,4.4,t+r.x*.2);d.p=mix(d.p+j*.8,d.p,ok);d.a=ok*.95;d.col=mix(ORANGE,WHITE,.35);d.hot=.5*hill((t-4.5)*1.6);d.size=1.1;}
    d.p.x*=wide;d.p=turnX(turnY(d.p*vec3(.93,.93,.93)+vec3(0.,.12,0.),-.5+.10*sin(t*.35)),.26);
  }else if(id<2.5){ // ---- results: the document is read from top to bottom, and its data enters three systems by itself
    float c=mod(t,4.9),scan=.62-1.3*ss(.5,1.9,c),gone=ss(4.45,4.85,c),come=(1.-ss(0.,.4,c))*step(4.9,t);
    vec3 doc=vec3(-.98*wide,.02,0.);
    if(part<1.5){d.body=1.;
      float read=step(scan,q.y)*(1.-gone);
      d.col=mix(d.col,part>.5?ORANGE:PEACH,read*(part>.5?1.:.5));d.a=part>.5?.72:.62;
      d.hot=hill((q.y-scan)*16.)*step(.5,c)*step(c,1.95)*1.1+read*.12;
      d.p.y+=gone*.55-come*.5;d.a*=(1.-gone)*(1.-come);d.p=turnY(d.p*1.12,.34+.05*sin(t*.6))+doc;
    }else{
      vec3 sys=group<.5?vec3(.98*wide,.74,0.):group<1.5?vec3(1.10*wide,.0,0.):vec3(.98*wide,-.74,0.);
      float hit=2.35+group*.38,g=hill((c-hit-.25)*2.3),kept=ss(hit-.2,hit+.3,c)*(1.-gone);
      if(part<2.5){d.body=1.;d.p=turnY(q.xyz*(1.+.13*g),.16*sin(t*.7+group*2.))+sys;d.col=mix(d.col,PEACH,kept*.7);d.col=mix(d.col,ORANGE,g*.75);d.hot=g*.7+kept*.1;}
      else{
        float go=.75+group*.38+(.45-q.y)*.9,u=part<3.5?clamp((c-go-r.x*.45)/1.15,0.,1.):r.x;
        vec3 from=doc+vec3(mix(-.30,.30,r.z),q.y,0.),to=sys-vec3(.24,0.,0.);
        d.p=bez(from,doc+vec3(.85,q.y*.35+sys.y*.25,.45),vec3(.25,sys.y*1.05,.2),to,u)+j*mix(.05,.012,ss(0.,.5,u));
        d.col=mix(WHITE,ORANGE,ss(0.,.4,u));d.a=part<3.5?step(.001,u)*(1.-ss(.93,1.,u))*.9:0.;d.hot=.3;d.size=1.1;
        if(part>3.5){d.p=bez(doc+vec3(.46,sys.y*.25,0.),doc+vec3(.95,sys.y*.3,.3),vec3(.25,sys.y*1.05,.2),to,u)+j*.006;d.a=.42*ss(0.,.08,u);d.col=mix(d.col,vec3(.55,.64,.88),.6);d.hot=0.;d.size=.7;}
      }
    }
  }else if(id<3.5){ // ---- platforms: the centre tries one connection after the other
    float now9=mod(floor(t/1.15),uN),who=mod(q.x,uN),age=fract(t/1.15);vec2 R9=uRing;
    if(part<.5||part>4.5){
      float a=q.x+t*(part<.5?.07:-.04)*(q.y<.8?-1.6:1.),dash=part<.5&&q.y>.8?ss(.2,.35,abs(fract(a*uN/6.28318*2.)-.5)):1.;
      d.p=vec3(cos(a)*R9.x*q.y,sin(a)*R9.y*q.y,q.z);d.a*=dash*(part<.5?1.:.55);d.hot=.25*hill((fract(a/6.28318*2.-t*.12)-.5)*7.);d.col=mix(d.col,ORANGE,d.hot*2.4);
    }else if(part<2.5){
      float ang=-(who/uN*6.28318-uTurn),me=1.-step(.5,abs(now9-who)),u=part<1.5?q.y:fract(q.y*.18+floor(f*4.)/4.-t*.42);
      vec2 e=vec2(cos(ang)*R9.x,sin(ang)*R9.y);float curve=sin(u*3.14159)*.14;
      d.p=vec3(e*mix(.30,.90,u)+vec2(-e.y,e.x)*curve,.05)+j*(part<1.5?.006:.022);
      float flash=me*ss(0.,.15,age)*(1.-ss(.85,1.,age));
      d.col=mix(d.col,ORANGE,part<1.5?flash:.35+.65*flash);d.a=(part<1.5?.26:.34)+.66*flash;d.hot=flash*.55;d.size=part<1.5?.75:.95+.35*flash;
    }else{
      d.body=1.;float s=min(R9.x,R9.y)*.50;d.p=turnY(q.xyz*s,.34*sin(t*.5));
      d.col=group>.5?WHITE:mix(vec3(.90,.33,.09),vec3(1.,.62,.20),clamp(q.y*.62+.2,0.,1.));d.a=mix(.6,.95,r.z);d.size=.86;d.still=0.;
      d.hot=.25*hill((age-.1)*5.);
    }
  }else if(id<4.5){ // ---- insights: an open book. One line after the other is read, and a page turns
    float c=mod(t,4.2),th=3.14159*ss(1.1,2.9,c),u=abs(q.x),sd=sign(q.x);vec3 b;
    float arch=.20*sin(u*2.75)*(1.-.3*u);
    if(part<1.5){d.body=1.;b=vec3(q.x*1.12,arch+q.z,q.y*.68);
      float line=group*9.+row,at9=mod(t*3.2,18.),lit=part<.5?hill((line-at9)*.9):0.;d.a=part<.5?.66:.6;d.col=mix(d.col,ORANGE,lit);d.hot=lit*.55;}
    else if(part<2.5){d.body=1.;float run=ss(.9,1.1,c)*(1.-ss(2.85,3.05,c)),bow=sin(u*3.14159)*.16*sin(th);
      b=vec3(cos(th)*u*1.12-sin(th)*bow,sin(th)*u*1.12+arch*abs(cos(th))+cos(th)*bow*.5+.01,q.y*.68);d.a=run*.85;d.col=mix(d.col,PEACH,.7);d.hot=.14;}
    else{float life=fract(t*.13+q.y+f*.01);b=vec3(q.x*(.5+life*.75)+.07*sin(life*9.+f*6.),.12+life*1.55,q.z);d.a=ss(0.,.12,life)*(1.-ss(.55,1.,life))*.95;d.col=mix(ORANGE,WHITE,life);d.hot=.3*(1.-life);d.size=1.2;
      d.p=turnY(b,.18*sin(t*.3))*vec3(wide,1.,1.)-vec3(0.,.42,0.);return d;}
    d.p=turnX(turnY(b,.16*sin(t*.3)),.80)-vec3(0.,.44,0.);d.p*=.99;
  }else{ // ---- the subject of a page
    if(part<.5){d.body=1.;
      float band=q.x*.7+q.y*.5,sweep=mod(t-1.6,4.4)*1.3-1.7;
      d.p=turnY(q.xyz,.30*sin(t*.55));d.col=mix(WHITE,ORANGE,ss(-.1,.9,q.x*.55+q.y*.35+.25+j.x*.5));d.a=mix(.55,.95,r.z);d.hot=hill((band-sweep)*5.)*.9*step(1.6,t);d.still=0.;
    }else{
      float u=fract(r.y*.06+floor(r.x*9.)/9.+t*(.05+.05*q.z)),x=(u*2.-1.)*1.75,lane=floor(q.y*9.)/9.+.05;
      d.p=vec3(x*wide,lane*(1.-.62*hill(x*.95))+.05*sin(x*3.+lane*9.+t*.6),-.35);d.a=ss(0.,.15,u)*(1.-ss(.85,1.,u))*.6;d.col=mix(vec3(.5,.6,.9),ORANGE,ss(.45,.6,u));d.hot=.08;d.size=.8;
    }
  }
  return d;
}
Dot scene(float id,vec4 q,float t,float wide){if(id<.5)return opening(t,wide,vec4(0.),0.);if(id>4.5&&id<5.5)return opening(12.+t,wide,q,1.);return picture(id,q,t,wide,aRand.xyz);}
// where a point of a scene lands on the canvas: x, y in pixels, and its depth
vec4 place(vec3 p,vec2 mid,float unit){p=turnX(turnY(p,uTilt.x),uTilt.y);float e=3.4/max(.35,3.4-p.z);return vec4(mid+vec2(p.x,-p.y)*e*unit,p.z,e);}
void main(){
  vec3 r=aRand.xyz,j=r-.5;
  Dot d=scene(uIdQ,aQ,uTQ,uWideQ);
  // inside a filled picture only the bright points stay
  d.a*=1.-(d.body>1.5?uSolQ.y:d.body>.5?uSolQ.x:0.)*(1.-.7*ss(.3,1.1,d.hot))*.97;
  float L=uLeave*uLeave;d.p*=1.+L*(1.1+r.x*2.6);d.p.z+=L*(.4+r.y*2.2);d.a*=1.-ss(.25,1.,uLeave);   // leaving: everything flies past the viewer
  vec4 at=place(d.p,uMidQ,uUnitQ);float unit=uUnitQ;
  if(uMix<1.){ // the same points fly from one picture into the next, in a wide turn
    Dot o=scene(uIdP,aP,uTP,uWideP);o.a*=1.-(o.body>1.5?uSolP.y:o.body>.5?uSolP.x:0.)*.94;vec4 was=place(o.p,uMidP,uUnitP);
    // a wave runs through the picture from left to right and carries the points along
    float lane=clamp(((was.x+at.x)*.5-uMidQ.x)/uUnitQ/3.2+.5,0.,1.),e=ss(0.,1.,clamp(uMix*1.9-lane*.66-r.x*.24,0.,1.)),arc=sin(e*3.14159);
    vec2 way=at.xy-was.xy,c=mix(was.xy,at.xy,e);float u=(c.x-uMidQ.x)/uUnitQ,v=(c.y-uMidQ.y)/uUnitQ;
    vec2 curl=vec2(sin(v*3.1+uMix*3.)+.5*sin(v*6.3-u*2.),cos(u*2.7-uMix*3.4)+.5*cos(u*5.9+v*2.2));
    at=mix(was,at,e);at.xy+=arc*(vec2(-way.y,way.x)*.14+curl*unit*.17+vec2(0.,-.10)*unit+j.xz*unit*.10);at.z+=arc*(.12+r.y*.55*step(.72,r.z));at.w*=1.+arc*.22*r.y;unit=mix(uUnitP,uUnitQ,e);
    d.col=mix(mix(o.col,d.col,e),ORANGE,arc*.55);d.a=mix(o.a,d.a,e);d.a=mix(d.a,max(d.a*.8,.34),arc);d.hot=mix(o.hot,d.hot,e)+arc*.06;d.size=mix(o.size,d.size,e);d.still=mix(o.still,d.still,e);
  }
  vec2 s=(at.xy-uMidQ)/uUnitQ*vec2(1.,-1.);
  // points make room for the mouse, and a click sends a wave through them
  vec2 k=s-uMouse.xy;float near=exp(-dot(k,k)*30.)*uMouse.z;
  s+=normalize(k+1e-4)*near*.085+vec2(-k.y,k.x)*near*.35;d.hot+=near*.55;
  vec2 e2=s-uBlast.xy;float q=length(e2),ring=exp(-pow((q-uBlast.z*1.7)*5.5,2.))*exp(-uBlast.z*1.9)*step(0.,uBlast.z);
  s+=normalize(e2+1e-4)*ring*uMouse.w;d.hot+=ring*.9;
  vec2 px=uMidQ+vec2(s.x,-s.y)*uUnitQ;
  gl_Position=vec4(px.x/uRes.x*2.-1.,1.-px.y/uRes.y*2.,0.,1.);
  float big=(1.-uDay*.75)*step(.985,r.z)*step(.4,d.still+step(.5,r.x))*step(uIdQ,.5);
  // points that fly close to the viewer, or far behind, are out of focus
  float soft=clamp(abs(at.z)*1.5-.45,0.,1.3)*(1.-d.still*.6)*(uMix<1.||uIdQ<.5?1.:.35);
  gl_PointSize=(1.9+r.y*1.5+big*5.)*d.size*at.w*(.72+.28*unit/240.)*uDpr*(1.+d.hot*.5)*(1.+soft*1.5)*1.5;
  vCol=dye(d.col,r.y);vA=d.a*uPower*(1.-big*.45)/(1.+soft*2.2);vHot=d.hot;vSoft=soft;
}`;
  const fragment = `
precision mediump float;uniform highp float uDay;varying vec3 vCol;varying float vA,vHot,vSoft;
void main(){
  float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;
  float core=1.-smoothstep(mix(.22,.0,min(vSoft,1.)),mix(.58,.95,min(vSoft,1.)),d),halo=pow(1.-d,2.)*.4,k=(core+halo)*vA;
  vec3 c=mix(vCol,vec3(1.,.95,.86),clamp(vHot*core*.75,0.,.9));vec4 night=vec4(c*k*(1.+vHot*.5),k*.62);
  // by day: round grains with a clear edge instead of glowing dots
  float e=(1.-smoothstep(mix(.5,.1,min(vSoft,1.)),mix(.68,1.,min(vSoft,1.)),d))*min(1.,vA*1.25);vec3 n=mix(vCol,vec3(.97,.45,.10),clamp(vHot*.8,0.,.85));
  gl_FragColor=mix(night,vec4(n*e,e),uDay);
}`;
  const make = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, make(gl.VERTEX_SHADER, vertex)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, fragment)); ['aMark', 'aShape', 'aHome', 'aRand', 'aP', 'aQ'].forEach((n, i) => gl.bindAttribLocation(prog, i, n)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(gl.getAttachedShaders(prog)[0]), gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);
  const attr = Object.fromEntries(['aMark', 'aShape', 'aHome', 'aRand', 'aP', 'aQ'].map(n => [n, gl.getAttribLocation(prog, n)]));
  const main = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, main); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  ['aMark', 'aShape', 'aHome', 'aRand'].forEach((n, i) => { gl.enableVertexAttribArray(attr[n]); gl.vertexAttribPointer(attr[n], 4, gl.FLOAT, false, STRIDE * 4, i * 16); });
  const feed = (n, buffer) => { if (buffer) { gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.enableVertexAttribArray(attr[n]); gl.vertexAttribPointer(attr[n], 4, gl.FLOAT, false, 0, 0); } else { gl.disableVertexAttribArray(attr[n]); gl.vertexAttrib4f(attr[n], 0, 0, 0, 0); } };
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const U = Object.fromEntries(['uIdP', 'uIdQ', 'uTP', 'uTQ', 'uMix', 'uWideP', 'uWideQ', 'uUnitP', 'uUnitQ', 'uDpr', 'uLeave', 'uPower', 'uN', 'uTurn', 'uRes', 'uMidP', 'uMidQ', 'uRing', 'uTilt', 'uBlast', 'uMouse', 'uSolP', 'uSolQ', 'uDay'].map(n => [n, gl.getUniformLocation(prog, n)]));

  // ---- Filled pictures, and the colours of day and night ----
  const solid = window.AcclenceSolid ? window.AcclenceSolid(gl, { icons: options.icons, homes, phone }) : null, root = document.documentElement;
  let day = root.dataset.theme !== 'dark';
  if (solid) { solid.paint(day); solid.fresh = () => api.draw(0); }
  new MutationObserver(() => { const now = root.dataset.theme !== 'dark'; if (now === day) return; day = now; solid?.paint(day); api.draw(0); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // ---- Scenes. Every scene knows its place: beside the text, or above it on phones and upright tablets ----
  let w = 0, h = 0, dpr = 1, limit = 1.75, count = total, ring = [1, 1], around = { n: 9, turn: 1.22173 };
  const place0 = { mid: [0, 0], unit: 1, wide: 1 };
  let from = { name: '', id: 0, t: 0, ...place0 }, to = { name: '', id: 0, t: 0, ...place0 }, mix = 1;
  const box2 = (q, b) => { const n = host.querySelector(q); if (!n) return null; const r = n.getBoundingClientRect(); return r.width ? { left: r.left - b.left, right: r.right - b.left, top: r.top - b.top, bottom: r.bottom - b.top, width: r.width, height: r.height } : null; };
  // the ring passes through the middle of the cards that stand around it
  const circleOf = (root, b, s) => {
    const items = [...root.querySelectorAll('.orbit li')], turn = items[0].querySelector('.icon') ? Math.PI / 2 : 1.22173;
    const at = items.map((n, i) => { const r = n.getBoundingClientRect(), a = i / items.length * TAU - turn; return [Math.abs((r.left + r.width / 2 - b.left - s.mid[0]) / Math.cos(a)), Math.abs((r.top + r.height / 2 - b.top - s.mid[1]) / Math.sin(a)), Math.abs(Math.cos(a)), Math.abs(Math.sin(a))]; });
    const pick = (v, c) => at.reduce((m, q) => q[c] > m[c] ? q : m)[v] / s.unit;
    around = { n: items.length, turn }; ring = [pick(0, 2), pick(1, 3)];
  };
  const locate = s => {
    const b = canvas.getBoundingClientRect();
    if (options.opening) {
      // places come from the slide with this scene
      const slide = options.slide(s.name), q = n => { const e = slide.querySelector(n); if (!e) return null; const r = e.getBoundingClientRect(); return { left: r.left - b.left, right: r.right - b.left, top: r.top - b.top, width: r.width, height: r.height }; };
      const text = q('.hero-text'), para = q('.hero-text>p'), wrap = q('.wrap'), cards = s.name === 'results' ? q('.hero-nums') : null, circle = s.name === 'platforms' ? q('.orbit') : null;
      if (text.top > 200) {
        const top = cards && cards.width && cards.top < text.top ? cards.top + cards.height - 4 : 0, tall = text.top - 12 - top;
        s.unit = Math.min((tall - 16) / (s.name === 'opening' ? 2.34 : 2.5), w / 2.95); s.wide = s.name === 'opening' ? Math.min(1.5, Math.max(.85, (w / 2 - (w > 700 ? 14 : 34)) / s.unit - .24) / 1.28) : Math.min(1.35, Math.max(.8, (w / 2 - 26) / s.unit / 1.45));
        s.mid = [w / 2, top + (s.name === 'opening' ? Math.max(4 + s.unit * 1.08, tall * .46) : tall * .5)];
        if (s.name === 'platforms') ring = [Math.min(1.5, (w / 2 - 30) / s.unit), 1.02];
      } else {
        const words = [...slide.querySelectorAll('.big .rise')].map(x => x.getBoundingClientRect().right - b.left);
        const left = Math.max(para.right, text.left + 300, ...words) + 26, right = Math.min(w - 14, wrap.right + 14), side = right - left, foot = cards && cards.width ? cards.height + 26 : 0, tall = h - 112 - foot;
        s.unit = Math.min(tall / 2.34, side / (s.name === 'opening' ? 2.62 : 2.85)); s.wide = Math.min(1.12, Math.max(.84, (side / 2 / s.unit - .24) / 1.28)); s.mid = [left + side / 2, 6 + tall * .475 + (cards ? 10 : 0)];
      }
      if (circle && circle.width) { s.mid = [circle.left + circle.width / 2, circle.top + circle.height / 2]; s.unit = circle.height / 2.1; s.wide = 1; circleOf(slide, b, s); }
      return;
    }
    const text = box2('.wrap>div:first-child', b), head = box2('h1', b), chip = box2('.centre .chip', b), circle = box2('.orbit', b);
    if (w <= 700) { const top = 46, tall = head.top - top - 6; s.unit = Math.min(tall / 2.2, w / 2.9); s.mid = [w / 2, top + tall / 2]; s.wide = Math.min(1.7, (w / 2 - 34) / s.unit / 1.28); }
    else { const left = text.right + 10, side = w - left - 10; s.unit = Math.min((h - 20) / 2.44, side / 2.7); s.mid = [left + side / 2, h * .5]; s.wide = Math.min(1.5, Math.max(.9, (side / 2 / s.unit - .3) / 1.28)); }
    if (chip) { s.mid = [chip.left + chip.width / 2, chip.top + chip.height / 2]; if (w <= 700) s.unit = Math.min(s.unit, 92); else s.unit = Math.min(s.unit, (w - s.mid[0] - 14) / 1.5); ring = [chip.width / 2 / s.unit + .07, chip.height / 2 / s.unit + .07]; s.wide = Math.min(w > 700 ? 1.5 : 1.35, (w - s.mid[0] - (w > 700 ? 40 : 26)) / s.unit / 1.28); }
    if (circle) { s.mid = [circle.left + circle.width / 2, circle.top + circle.height / 2]; s.unit = circle.height / 2.1; s.wide = 1; circleOf(host, b, s); }
  };
  const fit = () => {
    const b = canvas.getBoundingClientRect(); w = b.width; h = b.height; if (!w || !h || !to.name) return;
    dpr = Math.min(devicePixelRatio || 1, limit); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
    locate(to); if (mix < 1 && from.name) locate(from);
  };

  // ---- Mouse and touch ----
  const mouse = { x: 9, y: 9, on: 0, want: 0, tx: 0, ty: 0, gx: 0, gy: 0 }, blast = { x: 0, y: 0, age: -1, push: .13 };
  const place = ev => { const b = canvas.getBoundingClientRect(); return [(ev.clientX - b.left - to.mid[0]) / to.unit, -(ev.clientY - b.top - to.mid[1]) / to.unit]; };
  host.addEventListener('pointermove', ev => {
    const [x, y] = place(ev);
    if (!mouse.want && mouse.on < .05) { mouse.x = x; mouse.y = y; }
    mouse.px = x; mouse.py = y; mouse.want = 1;
    if (ev.pointerType === 'mouse') { mouse.gx = (ev.clientX / innerWidth - .5) * .42; mouse.gy = (ev.clientY / innerHeight - .5) * .24; }
  }, { passive: true });
  host.addEventListener('pointerleave', () => { mouse.want = 0; mouse.gx = mouse.gy = 0; });
  ['pointerup', 'pointercancel'].forEach(n => host.addEventListener(n, ev => { if (ev.pointerType !== 'mouse') mouse.want = 0; }));
  host.addEventListener('click', ev => { if (!ev.detail || ev.target.closest('a,button,input')) return; [blast.x, blast.y] = place(ev); blast.age = 0; blast.push = .13; });

  // names beside the systems. They follow the points, also when the mouse turns the scene
  const LABELS = {
    opening: options.labels ? [...options.labels.children].map((n, i) => ({ n, at: s => [homes[i][0] * s.wide, homes[i][1] - [.25, .36, .29, .34, .33, .37][i], homes[i][2]], show: t => smooth(1.9, 2.7, t), lit: t => { const k = (t - 11.3 - i * .45) % 2.7; return t > 11.3 + i * .45 && k > .45 && k < 1.15; } })) : [],
    results: (options.results || []).map((text, i) => {
      const n = document.createElement('b'); n.textContent = text; options.labels.append(n);
      return { n, at: s => i ? [(i === 2 ? 1.1 : .98) * s.wide, [0, .74, 0, -.74][i] - [0, .25, .33, .3][i], 0] : [-.98 * s.wide, -.73, 0], show: t => smooth(.5, 1.1, t), lit: t => { const c = t % 4.9, a = i ? 2.05 + i * .38 : .5; return c > a && c < a + 1.3; } };
    }),
  };
  const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const write = (s, power) => (LABELS[s.name] || []).forEach(l => {
    const [a, b, c] = l.at(s), cx = Math.cos(mouse.tx), sx = Math.sin(mouse.tx), cy = Math.cos(mouse.ty), sy = Math.sin(mouse.ty), x = cx * a + sx * c, z = cx * c - sx * a, y = cy * b - sy * z, q = 3.4 / (3.4 - cy * z - sy * b);
    l.n.style.transform = `translate(-50%,-50%) translate(${(s.mid[0] + x * q * s.unit).toFixed(1)}px,${(s.mid[1] - y * q * s.unit + 7).toFixed(1)}px)`; l.n.style.opacity = (l.show(s.t) * power).toFixed(3); l.n.classList.toggle('on', l.lit(s.t));
  });
  let slow = 0, frames = -12, ready = true;   // the first pictures, while the page still loads, do not count
  const api = {
    heavy: false, leave: 0,
    get name() { return to.name; },
    get moving() { return mix < 1 || !ready; },
    prepare: build,
    // start a scene. With a scene already on screen, its points fly into the new one
    async show(name, at = 0, jump = false) {
      if (name === to.name) { to.t = at; return; }
      if (name !== 'opening' && !buffers[name]) { ready = false; api.want = name; await build(name); ready = true; if (api.want !== name) return; }
      api.want = name;
      const first = !to.name;
      (LABELS[to.name] || []).forEach(l => { l.n.style.opacity = 0; });
      from = to; to = { ...place0, name, id: name === 'opening' ? 0 : buffers[name].id, t: at }; mix = first || jump ? 1 : 0;
      fit(); api.draw(0);
    },
    // dt: seconds since the last picture. t: the time of the scene, if the page keeps it. leave: 0 to 1, flying away
    draw(dt, t, leave = 0) {
      if (!to.name) return;
      if (!w) fit();
      if (!w || gl.isContextLost()) return;
      const before = to.t; to.t = t ?? to.t + dt; from.t += dt; mix = Math.min(1, mix + dt / 1.5); api.leave = leave;
      // the moment the sign is complete: a wave runs out to all six systems
      if (to.id === 0 && dt > 0 && dt < .5 && to.t >= 10.1 && before < 10.1) { blast.x = blast.y = 0; blast.age = 0; blast.push = .012; }   // light only: the logo keeps its shape
      const k = 1 - Math.exp(-dt * 7);
      mouse.on += (mouse.want - mouse.on) * k; mouse.x += ((mouse.px ?? 9) - mouse.x) * (1 - Math.exp(-dt * 12)); mouse.y += ((mouse.py ?? 9) - mouse.y) * (1 - Math.exp(-dt * 12));
      mouse.tx += (mouse.gx - mouse.tx) * k * .5; mouse.ty += (mouse.gy - mouse.ty) * k * .5;
      if (blast.age >= 0 && (blast.age += dt) > 3) blast.age = -1;
      // filled pictures first, the points above them
      let solQ = [0, 0], solP = [0, 0];
      if (solid) { const tilt = [mouse.tx, mouse.ty]; if (mix < 1 && from.name) solP = solid.lay(from, 1 - smooth(0, .2, mix), tilt, ring, leave); solQ = solid.lay(to, smooth(.74, 1, mix), tilt, ring, leave); }
      feed('aQ', buffers[to.name]?.b); feed('aP', mix < 1 && buffers[from.name]?.b);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (solid) { solid.draw(w, h); gl.useProgram(prog); } gl.uniform2f(U.uSolP, ...solP); gl.uniform2f(U.uSolQ, ...solQ); gl.uniform1f(U.uDay, day ? 1 : 0);
      gl.uniform1f(U.uIdP, from.id); gl.uniform1f(U.uIdQ, to.id); gl.uniform1f(U.uTP, from.t); gl.uniform1f(U.uTQ, to.t); gl.uniform1f(U.uMix, mix);
      gl.uniform1f(U.uWideP, from.wide); gl.uniform1f(U.uWideQ, to.wide); gl.uniform1f(U.uUnitP, from.unit); gl.uniform1f(U.uUnitQ, to.unit); gl.uniform2f(U.uMidP, ...from.mid); gl.uniform2f(U.uMidQ, ...to.mid);
      gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uLeave, leave); gl.uniform1f(U.uPower, count < total ? 1.15 : 1); gl.uniform1f(U.uN, around.n); gl.uniform1f(U.uTurn, around.turn); gl.uniform2f(U.uRes, w, h); gl.uniform2f(U.uRing, ...ring); gl.uniform2f(U.uTilt, mouse.tx, mouse.ty);
      gl.uniform3f(U.uBlast, blast.x, blast.y, blast.age); gl.uniform4f(U.uMouse, mouse.x, mouse.y, mouse.on, blast.push);
      gl.drawArrays(gl.POINTS, 0, count);
      write(to, smooth(.6, 1, mix) * (1 - smooth(0, .3, leave)));
      // warm light behind the centre
      const glow = to.id === 0 ? Math.max(1 - smooth(.9, 1.8, to.t), smooth(6.5, 10.5, to.t)) : [0, .5, .55, .85, .7, .8, .75][to.id] * smooth(.2, 1, mix);
      host.style.setProperty('--glow', (glow * (1 - smooth(0, .6, leave))).toFixed(3));
      host.style.setProperty('--gx', `${to.mid[0].toFixed(0)}px`); host.style.setProperty('--gy', `${to.mid[1].toFixed(0)}px`); host.style.setProperty('--gr', `${(to.unit * 1.5).toFixed(0)}px`);
      // slower computers: first a smaller picture, then fewer points, then the film
      if (dt > 0 && ++frames > 0) {
        slow += dt;
        if (frames === 24) {
          const mean = slow / frames; slow = frames = 0;
          if (mean > .08) api.heavy = true;
          else if (mean > .026) { if (limit > 1 && devicePixelRatio > 1) { limit = 1; fit(); } else if (count === total) count = Math.round(total * .5); else if (mean > .045) api.heavy = true; }
        }
      }
    },
  };
  const sizes = new ResizeObserver(() => { fit(); api.draw(0); });
  sizes.observe(canvas); host.querySelectorAll('.hero-text,.top h1').forEach(n => sizes.observe(n));
  return api;
};
