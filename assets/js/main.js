import { ALL_AREAS, AREAS, DATA_URL } from './config.js';
import { createCard, paintMark } from './card.js';
import { plural } from './format.js';
import { DEFAULT_FILTERS, countActive, matches, sortPgs } from './filters.js';
import { loadMarks, loadView, saveMarks, saveView } from './storage.js';
import { showToast } from './toast.js';

const $ = (selector) => document.querySelector(selector);

const list = $('#list');
const search = $('#search');
const order = $('#order');
const inputs = Object.fromEntries(
  Object.keys(DEFAULT_FILTERS).map((key) => [key, $(`[data-filter="${key}"]`)]),
);
const modeButtons = [...document.querySelectorAll('[data-mode]')];
const areaButtons = createAreaTabs();

const saved = loadView();
const linkedArea = new URLSearchParams(window.location.search).get('area');
const marks = loadMarks();
const state = {
  area: [linkedArea, saved.area].find((id) => areaButtons.has(id)) ?? ALL_AREAS,
  mode: saved.mode ?? '',
};
const cards = new Map();
let pgs = [];

function createAreaTabs() {
  const tabs = new Map();
  for (const { id, name } of [{ id: ALL_AREAS, name: 'All areas' }, ...AREAS]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(`${name} `, document.createElement('i'));
    button.addEventListener('click', () => {
      state.area = id;
      render();
      scrollToList();
    });
    $('#areas').append(button);
    tabs.set(id, button);
  }
  return tabs;
}

function readFilters() {
  return Object.fromEntries(
    Object.entries(inputs).map(([key, input]) => {
      if (input.type === 'checkbox') return [key, input.checked];
      return [key, typeof DEFAULT_FILTERS[key] === 'number' ? Number(input.value) : input.value];
    }),
  );
}

function writeFilters(filters) {
  for (const [key, input] of Object.entries(inputs)) {
    const value = filters[key] ?? DEFAULT_FILTERS[key];
    if (input.type === 'checkbox') input.checked = value;
    else input.value = String(value);
  }
}

function applyOrder() {
  list.append(...sortPgs(pgs, order.value).map(({ id }) => cards.get(id)));
}

function emptyMessage(totals) {
  if (state.mode === 'fav' && !totals.fav) return 'Nothing shortlisted yet. Tap “Shortlist” on any PG you like.';
  if (state.mode === 'hide' && !totals.hide) return 'No hidden PGs.';
  return 'No PG matches here. Try “All areas” or clear the filters.';
}

function render() {
  const filters = readFilters();
  const query = search.value.trim().toLowerCase();
  const totals = { fav: 0, hide: 0 };
  const perArea = { [ALL_AREAS]: 0 };
  let shown = 0;

  for (const pg of pgs) {
    const mark = marks[pg.id] ?? '';
    const card = cards.get(pg.id);
    if (mark) totals[mark] += 1;

    const ok = matches(pg, filters, { mode: state.mode, mark, query });
    if (ok) {
      perArea[pg.area] = (perArea[pg.area] ?? 0) + 1;
      perArea[ALL_AREAS] += 1;
    }
    const visible = ok && (state.area === ALL_AREAS || pg.area === state.area);
    card.hidden = !visible;
    if (visible) shown += 1;
    paintMark(card, mark);
  }

  for (const [id, button] of areaButtons) {
    button.setAttribute('aria-pressed', id === state.area);
    button.querySelector('i').textContent = perArea[id] ?? 0;
  }
  for (const button of modeButtons) {
    const { mode } = button.dataset;
    button.setAttribute('aria-pressed', mode === state.mode);
    if (mode) button.querySelector('b').textContent = totals[mode];
  }

  const active = countActive(filters);
  $('#filters-label').textContent = active ? `Filters (${active} on)` : 'Filters';
  $('#count').textContent = `Showing ${plural(shown, 'PG')}`;
  $('#empty').hidden = shown > 0;
  $('#empty').textContent = emptyMessage(totals);

  saveView({ ...state, order: order.value, filters });
}

function setMark(id, mark) {
  if (mark) marks[id] = mark;
  else delete marks[id];
  saveMarks(marks);
  render();
}

function scrollToList() {
  const top = $('.hero').offsetTop + $('.hero').offsetHeight;
  if (window.scrollY > top) window.scrollTo(0, top);
}

list.addEventListener('click', ({ target }) => {
  const button = target.closest('[data-action]');
  if (!button) return;
  const card = button.closest('article');
  const { id } = card.dataset;
  const { action } = button.dataset;
  const before = marks[id] ?? '';
  const after = before === action ? '' : action;
  setMark(id, after);

  if (action === 'hide' || card.hidden) {
    const verb = after === 'hide' ? 'Hidden' : action === 'hide' ? 'Showing again' : 'Removed';
    showToast(`${verb}: ${card.querySelector('h2').textContent}`, () => setMark(id, before));
  }
});

for (const button of modeButtons) {
  button.addEventListener('click', () => {
    state.mode = button.dataset.mode;
    if (state.mode) state.area = ALL_AREAS;
    render();
    scrollToList();
  });
}

search.addEventListener('input', render);
order.addEventListener('change', () => { applyOrder(); render(); });
Object.values(inputs).forEach((input) => input.addEventListener('change', render));
$('#clear').addEventListener('click', () => {
  writeFilters(DEFAULT_FILTERS);
  search.value = '';
  render();
});

async function start() {
  if (saved.order) order.value = saved.order;
  writeFilters(saved.filters ?? DEFAULT_FILTERS);
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    pgs = await response.json();
  } catch (error) {
    console.error('Could not load PG data', error);
    $('#empty').hidden = false;
    $('#empty').textContent = 'The PG list could not load. Check your connection and reload the page.';
    return;
  }
  pgs.forEach((pg) => cards.set(pg.id, createCard(pg)));
  applyOrder();
  render();
}

start();
