import type { Book } from "./types";
import type { DiscoveryBook } from "./discovery";

export type LibraryView = "timeline" | "connections" | "next";
export type BooksLocation = {
  query: string; author: string; year: string; sort: string; view: LibraryView;
  focusId: string; relation: string; discoveryFilter: string; series: string; topic: string;
};
export const defaultLocation: BooksLocation = {
  query: "", author: "", year: "all", sort: "newest", view: "timeline",
  focusId: "memory-dune-1", relation: "all", discoveryFilter: "all", series: "", topic: "",
};

// Explicit edition names keep established links stable when the catalog changes.
const editions: Record<string, string> = {
  "1864500085": "lonely-planet-london-city-map",
  "b0056ijkfw": "travelers-tales-thailand-true-stories",
  "/works/OL21225161W": "the-scar-2011",
};
function slug(value: string) {
  return encodeURIComponent(value.normalize("NFKD").replace(/\p{M}|['’]/gu, "")
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, ""));
}
export function bookPath(book: Pick<Book, "id" | "title">) {
  return "/books/" + (editions[book.id] ?? slug(book.title));
}
export function groupPath(kind: "series" | "topic" | "author", name: string) {
  return "/books/" + kind + "/" + slug(name);
}

export function createLibraryRoutes(books: Book[], recommendations: DiscoveryBook[], topics: (book: Book) => string[]) {
  const titles = new Map<string, Book | DiscoveryBook>();
  const paths = new Map<string, string>();
  const groups = new Map<string, Partial<BooksLocation>>();
  for (const book of [...books, ...recommendations]) {
    let path = bookPath(book);
    if (titles.has(path) || path === "/books/next") path += "-" + slug(book.authors.join(" "));
    if (titles.has(path)) path += "-" + slug(book.id);
    titles.set(path, book);
    paths.set(book.id, path);
  }
  for (const book of books) {
    for (const author of book.authors) groups.set(groupPath("author", author), { author });
    if (book.series) groups.set(groupPath("series", book.series), { series: book.series });
    for (const topic of topics(book)) groups.set(groupPath("topic", topic), { topic });
  }
  function read(url: string): BooksLocation | undefined {
    const [path, search] = url.split("?");
    const p = new URLSearchParams(search);
    const title = titles.get(path);
    const group = groups.get(path);
    if (!title && !group && path !== "/books" && path !== "/books/next") return;
    const state = { ...defaultLocation, ...group, query: p.get("q") ?? "" };
    const legacy = p.get("book");
    if (title || (path === "/books" && (legacy || p.get("view") === "connections"))) {
      const id = title?.id || legacy || p.get("focus") || defaultLocation.focusId;
      if (legacy) state.query = "";
      state.focusId = id === "dune" ? defaultLocation.focusId : id;
      state.view = "connections";
      state.relation = p.get("relation") || "all";
      if (state.relation === "LGBTQ lives") state.relation = "LGBTQ themes";
    } else if (path === "/books/next" || (path === "/books" && p.get("view") === "next")) {
      state.view = "next";
      if (["series","authors","new-authors"].includes(p.get("discover") ?? "")) state.discoveryFilter = p.get("discover")!;
    } else {
      if (!group) state.author = p.get("author") ?? "";
      state.year = p.get("year") || "all";
      if (["oldest","title"].includes(p.get("sort") ?? "")) state.sort = p.get("sort")!;
    }
    return state;
  }

  function url(state: BooksLocation) {
    let path = "/books";
    const p = new URLSearchParams();
    if (state.view === "connections") {
      path = paths.get(state.focusId) ?? "/books";
      if (path === "/books") {
        p.set("view", "connections");
        p.set("focus", state.focusId);
      }
      if (state.relation !== "all") p.set("relation", state.relation);
    } else if (state.view === "next") {
      path = "/books/next";
      if (state.discoveryFilter !== "all") p.set("discover", state.discoveryFilter);
    } else {
      if (state.author) path = groupPath("author", state.author);
      else if (state.series) path = groupPath("series", state.series);
      else if (state.topic) path = groupPath("topic", state.topic);
      if (state.year !== "all") p.set("year", state.year);
      if (state.sort !== "newest") p.set("sort", state.sort);
    }
    if (state.query) p.set("q", state.query);
    return path + (p.size ? "?" + p : "");
  }
  return { read, url, titles, paths, groups };
}
