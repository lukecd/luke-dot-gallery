import type { Book } from "../types";
import { bookTopics } from "../connections";
import { groupPath } from "../navigation";
import styles from "./BookSummary.module.css";

export function BookSummary({ book }: { book: Book }) {
  const topics = bookTopics(book);
  if (!book.summary && !book.series && !topics.length) return null;
  return <div className={styles.summary}>
    {book.summary && <p>{book.summary}</p>}
    {(book.series || topics.length > 0) && <nav aria-label="Browse related books">
      {book.series && <a href={groupPath("series", book.series)}>{book.series}</a>}
      {topics.map(topic => <a key={topic} href={groupPath("topic", topic)}>{topic}</a>)}
    </nav>}
  </div>;
}
