import { groupPath } from "../navigation";
import { useLibraryRoutes } from "./LibraryRoutes";
import { isPlainClick } from "../../lib/linkNavigation";
import styles from "../books.module.css";

export function AuthorLinks({ authors, onAuthor }: { authors: string[]; onAuthor: (author: string) => void }) {
  const { groups } = useLibraryRoutes();
  return <>{authors.map((author, index) => {
    const path = groupPath("author", author);
    // A coauthor may only appear on recommendations.
    const collected = groups.has(path);
    const href = collected ? path : "/books?" + new URLSearchParams({ q: author });
    return <span key={author}>{index > 0 && ", "}<a className={styles.authorLink} href={href} onClick={event => {
      if (!collected || !isPlainClick(event)) return;
      event.preventDefault();
      onAuthor(author);
    }}>{author}</a></span>;
  })}</>;
}
