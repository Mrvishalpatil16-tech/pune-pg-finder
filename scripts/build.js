// Writes index.html, one page per area and sitemap.xml from templates/page.html and data/pgs.json.
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { cardHtml } from '../assets/js/card.js';
import {
  ALL_AREAS, AREAS, DATA_DATE, DEFAULT_OFFICE, REPORT_URL, SITE_URL, STAY_LABELS,
} from '../assets/js/config.js';
import { sortPgs } from '../assets/js/filters.js';
import { esc, mapsUrl, plural } from '../assets/js/format.js';

const RELIABLE_REVIEWS = 25;

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const template = await read('templates/page.html');
const pgs = JSON.parse(await read('data/pgs.json'));
const scripts = (await readdir(new URL('assets/js/', root))).filter((file) => file.endsWith('.js')).sort();
const version = await hashAssets();

const areaUrl = (id) => `${SITE_URL}areas/${id}/`;
const inArea = (id) => (id === ALL_AREAS ? pgs : pgs.filter((pg) => pg.area === id));
const dateText = new Date(DATA_DATE).toLocaleDateString('en-IN', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

// A new version in every asset address makes browsers drop their old copies after a release.
async function hashAssets() {
  const hash = createHash('sha256');
  for (const file of ['assets/css/styles.css', ...scripts.map((name) => `assets/js/${name}`)]) {
    hash.update(await read(file));
  }
  return hash.digest('hex').slice(0, 8);
}

function importMap(base) {
  const prefix = base || './';
  const imports = Object.fromEntries(
    scripts.map((file) => [`${prefix}assets/js/${file}`, `${prefix}assets/js/${file}?v=${version}`]),
  );
  return JSON.stringify({ imports });
}

const radios = (name, options) => options.map(([value, label], index) =>
  `<label class="chip"><input type="radio" name="${name}" value="${value}"${index ? '' : ' checked'}>${label}</label>`).join('');

const areaTabs = (current) => [{ id: ALL_AREAS, name: 'All areas' }, ...AREAS].map(({ id, name }) =>
  `<button class="chip" type="button" data-area-tab="${id}" aria-pressed="${id === current}">${name} <span>${inArea(id).length}</span></button>`).join('\n    ');

const areaLinks = (base) => AREAS.map(({ id, name }) =>
  `<li><a href="${base}areas/${id}/">PG in ${name} <span>${plural(inArea(id).length, 'PG')}</span></a></li>`).join('\n      ');

function areaIntro(name, list) {
  const top = list.find((pg) => pg.reviews >= RELIABLE_REVIEWS);
  const start = `${plural(list.length, 'PG')} with Google ratings, phone numbers and photos.`;
  return top
    ? `${start} The top rated with ${RELIABLE_REVIEWS} or more reviews is ${top.name}, ${top.rating.toFixed(1)} stars.`
    : start;
}

const homeSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Pune PG Finder',
  url: SITE_URL,
  description: 'Find a PG in Pune near your office.',
  inLanguage: 'en-IN',
});

const areaSchema = ({ id, name }, list) => [
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'PG in Pune', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: `PG in ${name}`, item: areaUrl(id) },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `PGs in ${name}, Pune`,
    numberOfItems: list.length,
    itemListElement: list.map((pg, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'LodgingBusiness',
        name: pg.name,
        url: `${areaUrl(id)}#pg-${pg.id}`,
        ...(pg.phone && { telephone: pg.phone }),
        address: {
          '@type': 'PostalAddress',
          streetAddress: name,
          addressLocality: 'Pune',
          addressRegion: 'Maharashtra',
          addressCountry: 'IN',
        },
        geo: { '@type': 'GeoCoordinates', latitude: pg.lat, longitude: pg.lng },
        hasMap: mapsUrl(pg),
      },
    })),
  },
];

function fill(values) {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    if (!(key in values)) throw new Error(`templates/page.html uses unknown value ${key}`);
    return values[key];
  });
}

function page({ base, area, list, schema, ...text }) {
  return fill({
    ...text,
    root: base,
    home: base || './',
    area,
    version,
    siteUrl: SITE_URL,
    reportUrl: REPORT_URL,
    date: dateText,
    office: DEFAULT_OFFICE.name,
    count: plural(list.length, 'PG'),
    schema: JSON.stringify(schema).replace(/</g, '\\u003c'),
    importMap: importMap(base),
    areaTabs: areaTabs(area || ALL_AREAS),
    areaLinks: areaLinks(base),
    cards: list.map((pg) => `    ${cardHtml(pg, { root: base, office: DEFAULT_OFFICE, km: pg.distanceKm })}`).join('\n'),
    ratingOptions: radios('minRating', [[0, 'Any'], [4, '4.0 and up'], [4.5, '4.5 and up'], [4.8, '4.8 and up']]),
    kmOptions: radios('maxKm', [[0, 'Any'], [2, '2 km'], [4, '4 km'], [6, '6 km'], [10, '10 km']]),
    reviewOptions: radios('minReviews', [[0, 'Any'], [10, '10+'], [25, '25+'], [50, '50+'], [100, '100+']]),
    stayOptions: radios('stay', [['', 'Any'], ...Object.entries(STAY_LABELS)]),
  });
}

await writeFile(new URL('index.html', root), page({
  base: '',
  area: '',
  list: sortPgs(pgs, 'rating'),
  url: SITE_URL,
  title: `PG in Pune near your office: ${pgs.length} PGs with photos`,
  description: `Find a PG in Pune near your office. Compare ${pgs.length} PGs in Kharadi, Viman Nagar, Hinjewadi and more by distance, rating, photos and phone number.`,
  heading: 'Find a PG near your office',
  intro: `${pgs.length} PGs in Pune with photos, Google ratings and phone numbers. Set your office to see how far each one is.`,
  schema: homeSchema(),
}));

for (const area of AREAS) {
  const list = sortPgs(inArea(area.id), 'rating');
  const folder = new URL(`areas/${area.id}/`, root);
  await mkdir(folder, { recursive: true });
  await writeFile(new URL('index.html', folder), page({
    base: '../../',
    area: area.id,
    list,
    url: areaUrl(area.id),
    title: `PG in ${area.name}, Pune: ${list.length} PGs with photos and phone numbers`,
    description: `Compare ${list.length} PGs in ${area.name}, Pune by distance from your office, Google rating, photos and phone number.`,
    heading: `PG in ${area.name}, Pune`,
    intro: esc(areaIntro(area.name, list)),
    schema: areaSchema(area, list),
  }));
}

const urls = [SITE_URL, ...AREAS.map(({ id }) => areaUrl(id))];
await writeFile(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc><lastmod>${DATA_DATE}</lastmod></url>`).join('\n')}
</urlset>
`);

console.log(`Built ${urls.length} pages from ${pgs.length} PGs, version ${version}.`);
