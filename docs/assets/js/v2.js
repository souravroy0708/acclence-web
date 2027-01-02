// Version 2 design: points of light (v2-points.js), side tabs, sliding cards and the "On this page" list. Runs after main.js.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const sun = () => document.documentElement.dataset.theme !== 'dark';   // the light version
  const smooth = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  const seeded = n => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  const still = () => calm.matches || (navigator.connection && navigator.connection.saveData);
  const play = v => { const p = v.play(); return p ? p.then(() => true, () => false) : Promise.resolve(true); };

  // ---- Opening: one film for each tab. The words and the title follow the time of the film ----
  const hero = $('.xhero');
  if (hero) {
    const slides = $$('.slides > *', hero), films = $$('.reel video', hero), dots = $$('.dot', hero), stop = $('.slide-pause', hero), area = $('.slides', hero), bar = $('.slide-nav .wrap > div', hero);
    slides.forEach(s => { s.hidden = false; s.classList.remove('later'); s.classList.add('hero-slide'); });
    const titles = $('.titles', hero), words = $$('.words b', hero), holds = new Set();
    let now = -1, paused = still(), pos = 0, last = 0, raf = 0, silent = false, stuck = 0;
    const going = () => !paused && !holds.size;
    // the points of light: one picture for every tab. The films are the spare for browsers without WebGL
    const SCENES = ['opening', 'monitor', 'results', 'platforms', 'book'], REST = [14, 5.6, 3.1, .5, 1.9], board = $('.live', hero);
    let live = window.AcclencePoints ? window.AcclencePoints(board, hero, { opening: true, labels: $('.live-names', hero), results: $('.live-names', hero).dataset.results.split('|'), slide: name => slides[SCENES.indexOf(name)] }) : null;
    const useFilm = () => { live = null; hero.classList.remove('is-live'); hero.classList.add('film');   // the films are dark, so the text turns white again
      if (now < 0) return; const t = Math.max(0, pos); silent = false; stuck = 0; try { films[now].currentTime = t; } catch { /* not loaded yet */ } run(); };
    hero.classList.toggle('is-live', !!live); hero.classList.toggle('film', !live);
    board.addEventListener('webglcontextlost', ev => { ev.preventDefault(); if (live) useFilm(); });
    const figures = $$('.hero-nums strong', hero).map(n => ({ n, end: n.textContent })), chips = $$('.orbit li', hero);
    // what happens in the page together with the points: the figures count up when the data arrives, and one platform after the other is chosen
    const follow = (n, t) => {
      if (n === 2) figures.forEach(({ n: el, end }, i) => { const v = `${Math.round(parseInt(end, 10) * smooth((t - 2.3 - i * .4) / 1.3))}%`; if (el.textContent !== v) el.textContent = v; });
      if (n === 3) { const at = Math.floor(t / 1.15) % 9; chips.forEach((c, i) => c.classList.toggle('pick', i === at && t > .6)); }
    };
    const settle = () => { figures.forEach(({ n, end }) => { n.textContent = end; }); chips.forEach(c => c.classList.remove('pick')); };
    const scene = t => {
      titles.classList.toggle('second', t >= (live ? 9.9 : Number(titles.dataset.second)));
      words.forEach(w => { w.classList.toggle('in', t >= Number(w.dataset.from) && t < Number(w.dataset.to)); w.classList.toggle('gone', t >= Number(w.dataset.to)); });
    };
    const tick = time => {
      const dt = Math.min(.1, Math.max(0, (time - last) / 1000 || 0)), f = films[now], length = Number(slides[now].dataset.seconds); last = time;
      // the opening runs on the clock of its film. If the film cannot play, a normal clock takes over
      if (now === 0 && !silent && !live) {
        if (f.currentTime > pos + .001 || f.ended) { pos = f.ended ? length : f.currentTime; stuck = 0; } else if ((stuck += dt) > 5) silent = true;
      } else pos += dt;
      if (now === 0) scene(pos);
      if (live) {
        live.draw(dt, now === 0 ? pos : undefined, Math.min(.8, Math.max(0, scrollY / hero.offsetHeight - .34) * 1.25));
        if (!live.moving) follow(now, pos);
        if (live.heavy) useFilm();
      } else if (now > 0) f.style.transform = `scale(${(1.035 + .035 * Math.sin(Math.min(1, pos / length) * Math.PI - Math.PI / 2)).toFixed(4)})`;   // slow camera move
      dots[now].style.setProperty('--fill', Math.min(1, Math.max(0, pos / length)));
      const next = films[(now + 1) % films.length];
      if (live && pos > 2.6) SCENES.slice(1).forEach((n, i) => setTimeout(() => live && live.prepare(n), i * 260));   // once built, this costs nothing
      if (!live && pos > 2 && next.preload === 'none' && !still()) { next.preload = 'auto'; next.load(); }
      if (pos >= length - .05) show(now + 1);
      raf = going() ? requestAnimationFrame(tick) : 0;
    };
    const run = () => {
      hero.classList.toggle('auto', !paused);
      const f = films[now];
      if (live) { films.forEach(v => v.pause()); if (going()) { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } } else if (paused) live.draw(0); }
      else if (going()) { if (!f.ended) play(f).then(ok => { if (!ok && going() && f === films[now] && f.paused) silent = true; else f.classList.add('started'); }); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
      else films.forEach(v => v.pause());
    };
    const show = n => {
      n = (n + slides.length) % slides.length;
      const old = films[now];
      now = n; pos = paused && live ? REST[n] : old && live && n === 0 ? -1.3 : 0; stuck = 0; settle();
      slides.forEach((s, i) => { s.classList.toggle('on', i === n); s.inert = i !== n; });
      films.forEach((v, i) => v.classList.toggle('on', i === n));
      dots.forEach((d, i) => { d.style.setProperty('--fill', i === n && paused ? 1 : 0); if (i === n) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: dots[n].offsetLeft - bar.clientWidth / 2 + dots[n].offsetWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' });
      const f = films[n];
      f.loop = n > 0;
      if (f.currentTime) f.currentTime = 0;
      if (live) live.show(SCENES[n], pos, paused); else if (n === 2) settle();
      if (n === 0) scene(paused ? 1 : 0);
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

    // sparks that drift across every film
    const c = $('.dust', hero), g = c.getContext('2d'), R = seeded(77);
    let w = 0, h = 0, dustRaf = 0, before = 0;
    const specks = Array.from({ length: matchMedia('(max-width:700px)').matches ? 34 : 86 }, () => ({ x: R(), y: R(), r: .6 + R() * 1.1, v: 5 + R() * 15, a: R() * 6.28, s: .5 + R() * 1.6, p: R() * 6.28 }));
    const paint = t => {
      g.clearRect(0, 0, w, h); g.fillStyle = sun() ? '#e9853f' : '#ffe2c4';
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

  // ---- Points at the top of other pages: the subject of the page. They come to rest after a while, and wake up with the mouse ----
  $$('.top .top-points').forEach(c => {
    const top = c.closest('.top'), names = c.dataset.scene.split(' '), points = window.AcclencePoints ? window.AcclencePoints(c, top, { icons: JSON.parse(c.dataset.icons || '{}') }) : null;
    const spare = () => { top.classList.add('no-points'); c.remove(); };
    if (!points) return spare();
    let n = 0, t = 0, on = false, raf = 0, last = 0, left = Math.max(13, names.length * 3.4), come = still() ? 1 : 0, lost = false;
    const chips = $$('.orbit li', top);
    const tick = now => {
      const dt = Math.min(.1, Math.max(0, (now - last) / 1000 || 0)), k = dt * smooth(left / 2.5); last = now; left -= dt; come = Math.min(1, come + dt / 1.5);
      if (!points.moving) t += k;
      if (names.length > 1 && t > 3.4) { t = 0; n = (n + 1) % names.length; points.show(names[n]); }
      points.draw(k || 1e-4, undefined, .86 * (1 - smooth(come)) ** 1.4);
      if (names[0] === 'platforms') { const at = Math.floor(t / 1.15) % chips.length; chips.forEach((x, i) => x.classList.toggle('pick', i === at && t > .6 && left > 1)); }
      if (points.heavy) { lost = true; return spare(); }
      raf = on && left > 0 && !document.hidden ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!raf && on && left > 0 && !still() && !document.hidden && !lost) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    points.show(names[0], still() ? { hub: 1, platforms: .5 }[names[0]] ?? 1 : 0, true).then(() => {
      if (still()) return points.draw(0);
      points.draw(0, undefined, .86);
      new IntersectionObserver(([en]) => { on = en.isIntersecting; wake(); }).observe(top);
    });
    c.addEventListener('webglcontextlost', ev => { ev.preventDefault(); lost = true; spare(); });
    document.addEventListener('visibilitychange', wake);
    top.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse') { left = Math.max(left, 4); wake(); } }, { passive: true });
  });

  // ---- Films at the top of other pages: one round, and again when the mouse comes back ----
  $$('.top-film video').forEach(v => {
    if (still() || $('.top-points', v.closest('.top'))) return;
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
  // ---- The points go on below the opening. They fall out of the first screen and form the circles around the figures ----
  const arcs = $('.stats.arcs'), state = $('.state');
  const ease = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
  if (arcs && state && !calm.matches) {
    arcs.classList.add('waiting'); $('dl', arcs).classList.remove('figures');   // without this, main.js would count here too
    const counts = $$('dd .rise > span', arcs).map(n => ({ n, end: n.textContent, to: parseInt(n.textContent, 10) }));
    new IntersectionObserver(([en], io) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const c = document.createElement('canvas'), g = c.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2), R = seeded(431), top = state.offsetTop, w = arcs.offsetWidth, h = arcs.offsetTop + arcs.offsetHeight - top;
      c.className = 'fall'; c.setAttribute('aria-hidden', 'true'); c.width = w * d; c.height = h * d; c.style.cssText = `top:${top}px;height:${h}px`; state.parentElement.append(c); g.scale(d, d);
      const base = c.getBoundingClientRect(), dots = [];
      $$('dl > div', arcs).forEach((ring, n) => {
        const b = ring.getBoundingClientRect(), x = b.left - base.left + b.width / 2, y = b.top - base.top + b.height / 2, q = b.width * .46;
        for (let i = 0; i < 190; i++) {
          const stays = i < 40, a = (stays ? i / 40 * 360 + 126 : R() * 360) * Math.PI / 180;
          dots.push({ x0: w * (.08 + .84 * R()), y0: -20 - R() * 60, x, y, q, a, stays, late: n * .1 + R() * .7, turn: 1.2 + R() * 1.4, size: stays ? b.width / 200 * 2.5 : .9 + R() * 1.2 });
        }
      });
      let first = 0;
      const step = now => {
        first ||= now; const t = (now - first) / 1000; g.clearRect(0, 0, w, h);
        dots.forEach(p => {
          const k = Math.min(1, Math.max(0, (t - p.late) / 1.5)); if (!k) return;
          const e = k * k * (3 - 2 * k), a = p.a + (1 - ease(k)) * p.turn * 3, q = p.q * (1 + (1 - ease(k)) * .9), x = p.x + Math.cos(a) * q, y = p.y + Math.sin(a) * q;
          g.globalAlpha = p.stays ? Math.min(1, k * 4) : Math.min(1, k * 4) * (1 - ease((k - .6) / .4)) * .8; g.fillStyle = p.stays ? '#e9692c' : k < .5 ? (sun() ? '#3a4a6e' : '#d9b79c') : '#f0a070';
          g.beginPath(); g.arc(p.x0 + (x - p.x0) * ease(e * 1.1), p.y0 + (y - p.y0) * e, p.stays ? p.size * (.45 + .55 * smooth((k - .7) / .3)) : p.size, 0, 7); g.fill();
        });
        counts.forEach(({ n, end, to }, i) => { const k = ease((t - .5 - i * .13) / 1.6), v = k < 1 ? `${Math.round(to * k)}${/\D$/.test(end) ? '+' : ''}` : end; if (n.textContent !== v) n.textContent = v; });
        if (t < 2.75) requestAnimationFrame(step); else { arcs.classList.remove('waiting'); c.remove(); counts.forEach(({ n, end }) => { n.textContent = end; }); }
      };
      requestAnimationFrame(step);
    }, { rootMargin: '0px 0px -22% 0px' }).observe($('dl', arcs));
  }

  // ---- The pictures on the cards are made of points too: they come together when a card appears, and a wave runs through them under the mouse ----
  if (!calm.matches) {
    const live = new WeakMap();
    const dotsOf = (img, w, h) => {
      const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), k = Math.max(w / img.naturalWidth, h / img.naturalHeight), out = []; c.width = w; c.height = h;
      x.drawImage(img, (w - img.naturalWidth * k) / 2, (h - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
      const d = x.getImageData(0, 0, w, h).data, R = seeded(w * 7 + h);
      for (let j = 3; j < h - 2; j += 4) for (let i = 3 + (j % 8 ? 2 : 0); i < w - 2; i += 4) { const o = (j * w + i) * 4, v = (d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11) / 255; if (v < .5) out.push({ x: i, y: j, v: 1 - v, o: d[o] > 150, r: R(), q: R() * 6.28 }); }
      return out;
    };
    const run = (img, from) => {
      if (live.get(img) || !img.complete || !img.naturalWidth) return;
      const box = img.parentElement, w = img.offsetWidth, h = img.offsetHeight; if (!w || !h) return;
      let dots; try { dots = dotsOf(img, w, h); } catch { return; }
      if (!dots.length) return;
      const c = document.createElement('canvas'), g = c.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2); live.set(img, true);
      c.className = 'art-points'; c.width = w * d; c.height = h * d; c.style.cssText = `left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${w}px;height:${h}px`; img.after(c); g.scale(d, d); img.classList.add('forming');
      const time = from ? .95 : 1.35; let first = 0;
      const step = now => {
        first ||= now; const t = (now - first) / 1000; g.clearRect(0, 0, w, h);
        dots.forEach(p => {
          let x = p.x, y = p.y, a = 1;
          if (from) { const q = Math.hypot(p.x - from.x, p.y - from.y), k = Math.exp(-(((q - t * 420) / 42) ** 2)) * 15 * (1 - t / time); x += (p.x - from.x) / (q + 1) * k; y += (p.y - from.y) / (q + 1) * k; }
          else { const k = ease((t - p.r * .4) / .9), far = (1 - k) * (60 + p.r * 110); x += Math.cos(p.q + k * 2) * far; y += Math.sin(p.q + k * 2) * far; a = k; }
          g.fillStyle = p.o ? '#e9692c' : '#263045'; g.globalAlpha = a * (.35 + .65 * p.v); g.beginPath(); g.arc(x, y, 1.7, 0, 7); g.fill();
        });
        if (t > time - .3) img.classList.remove('forming');
        c.style.opacity = Math.min(1, Math.max(0, (time - t) / .3));
        if (t < time) requestAnimationFrame(step); else { c.remove(); live.delete(img); }
      };
      requestAnimationFrame(step);
    };
    const pictures = $$('.tiles:not(.small) .art, .cardrow .art'), io = new IntersectionObserver(list => list.forEach(en => { if (!en.isIntersecting) return; io.unobserve(en.target); const go = () => run(en.target); if (en.target.complete) go(); else en.target.addEventListener('load', go, { once: true }); }), { rootMargin: '0px 0px -14% 0px' });
    pictures.forEach(n => io.observe(n));
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) pictures.forEach(img => img.closest('a')?.addEventListener('pointerenter', ev => { const b = img.getBoundingClientRect(); run(img, { x: ev.clientX - b.left, y: Math.min(b.height, ev.clientY - b.top) }); }));
  }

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
      pts.forEach((p, i) => { for (let j = i + 1; j < pts.length; j++) link(p.x, p.y, pts[j].x, pts[j].y, 128, sun() ? '#d8a27c' : '#b99a8c'); link(p.x, p.y, mx, my, 190, '#f08a4a'); });
      pts.forEach(p => { g.globalAlpha = p.o ? .95 : .55; g.fillStyle = p.o ? '#f08a4a' : sun() ? '#c98d66' : '#ecd9c8'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); });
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
