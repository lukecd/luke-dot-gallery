import assert from "node:assert/strict";

const base = process.argv[2] ?? "http://localhost:3000";
const origin = "https://luke.gallery";
const paths = ["/", "/books", "/books?year=1997", "/books?view=connections&focus=b0dptpnlyl", "/books?view=next", "/robots.txt", "/sitemap.xml", "/seo-check-does-not-exist"];
const responses = await Promise.all(paths.map(async path => {
  const response = await fetch(`${base}${path}`);
  return { path, status: response.status, html: await response.text() };
}));
const page = (path: string) => responses.find(response => response.path === path)!;
const content = (html: string) => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");

for (const { path, status, html } of responses.filter(response => response.path === "/" || response.path.startsWith("/books"))) {
  assert.equal(status, 200, path);
  assert.match(html, /<title>[^<]*Luke Cassady-Dorion/, `Full-name title: ${path}`);
  const canonical = path === "/" ? `${origin}/` : `${origin}/books`;
  const actualCanonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(new URL(actualCanonical ?? base).href, canonical, `Canonical: ${path}`);
  assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i, `Indexable: ${path}`);
  assert.match(html, /property="og:image"/, `Share image: ${path}`);
  assert.match(html, /name="twitter:card" content="summary_large_image"/, `Social card: ${path}`);
  assert.match(content(html), /<h1[\s>]/, `Server-rendered heading: ${path}`);
  const schema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
  assert.ok(schema.some(data => data["@graph"]?.some((entity: Record<string, unknown>) => entity["@type"] === "Person")), `Person schema: ${path}`);
  if (path.startsWith("/books")) assert.ok(schema.some(data => data["@type"] === "CollectionPage"), `Collection schema: ${path}`);
}

const home = content(page("/").html);
for (const heading of ["Apps", "Work", "Film", "Music"]) {
  assert.match(home, new RegExp(`<h2[^>]*>${heading}</h2>`), `Chapter in initial HTML: ${heading}`);
}
for (const title of ["Sow", "Ramble Patch", "Relaxation Station", "Catch the Light", "Grok DAS in five minutes.", "DFlow Docs", "Travel Back to the Now", "The Cheer Ambassadors", "Lamont Design"]) {
  assert.ok(home.includes(title), `Project in initial HTML: ${title}`);
}
assert.match(home, /I build products,/);
assert.doesNotMatch(home, /Lazy Designer/);
assert.match(home, /href="#apps"/, "Native collection link");
assert.match(home, /href="https:\/\/pond.dflow.net\//, "Project destination in initial HTML");
const players = [...home.matchAll(/<iframe\b[^>]*>/g)].map(match => match[0]);
assert.equal(players.length, 3, "All three video players are discoverable");
assert.ok(players.every(player => player.includes('loading="lazy"')), "Native video lazy loading");
assert.match(home, /href="mailto:luke@spstories.com"/, "Contact email without JavaScript");
assert.match(home, /href="\/books"/, "Library destination");

const year = content(page("/books?year=1997").html);
assert.match(year, /My first Amazon order/);
assert.match(year, /The Millennial Project/);
assert.match(year, /Atlas Shrugged/);
assert.doesNotMatch(year, /Frequency: Hard Science Fiction/, "Server honors year filter");
assert.match(year, /href="\/books\?view=connections&amp;focus=0316771635"/, "Crawlable book link");
const salt = content(page("/books?view=connections&focus=b0dptpnlyl").html);
assert.match(salt, /<h2>Saltcrop<\/h2>/);
assert.match(salt, /LGBTQ themes/);
assert.doesNotMatch(salt, /Opening the collection/);
assert.match(content(page("/books?view=next").html), /Where to next\?/);

assert.equal(page("/robots.txt").status, 200);
assert.match(page("/robots.txt").html, /Allow: \/\n/);
assert.match(page("/robots.txt").html, /Disallow: \/api\//);
assert.match(page("/robots.txt").html, /Sitemap: https:\/\/luke.gallery\/sitemap.xml/);
assert.equal(page("/sitemap.xml").status, 200);
const urls = [...page("/sitemap.xml").html.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(urls, [`${origin}/`, `${origin}/books`, `${origin}/privacy`]);
assert.equal(page("/seo-check-does-not-exist").status, 404);

const retiredPreview = await fetch(`${base}/lab/portfolio-redesign`, { redirect: "manual" });
assert.equal(retiredPreview.status, 308, "Old lab route redirects permanently");
assert.equal(retiredPreview.headers.get("location"), "/");

console.log(`SEO checks passed for ${base}: initial content, direct links, canonicals, indexing, metadata, schema, sitemap, robots, and 404.`);
