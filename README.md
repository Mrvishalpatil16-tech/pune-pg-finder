# Pune PG Finder

Compare 206 PGs in Pune by area, with photos, Google ratings and road distance to Cerebrum IT Park, Kalyani Nagar.

**Live site:** https://mrvishalpatil16-tech.github.io/pune-pg-finder/

## Features

- Area tabs: Kalyani Nagar, Chandan Nagar, Kharadi, Yerawada, Viman Nagar, Wadgaon Sheri, Hinjewadi
- Filters: stars, distance, number of reviews, who can stay, has photos, has phone number
- Sort by stars, distance or reviews, and search by name
- Shortlist and hide PGs, with undo. Choices are saved in your browser
- Direct links to Google Maps, directions and phone numbers

## Project structure

```text
.
├── index.html               Finder page
├── areas/<area>/index.html  Page for each area (generated)
├── sitemap.xml              Page list for search engines (generated)
├── assets/
│   ├── css/styles.css       Styles, with light and dark themes
│   ├── images/              Icon and sharing image
│   ├── js/
│   │   ├── main.js          Entry point: state, events and rendering
│   │   ├── card.js          Builds one PG card
│   │   ├── filters.js       Filter and sort rules
│   │   ├── format.js        Text and links for one PG
│   │   ├── storage.js       Shortlist and view, kept in localStorage
│   │   ├── toast.js         Undo message
│   │   └── config.js        Site address, areas, landmark and labels
│   └── photos/<area>/       One photo strip per PG
├── data/pgs.json            All PG records
└── scripts/build.js         Builds the area pages and sitemap
```

It is a static site with no dependencies. The build script needs Node.js 18 or later.

## Run locally

The page loads its data with `fetch`, so serve the folder instead of opening the file directly:

```bash
npm start
```

Then open http://localhost:8000.

## Update a PG

Edit its record in `data/pgs.json`. To add one, copy a record, give it a new `id`, and set `area` to an id from `assets/js/config.js`. Put its photo in `assets/photos/<area>/`, or set `photo` to `null`.

Then rebuild the area pages and sitemap:

```bash
npm run build
```

Pushing to `main` updates the live site.

## Corrections

Own a PG listed here, or found a mistake? [Open an issue](https://github.com/Mrvishalpatil16-tech/pune-pg-finder/issues/new) to ask for a correction or removal.

## Data sources

Ratings, phone numbers and photos are from Google Maps, 22 December 2026. Photos belong to their uploaders. Distances are road estimates from OpenStreetMap data.
