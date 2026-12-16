/** Refresh after adding a book: npm run books:discover -- --author "Author name" */
import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync } from "node:fs";
import type { Library } from "../../app/books/types";
import type { DiscoveryQueue, DiscoveryBook, DiscoverySnapshot } from "../../app/books/discovery";
const { collectionBooks } = await import(new URL("../../app/books/library.ts",import.meta.url).href);
const { refreshDiscovery, discoveryChoices } = await import(new URL("../../app/books/discovery.ts",import.meta.url).href);
const args = process.argv.slice(2);
const value = (key:string) => args.includes(key) ? args[args.indexOf(key)+1] : undefined;
const limit = Number(value("--limit") ?? 30);
if (!Number.isInteger(limit) || limit < 1 || limit > 300) throw new Error("--limit must be 1–300");
const books = collectionBooks(JSON.parse(readFileSync("app/books/data/library.json","utf8")) as Library);
const seed: DiscoverySnapshot = JSON.parse(readFileSync("app/books/data/discovery.json","utf8"));
const reviewed: DiscoveryBook[] = JSON.parse(readFileSync("app/books/data/discovery-reviewed.json","utf8"));
const approved = discoveryChoices(seed, reviewed, books);
const path = ".cache/books/discovery.json";
const previous: DiscoveryQueue = existsSync(path) ? JSON.parse(readFileSync(path,"utf8")) : seed;
if (args.includes("--pending")) {
  console.log(JSON.stringify(previous.pending ?? [], null, 2));
} else {
  const next: DiscoveryQueue = await refreshDiscovery(books, previous, approved, {
    limit, author:value("--author"),
    onProgress:(author:string,ok:boolean)=>console.log(`${ok ? "Checked" : "No verified match or lookup failed"}: ${author}`),
  });
  mkdirSync(".cache/books",{recursive:true});
  const temp = `${path}.${crypto.randomUUID()}.tmp`;
  writeFileSync(temp, JSON.stringify(next,null,2)+"\n");
  renameSync(temp, path);
  console.log(`${approved.length} approved, ${next.pending?.length} awaiting review. Run npm run books:discover -- --pending to inspect them.`);
}
