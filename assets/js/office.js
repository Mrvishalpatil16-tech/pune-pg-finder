/* global L */
// Dialog for choosing an office by search, current location, popular place or a tap on the map.
import { POPULAR_OFFICES, PUNE_BOUNDS } from './config.js';
import { createBaseMap, officeIcon } from './map.js';

const API = 'https://nominatim.openstreetmap.org/';
const PLACE_ZOOM = 15;

const dialog = document.querySelector('#office-dialog');
const form = dialog.querySelector('form');
const input = dialog.querySelector('#office-search');
const results = dialog.querySelector('#office-results');
const status = dialog.querySelector('#office-status');
const confirm = dialog.querySelector('#office-confirm');
const chosen = dialog.querySelector('#office-chosen');

let map = null;
let pin = null;
let draft = null;
let onChoose = () => {};
let lookup = 0;

const round = (value) => Number(value.toFixed(5));
const shortName = (place) => place.name || place.display_name.split(',').slice(0, 2).join(',');

async function nominatim(path, params) {
  const query = new URLSearchParams({ format: 'jsonv2', 'accept-language': 'en', ...params });
  const response = await fetch(`${API}${path}?${query}`);
  if (!response.ok) throw new Error(`Place search failed with HTTP ${response.status}`);
  return response.json();
}

function setDraft(office, { zoom = true } = {}) {
  draft = office;
  chosen.textContent = office.name;
  confirm.disabled = false;
  const point = [office.lat, office.lng];
  if (!pin) {
    pin = L.marker(point, { icon: officeIcon(), draggable: true, title: 'Drag to move your office' }).addTo(map);
    pin.on('dragend', () => pickPoint(pin.getLatLng()));
  }
  pin.setLatLng(point);
  if (zoom) map.setView(point, PLACE_ZOOM);
}

async function pickPoint({ lat, lng }, fallback = 'Pinned location') {
  const id = ++lookup;
  const office = { name: fallback, lat: round(lat), lng: round(lng) };
  setDraft(office, { zoom: false });
  try {
    const place = await nominatim('reverse', { lat: office.lat, lon: office.lng, zoom: 17 });
    if (id === lookup && place.display_name) setDraft({ ...office, name: shortName(place) }, { zoom: false });
  } catch (error) {
    console.warn('Could not name this location', error);
  }
}

function showResults(places) {
  results.replaceChildren(...places.map((place) => {
    const button = document.createElement('button');
    const name = document.createElement('b');
    const address = document.createElement('span');
    button.type = 'button';
    button.className = 'place';
    name.textContent = shortName(place);
    address.textContent = place.display_name.split(',').slice(1, 5).join(',').trim();
    button.append(name, address);
    button.addEventListener('click', () => {
      lookup += 1;
      setDraft({ name: shortName(place), lat: round(Number(place.lat)), lng: round(Number(place.lon)) });
      results.replaceChildren();
      status.textContent = 'Not quite right? Tap the map or drag the pin.';
    });
    return button;
  }));
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = input.value.trim();
  if (!query) return;
  const { west, north, east, south } = PUNE_BOUNDS;
  status.textContent = 'Searching…';
  results.replaceChildren();
  try {
    const places = await nominatim('search', {
      q: query, limit: 5, countrycodes: 'in', viewbox: `${west},${north},${east},${south}`, bounded: 1,
    });
    showResults(places);
    status.textContent = places.length
      ? 'Choose your office from the list.'
      : 'No match in Pune. Try the building or area name, or tap your office on the map.';
  } catch (error) {
    console.error(error);
    status.textContent = 'Search is not available right now. Tap your office on the map.';
  }
});

dialog.querySelector('#office-locate').addEventListener('click', () => {
  if (!navigator.geolocation) {
    status.textContent = 'This browser cannot share your location. Search or tap the map.';
    return;
  }
  status.textContent = 'Finding your location…';
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      map.setView([coords.latitude, coords.longitude], PLACE_ZOOM);
      pickPoint({ lat: coords.latitude, lng: coords.longitude }, 'My location');
      status.textContent = 'Not quite right? Tap the map or drag the pin.';
    },
    () => { status.textContent = 'Location is blocked. Allow it in your browser, or search instead.'; },
    { enableHighAccuracy: true, timeout: 10000 },
  );
});

for (const office of POPULAR_OFFICES) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chip';
  button.textContent = office.name;
  button.addEventListener('click', () => { lookup += 1; results.replaceChildren(); setDraft(office); });
  dialog.querySelector('#office-popular').append(button);
}

confirm.addEventListener('click', () => {
  dialog.close();
  onChoose(draft);
});

export function openOfficeDialog(current, callback) {
  onChoose = callback;
  input.value = '';
  results.replaceChildren();
  status.textContent = 'You can also tap your office on the map.';
  dialog.showModal();
  if (!map) {
    map = createBaseMap(dialog.querySelector('#office-map'));
    map.on('click', ({ latlng }) => pickPoint(latlng));
  }
  map.invalidateSize();
  setDraft(current);
}
