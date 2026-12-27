// Shared by website/spot/, website/plan/ and website/invite/: loads what a share link shows from the share-page edge function
// and draws it like the app (owner, 7 December 2026). View only: voting or saving needs the app. Every text goes
// in as text. The page never asks Google for anything; everything comes from what SpotDrop keeps.
var SHARE_API = 'https://nwfalmnlkmoxodhzhwgh.supabase.co/functions/v1/share-page';
// Where "Get SpotDrop" goes: the App Store page.
var GET_APP_URL = 'https://apps.apple.com/app/id6835116579';
// Category colours and names, as in src/SpotCard.tsx.
var CATEGORIES = {
  restaurant: { label: 'Restaurant', color: '#197e81', tint: '#d7f1ee' },
  coffee: { label: 'Café & bakery', color: '#a3540a', tint: '#ffead1' },
  bakery: { label: 'Café & bakery', color: '#a3540a', tint: '#ffead1' },
  pub: { label: 'Pub', color: '#6f3d58', tint: '#f2e4ed' },
  bar: { label: 'Bar', color: '#8c3971', tint: '#fae1f1' },
  dessert: { label: 'Dessert', color: '#6344a5', tint: '#ece3ff' },
};
// As in src/subcategories.ts.
var SUBCATEGORIES = {
  italian: 'Italian', japanese: 'Japanese', chinese: 'Chinese', taiwanese: 'Taiwanese', korean: 'Korean',
  thai: 'Thai', vietnamese: 'Vietnamese', indian: 'Indian', lebanese: 'Lebanese', persian: 'Persian',
  turkish: 'Turkish', middle_eastern: 'Middle Eastern', greek: 'Greek', spanish: 'Spanish', french: 'French',
  british: 'British', austrian: 'Austrian', eastern_european: 'Eastern European', mexican: 'Mexican',
  american: 'American', burgers: 'Burgers', steakhouse: 'Steakhouse', seafood: 'Seafood',
  cocktail_bar: 'Cocktail bar', wine_bar: 'Wine bar', speakeasy: 'Speakeasy', rooftop: 'Rooftop', craft_beer: 'Craft beer',
  gastropub: 'Gastropub', sunday_roast: 'Sunday roast', beer_garden: 'Beer garden', sports_pub: 'Sports pub',
  specialty_coffee: 'Specialty coffee', tea_room: 'Tea room', juice_bar: 'Juice bar',
  bagels: 'Bagels', cakes: 'Cakes', pastries: 'Pastries', bread: 'Bread', doughnuts: 'Doughnuts',
  ice_cream: 'Ice cream', frozen_yogurt: 'Frozen yogurt', chocolate: 'Chocolate', patisserie: 'Patisserie',
};
var MOODS = {
  date_night: ['Date night', 'heart'], groups: ['Groups', 'people'], lively: ['Lively', 'music'],
  brunch: ['Brunch', 'sun'], lunch: ['Lunch', 'bowl'], dinner: ['Dinner', 'dish'], drinks: ['Drinks', 'glass'],
  sharing_plates: ['Sharing plates', 'plates'],
};

// Line icons (outlines, 24 x 24).
var ICONS = {
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  menu: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  directions: '<path d="M3 11l19-9-9 19-2-8z"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" fill="currentColor"/>',
  sun: '<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="18" cy="16" r="3" fill="currentColor"/>',
  bowl: '<path d="M2 11h20a10 8 0 0 1-6 7.5V21H8v-2.5A10 8 0 0 1 2 11z" fill="currentColor"/><path d="M13 8l4-6"/>',
  dish: '<path d="M3 16a9 9 0 0 1 18 0z" fill="currentColor"/><path d="M2 20h20M12 4v3"/>',
  glass: '<path d="M8 22h8M12 15v7M7 2h10l1 7a6 6 0 0 1-12 0z"/>',
  plates: '<circle cx="12" cy="8" r="5.5"/><circle cx="8" cy="15" r="5.5"/><circle cx="16" cy="15" r="5.5"/>',
  people: '<circle cx="9" cy="7" r="4" fill="currentColor"/><path d="M1 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2" fill="currentColor"/><path d="M16 3.1a4 4 0 0 1 0 7.8M23 21v-2a4 4 0 0 0-3-3.9"/>',
};

function icon(name) {
  var span = document.createElement('span');
  span.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
    + ICONS[name] + '</svg>';
  return span.firstChild;
}

function el(tag, attrs) {
  var node = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (key) {
    if (key === 'text') node.textContent = attrs[key];
    else if (key === 'class') node.className = attrs[key];
    else node.setAttribute(key, attrs[key]);
  });
  for (var i = 2; i < arguments.length; i++) if (arguments[i]) node.append(arguments[i]);
  return node;
}

function code() { return new URLSearchParams(location.search).get('c') || ''; }

// Most photos are kept as HEIC, which only Apple's browsers show. Elsewhere heic/worker.js decodes them in the
// background. A photo that can't be shown is taken away, never left as an empty box (owner, 23 December 2026).
var appleBrowser = /Apple/.test(navigator.vendor || '');
var heicWorker, heicJobs = {}, heicCount = 0;
function startHeic() {
  if (heicWorker) return;
  heicWorker = new Worker('../heic/worker.js');
  heicWorker.onmessage = function (event) {
    var job = heicJobs[event.data.id];
    delete heicJobs[event.data.id];
    if (event.data.pixels) job.resolve(event.data); else job.reject(new Error('heic'));
  };
  heicWorker.onerror = function () { Object.keys(heicJobs).forEach(function (id) { heicJobs[id].reject(new Error('heic')); }); heicJobs = {}; };
}
function heicPixels(bytes) {
  return new Promise(function (resolve, reject) {
    startHeic();
    heicCount += 1;
    heicJobs[heicCount] = { resolve: resolve, reject: reject };
    heicWorker.postMessage({ id: heicCount, bytes: bytes }, [bytes]);
  });
}

function heicPhoto(src, alt) {
  return fetch(src).then(function (response) {
    if (!response.ok) throw new Error('photo');
    return response.arrayBuffer();
  }).then(heicPixels).then(function (image) {
    var canvas = el('canvas', { width: image.width, height: image.height, role: 'img', 'aria-label': alt });
    canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(image.pixels), image.width, image.height), 0, 0);
    return canvas;
  });
}

function plainPhoto(src, alt) {
  return new Promise(function (resolve, reject) {
    var img = el('img', { alt: alt });
    img.onload = function () { resolve(img); };
    img.onerror = reject;
    img.src = src;
  });
}

// A box that shows the photo once it is really there; `gone` runs, and the box goes away, if it can't be shown.
// `after` (a promise) lets the first photo at the top load before the others.
function photo(src, alt, gone, after) {
  var box = el('div', { class: 'photo' });
  box.done = Promise.resolve(after).then(function () { return loadPhoto(box, src, alt, gone); });
  return box;
}

function loadPhoto(box, src, alt, gone) {
  var heic = /\.heic(\?|$)/i.test(src || '');
  var loading = !src ? Promise.reject(new Error('none'))
    : heic && !appleBrowser ? heicPhoto(src, alt)
      : plainPhoto(src, alt).catch(function (error) { if (heic) return heicPhoto(src, alt); throw error; });
  var late = new Promise(function (_, reject) { setTimeout(function () { reject(new Error('late')); }, 20000); });
  return Promise.race([loading, late]).then(function (shown) { box.classList.add('ready'); box.append(shown); })
    .catch(function () { box.remove(); if (gone) gone(); });
}

// The big photos at the top, swiped sideways. Without any photo the page simply starts with its text.
function hero(photos, alt) {
  var top = document.getElementById('hero');
  var strip = el('div', { class: 'strip' }), dots = el('div', { class: 'dots' });
  var mark = function () {
    var count = strip.children.length, now = Math.round(strip.scrollLeft / (strip.clientWidth || 1));
    if (!count) { document.body.classList.remove('has-photo'); top.replaceChildren(); return; }
    dots.replaceChildren();
    if (count > 1) for (var i = 0; i < count; i++) dots.append(el('i', { class: i === now ? 'on' : '' }));
  };
  var first = null;
  photos.forEach(function (src) {
    var box = photo(src, alt, mark, first);
    first = first || box.done;
    strip.append(box);
  });
  document.body.classList.toggle('has-photo', photos.length > 0);
  if (!photos.length) return;
  strip.addEventListener('scroll', mark, { passive: true });
  top.replaceChildren(strip, dots);
  mark();
}

function cuisine(spot) {
  return (spot.subcategories || []).map(function (id) { return SUBCATEGORIES[id]; }).filter(Boolean);
}

// The line under a Spot's name: "Japanese · ££".
function cardLine(spot) {
  var look = CATEGORIES[spot.category];
  return [cuisine(spot)[0] || (look && look.label), spot.price].filter(Boolean).join(' · ');
}

// Open now, from the opening periods (minutes from Sunday 00:00, London time), as src/venueHours.ts.
function venueStatus(periods) {
  if (!periods || !periods.length) return null;
  var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date());
  var get = function (type) { return (parts.find(function (part) { return part.type === type; }) || {}).value; };
  var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  if (day < 0) return null;
  var now = day * 1440 + Number(get('hour')) * 60 + Number(get('minute'));
  var week = 7 * 1440, left = 0, until = 0;
  for (var i = 0; i < periods.length; i++) {
    var opens = periods[i].opens, closes = periods[i].closes;
    if (closes === undefined || closes === null) return { open: true, text: 'Open' };
    var duration = (closes - opens + week) % week, elapsed = (now - opens + week) % week;
    if (elapsed < duration && duration - elapsed > left) { left = duration - elapsed; until = closes % 1440; }
  }
  if (!left) return { open: false, text: 'Closed now' };
  var two = function (number) { return String(number).padStart(2, '0'); };
  return { open: true, text: 'Open until ' + two(Math.floor(until / 60)) + ':' + two(until % 60) };
}

// Google writes "5:00 – 11:15 PM"; SpotDrop uses the 24-hour clock.
function clock24(line) {
  var time = function (hour, minute, half) {
    return String(Number(hour) % 12 + (half === 'PM' ? 12 : 0)).padStart(2, '0') + ':' + minute;
  };
  return line.replace(/(\d{1,2}):(\d\d)(?:\s*(AM|PM))?\s*–\s*(\d{1,2}):(\d\d)\s*(AM|PM)/g, function (_, h1, m1, a, h2, m2, b) {
    return time(h1, m1, a || b) + ' – ' + time(h2, m2, b);
  });
}

function directionsUrl(spot) {
  if (spot.latitude == null) return 'https://maps.apple.com/?q=' + encodeURIComponent([spot.name, spot.address].filter(Boolean).join(', '));
  return 'https://maps.apple.com/?q=' + encodeURIComponent(spot.name || 'Spot') + '&ll=' + spot.latitude + ',' + spot.longitude;
}

function face(src, name) {
  var letter = el('span', { class: 'face', text: (name || '?').charAt(0).toUpperCase() });
  if (!src) return letter;
  var img = el('img', { class: 'face', src: src, alt: '' });
  img.onerror = function () { img.replaceWith(letter); };
  return img;
}

// The pink banner with who shared it, as the app's "SpotDropped by" banner.
function banner(photoSrc, name, title, line) {
  return el('div', { class: 'banner' }, name ? face(photoSrc, name) : null,
    el('div', null, el('b', { text: title }), line ? el('small', { text: line }) : null));
}

// The app's Spot page: photos, name, SpotDropped by, the buttons that work, hours and address. No map (owner, 23 December 2026).
function spotPage(data) {
  var spot = data.spot || {}, name = spot.name || 'A Spot';
  var parts = [];
  document.title = name + ' on SpotDrop';
  hero(spot.photos || [], name);
  if (data.plan) parts.push(el('a', { class: 'back', href: '../plan/?c=' + code(), text: '‹ ' + data.plan }));
  parts.push(el('h1', { text: name }));

  var look = CATEGORIES[spot.category];
  var status = venueStatus(spot.openingPeriods);
  var meta = el('p', { class: 'meta' });
  [look && look.label, spot.price].filter(Boolean).forEach(function (text) { meta.append(el('span', { text: text })); });
  if (status) meta.append(el('span', { class: status.open ? 'open' : 'closed', text: status.text }));
  if (meta.childNodes.length) parts.push(meta);

  var chips = el('div', { class: 'chips' });
  cuisine(spot).forEach(function (text) {
    chips.append(el('span', { class: 'chip', text: text, style: look ? 'background:' + look.tint + ';color:' + look.color : '' }));
  });
  (spot.moods || []).forEach(function (id) {
    if (MOODS[id]) chips.append(el('span', { class: 'chip mood' }, icon(MOODS[id][1]), MOODS[id][0]));
  });
  if (chips.childNodes.length) parts.push(chips);

  // Only the person who shared is named; other friends who SpotDropped it are a count.
  var others = Math.max(0, (spot.recommended || 0) - (data.sharerRecommends ? 1 : 0));
  var people = others + (others === 1 ? ' person' : ' people');
  if (data.sharer && data.sharerRecommends) {
    parts.push(banner(data.sharerPhoto, data.sharer, 'SpotDropped by ' + data.sharer
      + (others ? ' + ' + others + (others === 1 ? ' friend' : ' friends') : '')));
  } else if (data.sharer && !data.plan) {
    parts.push(banner(data.sharerPhoto, data.sharer, data.sharer + ' shared this Spot with you', others ? 'SpotDropped by ' + people : ''));
  } else if (others) parts.push(banner(null, null, 'SpotDropped by ' + people));
  if (data.tip && data.sharer) parts.push(el('div', { class: 'tip' }, face(data.sharerPhoto, data.sharer),
    el('div', null, el('small', { text: data.sharer }), el('p', { text: data.tip }))));

  // Only the buttons that do something.
  var buttons = el('div', { class: 'buttons' });
  var button = function (label, name, href) {
    if (!href) return;
    var link = el('a', { href: href }, icon(name), label);
    if (/^https?:/.test(href)) { link.target = '_blank'; link.rel = 'noopener'; }
    buttons.append(link);
  };
  button('Directions', 'directions', (spot.latitude != null || spot.address) && directionsUrl(spot));
  button('Menu', 'menu', /^https?:/.test(spot.menu || '') && spot.menu);
  button('Call', 'phone', spot.phone && 'tel:' + spot.phone.replace(/[^+\d]/g, ''));
  button('Instagram', 'instagram', spot.instagram && 'https://www.instagram.com/' + encodeURIComponent(spot.instagram) + '/');
  if (buttons.childNodes.length) parts.push(buttons);
  // Booking is in the app: Book invites people to get SpotDrop (owner, 27 December 2026), never to the booking page.
  if (spot.booking) {
    var book = el('button', { class: 'book', type: 'button' }, icon('calendar'), 'Book a table');
    book.addEventListener('click', function () { bookInApp(name, !!data.sharer); });
    parts.push(book);
  }

  var facts = el('div', { class: 'facts' });
  if (spot.address) facts.append(el('div', { class: 'fact' }, icon('pin'), el('span', { text: spot.address.replace(/, UK$/, '') })));
  if (spot.hours) {
    var today = new Date().toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'Europe/London' });
    var lines = clock24(spot.hours).split('\n');
    var now = lines.find(function (line) { return line.indexOf(today + ':') === 0; });
    var week = el('div', { class: 'week' });
    lines.forEach(function (line) {
      var at = line.indexOf(':');
      week.append(el('div', { class: line === now ? 'today' : '' }, el('span', { text: line.slice(0, at) }), el('span', { text: line.slice(at + 1).trim() })));
    });
    facts.append(el('details', { class: 'fact' }, el('summary', null, icon('clock'),
      el('span', { text: now ? 'Today ' + now.slice(today.length + 1).trim() : 'Opening hours' }), icon('down')), week));
  }
  if (facts.childNodes.length) parts.push(facts);
  setButton(data.plan ? 'Get SpotDrop to vote' : 'Get SpotDrop to save it');
  return parts;
}

// What Book opens: a panel that invites the person to get SpotDrop. A friend's link opens the app at this Spot.
function bookInApp(name, shared) {
  var panel = el('dialog', { class: 'book-panel', 'aria-label': 'Book in SpotDrop' });
  var close = el('button', { class: 'later', type: 'button', text: 'Not now' });
  close.addEventListener('click', function () { panel.close(); });
  panel.addEventListener('click', function (event) { if (event.target === panel) panel.close(); });
  panel.addEventListener('close', function () { panel.remove(); });
  panel.append(el('h2', { text: 'Book ' + name + ' in SpotDrop' }),
    el('p', { text: shared ? 'Get the app, then tap your friend’s link again to book a table.' : 'Get the app to book a table. It’s free on iPhone.' }),
    el('a', { class: 'open', href: GET_APP_URL, text: 'Get SpotDrop' }), close);
  document.body.append(panel);
  panel.showModal();
}

// A Spot card of the plan page: photo, name, cuisine and price, and the votes. A tap opens the Spot's page.
function planCard(spot, votes, noPhoto) {
  var text = el('div', { class: 'text' }, el('b', { text: spot.name || 'A Spot' }), el('div', { text: cardLine(spot) || spot.address || '' }));
  if (votes) text.append(el('div', { class: 'votes', text: spot.yes ? spot.yes + (spot.yes === 1 ? ' vote' : ' votes') : 'No votes yet' }));
  return el('a', { class: 'card', href: '../spot/?c=' + code() + '&v=' + encodeURIComponent(spot.id) },
    noPhoto ? null : photo((spot.photos || [])[0], spot.name || ''), text);
}

function setButton(text) {
  document.getElementById('get').textContent = text;
  document.getElementById('get').href = GET_APP_URL;
  document.querySelector('.top .get').href = GET_APP_URL;
}

// What SpotDrop is, with the App Store pictures (app/). The same block closes every page.
function aboutApp() {
  var shots = el('div', { class: 'shots' });
  [['1-map', 'Your favourite places and your friends’ on one map'], ['3-tips', 'Real tips from friends, not strangers'],
    ['4-plan', 'Make a plan together'], ['2-list', 'Keep track of where you’ve been and want to go']].forEach(function (shot) {
    shots.append(el('a', { href: GET_APP_URL }, el('img', { src: '../app/' + shot[0] + '.webp', alt: shot[1], width: 660, height: 1434, loading: 'lazy' })));
  });
  return el('section', { class: 'about' }, el('h2', { text: 'What’s SpotDrop?' }),
    el('p', { text: 'The places you and your friends love, all on one map. Free on iPhone.' }), shots);
}

// SpotDrop is invite-only, and a shared link counts as an invite from whoever shared it (owner, 7 December 2026):
// after installing, tapping Open in SpotDrop fills their code in. A link to this same site doesn't open apps from
// Safari, so it uses the app's own spotdrop:// address.
function inviteCard(name, inviteCode, openUrl) {
  return el('section', { class: 'invite-card' },
    el('h2', { text: name ? name + '’s link gets you in' : 'This link gets you in' }),
    el('p', { text: 'SpotDrop is invite-only. Get the app, then come back here and open it.' }),
    el('a', { class: 'open', href: openUrl, text: 'Open in SpotDrop' }),
    el('small', null, 'Or type the code ', el('b', { text: inviteCode })));
}

function showState(text) {
  document.body.classList.remove('loading', 'has-photo');
  setButton('Get SpotDrop');
  document.getElementById('content').replaceChildren(el('p', { class: 'state', text: text }));
}

function loadShare(kind, draw) {
  var venue = new URLSearchParams(location.search).get('v');
  setButton(kind === 'plan' ? 'Get SpotDrop to vote' : 'Get SpotDrop to save it');
  if (!/^[A-Za-z0-9]{10}$/.test(code())) { showState('This link doesn’t work. Ask your friend to send it again.'); return; }
  if (!appleBrowser) startHeic();
  fetch(SHARE_API + '?c=' + code() + (venue ? '&v=' + encodeURIComponent(venue) : '')).then(function (response) {
    if (response.status === 404) throw new Error('not_found');
    if (!response.ok) throw new Error('failed');
    return response.json();
  }).then(function (data) {
    if (!data || data.kind !== kind) throw new Error('not_found');
    var content = document.getElementById('content');
    var parts = draw(data);
    if (data.inviteCode) parts.push(inviteCard(data.sharer, data.inviteCode, 'spotdrop://' + kind + '?c=' + code()));
    parts.push(aboutApp());
    content.replaceChildren.apply(content, parts.filter(Boolean));
    document.body.classList.remove('loading');
  }).catch(function (error) {
    showState(error.message === 'not_found' ? 'This link doesn’t work. Ask your friend to send it again.'
      : 'Oops, this page didn’t load. Check your connection and try again.');
  });
}
