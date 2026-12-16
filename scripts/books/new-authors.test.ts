import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import type { Book, Library } from "../../app/books/types";
import type { DiscoveryBook } from "../../app/books/discovery";

const { collectionBooks, dateLabel, firstPurchase, relatedBooks }: typeof import("../../app/books/library") = await import(new URL("../../app/books/library.ts",import.meta.url).href);
const { createLibrarySearch }: typeof import("../../app/books/search") = await import(new URL("../../app/books/search.ts",import.meta.url).href);
const { discoveryChoices, newAuthorChoices, filterDiscoveries, discoveryConnectionBook }: typeof import("../../app/books/discovery") = await import(new URL("../../app/books/discovery.ts",import.meta.url).href);
const { bookConnections, bookTopics, connectionReason, selectConnections }: typeof import("../../app/books/connections") = await import(new URL("../../app/books/connections.ts",import.meta.url).href);
const { createLibraryRoutes, defaultLocation }: typeof import("../../app/books/navigation") = await import(new URL("../../app/books/navigation.ts",import.meta.url).href);
const data = (name: string) => JSON.parse(readFileSync(`app/books/data/${name}.json`, "utf8"));
const books = collectionBooks(data("library") as Library);
const familiar = discoveryChoices(data("discovery"), data("discovery-reviewed"), books);
const picks: DiscoveryBook[] = data("new-authors");
const fresh = newAuthorChoices(picks, books, familiar);
const all = [...familiar, ...fresh];
const routes = createLibraryRoutes(books, all, bookTopics);

test("Just Kids keeps its URL and moves from discoveries to the 2010 paperbacks", () => {
  const book = books.find(b => b.title === "Just Kids")!;
  assert.equal(routes.read("/books/just-kids")?.focusId, book.id);
  assert.equal(book.readingStatus, "read");
  assert.equal(book.workId, "/works/OL15474046W");
  assert.equal(data("summaries")[book.id], picks.find(b => b.id === book.workId)?.summary);
  const purchase = firstPurchase(book)!;
  assert.deepEqual(purchase, {date:"2010-11", source:"Personal", format:"Paperback", status:"purchased"});
  assert.equal(dateLabel(purchase.date), "November 2010");
  assert.deepEqual(relatedBooks(book, [{...book, id:"same-month", authors:["Someone else"]}]).together, []);
  const search = createLibrarySearch(books, all, bookTopics);
  assert.deepEqual(search("patti smith paperback 2010").matches, [book]);
  assert(!all.some(b => b.id === book.workId));
  assert(!fresh.some(b => b.authors.includes("Patti Smith")));
});

test("new authors are unique and separate from familiar authors and sequels", () => {
  assert.equal(picks.length, 50);
  assert.equal(new Set(picks.flatMap(book => book.authors)).size, picks.length);
  assert(fresh.length > 0);
  assert.deepEqual(filterDiscoveries(all, books, "new-authors"), fresh);
  assert.deepEqual(filterDiscoveries(all, books, "authors"), filterDiscoveries(familiar, books, "authors"));
  assert.deepEqual(filterDiscoveries(all, books, "series"), filterDiscoveries(familiar, books, "series"));
  assert.deepEqual(new Set(filterDiscoveries(all, books, "all")), new Set(all));
  const state = {...defaultLocation, view:"next" as const, discoveryFilter:"new-authors"};
  assert.equal(routes.url(state), "/books/next?discover=new-authors");
  assert.deepEqual(routes.read(routes.url(state)), state);
});

test("exclude a newly collected author, including a coauthor or alternate punctuation, or a missing source", () => {
  const item = picks[0];
  const book: Book = {...books[0], authors:["Someone Else","Ursula K Le Guin"]};
  assert.deepEqual(newAuthorChoices([item], [...books, book], []), []);
  assert.deepEqual(newAuthorChoices([item], [...books, {...book, authors:["Other"], workId:item.id}], []), []);
  assert.deepEqual(newAuthorChoices([item], books.filter(b=>b.id!==item.inspiredBy![0].id), []), []);
  assert.deepEqual(newAuthorChoices([item], books, [item]), []);
});

test("every pick has two linked books with reasons, valid subjects and a searchable title", () => {
  const search = createLibrarySearch(books, all, bookTopics);
  for (const pick of fresh) {
    assert(pick.summary && pick.summary.length > 60 && pick.sourceUrl.startsWith("https://"), pick.title);
    assert.equal(routes.read(routes.paths.get(pick.id)!)?.focusId, pick.id);
    assert(search(pick.title).suggestions.some(b=>b.id===pick.id), pick.title);
    const focus = discoveryConnectionBook(pick, books);
    for (const topic of bookTopics(focus)) assert(books.some(b => bookTopics(b).includes(topic)),topic);
    const connections = selectConnections(bookConnections(focus, books, pick.inspiredBy), "all");
    assert.equal(pick.inspiredBy?.length, 2);
    assert.deepEqual(connections.slice(0,2).map(c=>({id:c.book.id, reason:connectionReason(c)})), pick.inspiredBy);
    for (const c of connections.slice(0,2)) assert(c.book.cover, c.book.title);
  }
});

test("new author covers are local, portrait and within the library size budget", async () => {
  for (const pick of fresh) {
    assert(pick.cover?.startsWith("/assets/books/discovery/new-authors/"));
    const bytes = readFileSync("public"+pick.cover);
    const {width, height, format} = await sharp(bytes).metadata();
    assert.equal(format,"webp");
    assert(width >= 210 && width <= 432 && height > width && height <= 648 && bytes.length <= 70*1024, pick.title);
  }
});
