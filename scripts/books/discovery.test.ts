import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Book } from "../../app/books/types";
import type { DiscoveryBook, DiscoverySnapshot, CatalogWork } from "../../app/books/discovery";
const { catalogCandidate, discoveryChoices, discoveryConnectionBook, refreshDiscovery } = await import(new URL("../../app/books/discovery.ts",import.meta.url).href);
const { createLibraryRoutes,defaultLocation } = await import(new URL("../../app/books/navigation.ts",import.meta.url).href);
const base = JSON.parse(readFileSync("app/books/data/library.json","utf8")).books[0] as Book;
const owned:Book = {...base,title:"Known Book",originalTitles:[],authors:["Test Author"],identifiers:["123"],workId:"/works/OL1W"};
const work:CatalogWork = {key:"/works/OL2W",title:"Another Book",author_key:["OL1A"],author_name:["Test Author"],language:["eng"],first_publish_year:2020};
const candidate:DiscoveryBook = {id:work.key,basedOn:owned.id,title:work.title,authors:["Test Author"],publicationYear:2020,cover:null,sourceUrl:"https://openlibrary.org/works/OL2W"};
const snapshot:DiscoverySnapshot = {updatedAt:"2025-01-01T00:00:00.000Z",checks:{"Test Author":{authorKey:"OL1A",attemptedAt:"2025-01-01",checkedAt:"2025-01-01"}},candidates:[candidate]};
test("discovery excludes owned works, ISBNs, editions, future books and unrelated authors",()=>{
 assert(catalogCandidate(work,"Test Author","OL1A",[owned],2026));
 for(const patch of [{key:owned.workId},{isbn:["123"]},{title:"Known Book: A new edition"},{first_publish_year:2027},{language:["fra"]},{author_name:["Namesake"]},{title:"Books 1–3 Boxed Set"},{title:"Reading Group Guide"},{title:"Tales of the City Episode 1"}]) assert.equal(catalogCandidate({...work,...patch},"Test Author","OL1A",[owned],2026),undefined);
});
test("reviewed series information wins over catalog duplicates and new purchases disappear",()=>{
 const reviewed={...candidate,series:"Example",seriesOrder:2};
 assert.deepEqual(discoveryChoices(snapshot,[reviewed],[owned]),[reviewed]);
 assert.deepEqual(discoveryChoices(snapshot,[reviewed],[owned,{...owned,title:candidate.title,workId:candidate.id}]),[]);
});
test("downloaded covers survive coverless catalog refreshes and preserve reviewed editions",()=>{
 const covers = {[candidate.id]:"/assets/books/discovery/test.jpg"};
 assert.equal(discoveryChoices(snapshot,[],[owned],covers)[0].cover,covers[candidate.id]);
 const reviewed={...candidate,cover:"/assets/books/discovery/reviewed.jpg"};
 assert.equal(discoveryChoices(snapshot,[reviewed],[owned],covers)[0].cover,reviewed.cover);
 assert.equal(snapshot.candidates[0].cover,null);
});
test("reviewed exclusions prevent catalog refreshes from restoring namesakes and duplicate editions",()=>{
 const excluded = JSON.parse(readFileSync("app/books/data/discovery-excluded.json","utf8"));
 const candidates = Object.keys(excluded).map(id=>({...candidate,id}));
 assert.deepEqual(discoveryChoices({...snapshot,candidates},[],[owned]),[]);
});
test("upstream failure retains good discoveries and last successful check",async()=>{
 const next=await refreshDiscovery([owned],{...snapshot,pending:[candidate]},[],{pauseMs:0,fetcher:async()=>{throw new Error("offline");},now:new Date("2026-01-01")});
 assert.deepEqual(next.pending,snapshot.candidates);assert.equal(next.updatedAt,snapshot.updatedAt);assert.equal(next.checks["Test Author"].checkedAt,"2025-01-01");assert.notEqual(next.checks["Test Author"].attemptedAt,"2025-01-01");assert.equal(snapshot.checks["Test Author"].attemptedAt,"2025-01-01");
});
test("refresh queues new discoveries alongside earlier pending books and excludes owned titles",async()=>{
 const next=await refreshDiscovery([owned],{...snapshot,pending:[candidate]},[],{pauseMs:0,fetcher:async()=>Response.json({docs:[{...work,title:"New Discovery",key:"/works/OL3W"},{...work,key:owned.workId,title:owned.title}]}),now:new Date("2026-01-01")});
 assert.deepEqual(next.pending.map((b:DiscoveryBook)=>b.title),["Another Book","New Discovery"]);assert.equal(next.updatedAt,"2026-01-01T00:00:00.000Z");
});
test("author namesakes without any known bibliography are rejected",async()=>{
 const next=await refreshDiscovery([owned],{updatedAt:null,checks:{}},[],{pauseMs:0,fetcher:async(url:RequestInfo|URL)=>String(url).includes("authors.json")?Response.json({docs:[{key:"OL1A",name:"Test Author"}]}):Response.json({docs:[work]})});
 assert.equal(next.pending.length,0);assert.equal(next.checks["Test Author"].checkedAt,null);
});
test("discovery view and filter survive browser URL round trips",()=>{
 const routes = createLibraryRoutes([], [], () => []);
 const state = {...defaultLocation, view:"next", discoveryFilter:"series"};
 assert.equal(routes.url(state), "/books/next?discover=series");
 assert.deepEqual(routes.read(routes.url(state)),state);
 for (const filter of ["invalid","saved","hidden"]) assert.equal(routes.read(`/books?view=next&discover=${filter}`).discoveryFilter,"all");
});

test("recommendation connections retain series, normalize author names, and never imply a purchase", async () => {
 const { bookConnections } = await import(new URL("../../app/books/connections.ts", import.meta.url).href);
 const collection = [{...owned, authors:["J. R. R. Tolkien"], series:"Middle-earth", seriesOrder:1}];
 const next = discoveryConnectionBook({...candidate, authors:["J.R.R. Tolkien"], series:"Middle-earth", seriesOrder:2}, collection);
 assert.equal(next.title, candidate.title);
 assert.deepEqual(next.authors, collection[0].authors);
 assert.deepEqual(next.purchases, []);
 assert.equal(next.readingStatus, "not-read");
 const connections = bookConnections(next, collection);
 assert.equal(connections.length, 1);
 assert.equal(connections[0].sameAuthor, true);
 assert.equal(connections[0].sameSeries, true);
 const state = {...defaultLocation, view:"connections", focusId:next.id};
 const routes = createLibraryRoutes(collection,[candidate],()=>[]);
 assert.equal(routes.url(state),"/books/another-book");
 assert.deepEqual(routes.read(routes.url(state)), state);
 assert.equal(collection.length, 1);
});

test("a merged bibliography cannot automatically publish a namesake or restore a blocked work", async () => {
 const known = {...owned,authors:["Coauthor","Chuck Hogan"],title:"The Strain"};
 const record = {...work,author_name:["Chuck Hogan"]};
 const anchor = {...record,key:known.workId,title:known.title,author_key:["OL2A","OL1A"],author_name:known.authors};
 const golf = {...record,key:"/works/OL2695930W",title:"Rethinking Golf"};
 const cache = {...snapshot,checks:{"Chuck Hogan":snapshot.checks["Test Author"]},candidates:[candidate]};
 const next=await refreshDiscovery([known],cache,[],{author:"Chuck Hogan",pauseMs:0,fetcher:async()=>Response.json({docs:[anchor,golf,record]})});
 assert.deepEqual(next.pending.map((b:DiscoveryBook)=>[b.title,b.basedOn]),[[record.title,known.id]]);
 assert(!("candidates" in next));
 assert.equal(next.checks["Chuck Hogan"].authorKey,"OL1A");
});

test("a cached ID must still match a known work or ISBN and the correct author position",async()=>{
 const known = {...work,key:owned.workId,title:owned.title};
 for(const patch of [{key:"/works/OL99W"},{author_key:["OL3A","OL1A"],author_name:["Test Author","Another person"]}]) {
   const result=await refreshDiscovery([owned],snapshot,[],{pauseMs:0,fetcher:async()=>Response.json({docs:[{...known,...patch},work]})});
   assert.equal(result.updatedAt,snapshot.updatedAt);
   assert.deepEqual(result.pending,[]);
 }
 assert.equal(catalogCandidate({...work,author_key:["OL3A","OL1A"]},"Test Author","OL1A",[owned],2026),undefined);
 assert.equal(catalogCandidate({...work,author_name:["Test Author (golfer)"]},"Test Author","OL1A",[owned],2026),undefined);
});

test("ambiguous names are resolved by a known ISBN, never by work count",async()=>{
 for (const ambiguous of [true,false]) {
   const fetcher=async(url:RequestInfo|URL)=>{
     if(String(url).includes("authors.json"))return Response.json({docs:[{key:"OL2A",name:"Test Author",work_count:900},{key:"OL1A",name:"Test Author",work_count:2}]});
     const key=new URL(String(url)).searchParams.get("q")!.split(":")[1];
     return Response.json({docs:[{...work,key:"/works/OL99W",author_key:[key],isbn:[ambiguous||key==="OL1A"?"123":"456"]},work]});
   };
   const result=await refreshDiscovery([owned],{updatedAt:null,checks:{}},[],{pauseMs:0,fetcher});
   assert.equal(result.checks["Test Author"].authorKey,ambiguous?undefined:"OL1A");
   assert.equal(result.pending.length,ambiguous?0:1);
 }
});

test("every approved recommendation has a specific collected book by its author", async()=>{
 const data = (name:string)=>JSON.parse(readFileSync(`app/books/data/${name}.json`,"utf8"));
 const { collectionBooks }=await import(new URL("../../app/books/library.ts",import.meta.url).href);
 const books=collectionBooks(data("library"));
 const seed=data("discovery"), reviewed=data("discovery-reviewed");
 const all:DiscoveryBook[]=discoveryChoices(seed,reviewed,books);
 assert.equal(all.length,seed.candidates.length+reviewed.length);
 assert.equal(new Set(all.map(book=>book.id)).size,all.length);
 assert.deepEqual(discoveryChoices(snapshot,[],[{...owned,id:"same-name-different-book"}]),[]);
 assert.deepEqual(discoveryChoices(snapshot,[],[{...owned,authors:["Different person"]}]),[]);
 assert.deepEqual(all.filter(book=>book.authors.includes("Chuck Hogan")).map(book=>book.title.toLowerCase()).sort(),
   ["devils in exile","gangland","prince of thieves","the blood artists","the killing moon","the standoff"]);
 assert(!all.some(book=>/brainy|ben franklin and his notebooks|birdie and beletta|mary's prophet/i.test(book.title)));
 assert.deepEqual(all.find(b=>b.title==="The Cobweb")?.authors,["Neal Stephenson","J. Frederick George"]);
});
