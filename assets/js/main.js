import './dialog.js';
import { ALL_AREAS, DEFAULT_OFFICE } from './config.js';
import { cardHtml, paintDistance, paintMark } from './card.js';
import { instantDistances, roadDistances } from './distance.js';
import { DEFAULT_FILTERS, countActive, matches, sortPgs } from './filters.js';
import { plural } from './format.js';
import { openGallery } from './gallery.js';
import { createPgMap } from './map.js';
import { openOfficeDialog } from './office.js';
import { loadMarks, loadOffice, loadView, saveMarks, saveOffice, saveView } from './storage.js';
import { showToast } from './toast.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const { root, area: pageArea } = document.body.dataset;
const list = $('#list');
const search = $('#search');
const order = $('#order');
const filterForm = $('#filters form');
const areaButtons = $$('[data-area-tab]');
const modeButtons = $$('[data-mode]');
const mapToggle = $('#map-toggle');
const wide = window.matchMedia('(min-width: 1024px)');

const saved = loadView();
const marks = loadMarks();
const state = { area: pageArea || saved.area || ALL_AREAS, mode: '' };
const cards = new Map();
let pgs = [];
let office = loadOffice() ?? DEFAULT_OFFICE;
let distances = { isRoad: true, km: new Map() };
let request = 0;
let pgMap = null;
let mapIsStale = true;

const kmOf = (pg) => distances.km.get(pg.id);
const byId = (id) => pgs.find((pg) => pg.id === id);
const mapIsOpen = () => wide.matches || document.body.classList.contains('show-map');

function readFilters() {
  const data = new FormData(filterForm);
  return {
    minRating: Number(data.get('minRating')),
    maxKm: Number(data.get('maxKm')),
    minReviews: Number(data.get('minReviews')),
    stay: data.get('stay'),
    hasPhoto: data.has('hasPhoto'),
    hasPhone: data.has('hasPhone'),
  };
}

function writeFilters(filters) {
  for (const input of filterForm.elements) {
    if (!(input.name in DEFAULT_FILTERS)) continue;
    const value = filters[input.name] ?? DEFAULT_FILTERS[input.name];
    input.checked = input.type === 'checkbox' ? value : input.value === String(value);
  }
}

function applyOrder() {
  list.append(...sortPgs(pgs, order.value, kmOf).map(({ id }) => cards.get(id)));
}

function emptyMessage(totals) {
  if (state.mode === 'fav' && !totals.fav) return 'Your shortlist is empty. Tap the heart on any PG you like.';
  if (state.mode === 'hide' && !totals.hide) return 'You have not hidden any PGs.';
  return 'No PG matches. Choose All areas or clear the filters.';
}

function refreshMap(visible) {
  if (!mapIsOpen()) {
    mapIsStale = true;
    return;
  }
  if (!pgMap) {
    pgMap = createPgMap($('#map'), { onOpen: openCard });
    pgMap.addPgs(pgs, kmOf);
    pgMap.setOffice(office);
  }
  pgMap.show(visible, marks);
  pgMap.fit();
  mapIsStale = false;
}

function render({ moveMap = true } = {}) {
  const filters = readFilters();
  const query = search.value.trim().toLowerCase();
  const totals = { fav: 0, hide: 0 };
  const perArea = { [ALL_AREAS]: 0 };
  const visible = new Set();

  for (const pg of pgs) {
    const mark = marks[pg.id] ?? '';
    if (mark) totals[mark] += 1;
    const ok = matches(pg, filters, { mode: state.mode, mark, query, km: kmOf(pg) });
    if (ok) {
      perArea[pg.area] = (perArea[pg.area] ?? 0) + 1;
      perArea[ALL_AREAS] += 1;
      if (state.area === ALL_AREAS || pg.area === state.area) visible.add(pg.id);
    }
    const card = cards.get(pg.id);
    card.hidden = !visible.has(pg.id);
    paintMark(card, mark);
  }

  for (const button of areaButtons) {
    const id = button.dataset.areaTab;
    button.setAttribute('aria-pressed', id === state.area);
    button.querySelector('span').textContent = perArea[id] ?? 0;
  }
  for (const button of modeButtons) {
    const { mode } = button.dataset;
    button.setAttribute('aria-pressed', mode === state.mode);
    button.querySelector('span').textContent = totals[mode];
  }

  const active = countActive(filters);
  $('#filter-count').textContent = active || '';
  $('#filters-apply').textContent = `Show ${plural(visible.size, 'PG')}`;
  $('#count').textContent = plural(visible.size, 'PG');
  $('#empty').hidden = visible.size > 0;
  $('#empty p').textContent = emptyMessage(totals);

  saveView({ area: state.area, order: order.value, filters });
  if (moveMap) refreshMap(visible);
  else pgMap?.show(visible, marks);
}

function setMark(id, mark) {
  if (mark) marks[id] = mark;
  else delete marks[id];
  saveMarks(marks);
  render({ moveMap: false });
}

function toggleMark(card, action) {
  const { id } = card.dataset;
  const before = marks[id] ?? '';
  const after = before === action ? '' : action;
  setMark(id, after);
  const { name } = byId(id);
  const undo = () => setMark(id, before);
  if (action === 'hide') showToast(after ? `${name} is hidden` : `${name} is back in the list`, undo);
  else showToast(after ? `${name} is on your shortlist` : `${name} removed from your shortlist`, undo);
}

function setMapOpen(open) {
  document.body.classList.toggle('show-map', open);
  mapToggle.querySelector('span').textContent = open ? 'List' : 'Map';
  mapToggle.querySelector('use').setAttribute('href', open ? '#icon-list' : '#icon-map');
  if (open) {
    window.scrollTo(0, 0);
    render();
  }
}

function openCard(id) {
  setMapOpen(false);
  const card = cards.get(id);
  card.scrollIntoView({ block: 'center' });
  card.classList.add('is-found');
  setTimeout(() => card.classList.remove('is-found'), 2000);
}

function paintDistances() {
  for (const pg of pgs) {
    paintDistance(cards.get(pg.id), pg, { office, km: kmOf(pg), isRoad: distances.isRoad });
  }
  applyOrder();
  render();
}

async function applyOffice() {
  const id = ++request;
  $('#office-name').textContent = office.name;
  distances = instantDistances(pgs, office);
  pgMap?.setOffice(office);
  paintDistances();
  const note = $('#distance-note');
  if (distances.isRoad) {
    note.textContent = `Distances are by road to ${office.name}.`;
    return;
  }
  note.textContent = 'Working out road distances…';
  try {
    const road = await roadDistances(pgs, office);
    if (id !== request) return;
    distances = road;
    paintDistances();
    note.textContent = `Distances are by road to ${office.name}.`;
  } catch (error) {
    if (id !== request) return;
    console.warn('Road distances unavailable', error);
    note.textContent = `Straight-line distances to ${office.name}. The road will be longer.`;
  }
}

list.addEventListener('click', ({ target }) => {
  const button = target.closest('[data-action]');
  if (!button) return;
  const card = button.closest('.pg');
  if (button.dataset.action === 'photos') openGallery(byId(card.dataset.id), root);
  else toggleMark(card, button.dataset.action);
});

for (const [type, on] of [['pointerover', true], ['pointerout', false]]) {
  list.addEventListener(type, ({ target }) => {
    const card = target.closest('.pg');
    if (card) pgMap?.highlight(card.dataset.id, on);
  });
}

for (const button of areaButtons) {
  button.addEventListener('click', () => {
    state.area = button.dataset.areaTab;
    render();
  });
}

for (const button of modeButtons) {
  button.addEventListener('click', () => {
    state.mode = state.mode === button.dataset.mode ? '' : button.dataset.mode;
    if (state.mode) state.area = ALL_AREAS;
    render();
  });
}

for (const button of $$('[data-choose-office]')) {
  button.addEventListener('click', () => openOfficeDialog(office, (next) => {
    office = next;
    saveOffice(office);
    order.value = 'distance';
    applyOffice();
  }));
}

function clearFilters() {
  writeFilters(DEFAULT_FILTERS);
  search.value = '';
  render();
}

search.addEventListener('input', () => render());
order.addEventListener('change', () => { applyOrder(); render({ moveMap: false }); });
filterForm.addEventListener('change', () => render());
$('#filters-open').addEventListener('click', () => $('#filters').showModal());
$('#filters-clear').addEventListener('click', clearFilters);
$('#empty button').addEventListener('click', () => {
  state.area = ALL_AREAS;
  state.mode = '';
  clearFilters();
});
mapToggle.addEventListener('click', () => setMapOpen(!document.body.classList.contains('show-map')));
wide.addEventListener('change', () => { if (wide.matches && mapIsStale) render(); });

async function start() {
  if (saved.order) order.value = saved.order;
  writeFilters(saved.filters ?? DEFAULT_FILTERS);
  try {
    const response = await fetch(`${root}data/pgs.json`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    pgs = await response.json();
  } catch (error) {
    console.error('Could not load PG data', error);
    $('#count').textContent = 'The PG list could not load. Check your connection and reload the page.';
    return;
  }
  list.innerHTML = pgs.map((pg) => cardHtml(pg, { root, office, km: pg.distanceKm })).join('');
  for (const card of list.children) cards.set(card.dataset.id, card);
  applyOffice();
}

start();
