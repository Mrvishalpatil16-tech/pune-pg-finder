export const SITE_URL = 'https://mrvishalpatil16-tech.github.io/pune-pg-finder/';
export const REPORT_URL = 'https://github.com/Mrvishalpatil16-tech/pune-pg-finder/issues/new';

// Date the ratings, phone numbers and photos were collected.
export const DATA_DATE = '2026-12-22';

// The distances stored in data/pgs.json are by road to this office.
export const DEFAULT_OFFICE = { name: 'Cerebrum IT Park', lat: 18.5444, lng: 73.9111 };

export const POPULAR_OFFICES = [
  DEFAULT_OFFICE,
  { name: 'EON Free Zone', lat: 18.5518, lng: 73.9512 },
  { name: 'World Trade Center', lat: 18.5507, lng: 73.948 },
  { name: 'Commerzone Yerawada', lat: 18.5623, lng: 73.8841 },
  { name: 'Magarpatta Cybercity', lat: 18.517, lng: 73.927 },
  { name: 'Hinjewadi Infotech Park', lat: 18.5811, lng: 73.7406 },
];

// Longitude and latitude box used to keep office search inside the Pune region.
export const PUNE_BOUNDS = { west: 73.6, north: 18.75, east: 74.1, south: 18.35 };

export const AREAS = [
  { id: 'kalyani-nagar', name: 'Kalyani Nagar' },
  { id: 'chandan-nagar', name: 'Chandan Nagar' },
  { id: 'kharadi', name: 'Kharadi' },
  { id: 'yerawada', name: 'Yerawada' },
  { id: 'viman-nagar', name: 'Viman Nagar' },
  { id: 'wadgaon-sheri', name: 'Wadgaon Sheri' },
  { id: 'hinjewadi', name: 'Hinjewadi' },
];

export const ALL_AREAS = 'all';

export const STAY_LABELS = {
  men: 'Men only',
  mixed: 'Boys and girls',
  couples: 'Couples',
};

// Below this many reviews, a PG shows a warning that its rating is unreliable.
export const FEW_REVIEWS = 10;
