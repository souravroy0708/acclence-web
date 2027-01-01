// Version 1 design: moving data lines, side tabs, sliding cards and the "On this page" list. Runs after main.js.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- Data lines. Each scene says where line i is at position t (0 to 1). The lines glide from one scene to the next ----
  const smooth = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  const bump = (x, w) => Math.exp(-(x * x) / (w * w));
  const GAP = .72;   // distance between two checks in the Monitoring scene
  const SCENES = {
    // separate systems in a tangle. Then a connection forms in the middle, and everything behind it falls into order
    tangle(l, t, s, v) {
      const mess = .5 + .46 * Math.sin(t * (5 + 9 * l.a) + l.b * 6.3 + s * (.12 + .16 * l.c)) * (.35 + .65 * l.d), k = smooth((t - .46) / .22) * smooth((v.order * .78 - (t - .46)) / .2);
      const y = mess * (1 - k) + (.14 + .72 * l.p) * k, pinch = .9 * bump(t - .47, .085) * smooth(v.order * 3.2);
      return [t * v.w, (y * (1 - pinch) + .5 * pinch) * v.h];
    },
    // one trace for each system. A check runs through them from top to bottom, and every system answers
    signal(l, t, s, v) {
      const c = v.check(l, s), d = t - (t > c + GAP / 2 ? c + GAP : c), size = l.i % 5 === 0 ? .19 : .045;
      return [t * v.w, (.1 + .8 * l.p - size * bump(d, .02) + size * .55 * bump(d - .042, .02) - size * .2 * bump(d + .055, .026) + .0035 * Math.sin(t * 34 + s * .8 + l.b * 9)) * v.h];
    },
    // many inputs become one rising result
    rise(l, t, s, v) {
      const low = .95 - .16 * l.p + .05 * Math.sin(t * 7 + l.b * 6 + s * .3) * (1 - t), k = smooth((t - .1) / .95);
      return [t * v.w, (low - (low - (.06 + .5 * l.p)) * k ** 1.5) * v.h];
    },
    // nine platforms, nine rings
    rings(l, t, s, v) {
      const n = l.i % 9, r = (.17 + .094 * n) * v.m * (1 + .012 * Math.floor(l.i / 9)), a = t * 6.2832 + s * (n % 2 ? -.05 : .05) + n;
      const x = Math.cos(a) * r, y = Math.sin(a) * r * .5, q = -.3;
      return [v.x + x * Math.cos(q) - y * Math.sin(q), v.y + x * Math.sin(q) + y * Math.cos(q)];
    },
    // one calm surface
    wave(l, t, s, v) {
      const z = l.p ** 1.5;
      return [(.5 + (t * 1.5 - .75) * (.75 + .6 * z)) * v.w, (.3 + .66 * z + (.03 + .1 * z) * Math.sin(t * 7 + l.p * 5 + s * .45) * Math.cos(t * 3 - s * .2 + l.p * 3)) * v.h];
    },
  };
  const seeded = n => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };

  const threads = canvas => {
    const g = canvas.getContext('2d'), names = canvas.dataset.scenes.split(' '), home = names.length > 1, host = canvas.parentElement;
    const phone = matchMedia('(max-width:700px)').matches, N = phone ? 26 : 54, R = seeded(41);
    const lines = Array.from({ length: N }, (_, i) => ({ i, p: i / (N - 1), a: R(), b: R(), c: R(), d: R(), speed: .045 + R() * .06, off: R() }));
    lines.forEach(l => { l.near = l.i % 6 === 2 ? 1 : l.c * .5; });            // a few lines are closer: thicker and brighter
    let parts = phone ? 36 : 60, glow = true;
    let v, from = names[0], to = names[0], mix = 1, clock = 4, last = 0, raf = 0, visible = true, held = false, left = home ? Infinity : 7;
    let age = calm.matches ? 99 : 0, scene = age, slow = 0, count = -12;       // age: since the page opened. scene: since this scene began
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, on: 0, want: 0 };
    const dot = (mid, edge) => {
      const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 32;
      const q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(.25, `rgba(${mid},.9)`); q.addColorStop(1, `rgba(${edge},0)`); x.fillStyle = q; x.fillRect(0, 0, 32, 32); return c;
    };
    const cold = dot('176,206,255', '70,120,255'), warm = dot('255,205,170', '255,120,50');
    // wide soft light without an edge
    const halo = document.createElement('canvas'); halo.width = halo.height = 128;
    { const x = halo.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let j = 0; j <= 10; j++) q.addColorStop(j / 10, `rgba(255,${150 - j * 5},${90 - j * 5},${((1 - j / 10) ** 2.6).toFixed(3)})`); x.fillStyle = q; x.fillRect(0, 0, 128, 128); }
    const small = document.createElement('canvas'), sg = small.getContext('2d');
    const fit = () => {
      const b = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, phone ? 1.4 : 1.75);
      canvas.width = Math.round(b.width * d); canvas.height = Math.round(b.height * d);
      small.width = Math.max(1, Math.round(b.width / 5)); small.height = Math.max(1, Math.round(b.height / 5));
      const w = b.width, h = b.height;
      v = { w, h, d, m: Math.min(h * 1.02, w * .56), x: w * (phone ? .5 : .52), y: h * .5, order: 1, check: (l, s) => (s * .13 + .34 * (1 - l.p)) % GAP - .2 };
    };
    // right of the connection the lines turn orange when order arrives
    const ink = warmth => {
      const q = g.createLinearGradient(0, 0, v.w, 0), c = (a, b) => a.map((n, i) => (n + (b[i] - n) * warmth).toFixed(3)).join();
      q.addColorStop(0, 'rgba(96,142,255,.34)'); q.addColorStop(.42, 'rgba(140,176,255,.5)'); q.addColorStop(.62, `rgba(${c([120, 158, 255, .42], [255, 150, 96, .62])})`); q.addColorStop(1, `rgba(${c([96, 142, 255, .3], [255, 122, 58, .5])})`);
      return q;
    };
    const at = (l, t) => {
      let b = SCENES[to](l, t, clock, v);
      if (mix < 1) { const a = SCENES[from](l, t, clock, v), k = smooth(mix * 1.5 - l.p * .5); b = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
      if (mouse.on > .01) {                                                    // the lines give way to the mouse, like strings
        const x = b[0] - mouse.x, y = b[1] - mouse.y, q = x * x + y * y, f = Math.exp(-q / 9800) * mouse.on * 34 / (Math.sqrt(q) + 12);
        b[0] += x * f * .35; b[1] += y * f;
      }
      return b;
    };
    const draw = () => {
      v.order = to === 'tangle' ? smooth((scene - .9) / 2.3) : 1;
      g.setTransform(v.d, 0, 0, v.d, 0, 0);
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, v.w, v.h); g.globalCompositeOperation = 'lighter';
      const STEPS = Math.round(parts * (to === 'signal' || mix < 1 && from === 'signal' ? 2 : 1));   // the sharp peaks need more points
      g.strokeStyle = ink(v.order); g.lineCap = g.lineJoin = 'round';
      lines.forEach(l => {
        const end = STEPS * Math.min(1, Math.max(0, (age - l.a * .45) / 1.1)) ** .8;   // the lines draw themselves when the page opens
        g.globalAlpha = .3 + .7 * l.near; g.lineWidth = (phone ? .85 : .9) + l.near * (phone ? .7 : 1.1); g.beginPath();
        let o = at(l, 0); g.moveTo(o[0], o[1]);
        for (let j = 1; j <= end; j++) { const q = at(l, j / STEPS); g.quadraticCurveTo(o[0], o[1], (o[0] + q[0]) / 2, (o[1] + q[1]) / 2); o = q; }   // a true curve, smooth with few points
        g.lineTo(o[0], o[1]); g.stroke();
      });
      // data on the move: a bright head with a tail. In the Monitoring scene it rides on the signal
      const seen = smooth((age - 1) / .8);
      let hit = 0;
      const scan = to === 'signal' && mix >= 1;
      if (seen > 0) (scan ? [...lines, ...lines] : lines).forEach((l, n) => {
        const u = scan ? v.check(l, clock) + (n < N ? 0 : GAP) : (l.off + clock * l.speed) % 1;
        if (scan && (l.i % 5 || u < 0 || u > 1)) return;
        const fade = seen * (scan ? 1 : Math.min(1, u * 9, (1 - u) * 9)), long = to === 'rings' ? .035 : .055, hot = to === 'tangle' || to === 'rise' ? u > .47 && v.order > .5 : l.i % 2;
        g.strokeStyle = hot ? '#ffa36b' : '#a9c4ff';
        let q = at(l, u);
        const head = q;
        for (let j = 1; j <= 7; j++) {
          const t = u - long * j / 7; if (t < 0) break;
          const n = at(l, t); g.globalAlpha = fade * (1 - j / 8) ** 1.6 * .9; g.lineWidth = 2.5 * (1 - j / 9) + .4; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(n[0], n[1]); g.stroke(); q = n;
        }
        const z = 9 + 9 * l.a; g.globalAlpha = fade; g.drawImage(hot ? warm : cold, head[0] - z / 2, head[1] - z / 2, z, z);
        hit += bump(u - .47, .02);
      });
      // the connection itself lights up when data passes through it
      if (to === 'tangle') {
        const k = smooth(v.order * 2.4) * smooth(mix * 2 - 1), x = v.w * .47, y = v.h * .5, z = v.m * (.5 + .05 * Math.min(4, hit));
        g.globalAlpha = k * (.3 + .07 * Math.min(4, hit)); g.drawImage(halo, x - z / 2, y - z / 2, z, z); g.globalAlpha = k * .7; g.drawImage(warm, x - 14, y - 14, 28, 28);
      }
      // soft light around everything that is bright
      if (glow) {
        sg.globalCompositeOperation = 'copy'; sg.drawImage(canvas, 0, 0, small.width, small.height);
        g.globalAlpha = .62; g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, v.w, v.h);
      }
      g.globalAlpha = 1;
    };
    const tick = now => {
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      const ease = left === Infinity ? 1 : smooth(left / 2.5); // on inner pages the lines come to rest after a few seconds
      clock += dt * ease; mix = Math.min(1, mix + dt / 1.5); age += dt; scene += dt;
      if (left !== Infinity) left -= dt;
      mouse.on += (mouse.want - mouse.on) * (1 - Math.exp(-dt * 6)); mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-dt * 9)); mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-dt * 9));
      draw();
      // slower computers: first without the soft light, then with simpler lines
      if (dt && ++count > 0) { slow += dt; if (count === 40) { if (slow / 40 > .027) { if (glow) glow = false; else parts = Math.max(30, Math.round(parts * .7)); } slow = count = 0; } }
      raf = run() ? requestAnimationFrame(tick) : 0;
    };
    const run = () => visible && !document.hidden && !calm.matches && (mix < 1 || !held && left > 0);
    const wake = () => { if (!raf && run()) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    fit(); draw();
    new ResizeObserver(() => { fit(); draw(); }).observe(canvas);
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; wake(); }).observe(canvas);
    document.addEventListener('visibilitychange', wake);
    calm.addEventListener('change', () => { if (calm.matches) { age = scene = 99; mix = 1; mouse.on = 0; draw(); } wake(); });
    host.addEventListener('pointermove', ev => {
      if (ev.pointerType !== 'mouse') return;
      const b = canvas.getBoundingClientRect(); mouse.tx = ev.clientX - b.left; mouse.ty = ev.clientY - b.top;
      if (!mouse.want && mouse.on < .05) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
      mouse.want = 1;
      if (!home) { left = Math.max(left, 3); wake(); }
    }, { passive: true });
    host.addEventListener('pointerleave', () => { mouse.want = 0; });
    wake();
    return {
      show: i => {
        if (names[i] === to) return;
        from = to; to = names[i]; mix = calm.matches ? 1 : 0; scene = calm.matches || held ? 99 : -.6;
        if (calm.matches) draw(); wake();
      },
      hold: h => { held = h; if (h && scene < 4) { scene = age = 99; draw(); } wake(); },
    };
  };
  const drawn = $$('.threads').map(c => { try { return threads(c); } catch (err) { console.warn('Lines:', err); return null; } });

  // The slides are run by main.js. The lines follow the slide that is showing, and stop with the Pause button
  const hero = $('.xhero');
  if (hero && drawn[0]) {
    const slides = $$('.hero-slide', hero);
    new MutationObserver(() => {
      drawn[0].show(slides.findIndex(s => s.classList.contains('on')));
      drawn[0].hold(!hero.classList.contains('auto'));
    }).observe(hero, { subtree: true, attributes: true, attributeFilter: ['class'] });
    drawn[0].hold(!hero.classList.contains('auto'));
    // keep the name of the current slide in view on a phone
    const bar = $('.slide-nav .wrap > div', hero);
    $$('.dot', hero).forEach(d => new MutationObserver(() => { if (d.hasAttribute('aria-current') && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: d.offsetLeft - bar.clientWidth / 2 + d.offsetWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' }); }).observe(d, { attributes: true, attributeFilter: ['aria-current'] }));
  }

  // ---- Side tabs on the homepage. Without JavaScript every list shows ----
  const ex = $('.explore');
  if (ex) {
    const tabs = $$('[role=tab]', ex), list = $('[role=tablist]', ex), wide = matchMedia('(min-width:1001px)');
    const show = (tab, focus) => {
      tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; });
      if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: tab.offsetLeft - 20, behavior: calm.matches ? 'auto' : 'smooth' });
      if (focus) tab.focus({ preventScroll: !wide.matches });
    };
    const turn = () => list.setAttribute('aria-orientation', wide.matches ? 'vertical' : 'horizontal');
    turn(); wide.addEventListener('change', turn);
    ex.classList.add('ready');
    show(tabs[0]);
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => { ex.classList.add('picked'); show(t); });
      t.addEventListener('keydown', ev => {
        const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[ev.key];
        if (n === undefined) return;
        ev.preventDefault(); ex.classList.add('picked'); show(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
  }

  // ---- Cards that slide sideways ----
  $$('.cardrow').forEach(r => {
    const row = $('ul', r), back = $('.prev', r), next = $('.next-card', r);
    const set = () => { back.disabled = row.scrollLeft < 8; next.disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 8; r.classList.toggle('fits', row.scrollWidth <= row.clientWidth + 8); };
    const go = d => row.scrollBy({ left: d * (row.children[0].offsetWidth + 24) * Math.max(1, Math.floor(row.clientWidth / 420)), behavior: calm.matches ? 'auto' : 'smooth' });
    back.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
    row.addEventListener('scroll', set, { passive: true }); addEventListener('resize', set); set();
  });

  // ---- "On this page": marks the section that is being read ----
  const menu = $('.contents');
  if (menu) {
    const links = $$('li a', menu), parts = links.map(a => document.getElementById(a.hash.slice(1)));
    let on = -1;
    const mark = () => {
      const n = Math.max(0, parts.findLastIndex(p => p.getBoundingClientRect().top < innerHeight * .35));
      if (n === on) return;
      on = n;
      links.forEach((a, i) => { if (i === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    addEventListener('scroll', mark, { passive: true }); mark();
  }

  // ---- Motion while scrolling. Everything is readable without it, and it is off when the visitor asked for less ----
  const seen = (targets, margin) => {
    const io = new IntersectionObserver(list => list.forEach(en => { if (en.isIntersecting) { en.target.classList.add('seen'); setTimeout(() => en.target.classList.add('done'), 1700); io.unobserve(en.target); } }), { rootMargin: `0px 0px ${margin} 0px` });
    targets.forEach(n => io.observe(n));
  };
  // cards tip up into place, one after the other
  const decks = $$('.tiles, .logo-tiles, .cards, .eco ul, .guides1, .related ul, .why1 ul, .whyrow ul, .steps1 ol, .ind1 .wrap > ul, .presence ul, .duo1, .assure ul, .cardrow ul');
  decks.forEach(d => { d.classList.add('deck'); [...d.children].forEach((c, i) => c.style.setProperty('--n', Math.min(i, 6))); });
  // headings: words come up from behind an edge
  const heads = $$('main h2').filter(h => !h.closest('.hero, .talk-form, .contents, .story, .signs, [role=tabpanel], .tiles, .jump, .ind1, .proof1') && !h.children.length);
  heads.forEach(h => {
    const parts = h.textContent.trim().split(/\s+/);
    h.replaceChildren(...parts.flatMap((w, i) => { const o = document.createElement('span'), n = document.createElement('span'); o.className = 'hw'; n.textContent = w; n.style.setProperty('--n', i); o.append(n); return i ? [' ', o] : [o]; }));
  });
  seen([...decks, ...$$('.arcs, .map')], '-8%');
  seen(heads, '-6%');
  // one sentence on the homepage lights up word by word with the scroll
  const say = $('.light-up');
  if (say && !calm.matches) {
    say.innerHTML = say.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
    const ws = [...say.children];
    const lit = () => { const b = say.getBoundingClientRect(), k = (innerHeight * .92 - b.top) / (innerHeight * .42) * ws.length; ws.forEach((w, i) => w.classList.toggle('lit', i < k)); };
    addEventListener('scroll', lit, { passive: true }); lit();
  }

  // ---- Small network on dark sections: free points link up when they pass each other, and with the pointer.
  // It moves for a few seconds when the section appears, and again when someone moves the mouse there
  $$('.net').forEach(c => {
    const g = c.getContext('2d'), host = c.parentElement, R = seeded(97 + c.parentElement.className.length);
    let w, h, pts = [], raf = 0, last = 0, left = 7, on = false, mx = -999, my = -999;
    const fit = () => {
      const b = host.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); w = b.width; h = b.height;
      c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.min(90, Math.round(w * h / 15000));
      pts = Array.from({ length: n }, () => ({ x: R() * w, y: R() * h, a: R() * 6.28, v: 9 + R() * 20, r: 1 + R() * 1.5, o: R() > .8 }));
      draw();
    };
    const link = (x1, y1, x2, y2, far, color) => { const q = Math.hypot(x1 - x2, y1 - y2); if (q > far) return; g.globalAlpha = (1 - q / far) * .62; g.strokeStyle = color; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    const draw = () => {
      g.clearRect(0, 0, w, h); g.lineWidth = 1;
      pts.forEach((p, i) => { for (let j = i + 1; j < pts.length; j++) link(p.x, p.y, pts[j].x, pts[j].y, 128, '#86a9f5'); link(p.x, p.y, mx, my, 190, '#ff9a63'); });
      pts.forEach(p => { g.globalAlpha = p.o ? .95 : .55; g.fillStyle = p.o ? '#ff9a63' : '#b9cdfa'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); });
    };
    const tick = t => {
      const dt = Math.min(.05, (t - last) / 1000 || 0), k = smooth(left / 2); last = t; left -= dt;
      pts.forEach(p => { p.x = (p.x + Math.cos(p.a) * p.v * dt * k + w) % w; p.y = (p.y + Math.sin(p.a) * p.v * dt * k + h) % h; });
      draw(); raf = on && left > 0 && !calm.matches ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!raf && on && !calm.matches && left > 0) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    new ResizeObserver(fit).observe(host);
    new IntersectionObserver(([en]) => { on = en.isIntersecting; wake(); }).observe(host);
    host.addEventListener('pointermove', ev => { if (ev.pointerType !== 'mouse') return; const b = host.getBoundingClientRect(); mx = ev.clientX - b.left; my = ev.clientY - b.top; left = Math.max(left, 4); wake(); });
    host.addEventListener('pointerleave', () => { mx = my = -999; });
  });

  // Logo wall: pause button
  const stopWall = $('.wall-pause');
  if (stopWall) stopWall.addEventListener('click', () => { stopWall.textContent = $('.wall').classList.toggle('still') ? 'Move the logos' : 'Pause the logos'; });

  // Cards lean towards the pointer, and a light follows it
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.tiles a, .logo-tiles a, .cards > li, .eco li, .cardrow li a').forEach(n => {
    n.classList.add('lean');
    n.addEventListener('pointermove', ev => {
      const b = n.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width, y = (ev.clientY - b.top) / b.height;
      n.style.setProperty('--px', `${x * 100}%`); n.style.setProperty('--py', `${y * 100}%`);
      n.style.setProperty('--ry', `${(x - .5) * 7}deg`); n.style.setProperty('--rx', `${(.5 - y) * 7}deg`);
    });
    n.addEventListener('pointerleave', () => { n.style.setProperty('--ry', '0deg'); n.style.setProperty('--rx', '0deg'); });
  });
})();
