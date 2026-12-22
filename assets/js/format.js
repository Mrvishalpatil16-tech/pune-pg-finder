// Text and links for one PG, shared by the live page and the area page build.
import { AREAS, FEW_REVIEWS, LANDMARK, STAY_LABELS } from './config.js';

const areaNames = Object.fromEntries(AREAS.map(({ id, name }) => [id, name]));

export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export const mapsUrl = (pg) => `https://www.google.com/maps?cid=${pg.cid}`;

export function routeUrl(pg) {
  const params = new URLSearchParams({
    api: '1',
    origin: `${pg.lat},${pg.lng}`,
    destination: LANDMARK.destination,
  });
  return `https://www.google.com/maps/dir/?${params}`;
}

export function callText(pg) {
  const local = pg.phone.replace('+91', '');
  return `Call ${local.slice(0, 5)} ${local.slice(5)}`;
}

export const distanceText = (pg) => `${pg.distanceKm.toFixed(1)} km to ${LANDMARK.name}`;

export const photoAlt = (pg) => `${pg.name}, PG in ${areaNames[pg.area]}, Pune`;

export function detailsText(pg) {
  const parts = [areaNames[pg.area]];
  if (pg.stay) parts.push(STAY_LABELS[pg.stay]);
  if (pg.reviews < FEW_REVIEWS) parts.push('Few reviews, so visit before trusting the stars');
  return parts.join(' · ');
}
