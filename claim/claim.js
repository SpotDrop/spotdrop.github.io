// Claim your Spot, free version (owner, 17 December 2026). spotdrop.github.io/claim/?p=<Place ID>, opened from the
// "Claim this Spot" line on a Spot page in the app, or from a link we send. The restaurant proves the email is theirs
// (on the website's own domain, or written on the website), signs in with a 6-digit code, fills in its page and sends
// it for approval. The owner approves every claim before it shows. Everything comes from what SpotDrop keeps (the
// `claim` edge function), never from Google. Every text goes in as text.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://nwfalmnlkmoxodhzhwgh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_U9_xPoBJii3tEXLCnH_MwQ_jhaXeFVn';
const API = SUPABASE_URL + '/functions/v1/claim';
const BUCKET = 'spotdrop-claim-photos';
const CONTACT = 'hello.spotdrop@gmail.com';
const MAX_PHOTOS = 10;
const TAGS = [['food', 'Food'], ['interior', 'Interior'], ['vibe', 'Vibe']];
// Monday first, as Google writes the week; `index` counts from Sunday, as opening periods do.
const DAYS = [['Monday', 1], ['Tuesday', 2], ['Wednesday', 3], ['Thursday', 4], ['Friday', 5], ['Saturday', 6], ['Sunday', 0]];

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, storageKey: 'spotdrop-claim' } });
const main = document.getElementById('content');
const place = new URLSearchParams(location.search).get('p') || '';
const state = { step: 0, spot: null, email: '', page: { photos: [] }, previews: {}, tick: false, sent: null };

// ---- small helpers
function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) if (child) node.append(child);
  return node;
}
const field = (label, input, note) => el('label', { class: 'field' }, el('span', { text: label }, note ? el('small', { text: ' · ' + note }) : null), input);
const input = (value, attrs) => el('input', { value: value ?? '', ...attrs });
const progress = n => el('div', { class: 'prog' }, [1, 2, 3, 4, 5].map(i => el('i', { class: i <= n ? 'on' : '' })));
const back = () => el('button', { class: 'backlink', text: '‹ Back', onclick: () => go(state.step - 1) });
function cta(label, onclick, enabled = true) {
  const button = el('button', { text: label, onclick, disabled: !enabled });
  return el('div', { class: 'cta' }, button);
}
function show(...nodes) { main.replaceChildren(...nodes.flat().filter(Boolean)); window.scrollTo(0, 0); }
function go(step) { state.step = step; render(); }
const page = () => state.page;
const name = () => page().name || state.spot?.name || 'your restaurant';

// ---- opening hours: one row per day, open and close times, or closed
const TIMES = Array.from({ length: 48 }, (_, i) => String(Math.floor(i / 2)).padStart(2, '0') + ':' + (i % 2 ? '30' : '00'));
const toMinutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
function hoursFromPeriods(periods) {
  const days = {};
  for (const [, index] of DAYS) days[index] = { closed: true, opens: '12:00', closes: '23:00' };
  for (const period of periods || []) {
    const day = Math.floor(period.opens / 1440) % 7;
    const at = minutes => TIMES[Math.round(((minutes % 1440) + 1440) % 1440 / 30) % 48];
    const opening = { opens: at(period.opens), closes: period.closes === undefined ? '23:30' : at(period.closes) };
    // A second opening (dinner after lunch) is kept and shown; it is edited in the app (owner, 27 December 2026).
    if (days[day].closed) days[day] = { closed: false, ...opening, more: [] };
    else days[day].more.push(opening);
  }
  return days;
}
function periodsAndText(days) {
  const periods = [], lines = [];
  for (const [label, index] of DAYS) {
    const day = days[index];
    if (day.closed) { lines.push(label + ': Closed'); continue; }
    const openings = [day, ...(day.more || [])];
    for (const opening of openings) {
      const opens = index * 1440 + toMinutes(opening.opens);
      let closes = index * 1440 + toMinutes(opening.closes);
      if (closes <= opens) closes += 1440; // closes after midnight
      periods.push({ opens, closes: closes % (7 * 1440) });
    }
    lines.push(label + ': ' + openings.map(opening => opening.opens + '–' + opening.closes).join(', '));
  }
  return { openingPeriods: periods, hours: lines.join('\n') };
}

// ---- pictures: resized in the browser, uploaded into the account's own folder
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = URL.createObjectURL(file);
  });
}
async function resized(file, max, type) {
  const image = await loadImage(file);
  const scale = Math.min(1, max / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return { canvas, blob: await new Promise(resolve => canvas.toBlob(resolve, type, 0.85)) };
}
// The logo's main colour: the most common clear colour, ignoring white, black, grey and see-through.
function logoColour(canvas) {
  const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
  const counts = new Map();
  for (let i = 0; i < data.length; i += 16) {
    const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
    if (a < 200 || Math.max(r, g, b) - Math.min(r, g, b) < 40) continue;
    const key = (r >> 4) + ',' + (g >> 4) + ',' + (b >> 4);
    const known = counts.get(key) || { n: 0, r: 0, g: 0, b: 0 };
    known.n++; known.r += r; known.g += g; known.b += b;
    counts.set(key, known);
  }
  const best = [...counts.values()].sort((a, b) => b.n - a.n)[0];
  if (!best) return '#F42E56';
  return '#' + [best.r, best.g, best.b].map(sum => Math.round(sum / best.n).toString(16).padStart(2, '0')).join('').toUpperCase();
}
async function upload(blob, extension) {
  const { data: { user } } = await supabase.auth.getUser();
  const path = `${place}/${user.id}/${[...crypto.getRandomValues(new Uint8Array(10))].map(byte => byte.toString(16).padStart(2, '0')).join('')}.${extension}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type, upsert: false });
  if (error) throw error;
  return path;
}
// The server cleans every logo (owner, 21 December 2026): see-through background, trimmed, one standard PNG. It answers
// { path } or { problem, message } for a logo that is too small, on a busy background or all white.
async function cleanLogo(path) {
  const { data: { session } } = await supabase.auth.getSession();
  const response = await fetch(API, { method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + session.access_token, apikey: SUPABASE_KEY },
    body: JSON.stringify({ action: 'logo', place, path }) }).catch(() => null);
  const answer = response?.ok ? await response.json().catch(() => ({})) : {};
  return answer.problem ? answer : { path: answer.path || path };
}
const publicUrl = path => supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

// ---- the steps
function welcome() {
  show(
    el('div', { style: 'padding-top:12px' }),
    el('h2', { text: 'Claim ' + state.spot.name }),
    el('p', { class: 'lead', text: `Run ${state.spot.name}'s page on SpotDrop, the app where friends share the places they love. It's free.` }),
    el('ul', { class: 'list' }, ['Your logo and colour', 'Your own photos', 'Correct hours and price', 'Your booking link']
      .map(text => el('li', { text }))),
    el('p', { class: 'note', text: 'About 5 minutes. No app needed.' }),
    state.spot.claimed ? el('p', { class: 'note', text: 'This Spot is already run by its restaurant. A new claim replaces it once approved.' }) : null,
    cta('Start', () => go(1)),
  );
}

function emailStep() {
  const box = input(state.email, { type: 'email', autocomplete: 'email', inputmode: 'email', placeholder: 'you@' + (state.spot.websiteDomain || 'restaurant.com') });
  const error = el('p', { class: 'error' });
  const button = cta('Send me a code', async () => {
    const email = box.value.trim().toLowerCase();
    error.textContent = '';
    button.firstChild.disabled = true;
    try {
      const check = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'check', place, email }) }).then(r => r.json());
      if (!check.ok) {
        const domain = state.spot.websiteDomain;
        error.textContent = {
          not_an_email: 'That doesn’t look like an email.',
          not_found: `Use an email on ${domain || 'your website'}, or one that’s written on your website.`,
          no_website: `We don’t know your website yet. Email ${CONTACT} and we’ll set you up.`,
          unreadable: `We couldn’t read your website. Use an email on ${domain || 'your website’s domain'}, or email ${CONTACT}.`,
          too_many: 'Too many tries. Try again in an hour.',
        }[check.reason] || 'Oops, that didn’t go through. Try again?';
        return;
      }
      const { error: sendError } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
      if (sendError) throw sendError;
      state.email = email;
      go(2);
    } catch {
      error.textContent = 'Oops, that didn’t go through. Try again?';
    } finally {
      button.firstChild.disabled = false;
    }
  });
  show(back(),
    el('h2', { text: 'Your email' }),
    el('p', { class: 'lead', text: `To check it's really you, use an email on ${state.spot.websiteDomain || 'your website'}, or one written on your website.` }),
    field('Email', box), error, button);
  box.focus();
}

function codeStep() {
  const box = input('', { inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 6, class: 'code' });
  const error = el('p', { class: 'error' });
  const verify = async () => {
    const { error: verifyError } = await supabase.auth.verifyOtp({ email: state.email, token: box.value.trim(), type: 'email' });
    if (verifyError) { error.textContent = 'That code didn’t work. Check it and try again.'; return; }
    go(3);
  };
  box.addEventListener('input', () => { if (box.value.trim().length === 6) verify(); });
  show(back(),
    el('h2', { text: 'Enter the code' }),
    el('p', { class: 'lead', text: 'Sent to ' + state.email }),
    field('6-digit code', box), error,
    el('p', { class: 'note' }, 'Didn’t get it? ', el('a', { href: '#', text: 'Send again', style: 'color:var(--berry);font-weight:600',
      onclick: event => { event.preventDefault(); supabase.auth.signInWithOtp({ email: state.email }); } })),
    cta('Next', verify));
  box.focus();
}

function basicsStep() {
  const p = page();
  const nameBox = input(p.name, {}), addressBox = input(p.address, {}), phoneBox = input(p.phone, { type: 'tel' });
  const cuisineBox = input(p.cuisine, { placeholder: 'Middle Eastern' });
  const days = state.days;
  const rows = DAYS.map(([label, index]) => {
    const day = days[index];
    const select = value => el('select', { onchange: event => { day[value] = event.target.value; } },
      TIMES.map(time => el('option', { value: time, text: time, selected: time === day[value] })));
    const opens = select('opens'), closes = select('closes');
    const closed = el('input', { type: 'checkbox', checked: day.closed, onchange: event => {
      day.closed = event.target.checked; opens.disabled = closes.disabled = day.closed; } });
    opens.disabled = closes.disabled = day.closed;
    return el('div', { class: 'day' }, el('b', { text: label.slice(0, 3) }), opens, el('span', { text: '–' }), closes,
      day.more?.length ? el('small', { text: '+ ' + day.more.map(opening => opening.opens + '–' + opening.closes).join(', ') }) : null,
      el('label', {}, closed, 'Closed'));
  });
  const priceLabel = el('b', { text: '' });
  const showPrice = value => { priceLabel.textContent = value >= 200 ? '£200+' : '£' + value; };
  const slider = input(p.pricePerHead ?? 30, { type: 'range', min: 10, max: 200, step: 5,
    oninput: event => showPrice(Number(event.target.value)) });
  showPrice(Number(slider.value));
  show(back(), progress(1),
    el('h2', { text: 'Is this right?' }),
    el('p', { class: 'sub', text: 'We filled in what SpotDrop knows. Tap anything to fix it.' }),
    field('Name', nameBox), field('Address', addressBox), field('Phone', phoneBox), field('Cuisine', cuisineBox),
    el('p', { class: 'sub', style: 'margin:12px 0 4px', text: 'Opening hours' }), el('div', { class: 'days' }, rows),
    el('div', { class: 'price' }, el('p', { class: 'sub', style: 'margin:12px 0 2px', text: 'Average price per head' }), priceLabel, slider,
      el('div', { class: 'scale' }, ['£10', '£50', '£100', '£150', '£200+'].map(text => el('span', { text })))),
    cta('Looks right', () => {
      if (!nameBox.value.trim()) { nameBox.focus(); return; }
      Object.assign(p, { name: nameBox.value.trim(), address: addressBox.value.trim(), phone: phoneBox.value.trim(),
        cuisine: cuisineBox.value.trim(), pricePerHead: Number(slider.value) }, periodsAndText(days));
      go(4);
    }));
}

function logoStep() {
  const p = page();
  const picker = el('input', { type: 'file', accept: 'image/*', style: 'display:none' });
  const box = el('div', { class: 'logo-box', onclick: () => picker.click() },
    p.logo ? el('img', { src: state.previews[p.logo] || publicUrl(p.logo), alt: '' }) : 'Tap to add your logo');
  const colour = el('input', { type: 'color', value: p.colour || '#F42E56' });
  const hex = input(p.colour || '#F42E56', { type: 'text', maxlength: 7 });
  const pill = el('div', { class: 'slim', text: '📅 Book a table' });
  const error = el('p', { class: 'error' });
  const setColour = value => {
    if (!/^#[0-9A-Fa-f]{6}$/.test(value)) return;
    p.colour = value.toUpperCase(); colour.value = p.colour; hex.value = p.colour;
    pill.style.color = pill.style.borderColor = p.colour;
  };
  colour.addEventListener('input', () => setColour(colour.value));
  hex.addEventListener('input', () => setColour(hex.value));
  setColour(p.colour || '#F42E56');
  const next = cta('Next', () => go(5), !!p.logo);
  // Removing the background is the default; the restaurant can keep its original.
  const keepBox = el('input', { type: 'checkbox' });
  keepBox.checked = !state.logoChoice || p.logo === state.logoChoice.clean;
  const keep = el('label', { class: 'note' }, keepBox, ' Remove background');
  keep.hidden = !state.logoChoice;
  keepBox.addEventListener('change', () => {
    p.logo = keepBox.checked ? state.logoChoice.clean : state.logoChoice.original;
    box.replaceChildren(el('img', { src: publicUrl(p.logo), alt: '' }));
  });
  picker.addEventListener('change', async () => {
    const file = picker.files[0];
    if (!file) return;
    error.textContent = '';
    box.textContent = 'Uploading…';
    try {
      const { canvas, blob } = await resized(file, 1600, 'image/png');
      const original = await upload(blob, 'png');
      const cleaned = await cleanLogo(original);
      if (cleaned.problem) {
        box.textContent = 'Tap to add your logo';
        error.textContent = cleaned.message;
        return;
      }
      p.logo = cleaned.path;
      state.logoChoice = cleaned.path === original ? null : { clean: cleaned.path, original };
      setColour(logoColour(canvas));
      box.replaceChildren(el('img', { src: publicUrl(p.logo), alt: '' }));
      keep.hidden = !state.logoChoice;
      keepBox.checked = true;
      next.firstChild.disabled = false;
    } catch {
      box.textContent = 'Tap to add your logo';
      error.textContent = 'Oops, your logo didn’t upload. Try again?';
    }
  });
  show(back(), progress(2),
    el('h2', { text: 'Your logo' }), el('p', { class: 'sub', text: 'It replaces your name at the top of your page. Use it on a white or plain background, at least 600 pixels wide. We remove the background.' }),
    box, picker, keep, error,
    el('h3', { text: 'Your colour', style: 'font-size:17px;font-weight:800;margin:20px 0 0' }),
    el('p', { class: 'sub', text: 'Taken from your logo. Change it if you like.' }),
    el('div', { class: 'swatches' }, colour, hex),
    el('p', { class: 'sub', text: 'Preview' }), pill, next);
}

function photosStep() {
  const p = page();
  const count = el('p', { class: 'note' });
  const next = cta('Next', () => go(6), p.photos.length > 0);
  const refresh = () => {
    count.textContent = p.photos.length + ' of ' + MAX_PHOTOS;
    next.firstChild.disabled = !p.photos.length || p.photos.some(photo => !photo.path);
    rows.forEach(row => row.draw());
  };
  const rows = TAGS.map(([tag, label]) => {
    const thumbs = el('div', { class: 'thumbs' });
    const picker = el('input', { type: 'file', accept: 'image/*', multiple: true, style: 'display:none' });
    const head = el('div', { class: 'h' }, el('span', { text: label }), el('span', { class: 'muted' }));
    const row = el('div', { class: 'tagrow' }, head, thumbs, picker);
    row.draw = () => {
      const mine = p.photos.filter(photo => photo.tag === tag);
      head.lastChild.textContent = String(mine.length);
      thumbs.replaceChildren(...mine.map(photo => el('div', { class: 't' + (photo.path ? '' : ' busy') },
        el('img', { src: photo.preview || publicUrl(photo.path), alt: '' }),
        el('button', { text: '✕', 'aria-label': 'Remove', onclick: () => { p.photos.splice(p.photos.indexOf(photo), 1); refresh(); } }))),
        p.photos.length < MAX_PHOTOS ? el('div', { class: 'add', text: '+', onclick: () => picker.click() }) : null);
    };
    picker.addEventListener('change', async () => {
      const files = [...picker.files].slice(0, MAX_PHOTOS - p.photos.length);
      picker.value = '';
      const added = files.map(file => ({ tag, file, preview: URL.createObjectURL(file) }));
      p.photos.push(...added);
      refresh();
      for (const photo of added) {
        try {
          const { blob } = await resized(photo.file, 1600, 'image/jpeg');
          photo.path = await upload(blob, 'jpg');
        } catch {
          p.photos.splice(p.photos.indexOf(photo), 1);
        }
        delete photo.file;
        refresh();
      }
    });
    return row;
  });
  refresh();
  show(back(), progress(3),
    el('h2', { text: 'Your photos' }), el('p', { class: 'sub', text: 'Up to 10. They replace the photos SpotDrop shows today.' }),
    rows, count, next);
}

function linksStep() {
  const p = page();
  const booking = input(p.booking, { type: 'url', placeholder: 'Paste your SevenRooms or OpenTable link' });
  const menu = input(p.menu, { type: 'url' });
  const instagram = input(p.instagram ? '@' + p.instagram : '', { placeholder: '@yourrestaurant' });
  const error = el('p', { class: 'error' });
  const link = value => { const text = value.trim(); return !text ? undefined : /^https?:\/\//i.test(text) ? text.replace(/^http:/i, 'https:') : 'https://' + text; };
  show(back(), progress(4),
    el('h2', { text: 'Your links' }), el('p', { class: 'sub', text: 'We found some already. Check them.' }),
    field('Book a table', booking), field('Menu', menu, state.spot.menu ? 'found on your website' : null),
    field('Instagram', instagram, state.spot.instagram ? 'found on your website' : null), error,
    cta('Next', () => {
      const handle = instagram.value.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '');
      if (handle && !/^[A-Za-z0-9._]{1,30}$/.test(handle)) { error.textContent = 'That Instagram name doesn’t look right.'; return; }
      Object.assign(p, { booking: link(booking.value), menu: link(menu.value), instagram: handle || undefined });
      go(7);
    }));
}

function previewStep() {
  const p = page();
  const status = (() => {
    const day = state.days[new Date().getDay()];
    return day.closed ? 'Closed today' : 'Today ' + day.opens + '–' + day.closes;
  })();
  const tick = el('input', { type: 'checkbox', checked: state.tick });
  const error = el('p', { class: 'error' });
  const send = cta('Send to SpotDrop for approval', async () => {
    error.textContent = '';
    send.firstChild.disabled = true;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const body = { name: p.name, address: p.address || undefined, phone: p.phone || undefined, cuisine: p.cuisine || undefined,
        hours: p.hours, openingPeriods: p.openingPeriods, pricePerHead: p.pricePerHead, booking: p.booking, menu: p.menu,
        instagram: p.instagram, logo: p.logo, colour: p.colour, photos: p.photos.map(photo => ({ path: photo.path, tag: photo.tag })),
        ...await postcodeLocation(p.address) };
      const response = await fetch(API, { method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + session.access_token, apikey: SUPABASE_KEY },
        body: JSON.stringify({ action: 'submit', place, page: body }) });
      const answer = await response.json();
      if (!response.ok) throw new Error(answer.error);
      state.sent = answer;
      go(8);
    } catch {
      error.textContent = 'Oops, your page didn’t send. Try again?';
      send.firstChild.disabled = !tick.checked;
    }
  }, state.tick);
  tick.addEventListener('change', () => { state.tick = tick.checked; send.firstChild.disabled = !tick.checked; });
  const colour = p.colour || '#F42E56';
  show(back(), progress(5),
    el('h2', { text: 'Check your page' }),
    el('div', { class: 'mini', style: 'margin-top:12px' },
      p.logo ? el('img', { src: state.previews[p.logo] || publicUrl(p.logo), alt: p.name, style: 'max-height:34px;max-width:70%' }) : el('b', { text: p.name }),
      el('div', { class: 'muted', style: 'font-size:13px;margin-top:6px', text: p.address }),
      el('div', { style: 'font-size:13px;margin-top:2px' }, el('span', { class: 'muted', text: status + ' · ~£' + p.pricePerHead + ' a head' })),
      el('div', { class: 'ph' }, p.photos.slice(0, 3).map(photo => el('img', { src: photo.preview || publicUrl(photo.path), alt: '' }))),
      p.booking ? el('div', { class: 'slim', style: `margin-top:10px;color:${colour};border-color:${colour}`, text: '📅 Book a table' }) : null),
    el('label', { class: 'tick' }, tick,
      el('span', {}, `I run ${p.name}, I can use these photos, and what SpotDrop users say about ${p.name} stays theirs. `,
        el('a', { href: '../terms/', target: '_blank', text: 'Terms', style: 'color:var(--berry);font-weight:600' }))),
    error, send);
}

function doneStep() {
  const wanted = state.sent?.wantToTry ?? 0;
  show(el('div', { class: 'done' },
    el('div', { class: 'big', text: '🎉' }),
    el('h2', { text: 'Thanks!', style: 'margin-top:10px' }),
    el('p', { class: 'lead', text: `We're checking ${name()}'s page. It goes live on SpotDrop within a day, and we'll email you when it does.` }),
    wanted > 0 ? el('div', { class: 'mini teaser' },
      el('b', { text: String(wanted), style: `color:${page().colour || 'var(--pink)'}` }),
      el('div', { text: (wanted === 1 ? 'person' : 'people') + ' on SpotDrop already want to try ' + name() })) : null));
}

function render() {
  [welcome, emailStep, codeStep, basicsStep, logoStep, photosStep, linksStep, previewStep, doneStep][state.step]();
}

async function start() {
  if (!/^[A-Za-z0-9_-]{1,255}$/.test(place)) { main.replaceChildren(el('p', { class: 'state', text: 'This link doesn’t work. Open the Spot in SpotDrop and tap Claim this Spot.' })); return; }
  const response = await fetch(API + '?p=' + encodeURIComponent(place)).catch(() => null);
  const spot = response && response.ok ? await response.json() : null;
  if (!spot) { main.replaceChildren(el('p', { class: 'state', text: 'We couldn’t find this Spot. Open it in SpotDrop and tap Claim this Spot.' })); return; }
  state.spot = spot;
  Object.assign(state.page, { name: spot.name, address: spot.address, phone: spot.phone, menu: spot.menu, instagram: spot.instagram,
    cuisine: (spot.subcategories || []).map(key => key.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase()))[0] });
  state.days = hoursFromPeriods(spot.openingPeriods);
  // Already signed in on this phone with an email that passed: straight to the form.
  const { data: { session } } = await supabase.auth.getSession();
  if (session) state.email = session.user.email;
  render();
}
start();

// Where the Spot is, from the postcode in its address (postcodes.io, free open UK data), so its pin in the app never
// needs Google (owner, 17 December 2026). Nothing when the address has no postcode or the lookup fails.
async function postcodeLocation(address) {
  const match = (address || '').toUpperCase().match(/\b([A-Z]{1,2}[0-9][A-Z0-9]?)\s*([0-9][A-Z]{2})\b/);
  if (!match) return {};
  try {
    const response = await fetch('https://api.postcodes.io/postcodes/' + encodeURIComponent(match[1] + match[2]));
    const { result } = await response.json();
    return typeof result?.latitude === 'number' ? { latitude: result.latitude, longitude: result.longitude } : {};
  } catch {
    return {};
  }
}
