import assert from "node:assert/strict";

const base = process.argv[2] ?? "http://localhost:3000";
const origin = "https://luke.gallery";
const bookPaths = ["/books/saltcrop", "/books/the-innovators"];
const groups = ["/books/author/william-gibson", "/books/series/the-expanse", "/books/topic/science-fiction", "/books/author/" + encodeURIComponent("田中文")];
const game = "/games/mango-sky";
const paths = ["/", game, "/books", "/books?year=1997", ...bookPaths, ...groups, "/books/next", "/robots.txt", "/sitemap.xml", "/seo-check-does-not-exist"];
const responses = await Promise.all(paths.map(async path => {
  const response = await fetch(`${base}${path}`);
  return { path, status: response.status, html: await response.text() };
}));
const page = (path: string) => responses.find(response => response.path === path)!;
const content = (html: string) => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");

for (const { path, status, html } of responses.filter(response => response.path === game || response.path === "/" || response.path.startsWith("/books"))) {
  assert.equal(status, 200, path);
  assert.match(html, /<title>[^<]*Luke Cassady-Dorion/, `Full-name title: ${path}`);
  const canonical = origin + path.split("?")[0];
  const actualCanonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(new URL(actualCanonical ?? base).href, canonical, `Canonical: ${path}`);
  assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i, `Indexable: ${path}`);
  assert.match(html, /property="og:image"/, `Share image: ${path}`);
  assert.match(html, /name="twitter:card" content="summary_large_image"/, `Social card: ${path}`);
  assert.match(content(html), /<h1[\s>]/, `Server-rendered heading: ${path}`);
  const schema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
  assert.ok(schema.some(data => data["@graph"]?.some((entity: Record<string, unknown>) => entity["@type"] === "Person")), `Person schema: ${path}`);
  if (path === game) {
    const entity = schema.find(data => data.mainEntity?.["@type"] === "VideoGame")?.mainEntity;
    assert.equal(entity?.name, "Mango Sky");
    assert.equal(entity.url, canonical);
    assert.equal(entity.gamePlatform, "iPhone");
    assert.equal(entity.image, html.match(/property="og:image" content="([^"]+)"/)?.[1]);
    assert.equal(entity.image, html.match(/name="twitter:image" content="([^"]+)"/)?.[1]);
    assert.equal(entity.image, origin + "/assets/mango-sky/mango-sky-share.jpg");
    assert.match(content(html), /<h1[^>]*><img [^>]*alt="Mango Sky"/);
    assert.match(content(html), /young elephant[^<]+northern Thailand/);
    assert.ok(content(html).includes('href="/#apps"'));
  }
  if (bookPaths.includes(path)) assert.ok(schema.some(data => data.mainEntity?.["@type"] === "Book"), `Book schema: ${path}`);
  else if (path.startsWith("/books")) assert.ok(schema.some(data => data["@type"] === "CollectionPage"), `Collection schema: ${path}`);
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
assert.ok(home.includes('href="/games/mango-sky"'), "Mango Sky game link");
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
assert.match(year, /href="\/books\/the-millennial-project"/, "Crawlable book link");
const salt = content(page("/books/saltcrop").html);
assert.match(salt, /<h2>Saltcrop<\/h2>/);
assert.match(salt, /LGBTQ themes/);
assert.doesNotMatch(salt, /Opening the collection/);
assert.match(content(page("/books/next").html), /Where to next\?/);
const innovators = content(page("/books/the-innovators").html);
assert.match(innovators, /<p>[^<]*Ada Lovelace/);
assert.match(innovators, /property="og:image" content="https:\/\/luke.gallery\/assets\/books\/covers\//);
for (const [legacy, path] of [["view=connections&focus=b00jgas65q", "/books/the-innovators"], ["view=next&discover=series", "/books/next?discover=series"]]) {
  const redirect = await fetch(base + "/books?" + legacy, { redirect: "manual" });
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get("location"), path);
}
assert.equal((await fetch(base + "/books/seo-check-does-not-exist")).status, 404);

assert.equal(page("/robots.txt").status, 200);
assert.match(page("/robots.txt").html, /Allow: \/\n/);
assert.match(page("/robots.txt").html, /Disallow: \/api\//);
assert.match(page("/robots.txt").html, /Sitemap: https:\/\/luke.gallery\/sitemap.xml/);
assert.equal(page("/sitemap.xml").status, 200);
const urls = [...page("/sitemap.xml").html.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.equal(new Set(urls).size, urls.length);
assert.ok(urls.every(url => !url.includes("?") && (url.startsWith(origin + "/books/") || [origin + "/", origin + game, origin + "/privacy", origin + "/books"].includes(url))));
for (const path of ["/", game, "/privacy", "/books", "/books/next", ...bookPaths, ...groups]) assert.ok(urls.includes(origin + path), path);
assert.equal(page("/seo-check-does-not-exist").status, 404);

const retiredPreview = await fetch(`${base}/lab/portfolio-redesign`, { redirect: "manual" });
assert.equal(retiredPreview.status, 308, "Old lab route redirects permanently");
assert.equal(retiredPreview.headers.get("location"), "/");

console.log(`SEO checks passed for ${base}: initial content, direct links, canonicals, indexing, metadata, schema, sitemap, robots, and 404.`);
