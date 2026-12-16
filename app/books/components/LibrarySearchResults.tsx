import { useState } from "react";
import type { Book } from "../types";
import type { DiscoveryBook } from "../discovery";
import { BookCard } from "./BookCard";
import { DiscoveryCard } from "./DiscoveryCard";
import styles from "../books.module.css";
import discoveryStyles from "../discovery.module.css";
import searchStyles from "./LibrarySearchResults.module.css";

export function LibrarySearchResults({ matches, suggestions, correction, books, onSelect, onAuthor }: {
  matches: Book[];
  suggestions: DiscoveryBook[];
  correction: string;
  books: Book[];
  onSelect: (id: string) => void;
  onAuthor: (author: string) => void;
}) {
  const [bookLimit, setBookLimit] = useState(24);
  const [suggestionLimit, setSuggestionLimit] = useState(24);
  const total = matches.length + suggestions.length;
  return <section aria-label="Search results" className={searchStyles.results}>
    {correction && <p className={searchStyles.correction}>Showing results for <strong>“{correction}”</strong></p>}
    {matches.length > 0 && <section aria-labelledby="search-library-heading">
      <h2 id="search-library-heading" className={searchStyles.heading}>Books I’ve read <span>{matches.length}</span></h2>
      <div className={styles.bookGrid}>{matches.slice(0, bookLimit).map(book => <BookCard key={book.id} book={book} onSelect={onSelect} onAuthor={onAuthor} />)}</div>
      {matches.length > bookLimit && <button className={discoveryStyles.more} onClick={() => setBookLimit(bookLimit + 24)}>Show more books</button>}
    </section>}
    {suggestions.length > 0 && <section aria-labelledby="search-discovery-heading">
      <h2 id="search-discovery-heading" className={searchStyles.heading}>What’s next <span>{suggestions.length}</span></h2>
      <div className={discoveryStyles.grid}>{suggestions.slice(0, suggestionLimit).map(candidate => <DiscoveryCard key={candidate.id} candidate={candidate} books={books} onSelect={onSelect} onAuthor={onAuthor} />)}</div>
      {suggestions.length > suggestionLimit && <button className={discoveryStyles.more} onClick={() => setSuggestionLimit(suggestionLimit + 24)}>Show more suggestions</button>}
    </section>}
    {!total && <div className={styles.empty}><h2>No books found.</h2><p>Try a title, author, series, or theme.</p></div>}
  </section>;
}
