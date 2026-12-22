// Text and links for one PG, shared by the browser and the page build.
import { AREAS, STAY_LABELS } from './config.js';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const areaNames = Object.fromEntries(AREAS.map(({ id, name }) => [id, name]));

export const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ESCAPES[char]);
export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
export const areaName = (pg) => areaNames[pg.area];
export const stayLabel = (pg) => STAY_LABELS[pg.stay] ?? 'Ask who can stay';
export const formatKm = (km) => (km < 100 ? km.toFixed(1) : String(Math.round(km)));

export const mapsUrl = (pg) => `https://www.google.com/maps?cid=${pg.cid}`;

export function directionsUrl(pg, office) {
  const params = new URLSearchParams({
    api: '1',
    origin: `${pg.lat},${pg.lng}`,
    destination: `${office.lat},${office.lng}`,
  });
  return `https://www.google.com/maps/dir/?${params}`;
}

export function formatPhone(phone) {
  const local = phone.replace('+91', '');
  return `${local.slice(0, 5)} ${local.slice(5)}`;
}
