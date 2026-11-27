// Deal finder: list with live search + filters, and one page per deal, on hash
// routes. Everything runs from the local data.js file — no network request.
//
//   #/            the list, with search and filters
//   #/deal/<id>   one deal
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CHECKED_LABEL, deals } from './data.js';
import { card, controlsHtml, dealPage, listPage, missingPage, percentOff, saved } from './views.js';

const app = document.getElementById('app');
const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

const state = { q: '', cat: 'All categories', store: 'All stores', minoff: 0, sort: 'pct' };

function filtered() {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (state.cat !== 'All categories' && d.category !== state.cat) return false;
    if (state.store !== 'All stores' && d.store !== state.store) return false;
    if (percentOff(d) < state.minoff) return false;
    if (q && !`${d.title} ${d.store} ${d.category} ${d.blurb}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    pct: (a, b) => percentOff(b) - percentOff(a),
    saved: (a, b) => saved(b) - saved(a),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
  }[state.sort];
  return out.sort(by);
}

function renderList() {
  const shown = filtered();
  app.innerHTML = listPage(shown, controlsHtml(categories, stores), deals.length);
  const grid = document.getElementById('grid');
  const count = document.getElementById('count');
  const q = document.getElementById('q');
  const cat = document.getElementById('cat');
  const store = document.getElementById('store');
  const minoff = document.getElementById('minoff');
  const sort = document.getElementById('sort');
  q.value = state.q;
  cat.value = state.cat;
  store.value = state.store;
  minoff.value = String(state.minoff);
  sort.value = state.sort;
  const refresh = () => {
    const rows = filtered();
    grid.innerHTML = rows.length ? rows.map(card).join('') : '<li class="empty">No deal matches — try a different search or filter.</li>';
    count.textContent = `${rows.length} deal${rows.length === 1 ? '' : 's'} shown`;
  };
  q.addEventListener('input', () => { state.q = q.value; refresh(); });
  cat.addEventListener('change', () => { state.cat = cat.value; refresh(); });
  store.addEventListener('change', () => { state.store = store.value; refresh(); });
  minoff.addEventListener('change', () => { state.minoff = Number(minoff.value); refresh(); });
  sort.addEventListener('change', () => { state.sort = sort.value; refresh(); });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Black Friday, checked.`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = 'Black Friday, checked. — Real deals, verified 27 Nov 2026';
    renderList();
  }
  const stamp = document.getElementById('checked-stamp');
  if (stamp) stamp.textContent = `Prices checked ${CHECKED_LABEL}`;
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
