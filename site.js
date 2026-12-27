{
// Emails each request, with photos, to the business inbox. If it doesn't answer, the form writes a ready-to-send
// text or email instead.
const FORM_ENDPOINT = 'https://formsubmit.co/info@tampabayproflooring.com';
const FORM_ON = false; // true sends every request through FormSubmit. While false, only free-estimate.html?test does.
const PHONE = '+17272750409';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

// ---- Floor drawings: w and l are the piece size, c the colors, g the joint color
const FLOORS = {
  tile: { w: 92, l: 92, c: ['#e4e5df', '#d9dcd5', '#ebebe5', '#d3d8d2'], g: '#a3aeab' },
  lvp: { w: 50, l: 330, c: ['#b89f82', '#aa9174', '#c4ae92', '#b0997d'], g: '#83694f' },
  laminate: { w: 42, l: 270, c: ['#99938b', '#a8a29a', '#8b867f', '#a09a92'], g: '#66615b' },
  wood: { w: 32, l: 220, c: ['#a9622f', '#b87038', '#985427', '#c27d43'], g: '#6d3817' }
};
const rnd = s => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5; return x - Math.floor(x) };
const r1 = v => Math.round(v * 10) / 10, flat = (x, y) => r1(x) + ' ' + r1(y);
const persp = (x, y) => { const z = 1 - y / 900; return flat(600 + x / z, 250 + 150 / z) };
const piece = (m, tile, a, b, c, d, s, p, sw) => {
  let o = `<path d="M${p(a, c)}L${p(b, c)}L${p(b, d)}L${p(a, d)}z" fill="${m.c[Math.floor(rnd(s) * 4)]}" stroke="${m.g}" stroke-width="${tile ? sw * 2.4 : sw}"/>`;
  const w = b - a, h = d - c;
  if (tile) return o + `<path d="M${p(a + w * .1, c + h * rnd(s + 2))}L${p(a + w * .5, c + h * rnd(s + 3))}L${p(a + w * .9, c + h * rnd(s + 4))}" fill="none" stroke="#fff" stroke-width="${sw * 1.6}" opacity=".6"/>`;
  for (const k of [.25, .5, .78]) { const u = a + w * (k + (rnd(s + k) - .5) * .15); o += `<path d="M${p(u, c + h * rnd(s + k * 9) * .4)}L${p(u, d - h * rnd(s + k * 5) * .4)}" stroke="${m.g}" stroke-width="${sw * .8}" opacity=".3"/>` }
  return o;
};
const rows = (m, x0, x1, y0, y1, p, sw, offset) => {
  const tile = m.w === m.l; let o = '';
  for (let i = 0, x = x0; x < x1; i++, x += m.w)
    for (let j = 0, y = y0 - (tile ? (offset && i % 2 ? m.l / 2 : 0) : rnd(i + 1) * m.l); y < y1; j++, y += m.l) {
      const a = Math.max(y0, y), b = Math.min(y1, y + m.l);
      if (b > a) o += piece(m, tile, x, x + m.w, a, b, i * 31 + j * 7, p, sw);
    }
  return o;
};
const herring = (m, w) => {
  const n = 4, L = w * n; let o = '';
  for (let k = -14; k < 26; k++) for (let j = -5; j < 6; j++) {
    const x = k * w + j * L, y = k * w - j * L;
    if (x < -300 || x > 600 || y < -300 || y > 600) continue;
    o += piece({ ...m }, false, x, x + w, y, y + L, k * 13 + j * 5 + 90, flat, 1.2);
    o += `<g transform="translate(${x + w} ${y + w}) rotate(-90)">${piece(m, false, 0, w, 0, L, k * 17 + j * 3 + 40, flat, 1.2)}</g>`;
  }
  return `<g transform="rotate(45 200 160)">${o}</g>`;
};
$$('[data-sw]').forEach(e => {
  const [k, how] = e.dataset.sw.split(' '), m = FLOORS[k];
  const base = (q = m, off) => rows(q, -10, 410, -5, 330, flat, 1.3, off);
  e.innerHTML = how === 'offset' ? base(m, true) : how === 'wide' ? base({ ...m, w: m.w * 1.7, l: 360 })
    : how === 'diagonal' ? `<g transform="rotate(45 200 160)">${rows(m, -120, 520, -160, 480, flat, 1.3)}</g>`
    : how === 'herringbone' ? herring(m, 34) : base();
});
const paint = (e, k) => { e.innerHTML = rows(FLOORS[k], -644, 644, 0, 535, persp, 1) };
$$('[data-floor]').forEach(e => paint(e, e.dataset.floor));

// ---- Roomvo
// Its floating button would cover the Call, Text and Free estimate bar on phones, so there it is hidden and our own
// "See it in your room" buttons and the tab on the right edge open Roomvo. Roomvo marks its styles !important on the element itself, so a rule in
// site.css can't move or hide the button. It has to be set on the element, which is what this does.
const live = !document.querySelector('[data-page]');
const phone = matchMedia('(max-width:899px)');
let keepFloat = false; // turned on only if our own button fails to open Roomvo
const floats = () => $$('iframe').filter(f => /^Roomvo Assistant/.test(f.title) || /roomvo\.com\/assistant\//.test(f.src));
const tidy = () => {
  const f = floats();
  const want = phone.matches && !keepFloat ? 'none' : 'inline';
  f.forEach(e => { if (e.style.display !== want) e.style.setProperty('display', want, 'important') });
  if (f.length && window.roomvo?.startStandaloneVisualizer) $$('[data-try]').forEach(e => e.hidden = e.id === 'tab' && keepFloat);
};
if (live) {
  new MutationObserver(tidy).observe(document.body, { childList: true });
  phone.addEventListener('change', tidy);
  let n = 0;
  const wait = setInterval(() => { tidy(); if (++n > 60) clearInterval(wait) }, 500);
}
const opened = () => $$('#ffPopup,.roomvo-popup--show').some(e => e.getClientRects().length);
$$('[data-roomvo]').forEach(b => b.addEventListener('click', () => {
  if (!live) return (b.id === 'tab' ? b : b.parentNode).querySelector('span').textContent = b.id === 'tab' ? 'Live site only' : 'On your live site, this opens Roomvo so customers can try floors in a photo of their room.';
  try { Promise.resolve(window.roomvo.startStandaloneVisualizer('floor')).catch(() => {}) } catch { /* handled below */ }
  setTimeout(() => {
    if (opened()) return;
    keepFloat = true; tidy();
    window.roomvo?.loadAssistant?.();
  }, 4000);
}));

// ---- Menu
const menu = $('#menu'), nav = $('nav');
const setMenu = v => { nav.classList.toggle('open', v); menu.setAttribute('aria-expanded', v) };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));

// ---- Preview only: all pages live in one document and the address after # picks one
const pages = $$('[data-page]');
if (pages.length) {
  const go = first => {
    const want = location.hash.slice(1), k = pages.some(p => p.dataset.page === want) ? want : 'home';
    pages.forEach(p => p.hidden = p.dataset.page !== k);
    $('#tab').hidden = k === 'free-estimate';
    $$('nav a').forEach(a => a.getAttribute('href') === '#' + k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    setMenu(false);
    if (first !== true) scrollTo({ top: 0, behavior: 'instant' });
  };
  addEventListener('hashchange', go); go(true);
}

// ---- Estimate form
const form = $('#form');
if (form) {
  const done = $('#done'), shots = $('#photos'), v = i => $('#' + i).value.trim();
  shots.addEventListener('change', () => {
    $('#shots').replaceChildren(...[...shots.files].filter(f => f.type.startsWith('image/')).slice(0, 8).map(f => {
      const i = new Image(); i.src = URL.createObjectURL(f); i.alt = f.name; i.onload = () => URL.revokeObjectURL(i.src); return i }));
  });
  // On a phone the button opens a text message with the request already written, so there is no extra step.
  const direct = live && (FORM_ON || new URLSearchParams(location.search).has('test'));
  const quick = !direct && matchMedia('(pointer:coarse) and (max-width:899px)').matches;
  if (quick) { $('#send').textContent = 'Text my request'; $('#viamail').hidden = !$('#bymail') }
  if (direct) $('#via').hidden = false;
  // Large phone photos are made smaller, because FormSubmit takes 10 MB per request in all.
  const shrink = async f => {
    try {
      const m = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(m.width, m.height)), c = document.createElement('canvas');
      c.width = Math.round(m.width * k); c.height = Math.round(m.height * k);
      c.getContext('2d').drawImage(m, 0, 0, c.width, c.height);
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82));
      return b && b.size < f.size ? new File([b], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : f;
    } catch { return f }
  };
  // Posts to FormSubmit in a hidden frame, so the customer stays on this page. FormSubmit then sends the frame to
  // sent.html, which is how we know it worked. No answer in 45 seconds counts as a failure.
  const deliver = async () => {
    const f = document.createElement('form'), frame = document.createElement('iframe');
    frame.name = 'sending'; frame.hidden = true;
    Object.assign(f, { method: 'POST', action: FORM_ENDPOINT, enctype: 'multipart/form-data', target: 'sending', hidden: true });
    const put = (name, value) => { const i = document.createElement('input'); i.type = 'hidden'; i.name = name; i.value = value; f.append(i) };
    put('Name', v('fname')); put('Phone', v('fphone')); put('City', v('fcity')); put('Floor', form.elements.floor.value); put('Rough size', v('fsize') || 'Not given');
    put('_subject', `Free estimate request: ${v('fname')}, ${v('fcity')}`); put('_template', 'table'); put('_captcha', 'false'); put('_honey', v('website'));
    put('_next', new URL('sent.html', location.href).href);
    let room = 9.5e6, n = 0, left = 0;
    for (const p of [...shots.files].filter(x => x.type.startsWith('image/'))) {
      const s = await shrink(p);
      if (n === 8 || s.size > room) { left++; continue }
      room -= s.size;
      const i = document.createElement('input'), d = new DataTransfer();
      i.type = 'file'; i.name = 'photo' + ++n; d.items.add(s); i.files = d.files; f.append(i);
    }
    if (left) put('Photos left out', `${left} (too many or too large, ask the customer to text them)`);
    document.body.append(frame, f);
    const ok = await new Promise(r => {
      frame.addEventListener('load', () => { try { if (/\/sent\.html$/.test(frame.contentWindow.location.pathname)) r(true) } catch { /* still on FormSubmit */ } });
      setTimeout(r, 45000, false);
      f.submit();
    });
    f.remove(); frame.remove();
    return ok;
  };
  const reveal = () => { done.hidden = false; done.scrollIntoView({ block: 'nearest' }) };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const n = shots.files.length;
    if (direct) {
      const b = $('#send'), label = b.textContent;
      done.hidden = true; b.disabled = true; b.textContent = 'Sending…';
      const ok = await deliver();
      b.disabled = false; b.textContent = label;
      if (ok) { $('#ready').hidden = true; $('#thanks').hidden = false; form.reset(); $('#shots').replaceChildren(); return reveal() }
      $('#onemore').textContent = 'That didn’t go through. Please send it this way';
    }
    const msg = `Hi, I'd like a free flooring estimate.\nName: ${v('fname')}\nPhone: ${v('fphone')}\nCity: ${v('fcity')}\nFloor: ${form.elements.floor.value}${v('fsize') && '\nRough size: ' + v('fsize')}`;
    $('#msg').textContent = msg;
    $('#addp').hidden = !n; $('#addp').textContent = `Please add your ${n === 1 ? 'photo' : n + ' photos'} to the message before you send it.`;
    $('#bysms').href = `sms:${PHONE}?&body=${encodeURIComponent(msg)}`;
    const mail = $('#bymail');
    if (mail) mail.href = `mailto:${mail.dataset.to}?subject=${encodeURIComponent('Free estimate request')}&body=${encodeURIComponent(msg)}`;
    $('#thanks').hidden = true; $('#ready').hidden = false; reveal();
    if (quick) { $('#onemore').textContent = 'Now press send in your message'; (e.submitter?.id === 'viamail' ? mail : $('#bysms')).click() }
  });
  $('#copy').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText($('#msg').textContent); e.target.textContent = 'Copied' } catch { e.target.textContent = 'Select the text above to copy' }
  });
}
}
