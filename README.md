# PicPath

A responsive, frontend-only photography workspace built with React, Vite, Tailwind CSS, React Router, Lucide and Framer Motion.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build:

```sh
npm run build
npm run preview
```

For static hosting, configure the host to serve `index.html` for application routes.

## Features

- Dashboard with search, theme controls, saved collections and activity
- India-only location discovery with state, city, category, destination type and light filters
- Interactive Leaflet map with OpenStreetMap tiles, clustered destination markers, map popups and location detail pages
- Pose Studio with reference photos, instructions, filters and favourites
- Shoot planning with editable checklists and sample forecasts
- Profile, photo uploads, collections and gallery management
- Camera settings playground, inspiration library and simulated assistant
- Local demo login and signup

All data stays in the browser's LocalStorage. Login and signup are demonstrations and do not provide authentication. Weather and assistant responses are simulated. Uploaded images are resized before storage; available storage depends on the browser. Settings includes a confirmed demo data reset.

## India location data and map

The discovery catalog contains 88 India destinations across 19 states and union territories. Coordinates use the GeoNames geographical database; large regions and landmarks use a representative nearby center. Map imagery comes from OpenStreetMap's standard tile service and is attributed in the map. See the [GeoNames data license](https://www.geonames.org/terms.html) and [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/) before changing data sources or tile behavior.

## Photography

Photos are bundled in `public/images` for reliable offline display. The original Unsplash image identifiers are listed in `scripts/fetch-assets.py`. The banner combines a [photographer on a mountain](https://unsplash.com/photos/silhouette-photography-of-person-seating-on-rock-in-front-of-mountains-IZ1MgnHQKms) with a [mountain landscape](https://images.unsplash.com/photo-1506905925346-21bda4d32df4). The photographer photo is color graded for the banner. The profile portrait is cropped from [Tarikul Raana's photograph](https://unsplash.com/photos/a-man-wearing-sunglasses-and-a-black-shirt-cPrYrZpPwsI). See the [Unsplash License](https://unsplash.com/license) for usage terms.

To fetch the original photos again, run `python3 scripts/fetch-assets.py`. The prepared banner and avatar are already included.
