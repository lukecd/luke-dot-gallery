import { useState } from "react";
import { discoveryFilters, filterDiscoveries, type DiscoveryBook, type DiscoveryStatus } from "../discovery";
import { DiscoveryCard } from "./DiscoveryCard";
import { normalizeSearch } from "../search";
import type { Book } from "../types";
import styles from "../discovery.module.css";

export function BookDiscovery({books,author,filter,onFilter,onAuthor,onSelect,candidates,snapshot}:{candidates:DiscoveryBook[];snapshot:DiscoveryStatus;onSelect:(id:string)=>void;books:Book[];author:string;filter:string;onFilter:(value:string)=>void;onAuthor:(name:string)=>void}) {
  const [limit,setLimit] = useState(12);
  const matches = author ? candidates.filter(candidate =>
    candidate.authors.some(name => normalizeSearch(name) === normalizeSearch(author))) : candidates;
  const visible = filterDiscoveries(matches, books, filter);
  const newAuthors = filter === "new-authors";
  const shown = newAuthors ? visible : visible.slice(0, limit);
  const checked = Object.values(snapshot.checks).filter(check=>check.checkedAt).length;
  return <section className={styles.discovery} aria-label="Book discoveries">
    <header className={styles.heading}><div><h2>Where to next?</h2></div>{!newAuthors && <p className={styles.checked}>{snapshot.updatedAt ? `Catalog checked ${new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(snapshot.updatedAt))}` : "A few places to start"}{checked>0 && <span>{checked} authors checked so far</span>}</p>}</header>
    <nav className={styles.filters} aria-label="Discovery type">{Object.entries(discoveryFilters).map(([value,label])=><button key={value} aria-pressed={filter===value} onClick={()=>{setLimit(12);onFilter(value);}}>{label}</button>)}</nav>
    <p role="status" className={styles.note}>{visible.length} {visible.length===1?"book":"books"}</p>
    {visible.length ? <div className={styles.grid}>{shown.map(candidate=><DiscoveryCard key={candidate.id} candidate={candidate} books={books} onAuthor={onAuthor} onSelect={onSelect}/>)}</div> : <p className={styles.empty}>No books match this selection. Try another filter or search.</p>}
    {visible.length>shown.length && <button className={styles.more} onClick={()=>setLimit(limit+12)}>Show more discoveries</button>}
    <details className={styles.explanation}><summary>Where do these suggestions come from?</summary><p>I use Open Library and publishers’ catalogs to look for sequels and other books by authors I’ve read. For each new author, I’ve included the two books in my library that led me there.</p></details>
  </section>;
}
