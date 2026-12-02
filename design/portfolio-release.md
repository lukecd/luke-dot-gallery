# Homepage portfolio release — 2 December 2026

The approved spaceport redesign is the homepage at `/`. The previous lab route
permanently redirects to `/`; it no longer renders a second portfolio or sets
homepage noindex metadata. The canonical URL remains `https://luke.gallery/`.
The rest of the lab stays excluded by robots.txt.

## Accepted composition

- Architectural opening and approved product-building headline; original launch
  artwork, exhaust and smoke sequence.
- All four apps together, using unchanged screenshots inside official Apple
  portrait bezels. Whole collection/captions fit a normal desktop viewport;
  mobile uses two rows. Links open the actual app websites.
- Work, Film and Music share type, a continuous sky and single star dividers.
  DFlow remains capped at 800px. All three players use native lazy loading.
- One shared `MediaFrame` mat surrounds docs, videos and the square album.
  Its aspect ratio is an explicit primitive prop; the album art is uncropped.
- Original contact world and Library invitation. Clear touchdown precedes form
  reveal. Direct Contact navigation opens the completed form.
- Library remains `/books`. Header order is Apps, Work, Library, Contact.

The old fixed-scene renderer, per-project components, menu/scroll controller,
unused scene data and obsolete prototype forms/stories are removed. CSS for
those surfaces is removed. Shared original art, smoke/motion helpers, contact
form, stars and Library components remain. The no-JavaScript stylesheet now
supports the document-flow homepage and exposes email/Library links.

## Asset provenance

New production assets are the four app screenshots under
`public/assets/portfolio-apps/` and the official Apple portrait bezel/metadata
under `public/assets/devices/apple/`. Their adjacent READMEs record sources;
Apple's supplied license is retained. No new artwork was generated for the
album frame or this promotion. Earlier generated candidates remain local design
studies and are not shipped. All raster sources are local; external links and
video embeds retain their existing destinations.

The recent Frequency 2 library addition is included separately, with its exact
cover and confirmed 7 November 2026 Kindle purchase, authors and series order 2.
Private order IDs and prices are excluded.

## Browser verification

Evidence is in `audit-output/portfolio-homepage/`. The three consecutive clean
passes used the homepage itself, with no visual/behavioral changes between:

1. Desktop 1440×900: fresh root reload, complete opening, compact Apps, framed
   Work/Film and square album. Native scroll from Music through descent,
   unobscured touchdown (land fraction 1, form reveal 0), then original form and
   Library invitation. The single sky has no tiled seam or middle hangar.
2. Mobile 390×844: fresh root reload, four-item header, Library click to the
   existing collection and Back, Apps anchor/two-column collection, square album
   above its copy and both music links. Contact anchor reaches a visible enabled
   form and intact Library invitation. No horizontal overflow/broken loaded images.
3. Compact desktop 1366×768: old lab URL redirects to root; fresh root reload;
   native scroll shows actual launch smoke and lifted rocket. Framed album,
   keyboard Tab to Spotify with visible focus outline, then native Contact link
   to completed landing/form. One H1, no overflow/broken loaded images.

Typography, palette, architecture, screenshots, dividers and footer were compared
with the accepted local preview and preceding QA captures. The album border is
the only new visual treatment. Viewport overrides were reset; preview remains
at the main homepage. Contact delivery, native apps, OS reduced-motion toggle
and a JavaScript-disabled browser session were not rerun. Static fallback source
and contact JSON contract were reviewed. Existing reduced-motion rules remain.

## Release boundary

Prepared from updated `origin/main` in an isolated worktree, retaining the
already-merged privacy and Catch the Light backend changes. No backend/API or
migration changes are part of the redesign. Other local studies and changes
are preserved. Production promotion and merging remain Luke's responsibility.

## Final automated checks

- Node 24.18.0: `npm test -- -- --webpack` passed compilation, TypeScript,
  all 33 static pages and build traces. Webpack is selected because the default
  Turbopack build previously stalled. A first sandboxed clean build could not
  resolve Google Fonts; retry with network access passed without code changes.
- `npm run lint`: zero errors; the three existing admin image warnings remain.
- `npm run analytics:test`: all 3 consent/privacy tests passed.
- `npm run books:test`: all 27 library/discovery/cover checks passed.
- SEO checks passed against the development homepage and the separate Node 24
  production build: canonical/indexable root, complete server-rendered work,
  native lazy players, contact and Library links, books, robots, sitemap, 404,
  and the lab-to-root 308 redirect.
- Local production asset paths and `git diff --check` passed.

No real messages, app builds, database changes, merge or production promotion.
