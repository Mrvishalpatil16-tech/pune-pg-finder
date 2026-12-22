export const DEFAULT_FILTERS = {
  minRating: 0,
  maxKm: 99,
  minReviews: 0,
  stay: '',
  hasPhoto: false,
  hasPhone: false,
};

export const countActive = (filters) =>
  Object.keys(DEFAULT_FILTERS).filter((key) => filters[key] !== DEFAULT_FILTERS[key]).length;

// mode: '' shows everything except hidden PGs; 'fav' and 'hide' show only that mark.
export function matches(pg, filters, { mode, mark, query }) {
  const inMode = mode ? mark === mode : mark !== 'hide';
  return (
    inMode &&
    pg.rating >= filters.minRating &&
    pg.distanceKm <= filters.maxKm &&
    pg.reviews >= filters.minReviews &&
    (!filters.stay || (pg.stay ?? 'unknown') === filters.stay) &&
    (!filters.hasPhoto || pg.photo !== null) &&
    (!filters.hasPhone || pg.phone !== null) &&
    pg.name.toLowerCase().includes(query)
  );
}

const SORTERS = {
  rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
  distance: (a, b) => a.distanceKm - b.distanceKm,
  reviews: (a, b) => b.reviews - a.reviews,
};

export const sortPgs = (pgs, order) => [...pgs].sort(SORTERS[order] ?? SORTERS.rating);
