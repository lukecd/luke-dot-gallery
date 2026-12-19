# Luke.gallery

Luke Cassady-Dorion's personal portfolio, built with Next.js, React,
TypeScript, and Tailwind CSS.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Commands

- `npm run dev`: start the Next.js development server
- `npm run build`: create the production Next.js build
- `npm run start`: serve the production build
- `npm test`: build and verify the rendered portfolio
- `npm run lint`: lint the project

The repository uses the standard Next.js build pipeline and deploys directly to
Vercel from GitHub.

## Portfolio

The approved spaceport portfolio is the homepage at `/`. The old
`/lab/portfolio-redesign` preview permanently redirects there. Scene components
live in `app/components/portfolio/`; the original contact world, launch and
landing motion functions, smoke sprites and official Apple bezels are retained.
The collection links directly to the four app websites and the Mango Sky game page. Library opens `/books`.

`MediaFrame` gives docs, video and the square album cover the same presentation
mat. The retired fixed-scene portfolio, old navigation controller and unused
prototype components have been removed. See `design/portfolio-release.md` for
validation and asset provenance. Merges and production promotion remain Luke's.

## Optional website analytics

The consent banner uses the shared Sow/Catch the Light copy: “Your privacy choices”, “We save your choice in this browser. Google Analytics is optional and loads only if you accept it. We do not sell your data. Privacy policy.”, and **No analytics / Accept analytics**. Cookie settings stays available on public pages and in `/privacy`.

`NEXT_PUBLIC_GA_MEASUREMENT_ID` remains the existing public configuration. The Google tag is blocked until explicit acceptance, and only the production HTTPS `luke.gallery` host can send events. Queries, fragments, referrer paths, form contents and private/admin/authentication/lab/update routes are excluded by this integration. Pre-consent custom events are discarded rather than replayed. Advertising storage, Google signals and ad personalization are disabled in the tag.

Consent and analytics cookies last up to 180 days. Choosing No analytics later disables the loaded tag and clears this website’s Analytics cookies without clearing form inputs or other necessary cookies. Clearing storage or reaching the consent expiry asks again. The public privacy page explains Google Analytics, contact messages and provider links. This PR does not change the Google Analytics account’s retention, enhanced-measurement or linked-product settings.

Run `npm run analytics:test` for focused consent, privacy-boundary and withdrawal tests, `npm run lint`, `npx tsc --noEmit`, and `npm test` for the production build. Local visual checks can use an explicitly synthetic `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-TESTCONSENT`; localhost never sends analytics even after acceptance.
