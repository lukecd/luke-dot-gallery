"use client";
import { useEffect, useMemo, useRef } from "react";
import { trackEvent } from "../../lib/analytics";
import seed from "../data/discovery.json";
import { useDiscovery } from "../hooks/useDiscovery";
import { discoveryConnectionBook } from "../discovery";
import { recommendations as candidates, routes } from "../catalog";
import { LibraryRoutes } from "./LibraryRoutes";
import { books } from "../collection";
import { defaultLocation } from "../navigation";
import { firstPurchase } from "../library";
import { bookTopics } from "../connections";
import { createLibrarySearch, normalizeSearch } from "../search";
import { AuthorLinks } from "./AuthorLinks";
import { BooksHeader } from "./BooksHeader";
import { LibraryControls } from "./LibraryControls";
import { PurchaseTimeline } from "./PurchaseTimeline";
import { LibrarySearchResults } from "./LibrarySearchResults";
import { BookDiscovery } from "./BookDiscovery";
import { ConnectionMap } from "./ConnectionMap";
import { useBooksNavigation } from "../hooks/useBooksNavigation";
import styles from "../books.module.css";

const years = [...new Set(books.map(b => firstPurchase(b)?.date.slice(0,4)).filter((y): y is string => Boolean(y)))].sort().reverse();
export function BooksExperience({ initialUrl }: { initialUrl: string }) {
  const snapshot = useDiscovery();
  const { state, navigate, changeQuery, finishQuery } = useBooksNavigation(initialUrl, routes);
  const { query, author, year, sort, view, focusId, relation, discoveryFilter, series, topic } = state;
  const recommendation = candidates.find(candidate => candidate.id === focusId);
  const previousView = useRef<string | null>(null);
  useEffect(() => {
    if (previousView.current !== view) {
      trackEvent("library_view", { library_view: view });
      previousView.current = view;
    }
  }, [view]);
  const search = useMemo(() => createLibrarySearch(books, candidates, bookTopics), []);
  const searchResults = useMemo(() => query.trim() ? search(query) : null, [query, search]);
  const matches = useMemo(() => {
    if (author) return books.filter(b => b.authors.some(name => normalizeSearch(name) === normalizeSearch(author)));
    if (series) return books.filter(b => b.series === series);
    if (topic) return books.filter(b => bookTopics(b).includes(topic));
    return books;
  }, [author, series, topic]);
  const visible = matches.filter(b => year === "all" || (firstPurchase(b)?.date.slice(0,4) ?? "undated") === year);
  const focused = (recommendation ? discoveryConnectionBook(recommendation, books) : undefined) ?? matches.find(b => b.id === focusId) ?? matches[0];
  const clear = () => navigate(defaultLocation);
  const showAllBooks = () => {
    navigate(defaultLocation);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const showConnections = (focusId: string) => {
    trackEvent("library_book_select", { book_id: focusId });
    navigate({ ...defaultLocation, focusId, view: "connections" });
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const showAuthor = (author: string) => {
    trackEvent("library_author_select", { author_name: author });
    navigate({ ...defaultLocation, author });
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const completeSearch = () => {
    finishQuery();
    if (searchResults) trackEvent("library_search", { result_count: searchResults.matches.length + searchResults.suggestions.length, library_view: view });
  };
  const searching = !!searchResults;
  const results = view === "timeline" ? visible : matches;
  return <LibraryRoutes value={routes}><main className={styles.page}><div className={styles.container}>
    <BooksHeader view={view} onHome={showAllBooks} />
    <LibraryControls query={query} onQuery={changeQuery} onQueryEnd={completeSearch} view={view} onView={view => navigate({ ...defaultLocation, view, focusId: view === "connections" ? focusId : defaultLocation.focusId })} sort={sort} onSort={sort => navigate({ sort })} />
    {!searching && view !== "next" && <div className={styles.collectionSummary} role="status" aria-live="polite"><span>{results.length} {results.length === 1 ? "book" : "books"}{author && <> by <AuthorLinks authors={[author]} onAuthor={showAuthor} /></>}</span>{(series || topic) && <strong>{series || topic}</strong>}{(query || author || series || topic || year !== "all") && <button className={styles.textButton} onClick={clear}>Clear filters</button>}</div>}
    <div role="status" className="sr-only">{searchResults && `${searchResults.matches.length} in Books, ${searchResults.suggestions.length} in What’s next${searchResults.correction ? " for " + searchResults.correction : ""}`}</div>
    {searchResults && <LibrarySearchResults key={query} {...searchResults} books={books} onSelect={showConnections} onAuthor={showAuthor} />}
    {!searching && view === "next" && <BookDiscovery candidates={candidates} snapshot={snapshot ?? seed} onSelect={showConnections} books={books} author={author} filter={discoveryFilter} onFilter={discoveryFilter => { trackEvent("library_discovery_filter", { discovery_filter: discoveryFilter }); navigate({discoveryFilter}); }} onAuthor={showAuthor} />}
    {!searching && view === "timeline" && (visible.length ? <PurchaseTimeline books={visible} year={year} years={years} onYear={year => navigate({ year })} sort={sort} onSelect={showConnections} onAuthor={showAuthor} /> : <div className={styles.empty}><h2>No books found.</h2><p>Try another search.</p><button className={styles.primaryButton} onClick={clear}>Reset filters</button></div>)}
    {!searching && view === "connections" && <ConnectionMap key={`${focused?.id}:${relation}`} recommendation={recommendation} relation={relation} onRelation={relation => { trackEvent("library_connection_filter", { relation }); navigate({ relation }); }} book={focused} books={books} choices={[...matches].sort((a,b) => a.title.localeCompare(b.title))} onFocus={showConnections} onAuthor={showAuthor} onHome={showAllBooks} />}
    <footer className={styles.footer}><span>LUKE / BOOKS</span><p>A personal collection, still growing.</p></footer>
  </div></main></LibraryRoutes>;
}
