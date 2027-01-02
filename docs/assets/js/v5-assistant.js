// Made by src/build_v5.py from assistant.js. Change that file instead.
// Website assistant: answers from the website's own content (assistant.json), suggests a platform, and passes a message to the team.
(() => {
  const src = document.currentScript.src, root = new URL('../../', src), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const store = { get: () => { try { return JSON.parse(sessionStorage.getItem('assistant')) || []; } catch { return []; } }, set: v => { try { sessionStorage.setItem('assistant', JSON.stringify(v.slice(-30))); } catch { /* private mode */ } } };
  const page = to => { const [slug, hash] = to.split('#'); return new URL('v5_' + slug + '/' + (hash ? '#' + hash : ''), root).href; };
  let data, said = store.get(), box, log, field, lastQuestion = '', topic = '';

  const open = el('button', 'ask-open');
  open.type = 'button';
  open.setAttribute('aria-expanded', 'false');
  open.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H10l-4.500 4v-4H4Z"/><path d="M8 9.500h8M8 12.500h5"/></svg><span>Ask us</span>';
  document.body.append(open);

  // ---- finding an answer ----
  const STOP = new Set('a an the is are was be do does did can could will would should i we you your our us my me it its to of in on for and or with from at by this that there have has had what which how who when why any some please tell want need like know about if as so not no get work am im ive id hi hello there here just also then than really very much more most good great looking look trying try wondering wonder wanna gonna might may shall should help helps use using used give show explain describe say between into over through within such etc thing things something anything someone question ask sure kind type types way ways dont doesnt cant isnt wont didnt couldnt possible our ours lot lots bit new acclence reduce improve increase avoid prevent handle handles solve deal suggest recommend small large able up speed faster stand stands night day always never too many much currently already still even every each all both only'.split(' '));
  // other words for the same thing
  const SAME = { manual: 'typed', manually: 'typed', retype: 'typed', retyping: 'typed', typing: 'typed', copying: 'typed', nonprofit: 'profit', nonprofits: 'profit', ngo: 'profit', charity: 'profit', hotel: 'hospitality', hotels: 'hospitality', restaurant: 'hospitality', restaurants: 'hospitality', cafe: 'hospitality', shipping: 'logistics', freight: 'logistics', transport: 'logistics', shop: 'retail', store: 'retail', ecommerce: 'retail', server: 'premise', servers: 'premise', onprem: 'premise', retailer: 'retail', manufacturer: 'manufacturing', factory: 'manufacturing', match: 'different', matching: 'different', agree: 'different', price: 'cost', pricing: 'cost', fees: 'cost', fee: 'cost', expensive: 'cost', cheap: 'cost', rates: 'cost', sync: 'connect', synchronize: 'connect', synchronise: 'connect', link: 'connect', join: 'connect', combine: 'connect', hook: 'connect', integrate: 'connect', tableau: 'dashboard', looker: 'dashboard', powerbi: 'dashboard', qlik: 'dashboard', excel: 'spreadsheet', spreadsheets: 'spreadsheet', csv: 'file', staffing: 'staff', freelancers: 'contractor', freelancer: 'contractor', outsourcing: 'staff', outsource: 'staff', hire: 'recruit', vacancies: 'job', position: 'job', positions: 'job', mail: 'email', whatsapp: 'contact', headquarter: 'office', headquarters: 'office', branch: 'office', customers: 'client', customer: 'client', clients: 'client', legacy: 'old', outdated: 'old', ancient: 'old', realtime: 'real', instant: 'real', nightly: 'batch', mismatch: 'different', mismatching: 'different', wrong: 'different', inconsistent: 'different', sfdc: 'salesforce', datawarehouse: 'warehouse', dwh: 'warehouse', automate: 'automation', automated: 'automation', bots: 'robot', bot: 'robot', duplicates: 'duplicate', timeline: 'long', duration: 'long' };
  Object.setPrototypeOf(SAME, null);
  const stem = w => w.replace(/(ations?|ings?|ies|es|ed|ers?|s|e)$/, '');
  const words = t => (t.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => w.length > 1 && !STOP.has(w)).map(w => SAME[w] || w).map(stem).filter(Boolean);
  const near = (a, b) => { // one typing mistake in a longer word
    if (a === b) return true;
    if (a[0] !== b[0] || Math.min(a.length, b.length) < 6 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    let j = 0; while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++;
    const ra = a.length - i - j, rb = b.length - i - j;
    return ra + rb === 1 || ra === 1 && rb === 1 && a.length > 8 || ra === 2 && rb === 2 && a[i] === b[i + 1] && a[i + 1] === b[i];
  };
  const raw = t => (t.toLowerCase().match(/[a-z0-9]+/g) || []);
  const vocabulary = new Set();
  const repair = text => raw(text).map(w => { // correct one typing mistake, using the words on this website
    if (w.length < 6 || vocabulary.has(w) || STOP.has(w) || SAME[w] || data.known(stem(w))) return w;
    return [...vocabulary].find(v => near(v, w)) || w;
  }).join(' ');
  const prepare = () => {
    const count = Object.create(null);
    data.items.forEach(x => {
      raw(`${x.q} ${x.k} ${x.a}`).forEach(w => vocabulary.add(w));
      x.title = new Set(words(x.q)); x.more = new Set(words(x.k)); x.body = new Set(words(x.a)); x.only = x.n && new Set(words(x.n)); x.page = x.links[0] && x.links[0][1];
      new Set([...x.title, ...x.more, ...x.body]).forEach(w => { count[w] = (count[w] || 0) + 1; });
    });
    data.known = w => !!count[w];
    data.rare = w => Math.log(1 + data.items.length / (count[w] || 1));
  };
  const find = (text, slug) => {
    text = repair(text);
    const ask = [...new Set(words(text))];
    if (!ask.length) return [];
    find.strange = (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => w.length > 2 && !STOP.has(w) && !data.known(stem(SAME[w] || w)));
    const has = (set, w) => set.has(w) ? w : '';
    return data.items.map(x => {
      let score = 0, hit = 0;
      ask.forEach(w => {
        const t = has(x.title, w), k = has(x.more, w), b = has(x.body, w), best = t || k || b;
        if (!best) return;
        hit++;
        score += data.rare(best) * (t ? 3 : k ? 2.2 : 0.8);
      });
      return { x, hit: hit / ask.length, score: score * (0.3 + 0.7 * hit / ask.length) * (x.d ? hit === ask.length ? 0.95 : 0.72 : 1)
        * (x.only && !ask.some(w => x.only.has(w)) ? 0.3 : 1) * (!slug ? 1 : x.page === slug ? 1.7 : data.platforms.some(p => p.slug === x.page) ? 0.3 : 1) };
    }).filter(r => r.score > 3.2).sort((a, b) => b.score - a.score);
  };

  // ---- the conversation ----
  const START = ['What does Acclence do?', 'Which platform suits us?', 'Can I see your work?', 'Talk to your team'];
  const clock = at => new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const day = at => { const d = new Date(at), n = new Date(); return d.toDateString() === n.toDateString() ? 'Today' : d.toLocaleDateString([], { day: 'numeric', month: 'long' }); };
  let lastDay = '';
  const show = ({ who, title, text, at = Date.now(), links = [], chips = [] }, quiet) => {
    if (day(at) !== lastDay) { lastDay = day(at); log.append(el('p', 'ask-day', lastDay)); }
    const row = el('div', `ask-msg ${who}${quiet ? ' old' : ''}`), time = el('time', '', clock(at));
    time.dateTime = new Date(at).toISOString();
    row.append(el('span', 'sr', who === 'me' ? 'You: ' : 'Assistant: '));
    if (title) row.append(el('strong', '', title));
    const words = el('p', '', text);
    words.append(time);
    row.append(words);
    if (links.length) {
      const ul = el('ul', 'ask-links');
      links.forEach(([t, to]) => {
        const a = el('a', '', t), li = el('li');
        if (/^https?:/.test(to)) { a.href = to; a.target = '_blank'; a.rel = 'noopener'; } else a.href = page(to);
        if (/wa\.me/.test(to)) a.className = 'wa';
        li.append(a); ul.append(li);
      });
      row.append(ul);
    }
    log.append(row);
    if (chips.length) {
      const c = el('div', 'ask-chips');
      chips.forEach((t, i) => { const b = el('button', '', t); b.type = 'button'; b.style.setProperty('--i', i); b.addEventListener('click', () => { c.remove(); hear(t); }); c.append(b); });
      log.append(c);
    }
    log.scrollTo({ top: Math.max(0, who === 'me' ? log.scrollHeight : row.offsetTop - 64), behavior: quiet || calm.matches ? 'auto' : 'smooth' });
  };
  const typing = on => {
    log.querySelector('.ask-typing')?.remove();
    if (!on) return;
    const n = el('div', 'ask-msg bot ask-typing');
    n.setAttribute('aria-hidden', 'true');
    n.append(el('i'), el('i'), el('i'));
    log.append(n);
    log.scrollTop = log.scrollHeight;
  };
  const say = m => { typing(false); const x = { who: 'bot', at: Date.now(), ...m }; said.push(x); store.set(said); show(x); };
  const hear = text => {
    box.classList.remove('small');
    log.querySelectorAll('.ask-chips').forEach(c => c.remove());
    const m = { who: 'me', at: Date.now(), text };
    said.push(m); store.set(said); show(m);
    if (calm.matches) { setTimeout(() => reply(text), 0); return; }
    setTimeout(() => typing(true), 250);
    setTimeout(() => reply(text), 950);
  };
  const reply = text => {
    const t = text.toLowerCase().trim(), need = data.needs.find(n => n.need === text);
    if (need) return say({ text: need.links.length > 1 ? 'These platforms are a good place to start. We compare the options with you before you commit.' : `${need.links[0][0]} is a good place to start. We compare the options with you before you commit.`, links: [...need.links, ['Compare all nine platforms', 'solutions']], chips: ['Talk to your team', 'Another need'] });
    if (/^(hi|hello|hey|good (morning|afternoon|evening)|namaste)\b.{0,12}$/.test(t)) return say({ text: 'Hello. What would you like to know?', chips: START });
    if (/^(thanks?|thank you|ok(ay)?|great|perfect)\b.{0,14}$/.test(t)) return say({ text: 'You are welcome. Is there anything else?', chips: ['Talk to your team'] });
    if (/\b(are you|is this) (a |an )?(human|person|real|bot|robot|ai)\b/.test(t)) return say({ text: 'I am an automatic assistant. My answers come from this website. I can pass a message to our team, and a person will reply by email.', chips: ['Talk to your team'] });
    if (/^another need$/.test(t) || /(which|best|choose|recommend|suits?|suitable|right).*(platform|tool|ipaas)/.test(t)) return say({ text: 'What matters most to you?', chips: data.needs.map(n => n.need) });
    if (/^talk to your team$|^send (it|my|the|this|a) |\b(talk|speak|chat|connect me) (to|with) (you|your|a|an|the|us|some|sales|team|human|person|real)|\b(human|agent|call me|get in touch)\b/.test(t)) return ask();
    if (/^that is not what i meant$|^(no|nope|wrong|not helpful)\b.{0,20}$/.test(t)) return stuck('');
    if (/^what can you (help|do)|^help$|^menu$/.test(t)) return say({ text: 'I can tell you about our services, nine integration platforms, three projects, our guides, offices and careers. I can also suggest a platform or pass a message to our team.', chips: ['What does Acclence do?', 'Which platform suits us?', 'Can I see your work?', 'How much does a project cost?', 'Where are your offices?', 'Talk to your team'] });
    if (/^(bye|goodbye|see you)\b/.test(t)) return say({ text: 'Goodbye, and thank you for visiting.', chips: [] });
    // two questions in one message get two answers
    const parts = text.split(/\?\s+/).map(p => p.trim()).filter(p => words(p).length);
    if (parts.length > 1) { parts.slice(0, 2).forEach(reply); return; }
    lastQuestion = text;
    if (/^who are you\b/.test(t)) return say({ text: data.items[0].a, links: data.items[0].links, chips: ['Talk to your team'] });
    const named = data.platforms.filter(p => t.includes(p.name.toLowerCase().split(' ')[0]) || p.slug === 'websphere' && /websphere|cast iron/.test(t));
    if (named.length > 1) {
      return say({ text: named.map(p => `${p.name}: ${p.a}`).join('\n\n'), links: [['Compare them in the table', 'solutions#compare'], ...named.map(p => [`About ${p.name}`, p.slug])], chips: ['Which platform suits us?', 'Talk to your team'] });
    }
    // a follow-up such as "does it need coding?" is about the last platform or service
    const topics = [...data.platforms, ...data.services], now = topics.find(p => t.includes(p.name.toLowerCase().split(' ')[0]));
    if (now) topic = now.name;
    const follow = !now && topic && /\b(it|its|this one|that one|this platform|that platform)\b/.test(t);
    const exact = data.items.find(x => x.q.toLowerCase() === t) || (/\bwhy\b.*\b(you|acclence)\b/.test(t) && data.items.find(x => x.q.startsWith('Why should we'))) || (/\b(hiring|vacanc(y|ies)|jobs?|internships?)\b/.test(t) && data.items.find(x => x.q === 'Do you have open jobs?'));
    let about = now, found = find(text, now && now.slug);
    const strange = find.strange || [];
    if (follow && !strange.length) { // use the last topic when its own page answers at least as well
      const last = topics.find(p => p.name === topic), own = find(text, last.slug).filter(r => r.x.page === last.slug && r.hit > 0.5);
      if (own[0] && (!found[0] || own[0].score >= found[0].score * 0.6)) { found = own; about = last; }
    }
    if (exact) found = [{ x: exact, score: 99, hit: 1 }, ...found.filter(r => r.x !== exact)];
    const [a, ...rest] = found;
    const named2 = strange.length && !exact ? strange.slice(0, 2).join(' ') : '';
    if (!a || a.score < (named2 ? 8 : 3.4) || a.hit < 0.34) {
      const known = about && data.platforms.find(p => p.slug === about.slug);
      if (!known) return stuck(named2);
      return say({ text: `I do not have a specific answer to that. In short, ${known.name}: ${known.a} Our team can tell you if it fits your case.`, links: [[`About ${known.name}`, known.slug], ['Contact us', 'contact-us']], chips: ['Send my question to the team', 'Which platform suits us?'] });
    }
    const more = rest.filter(r => r.score > a.score * 0.5 && r.x.q.length < 64 && r.x.q !== a.x.q).slice(0, 2).map(r => r.x.q);
    const unsure = named2 || (!exact && a.hit < 0.6);
    say({
      title: a.x.q.toLowerCase() === t ? '' : a.x.q,
      text: (named2 ? `I could not find “${named2}” on this website. This is the closest answer I have. ` : '') + a.x.a,
      links: a.x.links, chips: [...more, unsure ? 'That is not what I meant' : 'Talk to your team'],
    });
  };
  // No answer: say so, and offer every way to reach a person
  const stuck = word => say({
    text: `${word ? `I could not find “${word}” on this website` : 'I do not have an answer to that'}, and I do not want to guess. Our team can answer it. Send them your question${data.whatsapp ? ', chat on WhatsApp' : ''} or use the contact page.`,
    links: [...(data.whatsapp ? [['Chat on WhatsApp', wa()]] : []), ['Contact us', 'contact-us']], chips: ['Send my question to the team', 'What can you help with?'],
  });
  const wa = () => `${data.whatsapp}?text=${encodeURIComponent('Hello Acclence, ' + (lastQuestion ? 'I have a question: ' + lastQuestion : 'I visited your website and would like to talk about a project.'))}`;

  // ---- a message to the team ----
  const ask = () => {
    const other = [];
    if (data.whatsapp) other.push(['Chat on WhatsApp', wa()]);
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
      const asked = said.filter(m => m.who === 'me' && !/^(talk to your|send (it|my)|that is not what|another need|what can you help)/i.test(m.text)).map(m => '- ' + m.text).slice(-8).join('\n');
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
    const icon = (n, d, label) => { n.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`; n.setAttribute('aria-label', label); n.title = label; return n; };
    const head = el('div', 'ask-head'), t = el('div'), face = el('img', 'ask-face');
    const clear = icon(el('button', 'ask-clear'), '<path d="M5 12a7 7 0 1 0 2.300-5.200"/><path d="M4.500 4v4h4"/>', 'Start again');
    const x = icon(el('button', 'ask-close'), '<path d="m5 9 7 7 7-7"/>', 'Minimize');
    face.src = new URL('assets/img/favicon-192.png', root); face.alt = ''; face.width = face.height = 44;
    t.append(el('h2', '', 'Ask Acclence'), el('p', '', 'Automatic assistant'));
    clear.type = x.type = 'button';
    head.append(face, t, clear, x);
    log = el('div', 'ask-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-label', 'Conversation'); log.tabIndex = 0;
    const form = el('form', 'ask-bar'), lab = el('label');
    field = el('input'); field.maxLength = 300; field.autocomplete = 'off'; field.placeholder = 'Type a message';
    lab.append(el('span', 'sr', 'Your question'), field);
    const go = icon(el('button', 'ask-send'), '<path d="M4 12 20 4.500 14.500 20l-3-6.500Z"/><path d="M11.500 13.500 20 4.500"/>', 'Send'); go.type = 'submit';
    form.append(lab, go);
    // grow only when someone starts to use it, never while they press Minimize
    field.addEventListener('focus', () => box.classList.remove('small'));
    form.addEventListener('submit', ev => { ev.preventDefault(); const v = field.value.trim(); if (!v) return; field.value = ''; hear(v); });
    box.append(head, log, form);
    document.body.append(box);
    x.addEventListener('click', close);
    clear.addEventListener('click', () => { said = []; store.set(said); log.replaceChildren(); lastDay = ''; lastQuestion = ''; topic = ''; hello(); field.focus(); });
    box.addEventListener('keydown', ev => { if (ev.key === 'Escape') close(); });
  };
  const hello = () => say({ text: 'Hello, welcome to Acclence. Ask me anything about our services, platforms or projects, or choose a question.', chips: START });
  const keep = v => { try { sessionStorage.setItem('assistant-open', v); } catch { /* private mode */ } };
  const close = () => { keep('no'); box.hidden = true; open.hidden = false; open.setAttribute('aria-expanded', 'false'); open.focus(); };
  const start = async byItself => {
    if (!data) {
      const r = await fetch(new URL('assistant.json', src));
      if (!r.ok) throw new Error(r.status);
      data = await r.json();
      prepare();
    }
    if (!box) {
      build();
      if (said.length) said.forEach((m, i) => show(i === said.length - 1 ? m : { ...m, chips: [] }, true)); else hello();
    }
    box.classList.toggle('small', byItself);
    box.hidden = false;
    open.hidden = true;
    open.setAttribute('aria-expanded', 'true');
    log.scrollTop = said.length > 1 ? log.scrollHeight : 0;
    if (byItself) return; // never take the keyboard away from someone who is reading
    keep('yes');
    if (matchMedia('(pointer:fine)').matches) field.focus(); else log.focus({ preventScroll: true });
  };
  open.addEventListener('click', async () => {
    open.disabled = true;
    try { await start(false); } catch (err) { console.warn('Assistant:', err); location.href = page('contact-us'); }
    open.disabled = false;
  });

  // Opens by itself, in a small size, until the visitor minimizes it. On a phone only on the first page of a visit, and never over the contact form
  let choice = null;
  try { choice = sessionStorage.getItem('assistant-open'); } catch { /* private mode */ }
  const phone = matchMedia('(max-width:700px)').matches;
  if (choice !== 'no' && !/\/v5_contact-us\/$/.test(location.pathname) && !(phone && choice)) {
    const open = () => { if (!box) { start(true).catch(() => {}); if (phone) keep('seen'); } };
    const auto = () => { const tour = document.querySelector('.tour.flying'); if (!tour) return setTimeout(open, 1500); const eye = new IntersectionObserver(([en]) => { if (!en.isIntersecting && en.boundingClientRect.top < 0) { eye.disconnect(); setTimeout(open, 700); } }); eye.observe(tour); };
    if (document.readyState === 'complete') auto(); else addEventListener('load', auto);
  }
})();
