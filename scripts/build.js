// Writes the area pages, the area links and footer in index.html, and sitemap.xml.
// Run `npm run build` after changing data/pgs.json or assets/js/config.js.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { AREAS, DATA_DATE, LANDMARK, REPORT_URL, SITE_URL } from '../assets/js/config.js';
import { sortPgs } from '../assets/js/filters.js';
import {
  callText, detailsText, distanceText, mapsUrl, photoAlt, plural, routeUrl,
} from '../assets/js/format.js';

const root = new URL('../', import.meta.url);
const pgs = JSON.parse(await readFile(new URL('data/pgs.json', root), 'utf8'));

const RELIABLE_REVIEWS = 25;
const dateText = new Date(DATA_DATE).toLocaleDateString('en-IN', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ESCAPES[char]);
const jsonLd = (data) => JSON.stringify(data, null, 2).replace(/</g, '\\u003c');

const areaUrl = (id) => `${SITE_URL}areas/${id}/`;
const inArea = (id) => sortPgs(pgs.filter((pg) => pg.area === id), 'rating');

const areaLinks = (base) => `<div class="area-links">
${AREAS.map(({ id, name }) => `      <a href="${base}areas/${id}/">PG in ${name} <span>${inArea(id).length}</span></a>`).join('\n')}
    </div>`;

const footer = () => `<footer>
  <div class="container">
    <p>Ratings, phone numbers and photos are from Google Maps, collected on ${dateText}. Photos belong to their uploaders. This is an independent listing and is not run by any PG or by Google.</p>
    <p>Distances are road estimates to ${LANDMARK.destination}, from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> data. Women-only PGs are not listed.</p>
    <p>Own a PG listed here, or found a mistake? <a href="${REPORT_URL}">Ask for a correction or removal</a>.</p>
  </div>
</footer>`;

function card(pg) {
  const photo = pg.photo
    ? `<div class="photo-strip" tabindex="0" aria-label="Photos of ${esc(pg.name)}, scroll sideways"><img loading="lazy" src="../../${pg.photo.src}" width="${pg.photo.width}" height="234" alt="${esc(photoAlt(pg))}"></div>`
    : '<div class="photo-strip is-empty">No usable photos on Google Maps yet</div>';
  const call = pg.phone
    ? `<a href="tel:${pg.phone}">${callText(pg)}</a>`
    : '<span class="no-phone">No phone listed</span>';
  return `  <article class="card" id="pg-${pg.id}">
    ${photo}
    <div class="card-body">
      <h2>${esc(pg.name)}</h2>
      <p class="card-meta"><b class="rating">★ ${pg.rating.toFixed(1)}</b> <span>${plural(pg.reviews, 'review')}</span> <span class="distance">${distanceText(pg)}</span></p>
      <p class="card-details">${esc(detailsText(pg))}${pg.note ? `<br>${esc(pg.note)}` : ''}</p>
      <div class="card-links">
        <a class="btn-primary" href="${mapsUrl(pg)}">Open in Google Maps</a>
        <a href="${esc(routeUrl(pg))}">Directions</a>
        ${call}
      </div>
    </div>
  </article>`;
}

function intro(name, list) {
  const reliable = list.filter((pg) => pg.reviews >= RELIABLE_REVIEWS);
  const nearest = sortPgs(list, 'distance')[0];
  const parts = [`${list.length} PGs in ${name}, ${list.filter((pg) => pg.photo).length} with photos.`];
  if (reliable.length) {
    const [top] = reliable;
    parts.push(`Highest rated with ${RELIABLE_REVIEWS} or more reviews: ${top.name}, ${top.rating.toFixed(1)} stars from ${top.reviews} reviews.`);
  }
  parts.push(`Closest to ${LANDMARK.name}: ${nearest.name}, ${nearest.distanceKm.toFixed(1)} km.`);
  return parts.join(' ');
}

function areaPage({ id, name }) {
  const list = inArea(id);
  const url = areaUrl(id);
  const title = `PG in ${name}, Pune: ${list.length} PGs with Photos and Phone Numbers`;
  const description = `Compare ${list.length} PGs in ${name}, Pune, sorted by Google rating. See room photos, reviews, phone numbers and directions for each PG.`;
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'PG in Pune', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: `PG in ${name}`, item: url },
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
          url: `${url}#pg-${pg.id}`,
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

  return `<!DOCTYPE html>
<!-- Generated by scripts/build.js. Edit data/pgs.json or the script, then run npm run build. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Pune PG Finder">
  <meta property="og:locale" content="en_IN">
  <meta property="og:title" content="PG in ${name}, Pune: compare ${list.length} PGs">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE_URL}assets/images/social-card.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#1746d1">
  <link rel="icon" href="../../assets/images/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="../../assets/css/styles.css">
  <script type="application/ld+json">
${jsonLd(schema)}
  </script>
</head>
<body>
<header class="site-header">
  <div class="container">
    <a class="brand" href="../../"><img src="../../assets/images/favicon.svg" width="32" height="32" alt="">Pune PG Finder</a>
    <a href="../../#guide">Before you book</a>
  </div>
</header>
<section class="hero">
  <div class="container">
    <p class="breadcrumb"><a href="../../">PG in Pune</a> / ${name}</p>
    <h1>PG in ${name}, Pune</h1>
    <p>${esc(intro(name, list))}</p>
    <a class="btn-finder" href="../../?area=${id}">Filter and shortlist these PGs</a>
  </div>
</section>
<main class="container card-grid">
${list.map(card).join('\n')}
</main>
<section class="guide">
  <div class="container">
    <h2>PGs in other areas</h2>
    ${areaLinks('../../')}
  </div>
</section>
${footer()}
</body>
</html>
`;
}

function fillSlot(html, slot, content) {
  const pattern = new RegExp(`(<!-- build:${slot} -->)[\\s\\S]*?(<!-- /build:${slot} -->)`);
  if (!pattern.test(html)) throw new Error(`index.html has no build:${slot} slot`);
  return html.replace(pattern, (match, open, close) => `${open}\n${content}\n${close}`);
}

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[SITE_URL, ...AREAS.map(({ id }) => areaUrl(id))].map((url) => `  <url><loc>${url}</loc><lastmod>${DATA_DATE}</lastmod></url>`).join('\n')}
</urlset>
`;

for (const area of AREAS) {
  const folder = new URL(`areas/${area.id}/`, root);
  await mkdir(folder, { recursive: true });
  await writeFile(new URL('index.html', folder), areaPage(area));
}

const homeFile = new URL('index.html', root);
let home = await readFile(homeFile, 'utf8');
home = fillSlot(home, 'areas', `    ${areaLinks('')}`);
home = fillSlot(home, 'footer', footer());
await writeFile(homeFile, home);
await writeFile(new URL('sitemap.xml', root), sitemap());

console.log(`Built ${AREAS.length} area pages and sitemap.xml from ${pgs.length} PGs.`);
