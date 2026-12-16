import Image from "next/image";
import type { Book, ReadingLink } from "../types";
import { BookLink } from "./BookLink";
import styles from "../discovery.module.css";

export function DiscoveryLinks({ links, books, onSelect }: {
  links: ReadingLink[];
  books: Book[];
  onSelect: (id: string) => void;
}) {
  return <div className={styles.inspiration}>
    <p>From my library</p>
    <ul>{links.map(({ id, reason }) => {
      const book = books.find(item => item.id === id);
      if (!book) return null;
      return <li key={id}>
        <BookLink id={id} label={`${book.title} — ${reason}`} onSelect={onSelect} className={styles.relatedBook}>
          {book.cover && <Image src={book.cover} width={40} height={60} sizes="40px" alt="" />}
          <span><strong>{book.title}</strong>{reason}</span>
        </BookLink>
      </li>;
    })}</ul>
  </div>;
}
