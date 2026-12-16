import { books } from "./collection";
import { bookTopics } from "./connections";
import { discoveryChoices, newAuthorChoices, type DiscoveryBook, type DiscoverySnapshot } from "./discovery";
import { createLibraryRoutes } from "./navigation";
import newAuthors from "./data/new-authors.json";
import seed from "./data/discovery.json";
import reviewed from "./data/discovery-reviewed.json";
import covers from "./data/discovery-covers.json";
import summaries from "./data/summaries.json";

function catalogChoices(snapshot: DiscoverySnapshot) {
  const descriptions: Record<string, string> = summaries;
  return discoveryChoices(snapshot, reviewed as DiscoveryBook[], books, covers)
    .map(book => ({ ...book, summary: descriptions[book.id] }));
}

const familiar = catalogChoices(seed as DiscoverySnapshot);
export const recommendations = [...familiar, ...newAuthorChoices(newAuthors, books, familiar)];
export const routes = createLibraryRoutes(books, recommendations, bookTopics);
