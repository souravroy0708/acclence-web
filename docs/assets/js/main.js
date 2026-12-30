(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  $$('[data-year]').forEach(n => { n.textContent = new Date().getFullYear(); });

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

  // Project tabs. Without JavaScript every project is shown.
  const cases = $('.cases');
  if (cases) {
    const tabs = $$('[role=tab]', cases);
    const show = (tab, focus) => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    cases.classList.add('js');
    show(tabs[0]);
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
