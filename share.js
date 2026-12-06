// Shared by website/spot/ and website/plan/: loads what a share link shows from the share-page edge function
// and draws it. View only (owner, 6 December 2026): voting or saving needs the app. Every text goes in as text.
var SHARE_API = 'https://nwfalmnlkmoxodhzhwgh.supabase.co/functions/v1/share-page';
// Where "Get SpotDrop" goes: the public TestFlight link until the App Store launch, then the App Store page.
var GET_APP_URL = 'https://testflight.apple.com/join/JKArkB2G';
var CATEGORIES = { restaurant: 'Restaurant', coffee: 'Café', bakery: 'Bakery', dessert: 'Dessert', pub: 'Pub', bar: 'Bar' };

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

function label(id) {
  var text = String(id).replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function chips(spot) {
  var list = [];
  if (CATEGORIES[spot.category]) list.push(CATEGORIES[spot.category]);
  (spot.subcategories || []).forEach(function (id) { list.push(label(id)); });
  if (!list.length) return null;
  var row = el('div', { class: 'chips' });
  list.forEach(function (text) { row.append(el('span', { class: 'chip', text: text })); });
  return row;
}

function photo(spot, className) {
  return spot.photo ? el('img', { class: className, src: spot.photo, alt: spot.name || 'Spot photo' })
    : el('div', { class: className === 'hero' ? 'hero' : 'ph' });
}

function spotCard(spot, people) {
  var text = el('div', { class: 'text' }, el('b', { text: spot.name || 'A Spot' }),
    el('div', { class: 'muted', text: [CATEGORIES[spot.category], spot.address].filter(Boolean).join(' · ') }));
  if (people) {
    var bar = el('div', { class: 'bar' }, el('i', { style: 'width:' + Math.round(Math.min(1, (spot.yes || 0) / people) * 100) + '%' }));
    text.append(bar);
  }
  return el('div', { class: 'card' }, photo(spot, 'card-photo'), text);
}

function setButton(text) {
  document.getElementById('get').textContent = text;
  document.getElementById('get').href = GET_APP_URL;
  document.querySelector('.top a').href = GET_APP_URL;
}

function showState(text) {
  document.getElementById('content').replaceChildren(el('p', { class: 'state', text: text }));
}

function loadShare(kind, draw) {
  var code = new URLSearchParams(location.search).get('c') || '';
  setButton(kind === 'plan' ? 'Get SpotDrop to vote' : 'Get SpotDrop to save it');
  if (!/^[A-Za-z0-9]{10}$/.test(code)) { showState('This link doesn’t work. Ask your friend to send it again.'); return; }
  fetch(SHARE_API + '?c=' + code).then(function (response) {
    if (response.status === 404) throw new Error('not_found');
    if (!response.ok) throw new Error('failed');
    return response.json();
  }).then(function (data) {
    if (!data || data.kind !== kind) throw new Error('not_found');
    document.getElementById('content').replaceChildren.apply(document.getElementById('content'), draw(data));
  }).catch(function (error) {
    showState(error.message === 'not_found' ? 'This link doesn’t work. Ask your friend to send it again.'
      : 'Couldn’t load this page. Check your connection and try again.');
  });
}
