// Version 1 design: moving data lines, side tabs, sliding cards and the "On this page" list. Runs after main.js.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- Data lines. Each scene says where line i is at position t (0 to 1). The lines glide from one scene to the next ----
  const smooth = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  const bump = (x, w) => Math.exp(-(x * x) / (w * w));
  const SCENES = {
    // separate systems on the left, one connection in the middle, order on the right
    tangle(l, t, s, v) {
      const mess = .5 + .46 * Math.sin(t * (5 + 9 * l.a) + l.b * 6.3 + s * (.12 + .16 * l.c)) * (.35 + .65 * l.d), k = smooth((t - .46) / .22);
      const y = mess * (1 - k) + (.14 + .72 * l.p) * k, pinch = .86 * bump(t - .47, .085);
      return [t * v.w, (y * (1 - pinch) + .5 * pinch) * v.h];
    },
    // one trace for each system, with a signal running through it
    signal(l, t, s, v) {
      const at = (s * (.07 + .06 * l.a) + l.b * 1.4) % 1.4 - .2, d = t - at, size = l.i % 4 === 0 ? .2 : .07;
      return [t * v.w, (.12 + .76 * l.p - size * bump(d, .024) + size * .6 * bump(d - .05, .024) - size * .22 * bump(d + .065, .03) + .004 * Math.sin(t * 40 + s + l.b * 9)) * v.h];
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
    const g = canvas.getContext('2d'), names = canvas.dataset.scenes.split(' '), home = names.length > 1;
    const phone = matchMedia('(max-width:700px)').matches, N = phone ? 26 : 54, STEPS = phone ? 44 : 84, R = seeded(41);
    const lines = Array.from({ length: N }, (_, i) => ({ i, p: i / (N - 1), a: R(), b: R(), c: R(), d: R(), speed: .035 + R() * .05, off: R() }));
    let v, from = names[0], to = names[0], mix = 1, clock = 4, last = 0, raf = 0, visible = true, held = false, left = home ? Infinity : 7;
    const spark = document.createElement('canvas'); spark.width = spark.height = 32;
    { const s = spark.getContext('2d'), r = s.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(.25, 'rgba(255,205,170,.9)'); r.addColorStop(1, 'rgba(255,120,50,0)'); s.fillStyle = r; s.fillRect(0, 0, 32, 32); }
    const fit = () => {
      const b = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, phone ? 1.4 : 1.75);
      canvas.width = Math.round(b.width * d); canvas.height = Math.round(b.height * d);
      const w = b.width, h = b.height;
      v = { w, h, d, m: Math.min(h * 1.02, w * .56), x: w * (phone ? .5 : .52), y: h * .5 };
      v.ink = g.createLinearGradient(0, 0, w, 0);
      v.ink.addColorStop(0, 'rgba(96,142,255,.34)'); v.ink.addColorStop(.42, 'rgba(140,176,255,.5)'); v.ink.addColorStop(.62, 'rgba(255,150,96,.62)'); v.ink.addColorStop(1, 'rgba(255,122,58,.5)');
    };
    const at = (l, t) => {
      const b = SCENES[to](l, t, clock, v);
      if (mix >= 1) return b;
      const a = SCENES[from](l, t, clock, v), k = smooth(mix * 1.5 - l.p * .5);
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    };
    const draw = () => {
      g.setTransform(v.d, 0, 0, v.d, 0, 0);
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, v.w, v.h); g.globalCompositeOperation = 'lighter';
      g.strokeStyle = v.ink; g.lineWidth = phone ? 1 : 1.15;
      lines.forEach(l => { g.globalAlpha = .45 + .55 * l.c; g.beginPath(); for (let j = 0; j <= STEPS; j++) { const q = at(l, j / STEPS); if (j) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } g.stroke(); });
      g.globalAlpha = 1;
      lines.forEach(l => { const q = at(l, (l.off + clock * l.speed) % 1), z = 7 + 9 * l.a; g.drawImage(spark, q[0] - z / 2, q[1] - z / 2, z, z); });
    };
    const tick = now => {
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      const ease = left === Infinity ? 1 : smooth(left / 2.5); // on inner pages the lines come to rest after a few seconds
      clock += dt * ease; mix = Math.min(1, mix + dt / 1.5);
      if (left !== Infinity) left -= dt;
      draw();
      raf = run() ? requestAnimationFrame(tick) : 0;
    };
    const run = () => visible && !document.hidden && !calm.matches && (mix < 1 || !held && left > 0);
    const wake = () => { if (!raf && run()) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    fit(); draw();
    new ResizeObserver(() => { fit(); draw(); }).observe(canvas);
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; wake(); }).observe(canvas);
    document.addEventListener('visibilitychange', wake);
    calm.addEventListener('change', wake);
    const host = canvas.parentElement;
    if (!home) host.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') { left = 7; wake(); } });
    wake();
    return {
      show: i => { if (names[i] === to) return; from = to; to = names[i]; mix = calm.matches ? 1 : 0; if (calm.matches) draw(); wake(); },
      hold: h => { held = h; wake(); },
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
