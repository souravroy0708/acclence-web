// Website assistant: answers from the website's own content (assistant.json), suggests a platform, and passes a message to the team.
(() => {
  const src = document.currentScript.src, root = new URL('../../', src), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const store = { get: () => { try { return JSON.parse(sessionStorage.getItem('assistant')) || []; } catch { return []; } }, set: v => { try { sessionStorage.setItem('assistant', JSON.stringify(v.slice(-30))); } catch { /* private mode */ } } };
  const page = to => { const [slug, hash] = to.split('#'); return new URL(slug + '/' + (hash ? '#' + hash : ''), root).href; };
  let data, said = store.get(), box, log, field, lastQuestion = '', misses = 0;

  const open = el('button', 'ask-open');
  open.type = 'button';
  open.setAttribute('aria-expanded', 'false');
  open.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H10l-4.500 4v-4H4Z"/><path d="M8 9.500h8M8 12.500h5"/></svg><span>Ask us</span>';
  document.body.append(open);

  // ---- finding an answer ----
  const STOP = new Set('a an the is are was be do does did can could will would should i we you your our us my me it its to of in on for and or with from at by this that there have has had what which how who when why any some please tell want need like know about if as so not no get work'.split(' '));
  const stem = w => w.replace(/(ations?|ings?|ies|es|ed|s)$/, '');
  const words = t => (t.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => w.length > 1 && !STOP.has(w)).map(stem).filter(Boolean);
  const near = (a, b) => { // one typing mistake in a longer word
    if (a === b) return true;
    if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    let j = 0; while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++;
    const ra = a.length - i - j, rb = b.length - i - j;
    return ra <= 1 && rb <= 1 || ra === 2 && rb === 2 && a[i] === b[i + 1] && a[i + 1] === b[i];
  };
  const prepare = () => {
    const count = {};
    data.items.forEach(x => {
      x.title = new Set(words(x.q)); x.more = new Set(words(x.k)); x.body = new Set(words(x.a));
      new Set([...x.title, ...x.more, ...x.body]).forEach(w => { count[w] = (count[w] || 0) + 1; });
    });
    data.rare = w => Math.log(1 + data.items.length / (count[w] || 1));
  };
  const find = text => {
    const ask = [...new Set(words(text))];
    if (!ask.length) return [];
    const has = (set, w) => set.has(w) ? w : [...set].find(s => near(s, w));
    return data.items.map(x => {
      let score = 0, hit = 0;
      ask.forEach(w => {
        const t = has(x.title, w), k = has(x.more, w), b = has(x.body, w), best = t || k || b;
        if (!best) return;
        hit++;
        score += data.rare(best) * (t ? 3 : k ? 2.2 : 0.8);
      });
      return { x, score: score * (0.4 + 0.6 * hit / ask.length) };
    }).filter(r => r.score > 3.2).sort((a, b) => b.score - a.score);
  };

  // ---- the conversation ----
  const START = ['What does Acclence do?', 'Which platform suits us?', 'Can I see your work?', 'Talk to your team'];
  const show = ({ who, title, text, links = [], chips = [] }, quiet) => {
    const row = el('div', `ask-msg ${who}`);
    row.append(el('span', 'sr', who === 'me' ? 'You: ' : 'Assistant: '));
    if (title) row.append(el('strong', '', title));
    row.append(el('p', '', text));
    if (links.length) {
      const ul = el('ul', 'ask-links');
      links.forEach(([t, to]) => { const a = el('a', '', t); if (/^https?:/.test(to)) { a.href = to; a.target = '_blank'; a.rel = 'noopener'; } else a.href = page(to); const li = el('li'); li.append(a); ul.append(li); });
      row.append(ul);
    }
    log.append(row);
    if (chips.length) {
      const c = el('div', 'ask-chips');
      chips.forEach(t => { const b = el('button', '', t); b.type = 'button'; b.addEventListener('click', () => { c.remove(); hear(t); }); c.append(b); });
      log.append(c);
    }
    (who === 'me' || !quiet ? row : log.lastElementChild).scrollIntoView({ block: who === 'me' ? 'end' : 'nearest', behavior: calm.matches || quiet ? 'auto' : 'smooth' });
    log.scrollTop = Math.max(0, who === 'me' ? log.scrollHeight : row.offsetTop - 12);
  };
  const say = m => { const x = { who: 'bot', ...m }; said.push(x); store.set(said); show(x); };
  const hear = text => {
    log.querySelectorAll('.ask-chips').forEach(c => c.remove());
    const m = { who: 'me', text };
    said.push(m); store.set(said); show(m);
    setTimeout(() => reply(text), calm.matches ? 0 : 350);
  };
  const reply = text => {
    const t = text.toLowerCase().trim(), need = data.needs.find(n => n.need === text);
    if (need) return say({ text: need.links.length > 1 ? 'These platforms are a good place to start. We compare the options with you before you commit.' : `${need.links[0][0]} is a good place to start. We compare the options with you before you commit.`, links: [...need.links, ['Compare all nine platforms', 'solutions']], chips: ['Talk to your team', 'Another need'] });
    if (/^(hi|hello|hey|good (morning|afternoon|evening)|namaste)\b.{0,12}$/.test(t)) return say({ text: 'Hello. What would you like to know?', chips: START });
    if (/^(thanks?|thank you|ok(ay)?|great|perfect)\b.{0,14}$/.test(t)) return say({ text: 'You are welcome. Is there anything else?', chips: ['Talk to your team'] });
    if (/\b(are you|is this) (a |an )?(human|person|real|bot|robot|ai)\b/.test(t)) return say({ text: 'I am an automatic assistant. My answers come from this website. I can pass a message to our team, and a person will reply by email.', chips: ['Talk to your team'] });
    if (/^another need$/.test(t) || /(which|what|best|choose|recommend|suits?).*(platform|tool|ipaas)/.test(t)) return say({ text: 'What matters most to you?', chips: data.needs.map(n => n.need) });
    if (/^talk to your team$|^send .*(team|question)|\b(talk|speak|chat) (to|with)\b|\b(human|agent|call me|get in touch)\b/.test(t)) return ask();
    lastQuestion = text;
    if (/^who are you\b/.test(t)) return say({ text: data.items[0].a, links: data.items[0].links, chips: ['Talk to your team'] });
    const named = data.platforms.filter(p => t.includes(p.name.toLowerCase().split(' ')[0]) || p.slug === 'websphere' && /websphere|cast iron/.test(t));
    if (named.length > 1) {
      misses = 0;
      return say({ text: named.map(p => `${p.name}: ${p.a}`).join('\n\n'), links: [['Compare them in the table', 'solutions#compare'], ...named.map(p => [`About ${p.name}`, p.slug])], chips: ['Which platform suits us?', 'Talk to your team'] });
    }
    const exact = data.items.find(x => x.q.toLowerCase() === t) || (/\b(hiring|vacanc(y|ies)|jobs?|internships?)\b/.test(t) && data.items.find(x => x.q === 'Do you have open jobs?'));
    const found = find(text), [a, b, c] = exact ? [{ x: exact, score: 9 }, ...found.filter(r => r.x !== exact)] : found;
    if (!a) {
      misses++;
      return say({ text: misses > 1 ? 'I cannot answer that from this website either. Our team can. Shall I pass your question on?' : 'I do not have an answer to that on this website. You can ask it in other words, or send the question to our team.', chips: ['Send it to your team', 'What does Acclence do?'] });
    }
    misses = 0;
    say({ title: a.x.q.toLowerCase() === t ? '' : a.x.q, text: a.x.a, links: a.x.links, chips: [...[b, c].filter(r => r && r.score > a.score * 0.45 && r.x.q.length < 70).map(r => r.x.q), 'Talk to your team'] });
  };

  // ---- a message to the team ----
  const ask = () => {
    const other = [];
    if (data.whatsapp) other.push(['Chat on WhatsApp', `${data.whatsapp}?text=${encodeURIComponent('Hello Acclence, ' + (lastQuestion ? 'I have a question: ' + lastQuestion : 'I visited your website and would like to talk about a project.'))}`]);
    if (data.booking) other.push(['Book a meeting', data.booking]);
    say({ text: 'Leave your details and a person will reply by email.' + (data.whatsapp ? ' If you prefer, chat with us on WhatsApp.' : '') + (data.booking ? ' You can also choose a time for a meeting.' : ''), links: other });
    log.querySelector('.ask-form')?.remove();
    const f = el('form', 'ask-form');
    f.innerHTML = '<label>Full name<input name="name" autocomplete="name" required></label><label>Email address<input type="email" name="email" autocomplete="email" required></label>'
      + '<label>Message<textarea name="message" rows="3" required></textarea></label><input type="checkbox" name="botcheck" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn" type="submit">Send message</button><p class="status" role="status"></p>';
    f.message.value = lastQuestion;
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      const d = Object.fromEntries(new FormData(f)), btn = f.querySelector('button'), st = f.querySelector('.status');
      const asked = said.filter(m => m.who === 'me' && !/^(talk to your|send it)/i.test(m.text)).map(m => '- ' + m.text).slice(-8).join('\n');
      btn.disabled = true; st.textContent = 'Sending your message…';
      try {
        const how = await window.acclence.send({ ...d, message: d.message + (asked ? `\n\nQuestions asked in the website assistant:\n${asked}` : ''), topic: 'Website assistant', from: 'Website assistant, ' + location.pathname }, data);
        if (how === 'sent') { f.remove(); say({ text: 'Your message is sent. A person will reply by email.' }); field.focus(); return; }
        st.textContent = `Your email app should now show the message, ready to send. If nothing opened, write to ${data.mail}.`;
      } catch { st.textContent = `The message was not sent. Try again, or write to ${data.mail}.`; }
      btn.disabled = false;
    });
    log.append(f);
    log.scrollTop = log.scrollHeight;
    f.elements.name.focus({ preventScroll: true });
  };

  // ---- the window ----
  const build = () => {
    box = el('section', 'ask');
    box.id = 'assistant';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Ask Acclence');
    const head = el('div', 'ask-head'), t = el('div'), clear = el('button', 'ask-clear', 'Start again'), x = el('button', 'ask-close', 'Close');
    t.append(el('h2', '', 'Ask Acclence'), el('p', '', 'Automatic assistant. Answers come from this website.'));
    clear.type = x.type = 'button';
    head.append(t, clear, x);
    log = el('div', 'ask-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-label', 'Conversation'); log.tabIndex = 0;
    const form = el('form', 'ask-bar'), lab = el('label');
    field = el('input'); field.maxLength = 300; field.autocomplete = 'off'; field.placeholder = 'Type your question';
    lab.append(el('span', 'sr', 'Your question'), field);
    const go = el('button', 'btn', 'Ask'); go.type = 'submit';
    form.append(lab, go);
    form.addEventListener('submit', ev => { ev.preventDefault(); const v = field.value.trim(); if (!v) return; field.value = ''; hear(v); });
    box.append(head, log, form);
    document.body.append(box);
    x.addEventListener('click', close);
    clear.addEventListener('click', () => { said = []; store.set(said); log.replaceChildren(); lastQuestion = ''; misses = 0; hello(); field.focus(); });
    box.addEventListener('keydown', ev => { if (ev.key === 'Escape') close(); });
  };
  const hello = () => say({ text: 'Hello. Ask me about our services, platforms or projects, or choose a question.', chips: START });
  const close = () => { box.hidden = true; open.hidden = false; open.setAttribute('aria-expanded', 'false'); open.focus(); };
  open.addEventListener('click', async () => {
    open.disabled = true;
    try {
      if (!data) { const r = await fetch(new URL('assistant.json', src)); if (!r.ok) throw 0; data = await r.json(); prepare(); }
    } catch { open.disabled = false; location.href = page('contact-us'); return; }
    open.disabled = false;
    if (!box) {
      build();
      if (said.length) said.forEach((m, i) => show(i === said.length - 1 ? m : { ...m, chips: [] }, true)); else hello();
    }
    box.hidden = false;
    open.hidden = true;
    open.setAttribute('aria-expanded', 'true');
    if (matchMedia('(pointer:fine)').matches) field.focus(); else log.focus({ preventScroll: true });
  });
})();
