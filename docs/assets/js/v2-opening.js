// Version 2 homepage opening. About 42,000 points of light stand for a company's data.
// They begin as six separate systems, flow together and build the Acclence "A". Six live connections stay.
// Drawn in the visitor's browser with WebGL, so it reacts to the mouse. Without WebGL the film plays instead (see v2.js).
window.AcclenceOpening = (canvas, labels, host) => {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;

  // ---- The points ----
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
  const phone = matchMedia('(max-width:700px)').matches, total = phone ? 18000 : 42000, STRIDE = 16, data = new Float32Array(total * STRIDE);
  for (let i = 0; i < total; i++) {
    const n = i % 6, m = mark(), s = shapes[n](), f = (i * .61803) % 1, kind = f < .74 ? 0 : f < .91 ? 1 : 2;   // 0 builds the sign, 1 stays in its system, 2 keeps flowing
    const c = bend[n], q = Math.sin(.6) * (n % 2 ? -1 : 1), flat = n === 2 || n === 3;
    const x = s[0] * Math.cos(q) + s[2] * Math.sin(q), z = s[2] * Math.cos(q) - s[0] * Math.sin(q), tip = flat ? .05 : .3;
    data.set([...m.p, kind, x, s[1] * Math.cos(tip) - z * Math.sin(tip), z * Math.cos(tip) + s[1] * Math.sin(tip), m.k + n * 2, ...homes[n], c, R(), R(), R(), m.high], i * STRIDE);
  }

  // ---- The movement, worked out on the graphics card ----
  const vertex = `
precision highp float;
attribute vec4 aMark,aShape,aHome,aRand;
uniform float T,uWide,uUnit,uDpr,uLeave,uPower;uniform vec2 uRes,uMid,uTilt;uniform vec3 uBlast;uniform vec4 uMouse;
varying vec3 vCol;varying float vA,vHot,vSoft;
float ss(float a,float b,float x){return smoothstep(a,b,x);}
vec3 bez(vec3 a,vec3 b,vec3 c,vec3 d,float u){float v=1.-u;return v*v*v*a+3.*v*v*u*b+3.*v*u*u*c+u*u*u*d;}
vec3 turnY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}
void main(){
  float kind=aMark.w,leg=mod(aShape.w,2.),who=floor(aShape.w*.5+.01),high=aRand.w;vec3 r=aRand.xyz,j=r-.5;
  vec3 home=aHome.xyz;home.x*=uWide;home.y+=sin(T*.7+home.x*3.)*.022;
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
  vec3 p,col;float a=1.,hot=0.,size=1.;
  if(kind<.5){
    float out1=1.-pow(1.-clamp((T-.95-r.x*.4)/1.15,0.,1.),3.);
    float go=4.1+clamp(high,0.,1.)*3.3+r.z*.9,u=clamp((T-go)/1.9,0.,1.);u=u*u*(3.-2.*u);
    vec3 first=mix(m,isl,out1)+side*sin(out1*3.14159)*.35*aHome.w+vec3(0.,0.,sin(out1*3.14159)*.7*r.y);
    vec3 c2=m*.55+side*aHome.w*.35+vec3(0.,0.,.25)+j*.05;
    p=T<go?first:bez(isl,c1,c2,m,u);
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
    vec3 goal=vec3(home.xy*vec2(.36,.44),.1);goal.x-=.06;
    p=bez(home*.86,c1-j*.05,goal*1.3+side*aHome.w*.35,goal,u)+j*mix(.008,.03,parcel);
    col=mix(cold,vec3(1.,.44,.12),ss(.0,.3,u));
    a=ss(5.4,7.6,T)*ss(0.,.1,u)*(1.-ss(.86,1.,u))*mix(.5,.6,parcel);hot=parcel*.08;
    float way=exp(-pow((u-(1.-beat/.62))*9.,2.))*turnOn*step(beat,.75);hot+=way*1.1;a=min(1.,a+way*.7*ss(0.,.06,u));size=mix(.7,1.2,parcel);
  }
  // leaving: everything flies past the viewer
  float L=uLeave*uLeave;
  p*=1.+L*(1.1+r.x*2.6);p.z+=L*(.4+r.y*2.2);a*=1.-ss(.25,1.,uLeave);
  // the view follows the mouse a little
  p=turnY(p,uTilt.x);float cy=cos(uTilt.y),sy=sin(uTilt.y);p=vec3(p.x,cy*p.y-sy*p.z,cy*p.z+sy*p.y);
  float persp=3.4/max(.35,3.4-p.z);vec2 s=p.xy*persp;
  // points make room for the mouse, and a click sends a wave through them
  vec2 d=s-uMouse.xy;float near=exp(-dot(d,d)*30.)*uMouse.z;
  s+=normalize(d+1e-4)*near*.085+vec2(-d.y,d.x)*near*.35;hot+=near*.55;
  vec2 e=s-uBlast.xy;float q=length(e),ring=exp(-pow((q-uBlast.z*1.7)*5.5,2.))*exp(-uBlast.z*1.9)*step(0.,uBlast.z);
  s+=normalize(e+1e-4)*ring*uMouse.w;hot+=ring*.9;
  vec2 px=uMid+vec2(s.x,-s.y)*uUnit;
  gl_Position=vec4(px.x/uRes.x*2.-1.,1.-px.y/uRes.y*2.,0.,1.);
  float big=step(.985,r.z)*step(.4,kind+step(.5,r.x));
  // points that fly close to the viewer, or far behind, are out of focus
  float soft=clamp(abs(p.z)*1.5-.45,0.,1.3)*(1.-step(.5,kind)*.6);
  gl_PointSize=(1.9+r.y*1.5+big*5.)*size*persp*(.72+.28*uUnit/240.)*uDpr*(1.+hot*.5)*(1.+soft*1.5)*1.5;
  vCol=col;vA=a*uPower*(1.-big*.45)/(1.+soft*2.2);vHot=hot;vSoft=soft;
}`;
  const fragment = `
precision mediump float;varying vec3 vCol;varying float vA,vHot,vSoft;
void main(){
  float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;
  float core=1.-smoothstep(mix(.22,.0,min(vSoft,1.)),mix(.58,.95,min(vSoft,1.)),d),halo=pow(1.-d,2.)*.4,k=(core+halo)*vA;
  vec3 c=mix(vCol,vec3(1.,.95,.86),clamp(vHot*core*.75,0.,.9));
  gl_FragColor=vec4(c*k*(1.+vHot*.5),k*.62);
}`;
  const make = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, make(gl.VERTEX_SHADER, vertex)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, fragment)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(gl.getAttachedShaders(prog)[0]), gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  ['aMark', 'aShape', 'aHome', 'aRand'].forEach((n, i) => { const at = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 4, gl.FLOAT, false, STRIDE * 4, i * 16); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const at = n => gl.getUniformLocation(prog, n), U = Object.fromEntries(['T', 'uWide', 'uUnit', 'uDpr', 'uLeave', 'uPower', 'uRes', 'uMid', 'uTilt', 'uBlast', 'uMouse'].map(n => [n, at(n)]));

  // ---- Size and place: right half on wide screens, on top on phones ----
  let w = 0, h = 0, unit = 1, wide = 1, mid = [0, 0], dpr = 1, limit = 1.75, count = total;
  const fit = () => {
    const b = canvas.getBoundingClientRect(); w = b.width; h = b.height; if (!w || !h) return;
    dpr = Math.min(devicePixelRatio || 1, limit); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
    // the scene takes the space the text leaves: beside it, or above it on phones and upright tablets
    const text = host.querySelector('.hero-text').getBoundingClientRect(), para = host.querySelector('.hero-text>p').getBoundingClientRect(), wrap = host.querySelector('.slides .wrap').getBoundingClientRect();
    if (text.top - b.top > 200) {
      const tall = text.top - b.top - 12;
      unit = Math.min((tall - 16) / 2.34, w / 2.7); wide = Math.min(1.5, Math.max(.85, (w / 2 - (w > 700 ? 14 : 34)) / unit - .24) / 1.28); mid = [w / 2, Math.max(4 + unit * 1.08, tall * .46)];
    } else {
      const words = [...host.querySelectorAll('.titles .rise')].map(x => x.getBoundingClientRect().right);
      const left = Math.max(para.right, text.left + 300, ...words) - b.left + 26, right = Math.min(w - 14, wrap.right - b.left + 14), side = right - left, tall = h - 112;
      unit = Math.min(tall / 2.34, side / 2.62); wide = Math.min(1.12, Math.max(.84, (side / 2 / unit - .24) / 1.28)); mid = [left + side / 2, 6 + tall * .475];
    }
  };

  // ---- Mouse and touch ----
  const mouse = { x: 9, y: 9, on: 0, want: 0, tx: 0, ty: 0, gx: 0, gy: 0 }, blast = { x: 0, y: 0, age: -1, push: .13 };
  const place = ev => { const b = canvas.getBoundingClientRect(); return [(ev.clientX - b.left - mid[0]) / unit, -(ev.clientY - b.top - mid[1]) / unit]; };
  host.addEventListener('pointermove', ev => {
    const [x, y] = place(ev);
    if (!mouse.want && mouse.on < .05) { mouse.x = x; mouse.y = y; }
    mouse.px = x; mouse.py = y; mouse.want = 1;
    if (ev.pointerType === 'mouse') { mouse.gx = (ev.clientX / innerWidth - .5) * .42; mouse.gy = (ev.clientY / innerHeight - .5) * .24; }
  }, { passive: true });
  host.addEventListener('pointerleave', () => { mouse.want = 0; mouse.gx = mouse.gy = 0; });
  ['pointerup', 'pointercancel'].forEach(n => host.addEventListener(n, ev => { if (ev.pointerType !== 'mouse') mouse.want = 0; }));
  host.addEventListener('click', ev => { if (!ev.detail || ev.target.closest('a,button')) return; [blast.x, blast.y] = place(ev); blast.age = 0; blast.push = .13; });

  const names = [...labels.children], drop = [.25, .36, .29, .34, .33, .37];
  const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  let slow = 0, frames = -12;   // the first pictures, while the page still loads, do not count
  const sizes = new ResizeObserver(() => { fit(); api.draw(api.time, 0, api.leave); });
  sizes.observe(canvas); sizes.observe(host.querySelector('.hero-text'));

  const api = {
    time: 0, leave: 0, heavy: false,
    // t: seconds since the opening began. dt: seconds since the last picture. leave: 0 to 1, flying away
    draw(t, dt, leave = 0) {
      api.time = t; api.leave = leave;
      if (!w || gl.isContextLost()) return;
      // the moment the sign is complete: a wave runs out to all six systems
      if (dt > 0 && dt < .5 && t >= 10.1 && t - dt < 10.1) { blast.x = blast.y = 0; blast.age = 0; blast.push = .012; }   // light only: the logo keeps its shape
      const k = 1 - Math.exp(-dt * 7);
      mouse.on += (mouse.want - mouse.on) * k; mouse.x += ((mouse.px ?? 9) - mouse.x) * (1 - Math.exp(-dt * 12)); mouse.y += ((mouse.py ?? 9) - mouse.y) * (1 - Math.exp(-dt * 12));
      mouse.tx += (mouse.gx - mouse.tx) * k * .5; mouse.ty += (mouse.gy - mouse.ty) * k * .5;
      if (blast.age >= 0 && (blast.age += dt) > 3) blast.age = -1;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.T, t); gl.uniform1f(U.uWide, wide); gl.uniform1f(U.uUnit, unit); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uLeave, leave); gl.uniform1f(U.uPower, count < total ? 1.15 : 1);
      gl.uniform2f(U.uRes, w, h); gl.uniform2f(U.uMid, ...mid); gl.uniform2f(U.uTilt, mouse.tx, mouse.ty);
      gl.uniform3f(U.uBlast, blast.x, blast.y, blast.age); gl.uniform4f(U.uMouse, mouse.x, mouse.y, mouse.on, blast.push);
      gl.drawArrays(gl.POINTS, 0, count);
      // names under the six systems, and the warm light behind the finished sign
      const show = smooth(1.9, 2.7, t) * (1 - smooth(0, .3, leave)), cx = Math.cos(mouse.tx), sx = Math.sin(mouse.tx), cy = Math.cos(mouse.ty), sy = Math.sin(mouse.ty);
      names.forEach((n, i) => {
        const [a0, b0, c0] = homes[i], a = a0 * wide, b = b0 - drop[i], x = cx * a + sx * c0, z = cx * c0 - sx * a, y = cy * b - sy * z, q = 3.4 / (3.4 - cy * z - sy * b);
        n.style.transform = `translate(-50%,-50%) translate(${(mid[0] + x * q * unit).toFixed(1)}px,${(mid[1] - y * q * unit + 7).toFixed(1)}px)`; n.style.opacity = show; const beat = (t - 11.3 - i * .45) % 2.7; n.classList.toggle('on', t > 11.3 + i * .45 && beat > .45 && beat < 1.15);
      });
      host.style.setProperty('--glow', (Math.max(1 - smooth(.9, 1.8, t), smooth(6.5, 10.5, t)) * (1 - smooth(0, .6, leave))).toFixed(3));
      host.style.setProperty('--gx', `${mid[0].toFixed(0)}px`); host.style.setProperty('--gy', `${mid[1].toFixed(0)}px`); host.style.setProperty('--gr', `${(unit * 1.5).toFixed(0)}px`);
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
  fit();
  return api;
};
