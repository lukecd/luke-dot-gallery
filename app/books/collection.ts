import data from "./data/library.json";
import { collectionBooks } from "./library";
import type { Library } from "./types";
import summaries from "./data/summaries.json";
const descriptions: Record<string, string> = summaries;
export const books = collectionBooks(data as Library).map(book => ({ ...book, summary: descriptions[book.id] }));
