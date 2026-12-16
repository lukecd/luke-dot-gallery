import type { Book, ReadingLink } from "./types";
import excludedDiscoveries from "./data/discovery-excluded.json" with { type: "json" };

export type DiscoveryBook = {
  id: string; title: string; authors: string[]; basedOn?: string; summary?: string; publicationYear: number | null;
  inspiredBy?: ReadingLink[]; subjects?: string[];
  cover: string | null; sourceUrl: string; series?: string; seriesOrder?: number;
};
// Recommendations can be explored without becoming purchases or read books.
export function discoveryConnectionBook(candidate: DiscoveryBook, books: Book[]): Book {
  return {
    id: candidate.id, title: candidate.title, summary: candidate.summary,
    authors: candidate.authors.map(author => books.flatMap(book => book.authors).find(name => sameAuthor(name, author)) ?? author),
    cover: candidate.cover, series: candidate.series ?? null,
    seriesOrder: candidate.seriesOrder ?? null, publicationYear: candidate.publicationYear ?? undefined,
    originalTitles: [], identifiers: [], purchases: [], subjects: candidate.subjects ?? [],
    sources: [{ label: "About this book", url: candidate.sourceUrl }], readingStatus: "not-read",
  };
}
export type AuthorCheck = { attemptedAt: string; checkedAt: string | null; authorKey?: string };
export type DiscoveryStatus = { updatedAt: string | null; checks: Record<string, AuthorCheck> };
export type DiscoverySnapshot = DiscoveryStatus & { candidates: DiscoveryBook[] };
export type DiscoveryQueue = DiscoveryStatus & { pending?: DiscoveryBook[] };
export type CatalogWork = { key: string; title: string; author_name?: string[]; author_key?: string[]; first_publish_year?: number; isbn?: string[]; language?: string[] };
export const normalizeBookIdentity = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\([^)]*\)/g, "").split(/[:—]/)[0].replace(/^the\s+/, "").replace(/[^a-z0-9]/g, "");
// Author qualifiers distinguish people. Title normalization would strip them.
const authorName = (name: string) => name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const sameAuthor = (a: string, b: string) => !!authorName(a) && authorName(a) === authorName(b);
export function isCollected(candidate: DiscoveryBook, books: Book[]) {
  return books.some(book => book.workId === candidate.id || (candidate.authors.some(a => book.authors.some(b => sameAuthor(a,b))) && [book.title,...book.originalTitles].some(title => normalizeBookIdentity(title) === normalizeBookIdentity(candidate.title))));
}
function isBundleWithOwnedTitle(candidate: DiscoveryBook, books: Book[]) {
  return /\band\b|[;&]/i.test(candidate.title) && books.some(book =>
    book.title.length > 8 && book.authors.some(a => candidate.authors.some(b => sameAuthor(a,b))) &&
    normalizeBookIdentity(candidate.title).includes(normalizeBookIdentity(book.title)));
}
function eligible(candidates: DiscoveryBook[], books: Book[], covers: Record<string, string> = {}) {
  const merged = new Map<string, DiscoveryBook>();
  for (const book of candidates) {
    if (Object.hasOwn(excludedDiscoveries,book.id)) continue;
    const anchor = books.find(b => b.id === book.basedOn);
    if (!anchor || !anchor.authors.some(name => sameAuthor(name, book.authors[0] ?? ""))) continue;
    if (isCollected(book, books)) continue;
    if (isBundleWithOwnedTitle(book,books)) continue;
    const key = `${normalizeBookIdentity(book.title)}|${authorName(book.authors[0] ?? "")}`;
    if (!merged.has(key)) merged.set(key,!book.cover && covers[book.id] ? {...book,cover:covers[book.id]} : book);
  }
  return [...merged.values()].sort((a,b) => (b.publicationYear ?? 0) - (a.publicationYear ?? 0) || a.title.localeCompare(b.title));
}
// Only checked-in, individually reviewed works belong in the public catalog.
export function discoveryChoices(snapshot: DiscoverySnapshot, reviewed: DiscoveryBook[], books: Book[], covers: Record<string, string> = {}) {
  return eligible([...reviewed, ...snapshot.candidates], books, covers);
}
// Only the curated file can introduce a writer outside the collection. Keep
// the existing same-author check intact for every automated discovery.
export function newAuthorChoices(picks: DiscoveryBook[], books: Book[], existing: DiscoveryBook[]) {
  const authors = new Set(books.flatMap(book => book.authors.map(authorName)));
  const collected = new Set(books.map(book => book.id));
  const ids = new Set(existing.map(book => book.id));
  return picks.filter(pick => {
    const writers = pick.authors.map(authorName);
    if (!writers.length || writers.some(name => !name || authors.has(name))) return false;
    if (ids.has(pick.id) || Object.hasOwn(excludedDiscoveries, pick.id) || isCollected(pick, books)) return false;
    const links = pick.inspiredBy ?? [];
    if (new Set(links.map(link => link.id)).size < 2 || links.some(link => !collected.has(link.id) || !link.reason.trim())) return false;
    writers.forEach(name => authors.add(name));
    ids.add(pick.id);
    return true;
  });
}

export const discoveryFilters = {
  all: "All discoveries",
  series: "Continue a series",
  authors: "More by authors I’ve read",
  "new-authors": "New authors",
};

export function filterDiscoveries(candidates: DiscoveryBook[], books: Book[], filter: string) {
  const series: DiscoveryBook[] = [], familiar: DiscoveryBook[] = [], fresh: DiscoveryBook[] = [];
  for (const book of candidates) {
    if (book.inspiredBy) fresh.push(book);
    else if (seriesStartingPoint(book, books)) series.push(book);
    else familiar.push(book);
  }
  series.sort((a,b) => a.series!.localeCompare(b.series!) || (a.seriesOrder ?? 0) - (b.seriesOrder ?? 0));
  if (filter === "series") return series;
  if (filter === "authors") return familiar;
  if (filter === "new-authors") return fresh;
  // Keep sequels together, then alternate pairs of familiar and new writers.
  const all = [...series];
  if (all.length % 2 && familiar.length) all.push(familiar.shift()!);
  for (let i = 0; i < Math.max(familiar.length, fresh.length); i += 2) {
    all.push(...fresh.slice(i, i + 2), ...familiar.slice(i, i + 2));
  }
  return all;
}

export function seriesStartingPoint(candidate: DiscoveryBook, books: Book[]) {
  if (!candidate.series) return undefined;
  return books.filter(book => book.series === candidate.series).sort((a,b) => (b.seriesOrder ?? 0) - (a.seriesOrder ?? 0))[0];
}
export function discoveryReason(candidate: DiscoveryBook, books: Book[]) {
  const start = seriesStartingPoint(candidate, books);
  if (start) return `${candidate.series}${candidate.seriesOrder ? ` · Book ${candidate.seriesOrder}` : ""} — you have ${start.title}`;
  const related = books.filter(book => book.authors.some(name => candidate.authors.some(author => sameAuthor(name, author))));
  return `By ${candidate.authors.join(" & ")} · ${related.length} ${related.length === 1 ? "book" : "books"} in my collection`;
}
export function catalogCandidate(work: CatalogWork, author: string, authorKey: string, books: Book[], year: number): DiscoveryBook | undefined {
  if (!/^\/works\/OL\d+W$/.test(work.key) || !work.title || work.title.length < 3 || work.author_key?.[0] !== authorKey || Object.hasOwn(excludedDiscoveries, work.key)) return;
  if (!work.author_name?.length || !sameAuthor(work.author_name[0],author)) return;
  if (!work.language?.includes("eng") || !work.first_publish_year || work.first_publish_year > year) return;
  // Avoid study guides, bundles and compilations masquerading as new novels.
  if (/box(ed)? set|books set|omnibus|summary|study guide|reading group guide|collected works|complete works|colouring|coloring|episode \d|books? \d+[-–]\d+/i.test(work.title)) return;
  const candidate: DiscoveryBook = { id:work.key, title:work.title, authors:work.author_name, publicationYear:work.first_publish_year, cover:null, sourceUrl:`https://openlibrary.org${work.key}` };
  if (isCollected(candidate,books) || isBundleWithOwnedTitle(candidate,books) || work.isbn?.some(isbn => books.some(book => book.identifiers.includes(isbn)))) return;
  return candidate;
}

/** Queries contain public author names/IDs only. Purchases and personal notes stay local. */
export async function refreshDiscovery(books: Book[], previous: DiscoveryQueue, approved: DiscoveryBook[], options: {
  limit?: number; author?: string; fetcher?: typeof fetch; pauseMs?: number; now?: Date;
  onProgress?: (author: string, ok: boolean) => void;
} = {}): Promise<DiscoveryQueue> {
  const now = options.now ?? new Date();
  // Legacy caches have a candidates field. Never promote it, even on lookup failure.
  const result: DiscoveryQueue = { updatedAt: previous.updatedAt, checks: { ...previous.checks } };
  const approvedIds = new Set(approved.map(book => book.id));
  const pending = new Map((previous.pending ?? []).map(book => [book.id, book]));
  const counts = new Map<string, number>();
  for (const book of books) for (const author of book.authors) counts.set(author,(counts.get(author) ?? 0)+1);
  const authors = [...counts.keys()].filter(author => !options.author || sameAuthor(author,options.author)).sort((a,b) =>
    (previous.checks[a]?.attemptedAt ?? "").localeCompare(previous.checks[b]?.attemptedAt ?? "") || counts.get(b)!-counts.get(a)! || a.localeCompare(b));
  const fetcher = options.fetcher ?? fetch;
  const started = Date.now();
  const get = async (url: string) => {
    const response = await fetcher(url,{headers:{"User-Agent":"LukeGalleryLibrary/1.0 (https://luke.gallery)"},signal:AbortSignal.timeout(12000),cache:"no-store"});
    if (options.pauseMs !== 0) await new Promise(resolve => setTimeout(resolve,options.pauseMs ?? 1100));
    if (!response.ok) throw new Error(`Catalog response ${response.status}`);
    return response.json();
  };
  for (const author of authors.slice(0,options.limit ?? 30)) {
    if (Date.now()-started > 210000) break;
    const existing = previous.checks[author];
    try {
      const known = books.filter(book => book.authors.some(a => sameAuthor(a, author)));
      const keys = new Set<string>();
      if (existing?.authorKey) keys.add(existing.authorKey);
      else {
        const matches = await get(`https://openlibrary.org/search/authors.json?${new URLSearchParams({q:author,limit:"10"})}`) as {docs:{key:string;name:string;alternate_names?:string[]}[]};
        for (const match of matches.docs) {
          if ([match.name, ...(match.alternate_names ?? [])].some(name => sameAuthor(name, author))) keys.add(match.key);
        }
      }
      if (!keys.size || keys.size > 3) throw new Error("Unresolved author");
      const matches = [];
      for (const key of keys) {
        if (!/^OL\d+A$/.test(key)) throw new Error("Invalid author key");
        const params = new URLSearchParams({q:"author_key:" + key,limit:"100",fields:"key,title,author_name,author_key,first_publish_year,isbn,language"});
        const { docs } = await get(`https://openlibrary.org/search.json?${params}`) as {docs:CatalogWork[]};
        // Recheck cached IDs too. A known work can credit the author in any position.
        const anchors = known.filter(book => docs.some(work =>
          work.author_key?.some((id, index) => id === key && sameAuthor(work.author_name?.[index] ?? "", author)) &&
          (book.workId === work.key || work.isbn?.some(isbn => book.identifiers.includes(isbn)))));
        if (anchors.length) matches.push({key, docs, anchor:anchors[0]});
      }
      if (matches.length !== 1) throw new Error("No unique bibliography match");
      const { key, docs, anchor } = matches[0];
      // Even a matched author record can contain works by multiple people.
      let added = 0;
      for (const work of docs) {
        if (approvedIds.has(work.key) || pending.has(work.key)) continue;
        const candidate = catalogCandidate(work,author,key,books,now.getUTCFullYear());
        if (!candidate) continue;
        pending.set(work.key, {...candidate, basedOn:anchor.id});
        if (++added === 12) break;
      }
      result.checks[author] = {authorKey:key,attemptedAt:now.toISOString(),checkedAt:now.toISOString()};
      result.updatedAt = now.toISOString();
      options.onProgress?.(author,true);
    } catch {
      // Preserve earlier leads and the last success. Re-resolve the key on the next attempt.
      result.checks[author] = {attemptedAt:now.toISOString(),checkedAt:existing?.checkedAt ?? null};
      options.onProgress?.(author,false);
    }
  }
  result.pending = eligible([...approved, ...pending.values()], books).filter(b => !approvedIds.has(b.id));
  return result;
}
