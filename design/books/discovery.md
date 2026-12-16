# Book discovery

## Author checks and publication

The [December author review](author-review.md) covers the 322 recommendations that were visible on 16 December 2026. It records the evidence for each decision. The 289 retained records include six curated suggestions.

- Suggestions by familiar authors come from `app/books/data/discovery.json` and `discovery-reviewed.json`. Each work needs a `basedOn` ID for a collected book that credits its primary writer. Keep that writer first in the matching record. Reviewed series details take precedence.
- Open Library supplies leads. An author key must be paired with the correct name on a known work ID or ISBN at each refresh, including coauthored works. Up to three matching people are checked. Ambiguous results and authors with no known identifier match are skipped. The first 100 results can miss a match for prolific writers. Add directly researched suggestions to the reviewed file in those cases.
- Shared catalog records can still conflate people. The refresh only adds leads to a private queue. Neither that queue nor legacy cached candidates can supply public titles. The public API serves checked-in recommendations and refresh status. The browser requests just the status.
- This is a public, read-only library. Visitors can search, filter and follow links. The private queue has no visitor controls.

## New authors

The 50 selections in `app/books/data/new-authors.json` are curated separately. Each has a source link, a short summary, subjects and two `inspiredBy` entries explaining how it connects to specific books in the collection. Those two books appear first in Connections. Cover sources are in [new-author-covers.json](new-author-covers.json).

The catalog excludes a selection when a credited author joins the collection, the work is already present or a linked book disappears. To replenish the list, review a replacement, check both links and run `npm run books:test`. The automated refresh cannot add new authors.

## Local refresh

Run `npm run books:discover -- --author "Andy Weir"` after adding a book. Omit the author for a rotating batch of 30. The command writes only to ignored `.cache/books/discovery.json`. Use `npm run books:discover -- --pending` to see local leads. For scheduled runs, inspect the private Blob object separately.

1. Check a publisher or author bibliography for the specific work and writer. Compare it with the collected book identified by `basedOn`. Check contributor roles, translations, retitles, collections and series order. If unresolved, leave the lead private.
2. For approved entries, copy the checked fields including `basedOn` to the candidates array in `discovery.json`, or use `discovery-reviewed.json` for a curated publisher link or series. Record the evidence in the review log, add a checked summary and review the cover. For confirmed exclusions, record the work ID, title, reason and link in `discovery-excluded.json`. The next refresh drops reviewed IDs from the queue.
3. Run `npm run books:test` and review the change before publication. New public suggestions require a deployment.

Run `npm run books:covers` after refreshing discoveries to download missing covers
for the new snapshot. It batches exact Open Library work IDs and saves local assets
under `public/assets/books/discovery/`. Downloads are resumable. Review unresolved
titles against publisher pages and record replacements in
`app/books/data/discovery-covers.json`, with provenance in
`design/books/discovery-cover-sources.json`. This separate work-ID map survives
catalog refreshes, including API snapshots that contain no cover paths. Existing
reviewed edition covers take precedence. All displayed images are local assets.

## Deployment setup (not activated)

`vercel.json` schedules `/api/books/refresh` daily at 22:00 UTC (05:00 Bangkok).
Configure a **private Vercel Blob store** with `BLOB_READ_WRITE_TOKEN` and a strong
`CRON_SECRET` in the deployment environment. Vercel sends `Authorization: Bearer
<CRON_SECRET>`. Never put either secret in client code, source control or a URL.
The route is disabled without the secret and refuses deployed writes without Blob.
One private JSON object (`books/discovery.json`) stores the current snapshot;
there is no database. The public read route exposes only book metadata and check dates.

A daily run checks up to 30 authors, prioritizing those least recently attempted,
with a 210-second work budget and 12-second request timeout. A full catalog cycle
therefore takes multiple days. Failed lookups retain previous results. Storage
read failures abort a refresh rather than overwriting good data; public reads fall
back to the checked-in snapshot. Newly collected books are filtered at render time,
even before the next refresh. Scheduled tasks run only after deployment; no local
scheduler is installed. Review hosting limits and Blob costs before activation.

References: https://openlibrary.org/dev/docs/api/authors,
https://openlibrary.org/dev/docs/api/search,
https://vercel.com/docs/cron-jobs/manage-cron-jobs,
https://vercel.com/docs/vercel-blob/private-storage.

## Cover size policy — 2 November 2026

Discovery covers use local WebP files, bounded to 432 × 648 pixels without
upscaling. Downloads pass through `scripts/books/cover-image.ts`: quality 80,
then 70/60 only if needed to meet the 70 KiB ceiling. New sources must be at
least 210 pixels wide; blank scans are rejected. Cards declare their real
105px desktop / 70px mobile width to Next Image and load lazily.

`npm run books:optimize-covers` converts existing discovery covers and archives
originals under ignored `.cache/books/cover-originals`, outside the deployment.
`npm run books:test` checks local paths, dimensions, format and byte budgets.
Publisher/bookshop provenance is recorded in `discovery-cover-sources.json`.
Reviewed catalog exclusions persist across refreshes: namesakes, retail display
products and duplicate editions must not return as recommendations.

Historical cover audit (2 November 2026): 317 of 323 suggestions have covers; average 23.3 KB, maximum
69.3 KB. Higher-resolution editions replaced 19 small catalog thumbnails.
Two older Charles Silverstein titles (`Man to man`, `Family Matter`) retain
128px source images because larger verified editions were unavailable; those
are source limitations, not compression artifacts. Six missing images remain:
Texas Hill Country Loop (publisher image access denied), Brainy (no verified
usable cover), Burma and India (available preview is a title page or cropped
scan), Birdie and Beletta (ebook listing unavailable), Mary's prophet, and
The art of relaxation (no usable cover in the consulted catalogs). No books
were excluded solely for lacking a cover.

The per-file report is `audit-output/books/discovery-covers/image-budget.json`.
All original library covers were also measured: 355 stored files, 6.49 MB total,
18.3 KB average, 99 KB maximum. Lighthouse has not been run for this pass;
production performance will be measured after deployment as requested.
