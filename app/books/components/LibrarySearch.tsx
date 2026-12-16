import { useRef } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import styles from "./LibrarySearch.module.css";

export function LibrarySearch({ query, onQuery, onQueryEnd }: {
  query: string;
  onQuery: (query: string) => void;
  onQueryEnd: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  function clear() {
    onQuery("");
    input.current?.focus();
  }
  return <search className={styles.search} aria-label="Library">
    <FiSearch size={21} aria-hidden="true" />
    <input ref={input} type="search" value={query} autoComplete="off" spellCheck={false}
      placeholder="Search titles, authors, themes…"
      aria-label="Search by title, author, series, theme, summary, purchase year or format"
      onChange={event => onQuery(event.target.value)}
      onBlur={onQueryEnd}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Escape" && query) {
          event.preventDefault();
          clear();
        }
        if (event.key === "Enter") event.currentTarget.blur();
      }}
    />
    {query && <button type="button" aria-label="Clear search" onClick={clear}>
      <FiX size={20} aria-hidden="true" />
    </button>}
  </search>;
}
