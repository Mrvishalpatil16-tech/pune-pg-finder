# Pune PG Finder

Find a PG in Pune near your office. Compare 206 PGs by distance, Google rating, photos and phone number.

**Live site:** https://mrvishalpatil16-tech.github.io/pune-pg-finder/

![Pune PG Finder](assets/images/social-card.png)

## Features

- Set your office by search, current location or a tap on the map. Every distance updates by road
- See all PGs on a map, or browse 7 areas: Kalyani Nagar, Chandan Nagar, Kharadi, Yerawada, Viman Nagar, Wadgaon Sheri and Hinjewadi
- Filter by rating, distance, number of reviews, who can stay, photos and phone number
- Shortlist and hide PGs, with undo. Choices are saved in your browser
- Call a PG, get directions or read its Google reviews

## Project structure

```text
.
├── index.html               Home page (generated)
├── areas/<area>/index.html  Page for each area (generated)
├── sitemap.xml              Page list for search engines (generated)
├── templates/page.html      Markup for every page
├── scripts/build.js         Builds the pages and sitemap
├── data/pgs.json            All PG records
└── assets/
    ├── css/styles.css       Design tokens and styles
    ├── images/              Icon and sharing image
    ├── photos/<area>/       PG photos
    ├── vendor/leaflet/      Map library
    └── js/
        ├── main.js          Entry point: state, events and rendering
        ├── card.js          One PG in the list
        ├── distance.js      Road and straight-line distances
        ├── filters.js       Filter and sort rules
        ├── format.js        Text and links for one PG
        ├── map.js           Map and pins
        ├── office.js        Office picker
        ├── gallery.js       Photo viewer
        ├── dialog.js        Close behaviour for dialogs
        ├── storage.js       Saved choices, kept in localStorage
        ├── toast.js         Undo message
        └── config.js        Site address, areas, offices and labels
```

It is a static site with no dependencies. The build script needs Node.js 18 or later.

## Run locally

The page loads its data with `fetch`, so serve the folder instead of opening the file directly:

```bash
npm start
```

Then open http://localhost:8000.

## Update a PG

Edit its record in `data/pgs.json`. To add one, copy a record, give it a new `id`, and set `area` to an id from `assets/js/config.js`. Put its photos in `assets/photos/<area>/`, or leave `photos` as an empty list.

Then rebuild the pages and sitemap:

```bash
npm run build
```

Pushing to `main` updates the live site.

## Corrections

Own a PG listed here, or found a mistake? [Open an issue](https://github.com/Mrvishalpatil16-tech/pune-pg-finder/issues/new) to ask for a correction or removal.

## Data sources

Ratings, phone numbers and photos are from Google Maps, 22 December 2026. Photos belong to their uploaders.

The map, office search and road distances use the public [OpenStreetMap](https://www.openstreetmap.org/copyright), [Nominatim](https://nominatim.org/) and [OSRM](https://project-osrm.org/) servers. They are meant for light use, so switch to a paid or self-hosted service if the site gets heavy traffic. If routing is unavailable, the page shows straight-line distances and says so.
