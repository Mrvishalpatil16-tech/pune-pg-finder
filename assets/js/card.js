import { callText, detailsText, distanceText, mapsUrl, photoAlt, plural, routeUrl } from './format.js';

function el(tag, props = {}, children = []) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function photoStrip(pg) {
  if (!pg.photo) {
    return el('div', { className: 'photo-strip is-empty', textContent: 'No usable photos on Google Maps yet' });
  }
  const { src, width } = pg.photo;
  const img = el('img', {
    loading: 'lazy',
    width,
    height: 234,
    alt: photoAlt(pg),
    src,
  });
  const strip = el('div', { className: 'photo-strip', tabIndex: 0 }, [img]);
  strip.setAttribute('aria-label', `Photos of ${pg.name}, scroll sideways`);
  return strip;
}

function details(pg) {
  const line = el('p', { className: 'card-details' }, [detailsText(pg)]);
  if (pg.note) line.append(el('br'), pg.note);
  return line;
}

function callLink(pg) {
  if (!pg.phone) return el('span', { className: 'no-phone', textContent: 'No phone listed' });
  return el('a', { href: `tel:${pg.phone}`, textContent: callText(pg) });
}

function button(className, action) {
  const node = el('button', { className, type: 'button' });
  node.dataset.action = action;
  return node;
}

export function createCard(pg) {
  const card = el('article', { className: 'card' }, [
    photoStrip(pg),
    el('div', { className: 'card-body' }, [
      el('h2', { textContent: pg.name }),
      el('p', { className: 'card-meta' }, [
        el('b', { className: 'rating', textContent: `★ ${pg.rating.toFixed(1)}` }),
        el('span', { textContent: plural(pg.reviews, 'review') }),
        el('span', { className: 'distance', textContent: distanceText(pg) }),
      ]),
      details(pg),
      el('div', { className: 'card-marks' }, [button('btn-shortlist', 'fav'), button('btn-hide', 'hide')]),
      el('div', { className: 'card-links' }, [
        el('a', { className: 'btn-primary', href: mapsUrl(pg), textContent: 'Open in Google Maps' }),
        el('a', { href: routeUrl(pg), textContent: 'Directions' }),
        callLink(pg),
      ]),
    ]),
  ]);
  card.dataset.id = pg.id;
  return card;
}

export function paintMark(card, mark) {
  const fav = card.querySelector('.btn-shortlist');
  const hide = card.querySelector('.btn-hide');
  card.classList.toggle('is-shortlisted', mark === 'fav');
  fav.setAttribute('aria-pressed', mark === 'fav');
  fav.textContent = mark === 'fav' ? '★ Shortlisted' : '☆ Shortlist';
  hide.setAttribute('aria-pressed', mark === 'hide');
  hide.textContent = mark === 'hide' ? 'Show again' : 'Hide';
}
