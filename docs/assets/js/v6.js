// Version 6 design: "Show me my systems" and the marble run. Connects the 3D code (v6-world.js) to the page. Runs after main.js.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement, dark = () => root.dataset.theme === 'dark';
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ASSETS = new URL('../', $('script[src*="v6.js"]').src).href, soft = !!window.v6Soft;   // v6Soft: for tests on computers without a graphics card
  const able = (() => { if (navigator.connection?.saveData) return false; try { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !soft }); if (!g) return false; g.getExtension('WEBGL_lose_context')?.loseContext(); return true; } catch { return false; } })();
  let world; const world3d = () => world ||= import(`${ASSETS}js/v6-world.js`);
  const themed = new Set(); new MutationObserver(() => themed.forEach(f => f(dark()))).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  const el = (tag, text, more) => Object.assign(document.createElement(tag), text === undefined ? {} : { textContent: text }, more);
  const listed = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`;

  // ---- Show me my systems ----
  const bay = $('.bay');
  if (bay) {
    const D = JSON.parse(bay.dataset.bay), stage = $('.bay-stage', bay), canvas = $('canvas', stage), tags = $('.bay-tags', bay), map = $('.bay-map', bay), intro = $('.bay-intro', bay), pick = $('.bay-pick', bay), result = $('.bay-result', bay), say = $('.bay-say', bay), join = $('.bay-join', bay), narrow = matchMedia('(max-width:1000px)'), MAX = 8;
    const known = new Map(D.systems.map(s => [s.id, s]));
    let mine = [], view = 'intro', e = null, raf = 0, last = 0, seen = true, clock = 0, start = 0, asked = 0, aim = { x: 0, y: 0 };
    const own = name => ({ id: `+${name}`, name, kind: 'netsuite', how: 'other' });
    const look = () => view === 'intro' ? D.opening : mine;
    const night = v => bay.classList.toggle('night', v);
    const screen = (name, focus = true) => { view = name; [[intro, 'intro'], [pick, 'pick'], [result, 'result']].forEach(([n, k]) => { n.hidden = k !== name; }); if (focus) { const h = $('h2', name === 'pick' ? pick : result); if (name !== 'intro') h.focus({ preventScroll: true }); else $('.bay-open', bay).focus({ preventScroll: true }); if (narrow.matches && bay.getBoundingClientRect().top < -60) scrollTo({ top: bay.offsetTop - 70, behavior: calm.matches ? 'auto' : 'smooth' }); } };
    // the address keeps the choice, so the same picture opens for a colleague
    const link = () => `${location.origin}${location.pathname}?systems=${mine.map(s => encodeURIComponent(s.id)).join(',')}`;
    const note = () => { try { history.replaceState(null, '', mine.length ? `?systems=${mine.map(s => encodeURIComponent(s.id)).join(',')}` : location.pathname); } catch { /* opened as a file */ } };

    // ---- the picture ----
    let wide = [], lift = [];
    const names = () => { tags.replaceChildren(...look().map(s => el('b', s.name))); wide = []; };
    const flatMap = () => {   // without 3D: a small drawing with the same systems
      bay.classList.add('mapped'); bay.classList.remove('in3d'); const list = look(), on = view !== 'pick', P = [[120, 250], [480, 250], [170, 120], [430, 120], [190, 390], [410, 390], [60, 150], [540, 150]];
      map.innerHTML = view === 'intro' ? '' : `<svg viewBox="0 0 600 480" aria-hidden="true">${list.map((s, i) => `<path class="way" d="M300 250Q${(P[i][0] + 300) / 2} ${Math.min(P[i][1], 250) - 34} ${P[i][0]} ${P[i][1]}"/>`).join('')}${on ? `<circle cx="300" cy="250" r="62" fill="#fff"/><image href="${ASSETS}img/favicon-192.png" x="258" y="208" width="84" height="84"/>` : ''}${list.map((s, i) => `<g transform="translate(${P[i].join(' ')})"><ellipse rx="66" ry="24" cy="14" fill="#eccfb0"/><ellipse rx="58" ry="19" cy="6" fill="#fff3e6"/><rect x="-22" y="-44" width="44" height="46" rx="5" fill="${['#e9692c', '#2b3650', '#ffa75e', '#e79a7d'][i % 4]}"/><rect x="-62" y="28" width="124" height="27" rx="8" fill="#fff"/><text y="47" textLength="${s.name.length > 13 ? 114 : ''}" lengthAdjust="spacingAndGlyphs"></text></g>`).join('')}</svg>`;
      $$('text', map).forEach((t, i) => { t.textContent = list[i].name; if (!t.getAttribute('textLength')) t.removeAttribute('textLength'); });
      $$('.bay-still', stage).forEach(i => { const to = i.src.replace(/(bay|sea)-(?=\w+\.webp)/, view === 'intro' ? 'bay-' : 'sea-'); if (to !== i.src) i.src = to; });
      night(dark() || view === 'pick');
    };
    // names never lie over each other: the one behind moves up. Gives the middle and the height of every name
    const arrange = (list, widths, h, room) => { const put = [], out = []; list.map((l, i) => [...l, i]).sort((a, b) => b[1] - a[1]).forEach(([x, y, k, , i]) => { const w = widths[i] || 0, half = w / 2 + 6, px = clamp(x, half, room - half); let up = 0, go = true; while (go) { go = false; for (const q of put) if (Math.abs(q.x - px) < (q.w + w) / 2 + 4 && Math.abs(q.y - (y - up)) < h) { up = y - q.y + h + 1; go = true; } } put.push({ x: px, y: y - up, w }); out[i] = [px, y, up, k]; }); return out; };
    const label = () => {
      if (wide.length !== tags.children.length || wide.of !== e.w) { wide = [...tags.children].map(t => t.offsetWidth); wide.of = e.w; lift = []; }
      const h = innerWidth < 701 ? 22 : 30; arrange(e.labels(), wide, h, e.w).forEach(([x, y, up, k], i) => { const t = tags.children[i]; if (!t) return; lift[i] = lift[i] === undefined ? up : lift[i] + (up - lift[i]) * .14; t.style.opacity = k.toFixed(2); t.style.transform = `translate(${x.toFixed(1)}px,${Math.max(h + 6, y - lift[i]).toFixed(1)}px) translate(-50%,-100%)`; });
    };
    const mood = () => { const v = e.dark || e.day < .52; if (v !== bay.classList.contains('night')) night(v); };
    const draw = () => { mood(); e.draw(); label(); };
    const still = () => { if (!e) return; e.pull = 1; e.join = e.joined ? 9 : 0; e.items.forEach(i => { i.k = 1; }); e.gone.forEach(i => { i.k = 0; }); e.update(.001); e.join = e.joined ? 9 : 0; e.update(.001); draw(); };
    const tick = now => {
      raf = 0; if (!e) return; const ms = now - last, dt = clamp(ms / 1000, 0, .1); last = now; clock += dt; start += dt;
      if (view === 'intro') { e.pull = Math.min(1, start / 3.4); if (start > .7 && !e.joined) e.connect(true); } else e.pull = Math.min(1, e.pull + dt * .6);
      e.look.x += (aim.x - e.look.x) * .05; e.look.y += (aim.y - e.look.y) * .05; e.full = (e.full || 0) + ((e.items.length > 6 && !narrow.matches ? .13 : 0) - (e.full || 0)) * Math.min(1, dt * 3); e.update(dt); draw();
      if (view === 'pick' && e.joined && e.join > 2.9) showResult();
      if (clock > 1.5 && !document.hidden) e.judge(ms); if (e.dead) return giveUp();
      if (seen && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!e) return; if (calm.matches) return still(); if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const giveUp = () => { if (raf) cancelAnimationFrame(raf); raf = 0; const was = e; e = null; was?.renderer.dispose(); $('.bay-save', bay).hidden = true; names(); flatMap(); if (view === 'pick' && was?.joined) showResult(); };
    const apply = now => { names(); if (e) { e.set(look(), now); wake(); } else if (!able) flatMap(); };

    // ---- choosing ----
    const words = () => {
      $$('.bay-chips button', bay).forEach(b => { const on = mine.some(s => s.id === b.dataset.id); b.setAttribute('aria-pressed', on); b.disabled = !on && mine.length >= MAX; });
      join.disabled = mine.length < 2; const n = mine.length;
      say.textContent = n === 0 ? 'Choose two or more. Each one rises from the sea as an island.' : n === 1 ? `${mine[0].name} stands alone. Choose at least one more.` : n >= MAX ? 'Eight systems, which fills the bay. People carry the data between them by boat.' : `${n} systems, not connected. People carry the data between them by boat.`;
    };
    const choose = list => { mine = list.slice(0, MAX); words(); note(); apply(); };
    const own2 = $('.bay-other', bay), field = $('input', own2);
    $$('.bay-chips button', bay).forEach(b => b.addEventListener('click', () => { const s = known.get(b.dataset.id), on = mine.some(x => x.id === s.id); choose(on ? mine.filter(x => x.id !== s.id) : [...mine, s]); }));
    const addOwn = name => { if (mine.some(s => s.name.toLowerCase() === name.toLowerCase()) || mine.length >= MAX) return; const s = D.systems.find(x => x.name.toLowerCase() === name.toLowerCase()) || own(name); if (s.how === 'other') { const b = el('button', name, { type: 'button' }); b.dataset.id = s.id; b.addEventListener('click', () => { const on = mine.some(x => x.id === s.id); choose(on ? mine.filter(x => x.id !== s.id) : [...mine, s]); }); const li = el('li'); li.append(b); $('.bay-chips', bay).append(li); } return s; };
    own2.addEventListener('submit', ev => { ev.preventDefault(); const name = field.value.replace(/\s+/g, ' ').replace(/[,<>]/g, '').trim(); if (!name) { field.focus(); return; } const s = addOwn(name); field.value = ''; if (s) choose([...mine, s]); });
    $$('.bay-tries button', bay).forEach(b => b.addEventListener('click', () => choose(b.dataset.set.split(',').map(i => known.get(i)))));
    const openPick = focus => { screen('pick', focus); words(); if (e) { e.connect(false); } apply(); };
    $('.bay-open', bay).addEventListener('click', () => { start = 9; openPick(); });
    $('.bay-change', bay).addEventListener('click', () => openPick());
    $('.bay-back', bay).addEventListener('click', () => { mine = []; note(); screen('intro'); start = 0; if (e) e.connect(false); apply(); if (calm.matches && e) { e.connect(true); still(); } });
    const connect = () => { if (mine.length < 2) return; join.disabled = true; say.textContent = 'Acclence arrives and joins your systems.'; if (e) { e.connect(true); wake(); if (calm.matches) showResult(); } else showResult(); };
    join.addEventListener('click', connect);

    // ---- what Acclence would do ----
    const showResult = () => {
      if (view === 'result') return; const has = new Set(mine.map(s => s.id));
      const groups = Object.keys(D.how).map(k => [k, mine.filter(s => s.how === k).map(s => s.name)]).filter(([, n]) => n.length);
      $('.bay-how', bay).replaceChildren(...groups.map(([k, n]) => { const li = el('li'), [, rest] = D.how[k].split('{names}'), many = n.length > 1; li.append(el('b', listed(n)), many ? rest.replace('often has no API', 'often have no API').replace('stays in place. We open up its data', 'stay in place. We open up their data').replace('at how its data', 'at how their data').replace('the one place that', 'the places that') : rest); return li; }));
      const fit = []; D.platforms.forEach(p => { if (fit.length < 3 && !fit.some(f => f.page === p.page) && (p.when[0] === '*' ? fit.length < 2 : p.when.some(i => has.has(i)))) fit.push(p); });
      $('.bay-fit', bay).replaceChildren(...fit.map(p => { const li = el('li'); li.append(el('a', p.name, { href: p.page }), el('span', `: ${p.why[0].toLowerCase()}${p.why.slice(1)}`)); return li; }));
      const near = D.projects.map(p => ({ p, n: p.has.filter(i => has.has(i)).length, all: p.has.length })).sort((a, b) => b.n - a.n || a.all - b.all)[0], link = el('a', near.n ? near.p.title : 'See all three projects', { href: `../v6_case-studies/${near.n ? `#${near.p.id}` : ''}` });
      $('.bay-near', bay).replaceChildren(link, ...(near.n ? [el('span', `${near.p.result}. It joined ${listed(mine.filter(s => near.p.has.includes(s.id)).map(s => s.name))} too.`)] : []));
      screen('result'); if (!e) flatMap();
    };
    // the picture with names, as an image
    const photo = (w = 1600) => {
      if (!e) return null; const c = el('canvas'), h = c.height = Math.round(w * .5625); c.width = w; const g = c.getContext('2d'), was = { z: e.zoom, x: e.look.x, y: e.look.y };
      e.camera.clearViewOffset(); e.zoom = 1.02; e.look.x = e.look.y = 0; e.size(w / 2, h / 2, 2); e.update(.0001); e.draw(); g.drawImage(e.renderer.domElement, 0, 0, w, h);
      const size = w / 84, all = e.labels().map(([x, y, k, n]) => [x * 2, y * 2, k, n]); g.font = `600 ${size}px "Red Hat Display",sans-serif`; g.textAlign = 'center'; const ws = all.map(l => g.measureText(l[3]).width + size * 1.6);
      arrange(all, ws, size * 2.1, w).forEach(([x, y, up, k], i) => { if (k < .5) return; y -= up; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - ws[i] / 2, y - size * 1.9, ws[i], size * 1.8, size * .55); g.fill(); g.fillStyle = '#263045'; g.fillText(all[i][3], x, y - size * .68); });
      e.zoom = was.z; e.look.x = was.x; e.look.y = was.y; fit(); e.update(.0001); draw(); return c;
    };
    $('.bay-save', bay).addEventListener('click', () => { const c = photo(); if (c) c.toBlob(b => { const a = el('a', '', { href: URL.createObjectURL(b), download: 'my-systems-acclence.png' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }); });
    if (!able) $('.bay-save', bay).hidden = true;   // there is no picture to save
    // the setup goes into the message to the team
    const form = $('#contact'), card = $('.my-setup', form); let put = '';
    $('.bay-send', bay).addEventListener('click', () => {
      const text = `We use ${listed(mine.map(s => s.name))}. We would like to talk about connecting them.\n\nOur setup as a picture: ${link()}`, box = form.message; box.value = put && box.value.includes(put) ? box.value.replace(put, text) : box.value.trim() ? `${box.value.trim()}\n\n${text}` : text; put = text;
      const c = photo(520), off = el('button', 'Remove it', { type: 'button' }), info = el('div'); info.append(el('b', 'Your setup goes with this message'), el('span', `${listed(mine.map(s => s.name))}. Our team opens the same picture from the link. `), off); card.replaceChildren(...(c ? [el('img', undefined, { src: c.toDataURL('image/jpeg', .86), alt: `Your systems joined: ${listed(mine.map(s => s.name))}`, width: c.width, height: c.height })] : []), info); card.hidden = false;
      off.addEventListener('click', () => { box.value = box.value.replace(put, '').trim(); put = ''; card.hidden = true; form.name.focus(); });
      $('.talk-form').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); form.elements.name.focus({ preventScroll: true });
    });

    // ---- start ----
    const asks = new URLSearchParams(location.search).get('systems'); if (asks) { const list = asks.split(',').slice(0, MAX).map(i => known.get(i) || (i[0] === '+' || i[0] === ' ') && i.slice(1).trim() && addOwn(i.slice(1, 25).replace(/[<>]/g, '').trim())).filter(Boolean); if (list.length) { mine = list; start = 9; screen('pick', false); words(); asked = list.length > 1; } }
    names(); const fit = () => { if (!e) return; const b = stage.getBoundingClientRect(); e.phone = narrow.matches; e.size(Math.round(b.width), Math.round(b.height), narrow.matches ? 1.75 : 2); if (narrow.matches) { e.camera.clearViewOffset(); e.zoom = b.width > 620 ? .94 : 1; } else { const k = clamp((b.width - 1000) / 366); e.zoom = 1.24 - .1 * k; e.shift(.215 - .005 * k, .01); }; };
    if (able) world3d().then(async m => {
      const made = new m.Bay(canvas, { dark: dark(), soft, phone: narrow.matches, keep: soft }); e = made; fit(); e.set(look(), true); e.pull = calm.matches ? 1 : 0; if (calm.matches && view === 'intro') e.connect(true); e.update(.001); await e.compile();
      window.v6Bay = { e }; canvas.addEventListener('webglcontextlost', ev => { ev.preventDefault(); giveUp(); }); themed.add(v => { if (!e) return; e.dark = v; e.update(.001); draw(); });
      new ResizeObserver(() => { fit(); if (e) { e.update(.001); draw(); } wake(); }).observe(stage); new IntersectionObserver(([en]) => { seen = en.isIntersecting; wake(); }, { rootMargin: '40px' }).observe(stage); document.addEventListener('visibilitychange', wake); calm.addEventListener('change', wake);
      if (matchMedia('(hover:hover) and (pointer:fine)').matches) bay.addEventListener('pointermove', ev => { aim = { x: ev.clientX / innerWidth * 2 - 1, y: ev.clientY / innerHeight * 2 - 1 }; }, { passive: true });
      if (calm.matches) still(); else draw(); bay.classList.add('in3d'); last = performance.now(); wake(); if (asked) setTimeout(connect, 900);
    }).catch(err => { console.warn('3D is not available here, a drawing is shown.', err); giveUp(); });
    else { flatMap(); if (asked) connect(); themed.add(flatMap); }
  }

  // ---- The marble run under the bay ----
  const flow = $('.flow6'); let wake = () => {};
  if (flow) {
    const host = $('.run', flow), canvas = $('canvas', host), phone = matchMedia('(max-width:1000px)'), desk = $('.desk', flow), doc = $('.doc', desk), top = $('.desk-top', desk), cells = $$('.desk-systems li', desk).map(li => $$('dd', li)), says = $('.desk-say', desk), nums = $$('.desk-nums dd', desk), steps = $$('.stairs li', flow);
    let r = null, raf = 0, last = 0, seen = false, clock = 0, feeding = false, fed = false;
    desk.classList.add('ready');
    // the three systems fill in while the data arrives
    const fill = (t, got) => { cells.forEach((dds, i) => dds.forEach((d, n) => d.classList.toggle('in', got[i] >= (n + 1) / 3 - .01))); if (feeding && got.every(x => x === 1)) { feeding = false; fed = true; says.textContent = 'Three systems are filled in from one document. Nobody typed.'; $('.desk-go', desk).textContent = 'Feed in another one'; doc.style.transition = ''; doc.style.transform = ''; doc.getAnimations().forEach(a => a.cancel()); doc.animate([{ opacity: 0, translate: '0 -20px' }, { opacity: 1, translate: '0 0' }], calm.matches ? 0 : 500); } };
    const feed = () => {
      if (feeding) return; feeding = true; says.textContent = 'Reading the document.'; cells.flat().forEach(d => d.classList.remove('in')); doc.classList.remove('held');
      const d = doc.getBoundingClientRect(), b = $('.mouth', desk).getBoundingClientRect(), dx = b.left + b.width / 2 - d.left - d.width / 2, dy = b.top - d.bottom + 4, was = getComputedStyle(doc).transform;
      doc.animate([{ transform: was, clipPath: 'inset(0 0 0 0)' }, { transform: `translate(${pull.x + dx}px,${pull.y + dy}px) rotate(0deg)`, clipPath: 'inset(0 0 0 0)', offset: .4 }, { transform: `translate(${pull.x + dx}px,${pull.y + dy + d.height}px)`, clipPath: 'inset(0 0 100% 0)' }], { duration: calm.matches ? 0 : 1150, easing: 'ease-in-out', fill: 'forwards' }); pull.x = pull.y = 0;
      if (r && !calm.matches) { r.feed(); wake(); } else { cells.flat().forEach(c => c.classList.add('in')); fill(9, [1, 1, 1]); }
    };
    const pull = { x: 0, y: 0, on: false }; $('.desk-go', desk).addEventListener('click', feed);
    doc.addEventListener('pointerdown', ev => { if (feeding) return; pull.on = true; pull.sx = ev.clientX; pull.sy = ev.clientY; doc.setPointerCapture(ev.pointerId); doc.classList.add('held'); });
    doc.addEventListener('pointermove', ev => { if (!pull.on) return; pull.x = ev.clientX - pull.sx; pull.y = ev.clientY - pull.sy; doc.style.transform = `translate(${pull.x}px,${pull.y}px) rotate(-2deg)`; });
    const drop = () => { if (!pull.on) return; pull.on = false; doc.classList.remove('held'); const d = doc.getBoundingClientRect(), b = $('.mouth', desk).getBoundingClientRect(); doc.style.transform = ''; if (d.bottom > b.top + 2 && d.top < b.bottom + 30 && Math.abs(d.left + d.width / 2 - b.left - b.width / 2) < b.width * .6) { doc.style.transform = `translate(${pull.x}px,${pull.y}px)`; feed(); doc.style.transform = ''; } else { const from = `translate(${pull.x}px,${pull.y}px) rotate(-2deg)`; pull.x = pull.y = 0; doc.animate([{ transform: from }, { transform: 'rotate(-3deg)' }], { duration: 300, easing: 'ease-out' }); } };
    doc.addEventListener('pointerup', drop); doc.addEventListener('pointercancel', drop);
    // the results count up when they come into view
    if (!calm.matches) new IntersectionObserver(([en], io) => { if (!en.isIntersecting) return; io.disconnect(); const t0 = performance.now(), ends = nums.map(n => parseInt(n.textContent, 10)), step = now => { const k = clamp((now - t0) / 1300), q = 1 - (1 - k) ** 3; nums.forEach((n, i) => { n.textContent = `${Math.round(ends[i] * q)}%`; }); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }, { rootMargin: '0px 0px -12% 0px' }).observe($('.desk-nums', desk));

    if (!able) flow.classList.add('flat'); else {
      let m = null, lay = 0, size = ''; const view = () => document.documentElement.clientHeight, where = () => -flow.getBoundingClientRect().top;
      const build = () => { const w = flow.clientWidth, h = flow.offsetHeight, now = `${w}x${h}x${view()}`; if (now === size) return; const was = r.way ? r.s / r.way.length : 0; size = now; if (r.phone !== phone.matches) { r.phone = phone.matches; } r.r = phone.matches ? 11 : 22; r.ball.scale.setScalar(r.r); host.style.height = `${h}px`; r.size(w, view()); r.deskDone = fed; m.layRun(r, flow); r.onDesk = (t, got) => { if (feeding) fill(t, got); }; r.s = was * r.way.length; r.v = 0; let n = 0; while (n++ < 2) r.update(.001, where(), calm.matches || !seen); r.draw(); };
      const tick = now => { raf = 0; if (!r) return; const ms = now - last, dt = clamp(ms / 1000, 0, .05); last = now; clock += dt; r.update(dt, where(), calm.matches); r.draw(); land(); if (clock > 1 && !document.hidden && r.busy) r.judge(ms); if (r.dead) return stop(); if (seen && !document.hidden && (r.busy || idle++ < 8)) raf = requestAnimationFrame(tick); };
      let idle = 0; const wake0 = () => { idle = 0; if (!raf && r && seen && !document.hidden) { last = performance.now() - 16; raf = requestAnimationFrame(tick); } }; wake = wake0;
      // a step gives way a little when the order lands on it
      const spots = () => steps.map(s => s.getBoundingClientRect()); let on = -1; const land = () => { if (phone.matches) return; const b = r.ball.position, y = -b.y - where(), x = b.x, n = spots().findIndex(q => x > q.left && x < q.right && y > q.top - r.r * 1.7 && y < q.top + 4); if (n !== on) { on = n; if (n >= 0) { steps[n].classList.remove('hit'); void steps[n].offsetWidth; steps[n].classList.add('hit'); } } };
      const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; r?.renderer.dispose(); r = null; host.classList.remove('on'); flow.classList.add('flat'); };
      // it is built when the opening is done, or as soon as the visitor scrolls
      const begin = () => { if (m) return; m = {}; world3d().then(async mod => { m = mod; await document.fonts?.ready; r = new m.Run(flow, canvas, { soft, phone: phone.matches, dark: dark(), keep: soft }); host.classList.add('on'); build(); await r.renderer.compileAsync(r.scene, r.camera).catch(() => {}); window.v6Run = r;
        canvas.addEventListener('webglcontextlost', ev => { ev.preventDefault(); stop(); }); new ResizeObserver(() => { clearTimeout(lay); lay = setTimeout(() => { if (r) { build(); wake0(); } }, 160); }).observe(flow); addEventListener('resize', () => { clearTimeout(lay); lay = setTimeout(() => { if (r) { build(); wake0(); } }, 200); });
        new IntersectionObserver(([en]) => { seen = en.isIntersecting; wake0(); }, { rootMargin: '200px' }).observe(flow); addEventListener('scroll', wake0, { passive: true }); document.addEventListener('visibilitychange', wake0); themed.add(v => { if (!r) return; r.theme(v); size = ''; build(); wake0(); }); wake0(); }).catch(err => { console.warn('The marble run is not available here.', err); stop(); }); };
      if (scrollY > 60) begin(); else { addEventListener('scroll', begin, { once: true, passive: true }); setTimeout(begin, 5200); }
    }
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
})();
