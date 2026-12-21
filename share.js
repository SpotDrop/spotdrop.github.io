// Shared by website/spot/ and website/plan/: loads what a share link shows from the share-page edge function
// and draws it like the app (owner, 7 December 2026). View only: voting or saving needs the app. Every text goes
// in as text. The page never asks Google for anything; everything comes from what SpotDrop keeps.
var SHARE_API = 'https://nwfalmnlkmoxodhzhwgh.supabase.co/functions/v1/share-page';
// Where "Get SpotDrop" goes: the public TestFlight link until the App Store launch, then the App Store page.
var GET_APP_URL = 'https://testflight.apple.com/join/JKArkB2G';
// Category colours and names, as in src/SpotCard.tsx.
var CATEGORIES = {
  restaurant: { label: 'Restaurant', color: '#197e81', tint: '#d7f1ee', icon: 'restaurant' },
  coffee: { label: 'Café', color: '#a3540a', tint: '#ffead1', icon: 'coffee' },
  bakery: { label: 'Bakery', color: '#8a492c', tint: '#f6e6db', icon: 'bakery' },
  pub: { label: 'Pub', color: '#6f3d58', tint: '#f2e4ed', icon: 'pub' },
  bar: { label: 'Bar', color: '#8c3971', tint: '#fae1f1', icon: 'bar' },
  dessert: { label: 'Dessert', color: '#6344a5', tint: '#ece3ff', icon: 'dessert' },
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
var MOODS = { date_night: ['Date night', 'heart'], brunch: ['Brunch', 'sun'], groups: ['Groups', 'people'] };

// Line icons (outlines, 24 x 24).
var ICONS = {
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  menu: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  directions: '<path d="M3 11l19-9-9 19-2-8z"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  restaurant: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>',
  coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M6 2v2M10 2v2M14 2v2"/>',
  bakery: '<path d="M4 15c-1-4 3-9 8-9s9 5 8 9"/><path d="M4 15c2 3 14 3 16 0"/><path d="M9 7l1 9M15 7l-1 9"/>',
  pub: '<path d="M17 11h1a3 3 0 0 1 0 6h-1"/><path d="M5 8h12v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><path d="M5 8a3 3 0 0 1 3-4 3 3 0 0 1 5 0 3 3 0 0 1 4 4"/>',
  bar: '<path d="M8 22h8M12 11v11M3 3l9 9 9-9z"/>',
  dessert: '<path d="M7 11l5 11 5-11"/><path d="M17 7A5 5 0 0 0 7 7"/><path d="M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" fill="currentColor"/>',
  sun: '<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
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

// Most photos are kept as HEIC, which only Apple's browsers show. Elsewhere, convert them in the browser.
var heicConverter;
function convertHeic(img, src) {
  heicConverter = heicConverter || new Promise(function (resolve, reject) {
    var script = el('script', { src: 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js' });
    script.onload = function () { resolve(window.heic2any); };
    script.onerror = reject;
    document.head.append(script);
  });
  heicConverter.then(function (heic2any) {
    return fetch(src).then(function (response) { return response.blob(); })
      .then(function (blob) { return heic2any({ blob: blob, toType: 'image/jpeg', quality: 0.8 }); });
  }).then(function (jpeg) { img.src = URL.createObjectURL(Array.isArray(jpeg) ? jpeg[0] : jpeg); })
    .catch(function () { img.replaceWith(el('div', { class: 'ph' })); });
}

function photo(src, alt) {
  if (!src) return el('div', { class: 'ph' });
  var img = el('img', { src: src, alt: alt || '', loading: 'lazy' });
  img.onerror = function () {
    img.onerror = null;
    if (/\.heic(\?|$)/i.test(src)) convertHeic(img, src); else img.replaceWith(el('div', { class: 'ph' }));
  };
  return img;
}

function categoryTag(spot) {
  var look = CATEGORIES[spot.category];
  if (!look) return null;
  var tag = el('div', { class: 'cat', title: look.label, style: 'background:' + look.tint + ';color:' + look.color }, icon(look.icon));
  return tag;
}

function cuisine(spot) {
  return (spot.subcategories || []).map(function (id) { return SUBCATEGORIES[id]; }).filter(Boolean);
}

// The line under a Spot's name on a card: "Japanese · ££ · W8 4EB".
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
  var week = 7 * 1440, left = 0;
  for (var i = 0; i < periods.length; i++) {
    var opens = periods[i].opens, closes = periods[i].closes;
    if (closes === undefined || closes === null) return 'Open';
    var duration = (closes - opens + week) % week, elapsed = (now - opens + week) % week;
    if (elapsed < duration) left = Math.max(left, duration - elapsed);
  }
  if (!left) return 'Closed';
  return left <= 60 ? 'Closing soon' : 'Open';
}

function todaysHours(hours) {
  if (!hours) return null;
  var today = new Date().toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'Europe/London' });
  var line = hours.split('\n').find(function (text) { return text.indexOf(today + ':') === 0; });
  return line ? line.slice(today.length + 1).trim() : null;
}

function directionsUrl(spot) {
  if (spot.latitude == null) return 'https://maps.apple.com/?q=' + encodeURIComponent([spot.name, spot.address].filter(Boolean).join(', '));
  return 'https://maps.apple.com/?q=' + encodeURIComponent(spot.name || 'Spot') + '&ll=' + spot.latitude + ',' + spot.longitude;
}

// The app's Spot page: header, Recommended by, photos, the four buttons, hours and price, a small map.
function spotPage(data) {
  var spot = data.spot || {};
  var parts = [];
  document.title = (spot.name || 'A Spot') + ' on SpotDrop';
  if (data.plan) parts.push(el('a', { class: 'back', href: '../plan/?c=' + code(), text: '‹ ' + data.plan }));
  parts.push(el('div', { class: 'title-row' }, el('h1', { text: spot.name || 'A Spot' }), categoryTag(spot)));
  if (spot.address) parts.push(el('div', { class: 'addr', text: spot.address }));

  var chips = el('div', { class: 'chips' });
  var look = CATEGORIES[spot.category] || { color: '#655c58', tint: '#f6eee8' };
  cuisine(spot).forEach(function (text) {
    chips.append(el('span', { class: 'chip', text: text, style: 'background:' + look.tint + ';color:' + look.color }));
  });
  (spot.moods || []).forEach(function (id) {
    if (MOODS[id]) chips.append(el('span', { class: 'chip mood' }, icon(MOODS[id][1]), MOODS[id][0]));
  });
  if (chips.childNodes.length) parts.push(chips);

  // Only the person who shared is named; other friends who recommend it are a count.
  var others = Math.max(0, (spot.recommended || 0) - (data.sharerRecommends ? 1 : 0));
  var line = null;
  if (data.sharerRecommends && data.sharer) {
    line = el('span', null, 'Recommended by ', el('b', { text: data.sharer }),
      others ? ' + ' + others + (others === 1 ? ' friend' : ' friends') : '');
  } else if (others) line = el('span', { text: 'Recommended by ' + others + (others === 1 ? ' person' : ' people') + ' on SpotDrop' });
  if (line) {
    var pics = el('div', { class: 'pics' });
    if (data.sharerRecommends) pics.append(data.sharerPhoto ? el('img', { src: data.sharerPhoto, alt: '' }) : el('i'));
    for (var i = 0; i < Math.min(others, data.sharerRecommends ? 2 : 3); i++) pics.append(el('i'));
    parts.push(el('div', { class: 'faces' }, pics, line));
  }
  if (data.tip && data.sharer) parts.push(el('div', { class: 'tip' }, el('b', { text: data.sharer + ' ' }), data.tip));
  else if (data.sharer && !data.sharerRecommends && !data.plan) parts.push(el('div', { class: 'tip muted', text: data.sharer + ' shared this Spot with you' }));

  var photos = spot.photos || [];
  if (photos.length) {
    var strip = el('div', { class: 'photos' });
    photos.forEach(function (src) { strip.append(photo(src, spot.name)); });
    parts.push(strip);
    if (photos.length > 1) {
      var dots = el('div', { class: 'dots' });
      photos.forEach(function (_, index) { dots.append(el('i', { class: index ? '' : 'on' })); });
      strip.addEventListener('scroll', function () {
        var index = Math.round(strip.scrollLeft / (strip.scrollWidth / photos.length));
        Array.prototype.forEach.call(dots.children, function (dot, i) { dot.className = i === index ? 'on' : ''; });
      }, { passive: true });
      parts.push(dots);
    }
  }

  parts.push(el('hr'));
  var button = function (label, name, href) {
    var link = el('a', { class: href ? '' : 'off', href: href || '#' }, icon(name), label);
    if (href && /^https?:/.test(href)) { link.target = '_blank'; link.rel = 'noopener'; }
    return link;
  };
  parts.push(el('div', { class: 'four' },
    button('Call', 'phone', spot.phone && 'tel:' + spot.phone.replace(/[^+\d]/g, '')),
    button('Menu', 'menu', spot.menu),
    button('Directions', 'directions', (spot.latitude != null || spot.address) && directionsUrl(spot)),
    button('Instagram', 'instagram', spot.instagram && 'https://www.instagram.com/' + encodeURIComponent(spot.instagram) + '/')));

  var status = venueStatus(spot.openingPeriods), today = todaysHours(spot.hours);
  if (status || today || spot.price) {
    var hours = el('div', { class: 'hours' }, icon('clock'));
    var bits = [];
    if (status) bits.push(el('span', { class: status === 'Open' ? 'open' : 'closed', text: status }));
    if (today) bits.push(document.createTextNode(today));
    if (spot.price) bits.push(document.createTextNode(spot.price));
    bits.forEach(function (bit, index) { if (index) hours.append(' · '); hours.append(bit); });
    parts.push(hours);
    if (spot.hours) {
      var week = el('div', { class: 'week', text: spot.hours });
      week.hidden = true;
      hours.addEventListener('click', function () { week.hidden = !week.hidden; });
      parts.push(week);
    }
  }

  if (spot.latitude != null) {
    var lat = Number(spot.latitude), lng = Number(spot.longitude);
    var box = [lng - 0.006, lat - 0.0028, lng + 0.006, lat + 0.0028].join(',');
    parts.push(el('a', { class: 'map', href: directionsUrl(spot), target: '_blank', rel: 'noopener' },
      el('iframe', { title: 'Map', loading: 'lazy', tabindex: '-1',
        src: 'https://www.openstreetmap.org/export/embed.html?bbox=' + box + '&layer=mapnik&marker=' + lat + ',' + lng }),
      el('small', { text: '© OpenStreetMap' })));
  }
  setButton(data.plan ? 'Get SpotDrop to vote' : 'Get SpotDrop to save it');
  return parts;
}

// A Spot card of the plan page: photo, name, cuisine and price, and the votes. A tap opens the Spot's page.
function planCard(spot, votes) {
  var card = el('a', { class: 'card', href: '../spot/?c=' + code() + '&v=' + encodeURIComponent(spot.id) },
    el('div', { class: 'row' }, photo((spot.photos || [])[0], spot.name),
      el('div', { class: 'text' }, el('b', { text: spot.name || 'A Spot' }), el('div', { text: cardLine(spot) || spot.address || '' }))));
  if (votes) {
    var yes = spot.yes || 0;
    card.append(el('div', { class: 'foot-row' }, el('b', { text: yes ? yes + (yes === 1 ? ' vote' : ' votes') : 'No votes yet' }),
      el('span', { class: 'lock', text: 'Vote in the app' })));
  }
  return card;
}

function setButton(text) {
  document.getElementById('get').textContent = text;
  document.getElementById('get').href = GET_APP_URL;
  document.querySelector('.top .get').href = GET_APP_URL;
}

// SpotDrop is invite-only, and a shared link counts as an invite from whoever shared it (owner, 7 December 2026):
// after installing, tapping Open in SpotDrop fills their code in. A link to this same site doesn't open apps from
// Safari, so it uses the app's own spotdrop:// address.
function showInvite(kind, inviteCode) {
  var small = document.querySelector('.foot small');
  small.replaceChildren(document.createTextNode('Then come back and tap '),
    el('a', { class: 'open', href: 'spotdrop://' + kind + '?c=' + code(), text: 'Open in SpotDrop' }),
    document.createTextNode(' · Invite code '), el('b', { text: inviteCode }));
}

function showState(text) {
  document.getElementById('content').replaceChildren(el('p', { class: 'state', text: text }));
}

function loadShare(kind, draw) {
  var venue = new URLSearchParams(location.search).get('v');
  setButton(kind === 'plan' ? 'Get SpotDrop to vote' : 'Get SpotDrop to save it');
  if (!/^[A-Za-z0-9]{10}$/.test(code())) { showState('This link doesn’t work. Ask your friend to send it again.'); return; }
  fetch(SHARE_API + '?c=' + code() + (venue ? '&v=' + encodeURIComponent(venue) : '')).then(function (response) {
    if (response.status === 404) throw new Error('not_found');
    if (!response.ok) throw new Error('failed');
    return response.json();
  }).then(function (data) {
    if (!data || data.kind !== kind) throw new Error('not_found');
    var content = document.getElementById('content');
    content.replaceChildren.apply(content, draw(data).filter(Boolean));
    if (data.inviteCode) showInvite(kind, data.inviteCode);
  }).catch(function (error) {
    showState(error.message === 'not_found' ? 'This link doesn’t work. Ask your friend to send it again.'
      : 'Couldn’t load this page. Check your connection and try again.');
  });
}
