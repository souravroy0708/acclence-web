(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  $$('[data-year]').forEach(n => { n.textContent = new Date().getFullYear(); });

  // Light and dark version. Light is the default; the choice is remembered in this browser.
  const root = document.documentElement, theme = $('.theme');
  const setTheme = dark => {
    if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
    theme.setAttribute('aria-pressed', dark);
    theme.title = `Switch to ${dark ? 'light' : 'dark'} version`;
    $('meta[name=theme-color]').content = dark ? '#0c121e' : '#263045';
  };
  const savedDark = () => { try { return localStorage.getItem('theme') === 'dark'; } catch { return root.dataset.theme === 'dark'; } };
  setTheme(savedDark());
  theme.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* private mode: lasts for this page */ }
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(() => setTheme(dark));
    else setTheme(dark);
  });
  addEventListener('storage', ev => { if (ev.key === 'theme') setTheme(savedDark()); }); // other open tabs
  addEventListener('pageshow', ev => { if (ev.persisted) setTheme(savedDark()); });      // back button

  // Mobile menu and dropdowns
  const menu = $('.menu-btn'), head = $('.site-head');
  const setMenu = open => { head.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', () => setMenu(!head.classList.contains('open')));
  const subs = $$('.has-sub');
  const setSub = (li, open) => { li.classList.toggle('open', open); $('.sub-btn', li).setAttribute('aria-expanded', open); };
  subs.forEach(li => {
    $('.sub-btn', li).addEventListener('click', () => {
      const open = !li.classList.contains('open');
      subs.forEach(o => setSub(o, o === li && open));
    });
    li.addEventListener('focusout', ev => { if (ev.relatedTarget && !li.contains(ev.relatedTarget)) setSub(li, false); });
  });
  document.addEventListener('click', ev => { if (!ev.target.closest('.has-sub')) subs.forEach(o => setSub(o, false)); });
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape') return;
    const open = subs.find(o => o.classList.contains('open'));
    if (open) { setSub(open, false); $('.sub-btn', open).focus(); }
    else if (head.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  // Motion: mark blocks as they scroll into view. All effects live in style.css.
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // Numbers in results count up to their value
  const countUp = box => {
    if (calm.matches || !box.classList.contains('figures')) return;
    $$('dd .rise > span, .figure .rise > span', box).forEach(n => {
      const full = n.dataset.full ||= n.textContent, m = full.match(/^(\d+)(.*)$/);
      if (!m) return;
      const t0 = performance.now();
      const tick = t => {
        const k = Math.min(1, (t - t0) / 1100);
        n.textContent = Math.round(m[1] * (1 - (1 - k) ** 3)) + m[2];
        if (k < 1) requestAnimationFrame(tick); else n.textContent = full;
      };
      requestAnimationFrame(tick);
    });
  };
  const replay = el => { el.classList.remove('seen'); void el.offsetWidth; el.classList.add('seen'); countUp(el); };
  if ('IntersectionObserver' in window) {
    $$('.stats dl, .case dl, .story .case-top dl, .proofs ul').forEach(n => n.classList.add('figures'));
    $$('.why-photo, .photo, .collage').forEach(n => n.classList.add('uncover'));
    $$('.line, .inds li').forEach(n => n.classList.add('draw'));
    $$('.draw .icon :is(path, rect, circle)').forEach(n => n.setAttribute('pathLength', 1));
    $$('.means ul, .quotes ul, .overview ul, .places ul, .guides, .plat-row ul, .inds ul, .self-check ul').forEach(n => {
      n.classList.add('enter');
      [...n.children].forEach((c, i) => c.style.setProperty('--n', Math.min(i, 5)));
    });
    const watch = (targets, options) => {
      const io = new IntersectionObserver(list => list.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('seen'); countUp(en.target); io.unobserve(en.target); }
      }), options);
      $$(targets).forEach(n => io.observe(n));
    };
    watch('.graph, .flow, .line, .process ol, .figures, .draw', { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    watch('.enter', { rootMargin: '0px 0px -6% 0px' });
    watch('.uncover', { rootMargin: '0px 0px -4% 0px' }); // photos start at once, so no empty space shows
    const setMotion = () => document.documentElement.classList.toggle('motion', !calm.matches);
    calm.addEventListener('change', setMotion);
    setMotion();
    new IntersectionObserver(([en]) => head.classList.toggle('stuck', !en.isIntersecting)).observe($('.topbar'));
  }

  // Homepage slides. They change by themselves, wait while someone is reading or using them, and can be paused.
  const hero = $('.hero');
  if (hero && $$('.hero-slide', hero).length > 1) {
    const slides = $$('.hero-slide', hero), dots = $$('.dot', hero), stop = $('.slide-pause', hero);
    let now = 0, paused = calm.matches, left = 0, since = 0, timer;
    const length = Number(hero.dataset.seconds) * 1000;
    const holds = new Set(); // pointer, focus, hidden, away
    const run = () => {
      clearTimeout(timer);
      hero.classList.toggle('auto', !paused);
      hero.classList.toggle('held', holds.size > 0);
      if (!paused && !holds.size) { since = performance.now(); timer = setTimeout(() => show(now + 1), left); }
    };
    const show = n => {
      now = (n + slides.length) % slides.length;
      slides.forEach((s, i) => { s.classList.toggle('on', i === now); s.inert = i !== now; });
      dots.forEach((d, i) => { if (i === now) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      left = length;
      run();
    };
    const hold = (why, on) => {
      if (on === holds.has(why)) return;
      if (on && !holds.size) left = Math.max(400, left - (performance.now() - since));
      if (on) holds.add(why); else holds.delete(why);
      run();
    };
    const setPaused = v => { paused = v; stop.textContent = v ? 'Play' : 'Pause'; stop.setAttribute('aria-label', `${stop.textContent} slides`); left = length; run(); };
    dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
    stop.addEventListener('click', () => setPaused(!paused));
    const area = $('.slides', hero);
    area.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') hold('pointer', true); });
    area.addEventListener('pointerleave', () => hold('pointer', false));
    hero.addEventListener('focusin', ev => { if (ev.target.matches(':focus-visible')) hold('focus', true); });
    hero.addEventListener('focusout', () => hold('focus', false));
    document.addEventListener('visibilitychange', () => hold('hidden', document.hidden));
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => hold('away', !en.isIntersecting), { threshold: 0.3 }).observe(area);
    let x0 = null, y0 = 0;
    area.addEventListener('touchstart', ev => { x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; }, { passive: true });
    area.addEventListener('touchend', ev => {
      const dx = ev.changedTouches[0].clientX - x0, dy = ev.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(now + (dx < 0 ? 1 : -1));
    });
    calm.addEventListener('change', () => { if (calm.matches) setPaused(true); });
    show(0);
    setPaused(paused);
  }

  // One order in four systems: the button connects them
  const demo = $('.demo');
  if (demo) {
    const b = $('.demo-btn', demo);
    b.hidden = false;
    b.addEventListener('click', () => {
      const on = demo.classList.toggle('joined');
      demo.classList.toggle('play', on);
      b.classList.toggle('btn-ghost', on);
      b.textContent = on ? 'Disconnect them' : 'Connect the systems';
    });
  }

  // Our work: the bar shows which project is on screen
  const jump = $('.jump');
  if (jump && 'IntersectionObserver' in window) {
    const links = $$('li a', jump);
    const io = new IntersectionObserver(list => list.forEach(en => {
      const a = links.find(l => l.hash === `#${en.target.id}`);
      if (en.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }), { rootMargin: '-40% 0px -59% 0px' });
    $$('.story').forEach(n => io.observe(n));
  }

  // Project tabs. Without JavaScript every project is shown.
  const cases = $('.cases:has(.tabs)');
  if (cases) {
    const tabs = $$('[role=tab]', cases);
    const bar = $('.tabs', cases);
    const slide = () => {
      const t = $('[aria-selected=true]', bar);
      bar.style.setProperty('--x', `${t.offsetLeft}px`);
      bar.style.setProperty('--w', t.offsetWidth);
    };
    const show = (tab, focus) => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      slide();
      if (cases.classList.contains('picked')) $$('.flow, .figures', document.getElementById(tab.getAttribute('aria-controls'))).forEach(replay);
      if (focus) tab.focus();
    };
    cases.classList.add('js');
    bar.classList.add('slide');
    show(tabs[0]);
    addEventListener('load', slide);
    addEventListener('resize', slide);
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => { cases.classList.add('picked'); show(t); });
      t.addEventListener('keydown', ev => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[ev.key];
        if (to === undefined) return;
        ev.preventDefault();
        cases.classList.add('picked');
        show(tabs[(to + tabs.length) % tabs.length], true);
      });
    });
  }

  // Diagrams: point at a box to see what it is connected to, or play one part of a project
  const light = (svg, ids) => {
    svg.classList.toggle('focus', !!ids);
    $$('.g-node, .g-edge, .g-label', svg).forEach(n => {
      const d = n.dataset;
      n.classList.toggle('on', !!ids && (d.id ? ids.includes(d.id) : ids.includes(d.a) && ids.includes(d.b)));
    });
  };
  $$('.graph').forEach(svg => {
    const edges = $$('.g-edge', svg);
    $$('.g-node', svg).forEach(node => {
      const id = node.dataset.id, mine = edges.filter(p => p.dataset.a === id || p.dataset.b === id);
      if (!mine.length) return;
      node.addEventListener('pointerenter', ev => {
        if (ev.pointerType !== 'mouse') return;
        light(svg, [id]);
        mine.forEach(p => {
          $$(`[data-a="${p.dataset.a}"][data-b="${p.dataset.b}"], [data-id="${p.dataset.a}"], [data-id="${p.dataset.b}"]`, svg).forEach(n => n.classList.add('on'));
        });
      });
      node.addEventListener('pointerleave', () => light(svg, svg.scene));
    });
  });
  $$('.scenes').forEach(bar => {
    const list = JSON.parse(bar.dataset.scenes), svg = $('.graph', bar.parentElement), box = svg.closest('.swipe');
    const play = $('.scene-play', bar), buttons = $$('button:not(.scene-play)', bar), text = $('.scene-text', bar), intro = text.textContent;
    const steps = play ? $$('.steps li', bar.closest('.story')) : [];
    let now = -1, timer;
    const go = i => {
      now = i;
      svg.scene = i < 0 ? null : list[i].on;
      light(svg, svg.scene);
      buttons.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      steps.forEach((li, k) => li.classList.toggle('now', k === i));
      text.textContent = i < 0 ? intro : (play ? `Step ${i + 1} of ${list.length}: ` : '') + list[i].text;
      if (i < 0 || !box || box.scrollWidth <= box.clientWidth) return;
      // on a phone, bring the lit part of the diagram into view
      const r = list[i].on.map(id => $(`[data-id="${id}"]`, svg)).filter(Boolean).map(n => n.getBoundingClientRect());
      const mid = (Math.min(...r.map(x => x.left)) + Math.max(...r.map(x => x.right))) / 2, b = box.getBoundingClientRect();
      box.scrollBy({ left: mid - (b.left + b.width / 2), behavior: calm.matches ? 'auto' : 'smooth' });
    };
    const stop = () => { clearTimeout(timer); timer = 0; if (play) play.textContent = 'Play'; };
    const next = () => { go(now + 1); timer = now < list.length - 1 ? setTimeout(next, 3400) : 0; if (!timer) stop(); };
    buttons.forEach((b, i) => b.addEventListener('click', () => { stop(); go(now === i ? -1 : i); }));
    if (play) play.addEventListener('click', () => {
      if (timer) return stop();
      if (now >= list.length - 1) now = -1;
      play.textContent = 'Pause';
      next();
    });
  });

  // Client quotes: where they swipe sideways, the arrow keys work too
  const row = $('.quotes ul');
  if (row) {
    const reach = () => { if (row.scrollWidth > row.clientWidth + 1) { row.tabIndex = 0; row.setAttribute('aria-label', 'Client quotes'); } else row.removeAttribute('tabindex'); };
    reach();
    addEventListener('resize', reach);
  }

  // Back to top: appears after two screens, and only while scrolling up, so it does not cover what people read
  const up = $('.to-top');
  if (up) {
    let last = scrollY;
    up.hidden = false;
    addEventListener('scroll', () => {
      const y = scrollY;
      if (Math.abs(y - last) < 8) return;
      up.classList.toggle('show', y < last && y > innerHeight * 2);
      last = y;
    }, { passive: true });
    up.addEventListener('click', ev => {
      ev.preventDefault();
      scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
      $('.brand')?.focus({ preventScroll: true });
    });
  }

  // Original diagrams open large on the same page. On a phone you can move around in them
  $$('.zoom').forEach(a => a.addEventListener('click', ev => {
    if (!window.HTMLDialogElement || ev.ctrlKey || ev.metaKey) return;
    ev.preventDefault();
    const box = document.createElement('dialog'), close = document.createElement('button'), pane = document.createElement('div'), pic = $('img', a).cloneNode();
    box.className = 'viewer';
    box.setAttribute('aria-label', 'Diagram, full size');
    close.type = 'button'; close.textContent = 'Close';
    pane.tabIndex = 0;
    pic.style.setProperty('--w', '1000px');
    pane.append(pic); box.append(close, pane); document.body.append(box);
    close.addEventListener('click', () => box.close());
    box.addEventListener('close', () => { box.remove(); a.focus({ preventScroll: true }); });
    box.showModal();
  }));

  // Sliders: color the part before the handle
  const fill = n => n.style.setProperty('--fill', `${(n.value - n.min) / (n.max - n.min) * 100}%`);
  $$('input[type=range]').forEach(n => { fill(n); n.addEventListener('input', () => fill(n)); });
  const num = n => n.toLocaleString('en-US');

  // Platform finder: the needs a visitor selects sort and mark the comparison table
  const finder = $('.chooser'), table = $('.versus tbody');
  if (finder && table) {
    const boxes = $$('input', finder), out = $('.match', finder), rows = $$('tr', table), first = out.innerHTML;
    const update = () => {
      const want = boxes.filter(b => b.checked).map(b => b.value);
      const score = rows.map((row, i) => ({ row, i, n: want.filter(w => row.dataset.needs.split(' ').includes(w)).length })).sort((a, b) => b.n - a.n || a.i - b.i);
      const top = rows.map(x => x.getBoundingClientRect().top);
      score.forEach(({ row, n }) => {
        row.classList.toggle('hit', n > 0);
        $('.hits', row)?.remove();
        if (n) { const h = document.createElement('small'); h.className = 'hits'; h.textContent = want.length === 1 ? 'Fits what you need' : `Fits ${n} of your ${want.length} needs`; $('th', row).append(h); }
        table.append(row);
      });
      if (!calm.matches) rows.forEach((row, i) => { const d = top[i] - row.getBoundingClientRect().top; if (d) row.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.4,.14,.3,1)' }); });
      if (!want.length) { out.innerHTML = first; return; }
      const list = score.filter(x => x.n).slice(0, 3);
      out.innerHTML = '<p><strong>Your best matches</strong></p><ul></ul><a class="more" href="#compare">See them in the comparison</a>';
      list.forEach(({ row, n }) => {
        const li = document.createElement('li'), a = document.createElement('a'), c = document.createElement('span');
        a.href = $('th a', row).getAttribute('href'); a.textContent = row.dataset.name; c.textContent = want.length === 1 ? '' : `${n} of ${want.length}`;
        li.append(a, c); $('ul', out).append(li);
      });
    };
    boxes.forEach(b => { b.checked = false; b.addEventListener('change', update); });
  }

  // Insights: self-check, checklist, the reports example and the freshness slider
  const check = $('.self-check');
  if (check) {
    const boxes = $$('input', check), out = $$('.check-out p', check);
    const update = () => {
      const n = boxes.filter(b => b.checked).length;
      out[0].textContent = n;
      out[1].textContent = !n ? 'Nothing ticked yet.' : n < 3 ? `of ${boxes.length} ticked. Start with the advice under your answer${n > 1 ? 's' : ''}.` : `of ${boxes.length} ticked. These problems often share one cause, so look at them together.`;
    };
    boxes.forEach(b => b.addEventListener('change', update));
    update();
  }
  const list = $('.check-list');
  if (list) {
    const boxes = $$('input', list), key = 'acclence-checklist';
    const update = () => {
      const on = boxes.filter(b => b.checked).map(b => b.value);
      $('.tool-say', list).textContent = on.length === boxes.length ? `All ${boxes.length} ready. You are well prepared for a first meeting.` : `${on.length} of ${boxes.length} ready`;
      $('.meter i', list).style.setProperty('--v', on.length / boxes.length);
      try { localStorage.setItem(key, on.join()); } catch { /* private mode: lasts for this page */ }
    };
    let saved = [];
    try { saved = (localStorage.getItem(key) || '').split(','); } catch { /* nothing saved */ }
    boxes.forEach(b => { b.checked = saved.includes(b.value); b.addEventListener('change', update); });
    $('.clear-list', list).addEventListener('click', () => { boxes.forEach(b => { b.checked = false; }); update(); });
    update();
  }
  const gap = $('.tool.gap');
  if (gap) {
    const boxes = $$('input', gap), low = Number(gap.dataset.base), high = low + boxes.reduce((t, b) => t + Number(b.value), 0);
    const update = () => {
      const left = boxes.reduce((t, b) => t + (b.checked ? 0 : Number(b.value)), 0);
      $('.sales-n', gap).textContent = num(low + left);
      $('.bar.sales', gap).style.setProperty('--v', (low + left) / high);
      gap.classList.toggle('even', !left);
      $('.tool-say', gap).textContent = left ? `The reports differ by ${left} orders. Tick a cause to remove it.` : 'Both reports now show the same number. No new dashboard was needed.';
    };
    boxes.forEach(b => { b.checked = false; b.addEventListener('change', update); });
  }
  const fresh = $('.tool.fresh');
  if (fresh) {
    const n = $('input', fresh), items = $$('li', fresh), names = $$('.ticks-row span', fresh);
    const update = () => { items.forEach((li, i) => li.classList.toggle('on', i === Number(n.value))); n.setAttribute('aria-valuetext', names[n.value].textContent); };
    n.addEventListener('input', update);
    n.value = 0;
    fill(n);
    update();
  }

  // Client logos: a second copy of the list makes the loop seamless
  const clients = $('.clients');
  if (clients) {
    const track = $('.track', clients), pause = $('.pause', clients), copy = $('ul', track).cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    $$('img', copy).forEach(i => { i.alt = ''; });
    const setTime = () => track.style.setProperty('--time', `${track.scrollWidth / 2 / 45}s`); // 45 pixels a second
    const apply = () => {
      clients.classList.toggle('moving', !calm.matches);
      pause.hidden = calm.matches;
      if (calm.matches) copy.remove(); else { track.append(copy); setTime(); }
    };
    pause.addEventListener('click', () => {
      pause.textContent = clients.classList.toggle('paused') ? 'Play' : 'Pause';
      pause.setAttribute('aria-label', `${pause.textContent} client logos`);
    });
    pause.setAttribute('aria-label', 'Pause client logos');
    calm.addEventListener('change', apply);
    addEventListener('load', apply);
    addEventListener('resize', () => { if (!calm.matches) setTime(); });
    apply();
  }

  // Contact form
  // Email: one sender for the contact form and the assistant. With a key it goes through the form service, otherwise it opens the visitor's email app
  const send = async ({ name, email, phone, topic, message, from, botcheck }, { endpoint, key, mail }) => {
    if (botcheck) return 'sent';
    const subject = `Website enquiry: ${topic}`;
    if (!endpoint) {
      const body = `${message}\n\n${name}\n${email}${phone ? '\n' + phone : ''}`;
      location.href = `mailto:${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return 'app';
    }
    const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: key, subject, from_name: 'Acclence website', name, email, phone: phone || 'Not given', topic, message, sent_from: from }) });
    const answer = await r.json().catch(() => ({}));
    if (!r.ok || answer.success === false) throw new Error(r.status);
    return 'sent';
  };
  window.acclence = { send };

  const form = $('#contact');
  if (form) {
    const topic = new URLSearchParams(location.search).get('topic');
    if (topic && [...form.topic.options].some(o => o.value === topic)) form.topic.value = topic;
    const status = $('.status', form), btn = $('button', form);
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const about = form.topic.selectedOptions[0].text;
      const { mail } = form.dataset;
      btn.disabled = true;
      status.textContent = 'Sending your message…';
      try {
        const how = await send({ ...d, topic: about, from: 'Contact form' }, form.dataset);
        if (how === 'sent') form.reset();
        status.textContent = how === 'sent' ? 'Message sent. We will reply by email.' : `Your email app should now show the message, ready to send. If nothing opened, write to ${mail}.`;
      } catch {
        status.textContent = `The message was not sent. Check your connection and try again, or write to ${mail}.`;
      }
      btn.disabled = false;
    });
  }
})();
