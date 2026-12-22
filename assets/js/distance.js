// Distances from every PG to the chosen office.
import { DEFAULT_OFFICE } from './config.js';

const ROUTER = 'https://router.project-osrm.org/table/v1/driving/';
const BATCH = 90;
const TIMEOUT_MS = 12000;
const EARTH_KM = 6371;

const toRad = (degrees) => (degrees * Math.PI) / 180;

export function straightLineKm(from, to) {
  const lat = toRad(to.lat - from.lat);
  const lng = toRad(to.lng - from.lng);
  const a = Math.sin(lat / 2) ** 2
    + Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(lng / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(a));
}

const isDefault = (office) => office.lat === DEFAULT_OFFICE.lat && office.lng === DEFAULT_OFFICE.lng;

export function instantDistances(pgs, office) {
  const isRoad = isDefault(office);
  return {
    isRoad,
    km: new Map(pgs.map((pg) => [pg.id, isRoad ? pg.distanceKm : straightLineKm(pg, office)])),
  };
}

async function roadBatch(pgs, office) {
  const points = [office, ...pgs].map(({ lat, lng }) => `${lng},${lat}`).join(';');
  const response = await fetch(`${ROUTER}${points}?destinations=0&annotations=distance`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Routing failed with HTTP ${response.status}`);
  const { distances } = await response.json();
  return pgs.map((pg, index) => {
    const metres = distances[index + 1][0];
    if (metres === null) throw new Error(`No road route from ${pg.name}`);
    return [pg.id, metres / 1000];
  });
}

export async function roadDistances(pgs, office) {
  const batches = [];
  for (let i = 0; i < pgs.length; i += BATCH) batches.push(roadBatch(pgs.slice(i, i + BATCH), office));
  return { isRoad: true, km: new Map((await Promise.all(batches)).flat()) };
}
