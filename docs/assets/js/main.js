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
  const replay = el => { el.classList.remove('seen'); void el.offsetWidth; el.classList.add('seen'); };
  if ('IntersectionObserver' in window) {
    $$('.stats dl, .case dl, .story .case-top dl, .proofs ul').forEach(n => n.classList.add('figures'));
    $$('.why-photo, .photo, .collage').forEach(n => n.classList.add('uncover'));
    $$('.line, .inds li').forEach(n => n.classList.add('draw'));
    $$('.draw .icon :is(path, rect, circle)').forEach(n => n.setAttribute('pathLength', 1));
    const watch = (targets, options) => {
      const io = new IntersectionObserver(list => list.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('seen'); io.unobserve(en.target); }
      }), options);
      $$(targets).forEach(n => io.observe(n));
    };
    watch('.graph, .flow, .line, .process ol, .figures, .draw', { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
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

  // Diagrams: point at a box to see what it is connected to
  $$('.graph').forEach(svg => {
    const parts = $$('.g-edge, .g-label', svg), nodes = $$('.g-node', svg);
    const clear = () => { svg.classList.remove('focus'); $$('.on', svg).forEach(n => n.classList.remove('on')); };
    nodes.forEach(node => {
      const id = node.dataset.id, mine = parts.filter(p => p.dataset.a === id || p.dataset.b === id);
      if (!mine.length) return;
      node.addEventListener('pointerenter', () => {
        clear();
        svg.classList.add('focus');
        node.classList.add('on');
        mine.forEach(p => {
          p.classList.add('on');
          nodes.filter(n => n.dataset.id === p.dataset.a || n.dataset.id === p.dataset.b).forEach(n => n.classList.add('on'));
        });
      });
      node.addEventListener('pointerleave', clear);
    });
  });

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
  const form = $('#contact');
  if (form) {
    const topic = new URLSearchParams(location.search).get('topic');
    if (topic && [...form.topic.options].some(o => o.value === topic)) form.topic.value = topic;
    const status = $('.status', form), btn = $('button', form);
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const about = form.topic.selectedOptions[0].text;
      const { endpoint, mail } = form.dataset;
      if (!endpoint) {
        const body = `${d.message}\n\n${d.name}\n${d.email}${d.phone ? '\n' + d.phone : ''}`;
        location.href = `mailto:${mail}?subject=${encodeURIComponent('Website enquiry: ' + about)}&body=${encodeURIComponent(body)}`;
        status.textContent = `Your email app should now show the message, ready to send. If nothing opened, write to ${mail}.`;
        return;
      }
      btn.disabled = true;
      status.textContent = 'Sending your message…';
      try {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...d, topic: about }) });
        if (!r.ok) throw new Error(r.status);
        form.reset();
        status.textContent = 'Message sent. We will reply by email.';
      } catch {
        status.textContent = `The message was not sent. Check your connection and try again, or write to ${mail}.`;
      }
      btn.disabled = false;
    });
  }
})();
