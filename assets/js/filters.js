export const DEFAULT_FILTERS = {
  minRating: 0,
  maxKm: 0,
  minReviews: 0,
  stay: '',
  hasPhoto: false,
  hasPhone: false,
};

export const countActive = (filters) =>
  Object.keys(DEFAULT_FILTERS).filter((key) => filters[key] !== DEFAULT_FILTERS[key]).length;

// mode: '' shows everything except hidden PGs; 'fav' and 'hide' show only that mark.
export function matches(pg, filters, { mode, mark, query, km }) {
  const inMode = mode ? mark === mode : mark !== 'hide';
  return (
    inMode &&
    pg.rating >= filters.minRating &&
    (!filters.maxKm || km <= filters.maxKm) &&
    pg.reviews >= filters.minReviews &&
    (!filters.stay || pg.stay === filters.stay) &&
    (!filters.hasPhoto || pg.photos.length > 0) &&
    (!filters.hasPhone || pg.phone !== null) &&
    pg.name.toLowerCase().includes(query)
  );
}

export function sortPgs(pgs, order, kmOf = (pg) => pg.distanceKm) {
  const byRating = (a, b) => b.rating - a.rating || b.reviews - a.reviews;
  const sorters = {
    rating: byRating,
    distance: (a, b) => kmOf(a) - kmOf(b) || byRating(a, b),
    reviews: (a, b) => b.reviews - a.reviews,
  };
  return [...pgs].sort(sorters[order] ?? byRating);
}
