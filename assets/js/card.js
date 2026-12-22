import { FEW_REVIEWS } from './config.js';
import {
  areaName, directionsUrl, esc, formatKm, formatPhone, mapsUrl, plural, stayLabel,
} from './format.js';

export const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;

function thumbnail(pg, root) {
  if (!pg.photos.length) {
    return `<div class="pg-photo pg-photo-empty">${icon('photo')}<span>No photos</span></div>`;
  }
  return `<button class="pg-photo" type="button" data-action="photos" aria-label="See ${plural(pg.photos.length, 'photo')} of ${esc(pg.name)}">
        <img src="${root}${pg.photos[0]}" width="253" height="234" loading="lazy" alt="${esc(`${pg.name}, PG in ${areaName(pg)}, Pune`)}">
        <span class="photo-count">${icon('photo')}${pg.photos.length}</span>
      </button>`;
}

const callButton = (pg) => (pg.phone
  ? `<a class="btn btn-primary" href="tel:${pg.phone}" aria-label="Call ${esc(pg.name)} on ${formatPhone(pg.phone)}">${icon('phone')}Call</a>`
  : `<span class="btn btn-disabled">${icon('phone')}No phone</span>`);

export function cardHtml(pg, { root, office, km }) {
  const notes = [
    pg.reviews < FEW_REVIEWS && 'Few reviews, so visit before trusting the stars.',
    pg.note && `${esc(pg.note)}.`,
  ].filter(Boolean);
  return `<article class="pg" id="pg-${pg.id}" data-id="${pg.id}">
      ${thumbnail(pg, root)}
      <div class="pg-info">
        <h2>${esc(pg.name)}</h2>
        <p class="pg-rating">${icon('star')}<b>${pg.rating.toFixed(1)}</b> <span>${plural(pg.reviews, 'review')}</span></p>
        <p class="pg-facts"><span>${areaName(pg)}</span><span>${stayLabel(pg)}</span></p>
        ${notes.length ? `<p class="pg-note">${notes.join(' ')}</p>` : ''}
      </div>
      <div class="stone" data-km><b>${formatKm(km)}</b><span>km</span></div>
      <div class="pg-actions">
        ${callButton(pg)}
        <a class="btn" data-directions href="${esc(directionsUrl(pg, office))}" target="_blank" rel="noopener">${icon('route')}Directions</a>
        <a class="btn" href="${mapsUrl(pg)}" target="_blank" rel="noopener">${icon('pin')}Reviews</a>
        <button class="btn btn-icon" type="button" data-action="fav" aria-pressed="false" aria-label="Shortlist ${esc(pg.name)}">${icon('heart')}</button>
        <button class="btn btn-icon" type="button" data-action="hide" aria-pressed="false" aria-label="Hide ${esc(pg.name)}">${icon('hide')}</button>
      </div>
    </article>`;
}

export function paintDistance(card, pg, { office, km, isRoad }) {
  const stone = card.querySelector('[data-km]');
  stone.querySelector('b').textContent = formatKm(km);
  stone.title = isRoad ? `By road to ${office.name}` : `Straight line to ${office.name}`;
  card.querySelector('[data-directions]').href = directionsUrl(pg, office);
}

export function paintMark(card, mark) {
  card.classList.toggle('is-shortlisted', mark === 'fav');
  card.querySelector('[data-action="fav"]').setAttribute('aria-pressed', mark === 'fav');
  card.querySelector('[data-action="hide"]').setAttribute('aria-pressed', mark === 'hide');
}
