/* global L */
import { esc, formatKm, plural } from './format.js';

const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const COLORS = { pg: '#ffcb2e', fav: '#d6293e', edge: '#1b2a4a' };

// The first view covers PGs within this distance, so one far suburb does not shrink the map.
const NEARBY_KM = 14;

export function createBaseMap(element, options = {}) {
  const map = L.map(element, options);
  L.tileLayer(TILES, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(map);
  return map;
}

export const officeIcon = () => L.divIcon({
  className: 'office-pin',
  html: '<svg aria-hidden="true"><use href="#icon-office"/></svg>',
  iconSize: [40, 48],
  iconAnchor: [20, 48],
});

export function createPgMap(element, { onOpen }) {
  const map = createBaseMap(element);
  const markers = new Map();
  let officeMarker = null;
  let bounds = null;

  element.addEventListener('click', ({ target }) => {
    const button = target.closest('[data-open]');
    if (button) onOpen(button.dataset.open);
  });

  return {
    addPgs(pgs, kmOf) {
      for (const pg of pgs) {
        const marker = L.circleMarker([pg.lat, pg.lng], { radius: 8, weight: 2, color: COLORS.edge, fillOpacity: 1, fillColor: COLORS.pg });
        marker.bindPopup(() => `<b class="popup-name">${esc(pg.name)}</b>
          <span>${pg.rating.toFixed(1)} stars, ${plural(pg.reviews, 'review')}</span>
          <span>${formatKm(kmOf(pg))} km from your office</span>
          <button class="btn btn-primary" type="button" data-open="${pg.id}">See this PG</button>`);
        markers.set(pg.id, marker);
      }
    },
    setOffice(office) {
      officeMarker?.remove();
      officeMarker = L.marker([office.lat, office.lng], { icon: officeIcon(), title: office.name, zIndexOffset: 1000 }).addTo(map);
    },
    show(visible, marks) {
      const near = [];
      const all = [];
      for (const [id, marker] of markers) {
        if (!visible.has(id)) {
          marker.remove();
          continue;
        }
        marker.setStyle({ fillColor: marks[id] === 'fav' ? COLORS.fav : COLORS.pg });
        if (!map.hasLayer(marker)) marker.addTo(map);
        const point = marker.getLatLng();
        all.push(point);
        if (officeMarker && point.distanceTo(officeMarker.getLatLng()) < NEARBY_KM * 1000) near.push(point);
      }
      const office = officeMarker ? [officeMarker.getLatLng()] : [];
      bounds = L.latLngBounds([...(near.length ? near : all), ...office]);
    },
    fit() {
      map.invalidateSize();
      if (bounds?.isValid()) map.fitBounds(bounds, { padding: [36, 36], maxZoom: 16, animate: false });
    },
    highlight(id, on) {
      const marker = markers.get(id);
      marker?.setRadius(on ? 13 : 8);
      if (on && map.hasLayer(marker)) marker.bringToFront();
    },
  };
}
