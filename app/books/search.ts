import Fuse from "fuse.js/basic";
import type { Book } from "./types";
import type { DiscoveryBook } from "./discovery";

export const normalizeSearch = (value: string) =>
  value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function searchable(value: string) {
  return normalizeSearch(value)
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\bsci ?fi\b/g, "science fiction")
    .replace(/\bhardback\b/g, "hardcover");
}

function indexBook(book: Book | DiscoveryBook, topics: string[]) {
  const title = searchable(book.title);
  const author = searchable(book.authors.join(" "));
  const series = searchable(book.series ?? "");
  const details = [...topics];
  if (book.summary) details.push(book.summary);
  if ("inspiredBy" in book && book.inspiredBy) {
    details.push(...(book.subjects ?? []), ...book.inspiredBy.map(link => link.reason));
  }
  const purchases: string[] = [];
  if ("purchases" in book) {
    details.push(...book.originalTitles, ...book.subjects);
    for (const purchase of book.purchases) purchases.push(purchase.date.slice(0, 4), purchase.format);
    if (book.rememberedFormat) purchases.push(book.rememberedFormat);
  }
  return {
    book, title, author, series,
    text: [title, author, series, ...details.map(searchable)].join("  "),
    purchases: searchable(purchases.join(" ")).split(" "),
  };
}

type Entry = ReturnType<typeof indexBook>;

function matches(entry: Entry, term: string) {
  // Years in catalog subjects (e.g. historical periods) aren't purchase dates.
  if (/^\d{4}$/.test(term)) return entry.purchases.includes(term) || entry.title.includes(term);
  if (/^(kindle|hardcover|paperback)$/.test(term)) return entry.purchases.includes(term);
  return entry.text.includes(term) || entry.purchases.some(value => value.startsWith(term));
}

function rank(entry: Entry, phrase: string) {
  if (entry.title === phrase) return 0;
  if (entry.title.startsWith(phrase)) return 1;
  if (entry.title.includes(phrase)) return 2;
  if (entry.author.includes(phrase)) return 3;
  if (entry.series.includes(phrase)) return 4;
  return phrase.includes(entry.title) ? 5 : 6;
}

export function createLibrarySearch(books: Book[], candidates: DiscoveryBook[], topics: (book: Book) => string[]) {
  const entries = [
    ...books.map(book => indexBook(book, topics(book))),
    ...candidates.map(book => indexBook(book, [])),
  ];
  // Only build the typo index when an exact search fails. Use one vocabulary
  // across both groups so a real title never competes with a fuzzy suggestion.
  let vocabulary: Set<string> | undefined;
  let fuzzy: Fuse<string> | undefined;
  function correct(term: string) {
    if (!/^\p{L}{4,32}$/u.test(term) || entries.some(entry => matches(entry, term))) return term;
    vocabulary ??= new Set(entries.flatMap(entry => entry.text.split(/\s+/)));
    // A swapped pair counts as two edits in Fuse, even in short names.
    for (let i = 1; i < term.length; i++) {
      const swapped = term.slice(0, i - 1) + term[i] + term[i - 1] + term.slice(i + 1);
      if (vocabulary.has(swapped)) return swapped;
    }
    fuzzy ??= new Fuse([...vocabulary], { threshold: 0.25, ignoreLocation: true });
    return fuzzy.search(term, { limit: 1 })[0]?.item ?? term;
  }
  return (query: string) => {
    const phrase = searchable(query)
      .replace(/\bai\b/g, "artificial intelligence")
      .replace(/\b(lgbt|lgbtqia|queer)\b/g, "lgbtq");
    const terms = [...new Set(phrase.match(/science fiction\b|artificial intelligence\b|\S+/g))];
    const filter = (words: string[]) => entries.filter(entry => words.every(word => matches(entry, word)));
    let results = terms.length ? filter(terms) : [];
    let correction = "";
    if (!results.length && terms.length && terms.length <= 10) {
      const corrected = terms.map(correct);
      if (corrected.some((word, i) => word !== terms[i])) {
        results = filter(corrected);
        if (results.length) correction = corrected.join(" ");
      }
    }
    const matchesInLibrary: Book[] = [];
    const suggestions: DiscoveryBook[] = [];
    results.sort((a, b) => rank(a, correction || phrase) - rank(b, correction || phrase));
    for (const { book } of results) {
      if ("purchases" in book) matchesInLibrary.push(book);
      else suggestions.push(book);
    }
    return { matches: matchesInLibrary, suggestions, correction };
  };
}
