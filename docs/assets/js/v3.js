// Version 3 design: the film opening with words that rush past, side tabs, sliding cards and the "On this page" list. Runs after main.js.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const smooth = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  const seeded = n => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  const still = () => calm.matches || (navigator.connection && navigator.connection.saveData);
  const play = v => { const p = v.play(); return p ? p.then(() => true, () => false) : Promise.resolve(true); };

  // ---- Opening: one film for each tab. The words and the title follow the time of the film ----
  const hero = $('.xhero');
  if (hero) {
    const slides = $$('.slides > *', hero), films = $$('.reel video', hero), dots = $$('.dot', hero), stop = $('.slide-pause', hero), area = $('.slides', hero), bar = $('.slide-nav .wrap > div', hero);
    slides.forEach(s => { s.hidden = false; s.classList.remove('later'); s.classList.add('hero-slide'); });
    // on a phone the first slide has room for its text and buttons, so they go back under the headline
    const more = $('.state-more');
    if (more && matchMedia('(max-width:700px)').matches) { $('.hero-text', hero).append(...more.children); more.remove(); }
    const titles = $('.titles', hero), words = $$('.fly b', hero).map(el => ({ el, from: Number(el.dataset.in), to: Number(el.dataset.out), side: el.dataset.way === 'right' })), blur = $('#whip feGaussianBlur'), holds = new Set();
    let now = -1, paused = still(), pos = 0, last = 0, raf = 0, silent = false, stuck = 0;
    const going = () => !paused && !holds.size;
    // everything follows the clock of the film: words rise or shoot in, and leave as a streak while the camera rushes forward
    const scene = t => {
      titles.classList.toggle('second', t >= Number(titles.dataset.second));
      let streak = 0;
      words.forEach(w => {
        const come = Math.min(1, Math.max(0, (t - w.from) / .5)), go = Math.min(1, Math.max(0, (t - w.to) / .36)), slow = (1 - come) ** 3, rush = go ** 2.4;
        const x = (w.side ? slow * 240 : 0) + rush * hero.offsetWidth * .5, y = w.side ? 0 : slow * 46, smear = Math.max(w.side ? slow * 30 : 0, rush * 90);
        w.el.style.opacity = Math.min(1, come * 1.5) * (1 - smooth((go - .7) / .3));
        w.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scaleX(${(1 + rush * .5).toFixed(3)})`;
        w.el.style.filter = smear > .6 && come > 0 && go < 1 ? 'url(#whip)' : 'none';
        w.el.parentNode.style.setProperty('--veil', (come * (1 - smooth(go * 1.6))).toFixed(2));
        if (come > 0 && go < 1) streak = Math.max(streak, smear);
      });
      blur.setAttribute('stdDeviation', `${streak.toFixed(1)} 0`);
    };
    const tick = time => {
      const dt = Math.min(.1, (time - last) / 1000 || 0), f = films[now], length = Number(slides[now].dataset.seconds); last = time;
      // the opening runs on the clock of its film. If the film cannot play, a normal clock takes over
      if (now === 0 && !silent) {
        if (f.currentTime > pos + .001 || f.ended) { pos = f.ended ? length : f.currentTime; stuck = 0; } else if ((stuck += dt) > 5) silent = true;
      } else pos += dt;
      if (now === 0) scene(pos);
      // the other films keep a slow camera move towards the picture, and back out on the way
      else f.style.transform = `scale(${(1.035 + .035 * Math.sin(Math.min(1, pos / length) * Math.PI - Math.PI / 2)).toFixed(4)})`;
      dots[now].style.setProperty('--fill', Math.min(1, pos / length));
      const next = films[(now + 1) % films.length];
      if (pos > 2 && next.preload === 'none' && !still()) { next.preload = 'auto'; next.load(); }
      if (pos >= length - .05) show(now + 1);
      raf = going() ? requestAnimationFrame(tick) : 0;
    };
    const run = () => {
      hero.classList.toggle('auto', !paused);
      const f = films[now];
      if (going()) { if (!f.ended) play(f).then(ok => { if (!ok && going() && f === films[now] && f.paused) silent = true; else f.classList.add('started'); }); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
      else films.forEach(v => v.pause());
    };
    const show = n => {
      n = (n + slides.length) % slides.length;
      const old = films[now];
      now = n; pos = n === 0 && paused ? 1.6 : 0; stuck = 0;
      slides.forEach((s, i) => { s.classList.toggle('on', i === n); s.inert = i !== n; });
      films.forEach((v, i) => v.classList.toggle('on', i === n));
      dots.forEach((d, i) => { d.style.setProperty('--fill', i === n && paused ? 1 : 0); if (i === n) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: dots[n].offsetLeft - bar.clientWidth / 2 + dots[n].offsetWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' });
      const f = films[n];
      f.loop = n > 0;
      if (f.currentTime) f.currentTime = 0;
      if (n === 0) scene(paused ? 1.6 : 0);
      if (old && old !== f) setTimeout(() => { if (films[now] !== old) old.pause(); }, 900);
      run();
    };
    const hold = (why, on) => { if (on === holds.has(why)) return; if (on) holds.add(why); else holds.delete(why); run(); };
    const setPaused = v => { paused = v; stop.textContent = v ? 'Play' : 'Pause'; stop.setAttribute('aria-label', `${stop.textContent} the opening`); run(); };
    dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
    stop.addEventListener('click', () => setPaused(!paused));
    hero.addEventListener('focusin', ev => { if (ev.target.matches(':focus-visible') && area.contains(ev.target)) hold('focus', true); });
    hero.addEventListener('focusout', () => hold('focus', false));
    document.addEventListener('visibilitychange', () => hold('hidden', document.hidden));
    new IntersectionObserver(([en]) => hold('away', !en.isIntersecting), { threshold: .15 }).observe(area);
    let x0 = null, y0 = 0;
    area.addEventListener('touchstart', ev => { x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; }, { passive: true });
    area.addEventListener('touchend', ev => {
      const dx = ev.changedTouches[0].clientX - x0, dy = ev.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(now + (dx < 0 ? 1 : -1));
    });
    calm.addEventListener('change', () => { if (calm.matches) setPaused(true); });
    show(0); setPaused(paused);

    // depth: film, sparks and cards move by different amounts when the mouse moves
    if (matchMedia('(hover:hover) and (pointer:fine)').matches && !calm.matches) {
      const eye = { x: 0, y: 0, tx: 0, ty: 0 };
      let moving = 0;
      const follow = () => {
        eye.x += (eye.tx - eye.x) * .06; eye.y += (eye.ty - eye.y) * .06;
        hero.style.setProperty('--mx', eye.x.toFixed(4)); hero.style.setProperty('--my', eye.y.toFixed(4));
        moving = Math.abs(eye.tx - eye.x) + Math.abs(eye.ty - eye.y) > .002 ? requestAnimationFrame(follow) : 0;
      };
      const look = (x, y) => { if (paused) return; eye.tx = x; eye.ty = y; if (!moving) moving = requestAnimationFrame(follow); };
      hero.addEventListener('pointermove', ev => look(ev.clientX / innerWidth * 2 - 1, ev.clientY / innerHeight * 2 - 1), { passive: true });
      hero.addEventListener('pointerleave', () => look(0, 0));
    }
    if (still()) films[0].poster = films[0].poster.replace('v3-opening', 'v3-still');

    // sparks that drift across every film
    const c = $('.dust', hero), g = c.getContext('2d'), R = seeded(77);
    let w = 0, h = 0, dustRaf = 0, before = 0;
    const specks = Array.from({ length: matchMedia('(max-width:700px)').matches ? 34 : 86 }, () => ({ x: R(), y: R(), r: .6 + R() * 1.1, v: 5 + R() * 15, a: R() * 6.28, s: .5 + R() * 1.6, p: R() * 6.28 }));
    const paint = t => {
      g.clearRect(0, 0, w, h); g.fillStyle = '#fff';
      specks.forEach(s => { g.globalAlpha = .35 + .55 * (.5 + .5 * Math.sin(t * s.s + s.p)); g.beginPath(); g.arc(s.x * w, s.y * h, s.r, 0, 7); g.fill(); });
    };
    const drift = time => {
      const dt = Math.min(.05, (time - before) / 1000 || 0); before = time;
      specks.forEach(s => { s.a += (Math.sin(time / 2600 + s.p) * .4) * dt; s.x = (s.x + Math.cos(s.a) * s.v * dt / w + 1) % 1; s.y = (s.y + Math.sin(s.a) * s.v * dt / h + 1) % 1; });
      paint(time / 1000); dustRaf = going() ? requestAnimationFrame(drift) : 0;
    };
    new ResizeObserver(() => { const b = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); w = b.width; h = b.height; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); paint(before / 1000); }).observe(c);
    setInterval(() => { if (!dustRaf && going()) { before = performance.now(); dustRaf = requestAnimationFrame(drift); } }, 400);
  }

  // ---- Films at the top of other pages: one round, and again when the mouse comes back ----
  $$('.top-film video').forEach(v => {
    if (still()) return;
    const top = v.closest('.top');
    let on = false;
    const go = () => { if (on && v.paused && !document.hidden) play(v); };
    v.addEventListener('ended', () => v.classList.add('rest'));
    new IntersectionObserver(([en]) => { on = en.isIntersecting; if (!on) v.pause(); else if (!v.classList.contains('rest')) go(); }).observe(top);
    top.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') { v.classList.remove('rest'); go(); } });
  });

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
  // cards cut in from the right, one after the other, like shots of a film
  const decks = $$('.tiles, .logo-tiles, .cards, .eco ul, .guides1, .related ul, .why1 ul, .whyrow ul, .steps1 ol, .ind1 .wrap > ul, .presence ul, .duo1, .assure ul, .cardrow ul');
  decks.forEach(d => { d.classList.add('deck'); [...d.children].forEach((c, i) => c.style.setProperty('--n', Math.min(i, 6))); });
  seen([...decks, ...$$('.map')], '-8%');
  // photos open like a curtain while the camera pulls back
  const photos = $$('.why1-photo, .zig-pic, .duo1 figure');
  photos.forEach(n => n.classList.add('curtain'));
  seen(photos, '-16%');

  const NS = 'http://www.w3.org/2000/svg', expo = k => k >= 1 ? 1 : 1 - 2 ** (-9 * Math.max(0, k));
  // a blur in one direction, like a fast camera move. Each moving thing gets its own, and it is taken away afterwards
  let blurs = 0;
  const smear = () => {
    const svg = document.createElementNS(NS, 'svg'), f = document.createElementNS(NS, 'filter'), b = document.createElementNS(NS, 'feGaussianBlur'), id = `smear${++blurs}`;
    svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.setAttribute('aria-hidden', 'true'); svg.style.position = 'absolute';
    Object.entries({ id, x: '-60%', y: '-60%', width: '220%', height: '220%' }).forEach(([k, v]) => f.setAttribute(k, v)); b.setAttribute('stdDeviation', '0 0'); f.append(b); svg.append(f); document.body.append(svg);
    return { url: `url(#${id})`, set: (x, y) => b.setAttribute('stdDeviation', `${x.toFixed(1)} ${y.toFixed(1)}`), end: () => svg.remove() };
  };
  const animate = (time, frame, end) => { let first = 0; const step = now => { first ||= now; const k = (now - first) / 1000 / time; frame(Math.min(1, k)); if (k < 1) requestAnimationFrame(step); else end?.(); }; requestAnimationFrame(step); };
  // headings rush in from the right and stop, with the same movement as the words in the film
  if (!calm.matches) {
    const rush = h => {
      const s = smear(), far = Math.min(innerWidth * .55, 720); h.style.filter = s.url; h.classList.remove('wait');
      animate(.85, k => { const e = expo(k), left = 1 - e; h.style.transform = `translateX(${(far * left).toFixed(1)}px) scaleX(${(1 + left * .35).toFixed(3)})`; h.style.opacity = Math.min(1, k * 5); s.set(left * 46, 0); if (left < .012) h.style.filter = 'none'; }, () => { h.style.cssText = ''; s.end(); });
    };
    const heads = $$('main h2').filter(h => !h.closest('.hero, .talk-form, .contents, .story, .signs, [role=tabpanel][hidden], .tiles, .jump, .ind1'));
    heads.forEach(h => h.classList.add('wait'));
    const io = new IntersectionObserver(list => list.forEach(en => { if (en.isIntersecting) { io.unobserve(en.target); rush(en.target); } }), { rootMargin: '0px 60% -7% 60%' });
    heads.forEach(h => io.observe(h));
    const h1 = $('.top h1'); if (h1) rush(h1);
  }
  // figures roll like a counter in a film, sharp only when they stop
  const figures = $('.stats.arcs');
  if (figures && !calm.matches) {
    $('dl', figures).classList.remove('figures');   // without this, main.js would count here too
    const rolls = $$('dd .rise > span', figures).map(n => {
      const text = n.textContent, box = document.createElement('span'); box.className = 'roll'; box.setAttribute('aria-hidden', 'true');
      const cols = [...text].map((ch, i) => { const c = document.createElement('span'); if (!/\d/.test(ch)) { c.textContent = ch; c.className = 'sign'; box.append(c); return null; } const list = document.createElement('span'), end = 20 + 10 * i + Number(ch); c.className = 'digit'; list.innerHTML = Array.from({ length: end + 1 }, (_, k) => `<i>${k % 10}</i>`).join(''); c.append(list); box.append(c); return { list, end, i }; }).filter(Boolean);
      const real = document.createElement('span'); real.className = 'sr'; real.textContent = text; n.replaceChildren(real, box);
      return { n, text, cols };
    });
    seen([figures], '-20%');
    new IntersectionObserver(([en], io) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      rolls.forEach(({ n, text, cols }, order) => cols.forEach(({ list, end, i }, at) => {
        const s = smear(), time = 1.5 + order * .22 + i * .28; list.style.filter = s.url; let was = 0;
        animate(time, k => { const e = 1 - (1 - k) ** 4, y = end * e; list.style.transform = `translateY(${(-y).toFixed(3)}em)`; s.set(0, Math.min(16, Math.abs(y - was) * 15)); was = y; if (k > .97) list.style.filter = 'none'; }, () => { s.end(); if (at === cols.length - 1) n.textContent = text; });
      }));
    }, { rootMargin: '0px 0px -18% 0px' }).observe($('dl', figures));
  } else if (figures) figures.classList.add('seen', 'done');

  // ---- The camera goes into the picture while the visitor scrolls on, and the page comes up over it like the next scene ----
  const first = $('.xhero') || $('.top');
  if (first && !calm.matches) {
    let raf = 0;
    const move = () => { raf = 0; const k = Math.min(1, Math.max(0, scrollY / first.offsetHeight)); first.style.setProperty('--go', k.toFixed(4)); };
    addEventListener('scroll', () => { raf ||= requestAnimationFrame(move); }, { passive: true }); move();
  }

  // ---- Film rooms: a film runs quietly behind dark sections, and every tab has its own. One round, then it rests ----
  const size = matchMedia('(max-width:700px)').matches ? '-s' : '', VID = new URL('../video/', document.querySelector('script[src*="v3.js"]').src).href;
  const room = (host, names) => {
    const box = document.createElement('div'); box.className = 'room'; box.setAttribute('aria-hidden', 'true'); host.prepend(box); $('.net', host)?.remove();
    const films = names.map(n => { const v = document.createElement('video'); Object.assign(v, { muted: true, playsInline: true, preload: 'none', poster: `${VID}${n}.webp`, tabIndex: -1 }); v.src = `${VID}${n}${size}.mp4`; v.disablePictureInPicture = true; return v; });
    let now = 0, near = false;
    const go = (again = false) => { const v = films[now]; if (!v.isConnected) box.append(v); films.forEach((f, i) => { f.classList.toggle('on', i === now); if (i !== now) setTimeout(() => { if (i !== now) f.pause(); }, 800); }); if (still() || !near) return; if (again) v.currentTime = 0; if (!v.ended) play(v); };
    new IntersectionObserver(([en]) => { near = en.isIntersecting; if (near) go(); else films[now].pause(); }, { rootMargin: '0px 0px -12% 0px' }).observe(host);
    return n => { now = n % films.length; requestAnimationFrame(() => go(true)); };
  };
  if (ex) { const turn = room(ex, ['stream', 'city', 'rings', 'burst']); $$('[role=tab]', ex).forEach((t, i) => t.addEventListener('click', () => turn(i))); }
  const wall = $('.wall-sec'); if (wall) room(wall, ['rings']);

  // one sentence on the homepage lights up word by word with the scroll
  const say = $('.light-up');
  if (say && !calm.matches) {
    say.innerHTML = say.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
    const ws = [...say.children];
    const lit = () => { const b = say.getBoundingClientRect(), k = (innerHeight * .92 - b.top) / (innerHeight * .42) * ws.length; ws.forEach((w, i) => w.classList.toggle('lit', i < k)); };
    addEventListener('scroll', lit, { passive: true }); lit();
  }

  $$('.net').forEach(c => c.remove());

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
