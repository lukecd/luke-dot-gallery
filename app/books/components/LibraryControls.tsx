import styles from "../books.module.css";
import type { LibraryView } from "../navigation";
import { defaultLocation } from "../navigation";
import { isPlainClick } from "../../lib/linkNavigation";
import { useLibraryRoutes } from "./LibraryRoutes";
import { LibrarySearch } from "./LibrarySearch";

export function LibraryControls({ query, onQuery, onQueryEnd, view, onView, sort, onSort }: {
  query: string; onQuery: (q: string) => void; onQueryEnd: () => void;
  view: LibraryView; onView: (view: LibraryView) => void; sort: string; onSort: (s: string) => void;
}) {
  const routes = useLibraryRoutes();
  return <div className={styles.libraryToolbar}>
    <LibrarySearch query={query} onQuery={onQuery} onQueryEnd={onQueryEnd} />
    <nav className={styles.views} aria-label="Collection views">{([['timeline', 'Books'], ['connections', 'Connections'], ['next', 'What’s next']] as const).map(([key, label]) => <a key={key} href={routes.url({ ...defaultLocation, view: key })} aria-current={view === key ? "page" : undefined} onClick={event => { if (isPlainClick(event)) { event.preventDefault(); onView(key); } }}>{label}</a>)}</nav>
    {view === "timeline" && !query.trim() && <select value={sort} onChange={e => onSort(e.target.value)} aria-label="Purchase order"><option value="newest">Newest purchases</option><option value="oldest">Oldest purchases</option><option value="title">Title A–Z</option></select>}
  </div>;
}
