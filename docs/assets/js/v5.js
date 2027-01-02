// Version 5 design: a real-time 3D world (v5-world.js). This file connects it to the page: the tour, the page tops, the small models in cards. Runs after main.js.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
  const ASSETS = new URL('../', $('script[src*="v5.js"]').src).href, soft = !!window.v5Soft;   // v5Soft: for tests on computers without a graphics card
  const still = () => calm.matches || (navigator.connection && navigator.connection.saveData), dark = () => root.dataset.theme === 'dark';
  let engine3d; const world3d = () => engine3d ||= import(`${ASSETS}js/v5-world.js`);
  // can this computer draw 3D without trouble?
  const able = (() => { if (still()) return false; try { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !soft }); if (!g) return false; g.getExtension('WEBGL_lose_context')?.loseContext(); return true; } catch { return false; } })();
  const themed = new Set(); new MutationObserver(() => themed.forEach(f => f(dark()))).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  const breathe = () => new Promise(r => setTimeout(r, 0));   // lets the page react between two pieces of work
  const narrow = matchMedia('(max-width:700px), (max-width:1000px) and (orientation:portrait)');

  // ---- Opening: a flight through the world. The scroll moves the camera, or the tour does it alone ----
  const tour = $('.tour');
  if (tour) {
    const view = $('.tour-view', tour), stage = $('.stage', tour), canvas = $('canvas', stage), slides = $$('.slides > *', tour), dots = $$('.dot', tour), area = $('.slides', tour), titles = $('.titles', tour), stop = $('.slide-pause', tour), auto = $('.tour-play', tour), bar = $('.slide-nav .wrap > div', tour), tags = $$('.tags b', stage), LAST = slides.length - 1;
    const figures = $$('.hero-nums strong', tour).map(n => ({ n, end: n.textContent }));
    let now = -1, p = 0, want = 0, join = 0, joinAt = 0, clock = 0, raf = 0, last = 0, seen = true, frozen = false, w = null, e = null, lead = null, guide = null, intro = 0, dusk = false;
    slides.forEach(s => { s.hidden = false; s.classList.remove('later'); s.classList.add('hero-slide'); });
    const flying = () => tour.classList.contains('flying');
    const show = n => {
      if (n === now) return; now = n;
      slides.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('past', i < n); s.inert = i !== n; });
      dots.forEach((d, i) => { if (i === n) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); if (!flying()) d.style.setProperty('--fill', i === n ? 1 : 0); });
      if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: dots[n].offsetLeft - bar.clientWidth / 2 + dots[n].offsetWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' });
      if (!flying()) picture(n);
      figures.forEach(f => { f.n.textContent = f.end; });
    };
    // without 3D: one photo for every stop
    const picture = n => $$('.still', stage).forEach(i => { const to = i.src.replace(/stop-\d/, `stop-${n}`); if (i.src !== to) { i.src = to; i.animate?.([{ opacity: 0 }, { opacity: 1 }], calm.matches ? 0 : 500); } });
    // in the light version the story starts at night. Day breaks when the systems are joined
    const dawn = slow => { if (!dusk) return; dusk = false; view.classList.toggle('dawn', !!slow); view.classList.remove('dusk'); if (e) { e.pace = slow ? 1.6 : .9; e.dark = dark(); setTimeout(() => { e.pace = .9; }, 1800); } };
    const flat = () => { dawn(); view.classList.remove('dusk'); if (raf) cancelAnimationFrame(raf); raf = 0; const at = now, top = tour.getBoundingClientRect().top + scrollY, was = tour.offsetHeight, y = scrollY; tour.classList.remove('flying', 'in3d', 'between'); w = null; guideOff(); lead = null; const less = was - tour.offsetHeight; if (less > 0 && y > top) scrollTo({ top: y > top + less ? y - less : Math.max(0, top - 90), behavior: 'instant' }); titles.classList.remove('second'); dots.forEach((d, i) => d.style.setProperty('--fill', i === at ? 1 : 0)); picture(Math.max(0, at)); };
    const unit = () => (tour.offsetHeight - view.offsetHeight) / LAST, from = () => tour.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(view).top) || 0);
    const read = () => { want = flying() ? clamp((scrollY - from()) / unit(), 0, LAST) : now; };
    const glide = (n, time) => { const a = scrollY, b = from() + unit() * n, t0 = performance.now(); lead = t => { const k = clamp((t - t0) / 1000 / time), q = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; scrollTo({ top: a + (b - a) * q, behavior: 'instant' }); return k < 1; }; };
    const go = n => { if (!flying()) return show(n); guideOff(); glide(n, 1.1 + Math.abs(n - p) * .55); wake(); };
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    // the tour that runs alone: it waits at every stop long enough to read, and ends as soon as the visitor scrolls
    const STAY = [7, 9.5, 8, 8, 8];
    const guideOff = () => { guide = null; auto.textContent = 'Play the tour'; tour.classList.remove('guided'); };
    auto.addEventListener('click', () => { if (guide) { guideOff(); lead = null; return; } if (frozen) freeze(false); const at = want > LAST - .2 ? 0 : Math.round(want); guide = { at, left: STAY[at] * .6 }; auto.textContent = 'Stop the tour'; tour.classList.add('guided'); glide(at, at ? .6 : 1.2); wake(); });
    ['wheel', 'touchstart', 'keydown'].forEach(n => addEventListener(n, ev => { if (ev.target.closest?.('.slide-nav') && n !== 'wheel') return; if (lead || guide) { lead = null; if (guide) guideOff(); } }, { passive: true }));
    const freeze = v => { frozen = v; stop.textContent = v ? 'Play' : 'Pause'; stop.setAttribute('aria-label', `${stop.textContent} the movement`); if (v && guide) guideOff(); wake(); };
    stop.addEventListener('click', () => freeze(!frozen));

    const sizes = () => { if (!e) return; const b = view.getBoundingClientRect(), up = narrow.matches; stage.dataset.up = up; e.size(Math.round(b.width), Math.round(b.height), up ? 1.75 : 2, up ? 1.12 : 1.78); place(); };
    const place = () => { const up = narrow.matches, text = area.querySelector('.on .hero-text'); if (up) { const h = view.offsetHeight, room = text ? text.offsetTop + text.offsetParent.offsetTop : h * .5; free += (clamp(room / h, .2, .8) - free) * (free ? .08 : 1); view.style.setProperty('--free', `${Math.round(free * h)}px`); e.lens(1.12, free); e.shift(0, free / 2 - .485); } else { const i = Math.min(LAST - 1, Math.floor(p)), k = smooth((p - i - .2) / .6), mid = a => a[i] + (a[i + 1] - a[i]) * k; e.shift(mid([.2, .2, .205, .225, .235]), mid([-.01, -.01, -.01, -.03, -.05])); } };
    let free = 0;
    const label = () => w.labels().forEach(([x, y, k], i) => { const t = tags[i]; if (!t) return; const on = k > .02 && !(innerWidth < 500 && i === 6); t.style.opacity = on ? k.toFixed(2) : 0; if (on) t.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; });
    const tick = time => {
      raf = 0; if (!w) return;
      const ms = time - last, dt = clamp(ms / 1000, 0, .1); last = time; clock += dt;
      if (lead && !lead(time)) lead = null;
      if (guide && !lead) { guide.left -= dt; if (guide.left < 0) { if (guide.at >= LAST) guideOff(); else { guide.at++; guide.left = STAY[guide.at]; glide(guide.at, 2.6); } } }
      read(); p += (want - p) * (1 - Math.exp(-dt * 7)); if (Math.abs(want - p) < .0005) p = want;
      const near = Math.round(p); show(near); tour.classList.toggle('between', Math.abs(p - near) > .27); tour.classList.toggle('moved', want > .03); below();
      dots.forEach((d, i) => d.style.setProperty('--fill', clamp(p - i + .5)));
      const move = frozen ? 0 : dt; intro += move * (p > .03 ? 4 : 1); w.intro = intro; if (intro > 2.9) joinAt += move;
      // the systems join when the visitor starts to scroll, or by themselves after a few seconds
      const target = Math.max(smooth((p - .03) / .42), smooth((joinAt - .1) / 1.4), p > .5 ? 1 : 0); join += clamp(target - join, -dt * 1.5, dt * 1.5); titles.classList.toggle('second', join > .55);
      if (near === 2) { const t = w.clocks[2]; figures.forEach(({ n, end }, i) => { const v = `${Math.round(parseInt(end, 10) * smooth((t - .9 - i * .4) / 1.5))}%`; if (n.textContent !== v) n.textContent = v; }); }
      w.update(move, p, join); if (dusk && (w.born >= 0 || p > .3)) dawn(true); place(); e.draw(dt); label();
      if (!document.hidden && clock > 1.5) e.judge(ms); if (e.dead) return flat();
      if (seen && !document.hidden && (!frozen || Math.abs(want - p) > .0004 || lead || e.night !== (e.dark ? 1 : 0))) raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf && w && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake);
    new IntersectionObserver(([en]) => { seen = en.isIntersecting; wake(); }, { rootMargin: '60px' }).observe(tour);
    const below = () => view.style.setProperty('--below', `${Math.max(0, Math.round(view.getBoundingClientRect().bottom - innerHeight))}px`);
    const room = () => innerHeight >= (narrow.matches ? 600 : 520);
    show(0);
    if (able && room()) {
      tour.classList.add('flying'); read(); below(); p = want; show(Math.round(p)); intro = want > .1 ? 99 : 0; dusk = !intro && !dark(); view.classList.toggle('dusk', dusk);
      world3d().then(async m => {
        e = new m.Engine(canvas, { dark: dark() || dusk, soft, shadow: narrow.matches ? 1024 : 2048, keep: soft }); sizes();
        const made = await new m.World(e, { logos: JSON.parse(stage.dataset.logos), phone: narrow.matches, warm: breathe }).build();
        await e.renderer.compileAsync(e.scene, e.camera).catch(() => {});
        w = made; window.v5World = { w, e }; canvas.addEventListener('webglcontextlost', ev => { ev.preventDefault(); flat(); });
        themed.add(v => { dusk = false; view.classList.remove('dusk'); e.dark = v; wake(); }); new ResizeObserver(() => { sizes(); wake(); }).observe(view);
        w.intro = intro; if (intro) w.skip(); read(); p = want; w.update(.016, p, 0); place(); e.draw(); tour.classList.add('in3d'); wake();
        calm.addEventListener('change', () => { if (calm.matches) flat(); });
        if (fine) { let tx = 0, ty = 0, goal = null; const LINKS = JSON.parse(stage.dataset.links); const look = () => { if (!w) return; w.look.x += (tx - w.look.x) * .05; w.look.y += (ty - w.look.y) * .05; if (seen) requestAnimationFrame(look); else setTimeout(look, 500); }; look(); view.addEventListener('pointermove', ev => { const b = view.getBoundingClientRect(), sx = q => (ev.clientX - q.left) / q.width * 2 - 1; tx = sx(b); ty = (ev.clientY - b.top) / b.height * 2 - 1; if (!w) return; const free = !ev.target.closest('a,button,.hero-text,.slide-nav,.hero-nums'), at = lead || guide ? null : w.touch(sx(b), -ty); if (!free) w.hover = w.pick = -1; goal = free && at ? at : null; view.style.cursor = goal ? 'pointer' : ''; tags.forEach((t, i) => t.classList.toggle('on', !!goal && goal[0] === 'island' && i === goal[1])); }, { passive: true }); view.addEventListener('click', ev => { if (!goal || ev.target.closest('a,button')) return; const [kind, n] = goal, to = (kind === 'card' ? LINKS.cards : LINKS.islands)[n]; if (typeof to === 'number') go(to); else if (to) location.href = to; }); view.addEventListener('pointerleave', () => { tx = ty = 0; goal = null; view.style.cursor = ''; tags.forEach(t => t.classList.remove('on')); if (w) w.hover = w.pick = -1; }); }
      }).catch(err => { console.warn('3D is not available here, pictures are shown.', err); flat(); });
    } else flat();
  }

  // ---- The top of every other page: its subject as a 3D scene. It follows the mouse, and it can be turned by pulling ----
  const head = $('.top > .stage');
  if (head && able) {
    const host = head.parentElement, canvas = $('canvas', head);
    world3d().then(async m => {
      const up = () => narrow.matches, e = new m.Engine(canvas, { dark: dark(), soft, shadow: up() ? 1024 : 2048, keep: soft });
      const fit = () => { const b = host.getBoundingClientRect(), s = up(); e.size(Math.round(b.width), Math.round(b.height), s ? 1.75 : 2, s ? 1.12 * 1.3 : 1.78); if (s) { const h = $('h1', host).getBoundingClientRect(), nav = $('nav', host).getBoundingClientRect(), mid = (nav.bottom + h.top) / 2 - b.top; e.camera.fov = 2 * Math.atan(Math.max(.3 * b.height / b.width, .27 * b.height / Math.max(150, h.top - nav.bottom))) * 180 / Math.PI; e.camera.updateProjectionMatrix(); e.shift(0, mid / b.height - .5); } else e.shift(.22, .0); };
      fit(); const s = await new m.Top(e, head.dataset.scene.split(' '), { icons: JSON.parse(head.dataset.icons), logos: JSON.parse(head.dataset.logos), phone: up(), warm: breathe }).build();
      await e.renderer.compileAsync(e.scene, e.camera).catch(() => {});
      let raf = 0, last = 0, on = true, rest = 22, tx = 0, ty = 0, gone = false, pull = null, spin = 0;
      const tick = time => {
        raf = 0; if (gone) return; const ms = time - last, dt = clamp(ms / 1000, 0, .1); last = time; rest -= dt;
        s.look.x += (tx + spin - s.look.x) * .07; s.look.y += (ty - s.look.y) * .06; if (!pull) spin *= 1 - dt * .6;
        s.update(dt * smooth(rest / 2)); e.draw(dt); if (s.t > 1.5) e.judge(ms);
        if (e.dead) { gone = true; host.classList.remove('in3d'); return; }
        if (on && !document.hidden && (rest > 0 || e.night !== (e.dark ? 1 : 0))) raf = requestAnimationFrame(tick);
      };
      const wake = () => { if (!raf && on && !gone && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
      window.v5Top = { s, e }; new ResizeObserver(() => { fit(); rest = Math.max(rest, .1); wake(); }).observe(host); themed.add(v => { e.dark = v; rest = Math.max(rest, .1); wake(); });
      canvas.addEventListener('webglcontextlost', ev => { ev.preventDefault(); gone = true; host.classList.remove('in3d'); });
      new IntersectionObserver(([en]) => { on = en.isIntersecting; wake(); }).observe(host); document.addEventListener('visibilitychange', wake);
      if (fine) {
        host.addEventListener('pointermove', ev => { tx = ev.clientX / innerWidth * 2 - 1; ty = (ev.clientY - host.getBoundingClientRect().top) / host.offsetHeight * 2 - 1; if (pull !== null) spin = clamp((pull - ev.clientX) / 110, -5, 5); rest = Math.max(rest, 7); wake(); }, { passive: true });
        host.addEventListener('pointerleave', () => { tx = ty = 0; }); host.addEventListener('pointerdown', ev => { if (!ev.target.closest('a,button,h1,p,nav')) { pull = ev.clientX; host.classList.add('pulled'); ev.preventDefault(); } }); addEventListener('pointerup', () => { pull = null; host.classList.remove('pulled'); });
      }
      s.update(.001); e.draw(); host.classList.add('in3d'); wake();
    }).catch(err => console.warn('3D is not available here, a picture is shown.', err));
  }

  // ---- Small models in cards: they rise when the card appears, and turn around under the mouse. On phones the pictures stay ----
  const arts = $$('main .art').filter(n => /img\/v5\/\w+\.webp/.test(n.src));
  if (able && fine && arts.length) {
    let minis = null, busy = new Map(), raf = 0, over = null;   // over: the card under the mouse. Its model works until the mouse leaves
    const name = img => img.src.match(/v5\/(\w+)\.webp/)[1];
    const tick = now => { raf = 0; busy.forEach((j, img) => { j.first ||= now; const t = (now - j.first) / 1000, k = clamp(t / j.time), turn = j.rise ? -.42 + (1 - smooth(k)) * -2.2 : -.42 + smooth(k) * Math.PI * 2 + Math.sin(Math.max(0, t - j.time) * .9) * .22, more = !j.rise && over === img && t < 14, end = k >= 1 && !more && (j.rise ? t > 2.6 : true); minis.draw(j.name, j.c, turn, j.rise ? k / .8 : 1, dark(), j.rise ? t : 20 + t); if (end) busy.delete(img); }); if (busy.size) raf = requestAnimationFrame(tick); };
    const run = async (img, rise) => {
      if (busy.has(img) || still()) return;
      if (!minis) { const [m, icons] = await Promise.all([world3d(), fetch(`${ASSETS}js/v5-icons.json`).then(r => r.json())]); minis ||= new m.Minis(icons, dark(), soft); }
      if (busy.has(img) || !img.offsetWidth) return;
      let c = img.live; const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(img.offsetWidth * d), h = Math.round(img.offsetHeight * d);
      if (!c) { c = img.live = document.createElement('canvas'); c.className = 'art-live'; c.setAttribute('aria-hidden', 'true'); img.after(c); }
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } c.style.cssText = `left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${img.offsetWidth}px;height:${img.offsetHeight}px`; img.classList.add('behind');
      busy.set(img, { c, name: name(img), rise, time: rise ? 1.3 : 1.7 }); if (!raf) raf = requestAnimationFrame(tick);
    };
    themed.add(() => arts.forEach(i => { if (i.live && i.offsetWidth) minis.draw(name(i), i.live, -.42, 1, dark()); }));
    const back = new ResizeObserver(list => list.forEach(({ target: i }) => { if (i.live && !busy.has(i)) { i.live.remove(); i.live = null; i.classList.remove('behind'); } })); let first = new WeakSet();
    const io = new IntersectionObserver(list => list.forEach(en => { if (en.isIntersecting) { io.unobserve(en.target); run(en.target, true); } }), { rootMargin: '0px 0px -10% 0px' });
    arts.forEach(i => { io.observe(i); const o = new ResizeObserver(() => { if (first.has(i)) { o.disconnect(); back.observe(i); } else first.add(i); }); o.observe(i); const card = i.closest('a, .ind1 li'); card?.addEventListener('pointerenter', () => { over = i; run(i, false); }); card?.addEventListener('pointerleave', () => { if (over === i) over = null; }); });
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

  // ---- Below the opening everything stands up from the page, like the paper world in the book. Off when the visitor asked for less ----
  const seen = (targets, margin) => {
    const io = new IntersectionObserver(list => list.forEach(en => { if (en.isIntersecting) { en.target.classList.add('seen'); setTimeout(() => en.target.classList.add('done'), 1900); io.unobserve(en.target); } }), { rootMargin: `0px 0px ${margin} 0px` });
    targets.forEach(n => io.observe(n));
  };
  const decks = $$('.tiles, .logo-tiles, .cards, .eco ul, .guides1, .related ul, .why1 ul, .whyrow ul, .steps1 ol, .ind1 .wrap > ul, .presence ul, .duo1, .assure ul, .cardrow ul');
  decks.forEach(d => { d.classList.add('deck'); [...d.children].forEach((c, i) => c.style.setProperty('--n', Math.min(i, 6))); });
  seen([...decks, ...$$('.map')], '-9%');
  const heads = $$('main h2').filter(h => !h.closest('.hero, .talk-form, .contents, .story, .signs, [role=tabpanel][hidden], .tiles, .jump, .ind1, .proof1'));
  heads.forEach(h => h.classList.add('stand')); seen(heads, '-7%');
  const photos = $$('.why1-photo, .zig-pic, .duo1 figure'); photos.forEach(n => n.classList.add('frame3')); seen(photos, '-14%');

  // figures on blocks that roll to the right number
  const stats = $('.stats.arcs');
  if (stats) {
    $('dl', stats).classList.remove('figures');   // without this, main.js would count here too
    if (!calm.matches) {
      const blocks = $$('dd .rise > span', stats).map(n => {
        const text = n.textContent, to = parseInt(text, 10), tail = text.replace(/^\d+/, ''), box = document.createElement('span'), real = document.createElement('span'); box.className = 'block3'; box.setAttribute('aria-hidden', 'true');
        box.innerHTML = [0, .35, .7, 1].map((k, i) => `<b style="--f:${i}">${Math.round(to * k)}${k === 1 ? tail : ''}</b>`).join(''); real.className = 'sr'; real.textContent = text; n.replaceChildren(real, box); return box;
      });
      blocks.forEach((b, i) => b.style.setProperty('--n', i));
      // cubes of data fall out of the world above and build the blocks. Then the blocks roll
      stats.classList.add('waiting');
      new IntersectionObserver(([en], io) => {
        if (!en.isIntersecting) return; io.disconnect();
        const host = $('.state') || stats, c = document.createElement('canvas'), g = c.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2), top = host.offsetTop, w = stats.offsetWidth, h = stats.offsetTop + stats.offsetHeight - top, bits = [], color = getComputedStyle(root), card = color.getPropertyValue('--card').trim() || '#fff';
        c.className = 'fall4'; c.setAttribute('aria-hidden', 'true'); c.width = w * d; c.height = h * d; c.style.cssText = `top:${top}px;height:${h}px`; host.parentElement.append(c); g.scale(d, d); const base = c.getBoundingClientRect();
        blocks.forEach((b, n) => { const r = b.getBoundingClientRect(), nx = narrow.matches ? 8 : 12, ny = Math.round(nx * r.height / r.width), s = r.width / nx; for (let i = 0; i < nx * ny; i++) { const q = Math.random(); bits.push({ x: r.left - base.left + (i % nx + .5) * s, y: r.top - base.top + (Math.floor(i / nx) + .5) * s, s: s + .5, x0: w * (.5 + (Math.random() - .5) * .9), late: n * .12 + q * .55 + (1 - Math.floor(i / nx) / ny) * .35, turn: (Math.random() - .5) * 9, tone: ['#e9692c', '#ff9d52', '#5f86e8', '#e9692c'][i % 4] }); } });
        let t0 = 0; const step = now => {
          t0 ||= now; const t = (now - t0) / 1000; g.clearRect(0, 0, w, h);
          bits.forEach(b => { const k = clamp((t - b.late) / 1.05); if (!k) return; const e = k * k * (2.2 - 1.2 * k), side = smooth(k), land = smooth((t - b.late - 1.05) / .35), s = b.s * (.42 + .58 * smooth((k - .55) / .45)); g.save(); g.translate(b.x0 + (b.x - b.x0) * side, -30 + (b.y + 30) * e); g.rotate(b.turn * (1 - smooth(k * 1.05))); g.fillStyle = b.tone; g.fillRect(-s / 2, -s / 2, s, s); if (land) { g.globalAlpha = land; g.fillStyle = card; g.fillRect(-s / 2, -s / 2, s, s); } g.restore(); });
          if (t > 2.25 && stats.classList.contains('waiting')) { stats.classList.remove('waiting'); stats.classList.add('seen'); }
          c.style.opacity = clamp((2.75 - t) / .35); if (t < 2.75) requestAnimationFrame(step); else c.remove();
        }; requestAnimationFrame(step);
      }, { rootMargin: '0px 0px -24% 0px' }).observe($('dl', stats));
    }
  }

  // one sentence on the homepage lights up word by word with the scroll
  const say = $('.light-up');
  if (say && !calm.matches) {
    say.innerHTML = say.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
    const ws = [...say.children];
    const lit = () => { const b = say.getBoundingClientRect(), k = (innerHeight * .92 - b.top) / (innerHeight * .42) * ws.length; ws.forEach((w, i) => w.classList.toggle('lit', i < k)); };
    addEventListener('scroll', lit, { passive: true }); lit();
  }

  // Logo wall: pause button
  const stopWall = $('.wall-pause');
  if (stopWall) stopWall.addEventListener('click', () => { stopWall.textContent = $('.wall').classList.toggle('still') ? 'Move the logos' : 'Pause the logos'; });

  // Cards lean towards the pointer, and a light follows it
  if (fine) $$('.tiles a, .logo-tiles a, .cards > li, .eco li, .cardrow li a').forEach(n => {
    n.classList.add('lean');
    n.addEventListener('pointermove', ev => {
      const b = n.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width, y = (ev.clientY - b.top) / b.height;
      n.style.setProperty('--px', `${x * 100}%`); n.style.setProperty('--py', `${y * 100}%`);
      n.style.setProperty('--ry', `${(x - .5) * 9}deg`); n.style.setProperty('--rx', `${(.5 - y) * 9}deg`);
    });
    n.addEventListener('pointerleave', () => { n.style.setProperty('--ry', '0deg'); n.style.setProperty('--rx', '0deg'); });
  });
})();
