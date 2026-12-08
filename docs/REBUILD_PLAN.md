# prismsiting.com rebuild plan

Branch: `site-rebuild`. Nothing here touches the live pages until Quentin approves and merges.

## What exists today

- Vite multi-page app. `/` is the national nuclear siting model (`index.html`, `src/App.jsx`). `/illinois` is the rules tracker (`illinois/index.html`, `src/illinois/*`).
- The tracker reads one file, `public/data/illinois-rules.csv` (28 rows, last verified 2026-11-10), parsed by `src/illinois/rules.js`.
- County shapes: `public/data/illinois_counties.geojson`.
- `api/subscribe.js` is a Vercel function that adds emails to Kit (needs `KIT_API_KEY` and `KIT_FORM_ID`).
- Mapbox token comes from `VITE_MAPBOX_TOKEN`.

## Phase 1 (this branch, now): homepage mockup for approval

- New page at `/preview` built from the same CSV, so every number is real.
- The Illinois maps on the homepage are SVG drawn from the county GeoJSON with d3-geo, not Mapbox tiles. They load instantly, work in screenshots and search previews, and animate cleanly. The tracker keeps Mapbox for pan and zoom.
- Sections: header, hero, "The year Illinois hit pause" scroll story, "What changes next", offers and prices, how we verify, who's behind it, brief signup, footer.
- Motion: GSAP ScrollTrigger for the scroll story, Lenis for smooth scroll, one load sequence in the hero. Reduced motion shows final states.
- `DESIGN.md` at the repo root holds every token.

**Stop here for Quentin's approval.**

## Phase 2 (after approval)

1. Move to Next.js with static generation, or prerender the Vite pages if the migration is too heavy. Decide after the mockup is approved.
2. Move the CSV into a typed data file with build-time validation (every row needs a source and a verified date).
3. Homepage for real at `/`, nuclear model moved to `/nuclear`.
4. Tracker restyled to the design system.
5. One page per place at `/illinois/[place]`.
6. Services, method, about, brief archive and contact pages.
7. Metadata, Open Graph images, structured data, sitemap.
8. Lighthouse, accessibility and copy passes.

## TODO for Quentin

- Cal.com booking link (buttons use email for now).
- Stripe payment links for Rules Watch and the fixed-price offers.
- Turnaround times for each offer.
- New rows from the latest report: DeKalb, Yorkville, Elk Grove Village, City of McHenry ordinance. Several "next step" dates in the CSV have passed and need re-checking.
- Pick the hero line.
- Confirm what paid Rules Watch includes. The mockup says "an alert before each hearing, vote and pause end in the places you pick", so it differs from the free weekly email the tracker already offers.
- Confirm the neutrality line in "How we check every entry" ("We never lobby and never take a side on a project") is true for all your work, including the Grayslake tracker. Cut it if not.
